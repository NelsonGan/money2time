// Shared ledgers' side of Cloud Sync: one engine per shared ledger, the list
// of them kept in step with the Worker, and the local work when a ledger is
// shared, joined, left or no longer shared. CloudSyncContext drives it.

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  albumDeletedAt,
  albumLedgerId,
  ensureLocalAlbum,
  mainLedgerTakesSharedAlbums,
  releaseAlbumGroup,
} from '~/features/albums/services/albumGroupStore';
import { getSQLite } from '~/lib/db/client';
import { DEFAULT_LEDGER_ID, getActiveLedgerId } from '~/lib/db/ledgerScope';
import {
  applyBackupData,
  type BackupData,
  type BackupRestoreOptions,
  type ImportResult,
} from '~/services/dataManagementService';
import { restoreLedgerChoices } from '~/utils/backupLedgerPolicy';

import { albumListing } from '../lib/albumListing';
import { CloudSyncApiError, ledgerMediaPath, type SyncCredentials } from './cloudSyncApi';
import {
  deleteLedgerLocally,
  enqueueLedgerRows,
  forgetChannel,
  recordedChannel,
} from './ledgerChannels';
import {
  acceptInvite,
  getLedgerCredentials,
  joinAlbum,
  leaveLedger,
  listSharedLedgers as fetchSharedLedgers,
  previewInvite,
  type RemoteSharedLedger,
  shareLedger,
  stopSharing,
} from './sharedLedgersApi';
import {
  addPendingLedgerAction,
  clearDeferredLedgerDeletes,
  deferLedgerDelete,
  getDeferredLedgerDeletes,
  listAlbumShares,
  listPendingLedgerActions,
  listSharedLedgers,
  noteRemovedLedgers,
  removePendingLedgerAction,
  removeSharedLedger,
  saveSharedLedger,
  sharedAlbumFor,
  type SharedLedger,
  sharedLedgerFor,
} from './sharedLedgerStore';
import {
  deleteReplicaFiles,
  dropPersonalOutbox,
  hasPendingImages,
  hasUnpushedChanges,
  pendingSharedChangeCount,
  type RestoreSnapshot,
  runExclusive,
  SyncEngine,
  type SyncOutcome,
} from './syncEngine';

/**
 * The list is asked for at most this often, unless something calls for it
 * (sign-in, launch, a removal of ledger rows from the user's own copy).
 * Rarely for a phone with no shared ledger, which is nearly every phone.
 */
const LIST_EVERY_MS = 60_000;
const LIST_EVERY_MS_NONE = 15 * 60_000;
/** The last signed-in user, kept across restarts (see `lastUserId`). */
const LAST_USER_KEY = 'm2t.sharedLedgers.lastUserId';
/** A ledger token is reused until it has this long left (they last a day). */
const TOKEN_REFRESH_MARGIN_MS = 6 * 60 * 60 * 1000;
/**
 * After a token is revoked, phones nudged together ask for a new one at once
 * and the Worker turns all but the first away (500): ask again after this,
 * plus up to a second of jitter, when its token is cached.
 */
const CREDENTIALS_RETRY_MS = 1_500;

export interface SharedSyncSession {
  userId: string;
  getSessionToken: () => Promise<string>;
  deviceName: string;
  /** This phone's live connection, so a change it sends does not nudge it back. */
  liveDeviceId?: string;
  /**
   * Whether the user's own data definitely has no cloud copy to go to (signed
   * in without Pro and never linked). Never true while linking.
   */
  personalInactive: () => boolean;
  /**
   * A ledger's changes reached the cloud: tell the other people's phones.
   * `unchanged`: a sync that sent nothing, which names only a group's
   * entries the Worker did not take before (albumPushEvents.ts).
   */
  announce?: (shareId: string, unchanged?: boolean) => void;
}

/** What a stop or leave does when the Worker cannot be told now. */
type WhenUnreachable = 'fail' | 'local';

export interface SharedSyncOutcome {
  appliedRows: number;
  /** Ledgers removed from this phone (access gone, or no longer shared). */
  removedLedgers: number;
  /** The first failure of the round (offline list read, a ledger's sync, a row), else null. */
  error: unknown;
}

function fromRemote(remote: RemoteSharedLedger, userId: string): SharedLedger {
  return {
    ledgerId: remote.ledgerId,
    shareId: remote.id,
    role: remote.role,
    name: remote.name,
    ownerName: remote.ownerName,
    memberCount: remote.memberCount,
    active: remote.active,
    userId,
    // An owner is its own owner even before the Worker says so.
    ownerUserId: remote.ownerId ?? (remote.role === 'owner' ? userId : null),
    kind: remote.kind === 'album' ? 'album' : 'ledger',
  };
}

/** Whether an album with this id is on this phone (deleted or not) in a ledger other than the main one. */
function albumOutsideMain(albumId: string): boolean {
  const ledgerId = albumLedgerId(albumId);
  return ledgerId !== null && ledgerId !== DEFAULT_LEDGER_ID;
}

function ledgerExists(ledgerId: string): boolean {
  return !!getSQLite().getFirstSync('SELECT 1 FROM ledgers WHERE id = ?', [ledgerId]);
}

function ledgerDeleted(ledgerId: string): boolean {
  return !!getSQLite().getFirstSync(
    'SELECT 1 FROM ledgers WHERE id = ? AND deleted_at IS NOT NULL',
    [ledgerId],
  );
}

function localLedgerName(ledger: SharedLedger): string {
  const row = getSQLite().getFirstSync<{ name: string | null }>(
    'SELECT name FROM ledgers WHERE id = ?',
    [ledger.ledgerId],
  );
  return row?.name ?? ledger.name ?? '';
}

function isCode(error: unknown, ...codes: string[]): boolean {
  return error instanceof CloudSyncApiError && codes.includes(error.code);
}

/**
 * The Worker cannot be reached or cannot answer for this user any more: no
 * session, an expired session (an account deleted on another phone), or no
 * network.
 */
function isUnreachable(error: unknown): boolean {
  return isCode(error, 'unauthorized', 'network');
}

/**
 * Turso refused the ledger's token. A member who leaves or is removed makes
 * the Worker rotate the database's tokens, so every other phone's cached one
 * stops working ("role was invalidated after token was issued").
 */
function isRefusedTokenError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return message.includes('remote server returned an error: status=401');
}

/**
 * The Worker's answer to a credentials request that lost a race to mint the
 * same ledger's new token (its catch-all 500), worth asking again shortly.
 * Not a 502/503: an outage should fail at once.
 */
function isBusyMinting(error: unknown): boolean {
  return error instanceof CloudSyncApiError && error.code === 'server' && error.status === 500;
}

class SharedLedgerSync {
  private session: SharedSyncSession | null = null;
  /** The last signed-in user, whose replica files a later let-go removes. */
  private lastUserId: string | null = null;
  /** Shares this user left on another phone (live nudge): no notice for them. */
  private leftByUser = new Set<string>();
  private engines = new Map<string, SyncEngine>();
  private credentials = new Map<string, SyncCredentials>();
  /** Credentials requests in flight, so an engine's parallel requests share one. */
  private credentialFetches = new Map<string, Promise<SyncCredentials>>();
  /** Bumped whenever credentials are dropped: a fetch begun before is not kept. */
  private credentialsEpoch = 0;
  /** Engines being opened, so two callers never open one replica twice. */
  private opening = new Map<string, Promise<SyncEngine>>();
  private listedAt = 0;
  private running: Promise<SharedSyncOutcome> | null = null;
  /**
   * Brings the user's own entries up to a shared album's group as it stands
   * on this phone, just before the group's rows go (set by Cloud Sync): bills
   * the last download brought are then not lost with them.
   */
  beforeAlbumRelease: ((groupId: string) => void) | null = null;
  /** Asked again while a round ran: run one more (see syncAll). */
  private again = false;
  private againForceList = false;
  /** Target shareIds for the follow-up round; null means every active share. */
  private againChannels: Set<string> | null = null;
  /** The last sync of some ledger failed: retry soon. */
  retry = false;

  constructor() {
    // Read once at launch: a stop or leave done signed out after a restart
    // still belongs to the account that was signed in last.
    void AsyncStorage.getItem(LAST_USER_KEY)
      .then((id) => {
        if (id && !this.lastUserId) this.lastUserId = id;
      })
      .catch(() => undefined);
  }

  /** Signed in (or switched account): engines of an earlier session close. */
  configure(session: SharedSyncSession | null): void {
    if (session?.userId !== this.session?.userId) this.closeAll();
    this.session = session;
    if (session) {
      this.lastUserId = session.userId;
      AsyncStorage.setItem(LAST_USER_KEY, session.userId).catch(() => undefined);
    }
    this.listedAt = 0;
  }

  closeAll(): void {
    for (const engine of this.engines.values()) engine.close();
    this.engines.clear();
    this.credentials.clear();
    this.credentialFetches.clear();
    this.credentialsEpoch += 1;
    this.opening.clear();
  }

  hasLedgers(): boolean {
    return listSharedLedgers().length > 0;
  }

  private requireSession(): SharedSyncSession {
    if (!this.session) throw new CloudSyncApiError('unauthorized', 401);
    return this.session;
  }

  private async token(): Promise<string> {
    return this.requireSession().getSessionToken();
  }

  // -------------------------------------------------------------------------
  // The list

  /**
   * Brings this phone's list in step with the Worker's: new and changed
   * ledgers are recorded, and (unless `letGo` is false) ledgers no longer
   * there are let go. Returns how many joined ledgers left this phone. Throws
   * when the list cannot be read, and then changes nothing. With `letGo`
   * false it may run inside a replica operation (it touches no replica).
   */
  async refreshList(
    force = false,
    opts: { letGo?: boolean; notice?: boolean } = {},
  ): Promise<number> {
    const every = listSharedLedgers().length ? LIST_EVERY_MS : LIST_EVERY_MS_NONE;
    if (!force && Date.now() - this.listedAt < every) return 0;
    const session = this.requireSession();
    const token = await session.getSessionToken();
    const remote = await fetchSharedLedgers(token);
    // Signed out (or into another account) while the list was in flight: it
    // is not this phone's list any more.
    if (this.session !== session) return 0;
    this.listedAt = Date.now();
    // Only this account's (another account's actions wait for its sign-in).
    const pendingActions = (await listPendingLedgerActions()).filter(
      (item) => item.userId === null || item.userId === session.userId,
    );
    const pending = new Map(pendingActions.map((item) => [item.shareId, item.action]));
    const seen = new Set<string>();
    for (const item of remote) {
      const action = pending.get(item.id);
      if (action) {
        // Given up on this phone while the Worker could not be told: tell it now.
        await this.finishPending(token, item.id, action);
        continue;
      }
      const known = sharedLedgerFor(item.ledgerId);
      if (item.kind === 'album') {
        const step = albumListing({
          role: item.role,
          known: known ? (known.shareId === item.id ? 'this_share' : 'other_share') : null,
          // Never a group named after one of this phone's ledgers, or after an
          // album of a ledger other than the main one (`assertNotLedger`).
          foreignId: ledgerExists(item.ledgerId) || albumOutsideMain(item.ledgerId),
          deletedAt: albumDeletedAt(item.ledgerId),
          joinedAt: item.joinedAt,
        });
        if (step === 'skip') continue;
        if (step === 'stop' || step === 'leave') {
          // Deleted since the user came into it, while the Worker could not
          // be told: the deletion is finished, and the album, not seen, is
          // let go below. Queued first, so a failed call is tried again at
          // the next read.
          await addPendingLedgerAction({
            shareId: item.id,
            action: step,
            userId: session.userId,
          });
          await this.finishPending(token, item.id, step);
          continue;
        }
        seen.add(item.ledgerId);
        saveSharedLedger(fromRemote(item, session.userId));
        // A group joined on another phone: the album it shows as.
        ensureLocalAlbum({ ledgerId: item.ledgerId, name: item.name });
        continue;
      }
      // A member's ledger id that is already one of this phone's own ledgers
      // is never taken over, nor is one already synced under another share.
      // A copy that never synced as the user's own is not theirs: a backup
      // restored on this phone brought it, and it rejoins the share.
      if (
        item.role === 'member' &&
        !known &&
        ledgerExists(item.ledgerId) &&
        recordedChannel('ledgers', item.ledgerId) !== null
      ) {
        continue;
      }
      if (known && known.shareId !== item.id) continue;
      if (item.role === 'owner' && !known && ledgerDeleted(item.ledgerId)) {
        // Deleted on this phone while signed out, when it no longer knew the
        // ledger was shared: sharing ends, rather than the deletion reaching
        // the members as an empty ledger.
        await this.finishPending(token, item.id, 'stop');
        continue;
      }
      seen.add(item.ledgerId);
      saveSharedLedger(fromRemote(item, session.userId));
    }
    // Pending actions the Worker no longer lists are done.
    // This account's actions the Worker no longer lists are done. One of
    // unknown account stays: its list is not this one.
    for (const item of pendingActions) {
      if (item.userId === session.userId && !remote.some((r) => r.id === item.shareId)) {
        await removePendingLedgerAction(item.shareId);
      }
    }
    if (opts.letGo === false || this.session !== session) return 0;
    const gone = listSharedLedgers().filter((local) => !seen.has(local.ledgerId));
    // A shared album stays on the phone as the user's own album, so there is
    // nothing to tell them was removed.
    const removed = gone.filter((local) => local.role === 'member' && local.kind !== 'album');
    // Names first: letting go deletes a member's copy.
    const names = removed.map(localLedgerName);
    for (const local of gone) await this.letGo(local, { requeue: false });
    // No notice for a ledger this user left themselves (on another phone).
    const ownDoing = this.leftByUser;
    this.leftByUser = new Set();
    // At sign-in a ledger let go may be another account's (signed in before):
    // nothing to tell this user about.
    if (opts.notice !== false) {
      noteRemovedLedgers(
        names.filter((name, index) => name && !ownDoing.has(removed[index].shareId)),
      );
    }
    return removed.length;
  }

  private async finishPending(
    token: string,
    shareId: string,
    action: 'stop' | 'leave',
  ): Promise<void> {
    try {
      if (action === 'stop') await stopSharing(token, shareId);
      else await leaveLedger(token, shareId);
      await removePendingLedgerAction(shareId);
    } catch (error) {
      if (isCode(error, 'not_found')) await removePendingLedgerAction(shareId);
      // Otherwise kept for the next list read.
    }
  }

  /**
   * A ledger this phone no longer syncs as shared. The owner keeps it as one
   * of their own ledgers; a member's copy is deleted from the phone. Only the
   * phone that stopped sharing (`requeue`) puts the ledger back into the
   * owner's cloud copy: the owner's other phones then take that copy (their
   * rows have no personal revision), rather than sending their own older one.
   */
  private letGo(ledger: SharedLedger, opts: { requeue: boolean }): Promise<void> {
    // Between replica operations: never under an engine mid-sync.
    return runExclusive(() => {
      this.closeEngine(ledger.shareId);
      if (ledger.kind === 'album') {
        try {
          this.beforeAlbumRelease?.(ledger.ledgerId);
        } catch (error) {
          console.warn('[cloudSync] could not apply a shared album before letting it go', error);
        }
      }
      removeSharedLedger(ledger.ledgerId);
      forgetChannel(ledger.shareId);
      if (ledger.kind === 'album') {
        // Owner and member alike keep the album and their own entries; the
        // group's rows go.
        releaseAlbumGroup(ledger.ledgerId);
      } else if (ledger.role !== 'owner') {
        // The open ledger waits for the user to be back on the main screens
        // (LedgerProGuard), so no editor loses its ledger under it.
        if (ledger.ledgerId === getActiveLedgerId()) deferLedgerDelete(ledger.ledgerId);
        else deleteLedgerLocally(ledger.ledgerId);
      } else if (opts.requeue) enqueueLedgerRows(ledger.ledgerId);
      const userId = this.session?.userId ?? this.lastUserId;
      if (userId) deleteReplicaFiles(userId, ledger.shareId);
    });
  }

  private closeEngine(shareId: string): void {
    this.engines.get(shareId)?.close();
    this.engines.delete(shareId);
    this.forgetCredentials(shareId);
  }

  // -------------------------------------------------------------------------
  // Syncing

  private async credentialsFor(shareId: string): Promise<SyncCredentials> {
    const current = this.credentials.get(shareId);
    if (current && current.expiresAt - Date.now() > TOKEN_REFRESH_MARGIN_MS) return current;
    const epoch = this.credentialsEpoch;
    let fetching = this.credentialFetches.get(shareId);
    if (!fetching) {
      const started = (async () => getLedgerCredentials(await this.token(), shareId))();
      fetching = started;
      this.credentialFetches.set(shareId, started);
      started
        .finally(() => {
          if (this.credentialFetches.get(shareId) === started) {
            this.credentialFetches.delete(shareId);
          }
        })
        .catch(() => undefined);
    }
    const next = await fetching;
    // Dropped meanwhile (a removal, a sign-out): it may predate a rotation.
    if (epoch !== this.credentialsEpoch) return this.credentialsFor(shareId);
    this.credentials.set(shareId, next);
    return next;
  }

  /**
   * Drops a ledger's token, and any request for one in flight. Also called
   * by the screens right after this phone removes someone, which rotated
   * the database's tokens: the cached one would only be refused.
   */
  forgetCredentials(shareId: string): void {
    this.credentials.delete(shareId);
    this.credentialFetches.delete(shareId);
    this.credentialsEpoch += 1;
  }

  /**
   * Has the ledger's token ready before the engine asks for it. Fetched
   * here, a Worker refusal keeps its code (`not_found`, `ledger_paused`); the
   * engine turns its token callback's errors into plain messages. Phones
   * nudged together after a removal ask at once and the Worker turns all but
   * the first away: ask again shortly, by when the new token is cached.
   */
  private async readyCredentials(shareId: string): Promise<void> {
    const session = this.session;
    try {
      await this.credentialsFor(shareId);
    } catch (error) {
      if (!isBusyMinting(error)) throw error;
      await new Promise((resolve) =>
        setTimeout(resolve, CREDENTIALS_RETRY_MS + Math.random() * 1_000),
      );
      if (this.session !== session) throw new Error('signed_out');
      await this.credentialsFor(shareId);
    }
  }

  private engineFor(ledger: SharedLedger): Promise<SyncEngine> {
    const existing = this.engines.get(ledger.shareId);
    if (existing) return Promise.resolve(existing);
    let opening = this.opening.get(ledger.shareId);
    if (!opening) {
      opening = this.openEngine(ledger).finally(() => this.opening.delete(ledger.shareId));
      this.opening.set(ledger.shareId, opening);
    }
    return opening;
  }

  /** `final`: a paused ledger's last download (see `stopSharing`), never kept. */
  private async openEngine(ledger: SharedLedger, final = false): Promise<SyncEngine> {
    const session = this.requireSession();
    const finalCredentials = final
      ? await getLedgerCredentials(await this.token(), ledger.shareId, { final: true })
      : null;
    const credentials = finalCredentials ?? (await this.credentialsFor(ledger.shareId));
    const engine = new SyncEngine({
      userId: session.userId,
      channel: ledger.shareId,
      ledgerId: ledger.ledgerId,
      url: credentials.url,
      getTursoToken: async () =>
        (finalCredentials ?? (await this.credentialsFor(ledger.shareId))).authToken,
      getSessionToken: session.getSessionToken,
      mediaPath: ledgerMediaPath(ledger.shareId),
      deviceName: session.deviceName,
    });
    await engine.open();
    if (this.session !== session) {
      engine.close();
      throw new Error('signed_out');
    }
    if (!final) this.engines.set(ledger.shareId, engine);
    return engine;
  }

  /**
   * Syncs active shared ledgers (all of them, or only `channels` when a live
   * nudge or local edit named specific shareIds). A call while a round runs is
   * not dropped: that round may have pulled before the change it is about, so
   * one more round follows (widening to all channels if any caller asked for
   * all), and the call resolves with it.
   */
  syncAll(
    opts: { forceList?: boolean; channels?: readonly string[] } = {},
  ): Promise<SharedSyncOutcome> {
    const requested = opts.channels ? new Set(opts.channels) : null;
    if (this.running) {
      if (!this.again) {
        this.again = true;
        this.againChannels = requested;
      } else if (this.againChannels !== null) {
        if (requested === null) this.againChannels = null;
        else for (const id of requested) this.againChannels.add(id);
      }
      this.againForceList ||= opts.forceList ?? false;
      return this.running;
    }
    const session = this.session;
    this.running = (async () => {
      try {
        const outcome = await this.runAll(opts.forceList ?? false, requested);
        while (this.again && this.session === session) {
          const forceList = this.againForceList;
          const channels = this.againChannels;
          this.again = false;
          this.againForceList = false;
          this.againChannels = null;
          const next = await this.runAll(forceList, channels);
          outcome.appliedRows += next.appliedRows;
          outcome.removedLedgers += next.removedLedgers;
          outcome.error = next.error;
        }
        return outcome;
      } finally {
        // In the same tick as the last check, so no call falls between.
        this.running = null;
        this.again = false;
        this.againForceList = false;
        this.againChannels = null;
      }
    })();
    return this.running;
  }

  private async runAll(
    forceList: boolean,
    channels: ReadonlySet<string> | null = null,
  ): Promise<SharedSyncOutcome> {
    const outcome: SharedSyncOutcome = { appliedRows: 0, removedLedgers: 0, error: null };
    const session = this.session;
    if (!session) return outcome;
    // Targeted channel syncs (a live nudge or local edit for a known share)
    // skip the periodic list fetch unless forced or an unknown shareId arrived.
    const known = listSharedLedgers();
    const unknownTarget =
      channels !== null && [...channels].some((id) => !known.some((l) => l.shareId === id));
    if (channels === null || forceList || unknownTarget) {
      try {
        outcome.removedLedgers += await this.refreshList(forceList || unknownTarget);
      } catch (error) {
        // A rejected session (account deleted elsewhere) signs the phone out.
        if (isCode(error, 'unauthorized')) {
          this.retry = false;
          throw error;
        }
        // Offline: sync what this phone knows of. With nothing shared yet,
        // there is no ledger to show failing.
        if (listSharedLedgers().length) outcome.error = error;
      }
    }
    if (this.session === session && session.personalInactive()) {
      await runExclusive(() => getSQLite().withTransactionSync(dropPersonalOutbox));
    }
    const targets = listSharedLedgers().filter(
      (ledger) => channels === null || channels.has(ledger.shareId),
    );
    // When syncing multiple active shares in one round, prefetch any missing
    // credentials in parallel before the serialized replica sync loop.
    const activeTargets = targets.filter((ledger) => ledger.active);
    if (activeTargets.length > 1) {
      await Promise.allSettled(
        activeTargets.map((ledger) => this.readyCredentials(ledger.shareId)),
      );
    }
    for (const ledger of targets) {
      if (!ledger.active) {
        this.closeEngine(ledger.shareId);
        continue;
      }
      try {
        const engine = await this.engineFor(ledger);
        const result = await this.syncLedger(engine, ledger.shareId);
        outcome.appliedRows += result.appliedRows;
        outcome.error ??= result.applyError;
        session.announce?.(ledger.shareId, !result.pushed);
      } catch (error) {
        // A token may have been revoked (a member was removed): ask again.
        this.forgetCredentials(ledger.shareId);
        // Paused or gone is the ledger's new state, not a failure to show.
        if (isCode(error, 'ledger_paused')) {
          this.closeEngine(ledger.shareId);
          saveSharedLedger({ ...ledger, active: false });
        } else if (isCode(error, 'not_found')) {
          // Removed from it, or it is no longer shared: the list says which.
          outcome.removedLedgers += await this.refreshList(true).catch((listError: unknown) => {
            outcome.error ??= listError;
            return 0;
          });
        } else if (isCode(error, 'unauthorized')) {
          this.retry = false;
          throw error;
        } else {
          outcome.error ??= error;
        }
      }
    }
    if (channels === null) this.retry = outcome.error !== null;
    else if (outcome.error !== null) this.retry = true;
    return outcome;
  }

  /**
   * One sync of a shared ledger, which every sync of one goes through. A
   * token Turso refuses was revoked by a member leaving: it is dropped, a new
   * one made ready, and the engine, which asks for its token on every
   * request, syncs once more.
   */
  private async syncLedger(engine: SyncEngine, shareId: string): Promise<SyncOutcome> {
    await this.readyCredentials(shareId);
    try {
      return await engine.syncNow();
    } catch (error) {
      if (!isRefusedTokenError(error)) throw error;
      this.forgetCredentials(shareId);
      await this.readyCredentials(shareId);
      return engine.syncNow();
    }
  }

  /** A live nudge says this user left `shareId` themselves, on another phone. */
  noteLeftByUser(shareId: string): void {
    this.leftByUser.add(shareId);
  }

  /** Whether a round of shared syncs is in flight. */
  isRunning(): boolean {
    return this.running !== null;
  }

  /** Resolves when every engine has finished its work in flight. */
  async waitIdle(): Promise<void> {
    await this.running?.catch(() => undefined);
    for (const engine of this.engines.values()) await engine.waitIdle();
  }

  /** The provider pauses scheduling before this runs; ownership is checked online twice. */
  async restoreBackup(
    backup: BackupData,
    options: BackupRestoreOptions,
    saveSafetyBackup: () => Promise<unknown>,
  ): Promise<ImportResult> {
    const selected = [...new Set(options.sharedLedgerIds ?? [])];
    const session = this.session;
    const authorize = () => {
      const choices = restoreLedgerChoices(backup, listSharedLedgers());
      if (
        this.session !== session ||
        selected.some(
          (id) => !choices.some((choice) => choice.ledgerId === id && choice.canRestore),
        )
      )
        throw new Error('shared_restore_not_owner');
    };
    const engines: { engine: SyncEngine; snapshot: RestoreSnapshot }[] = [];
    if (selected.length) {
      if (!session) throw new Error('shared_restore_sign_in');
      await this.refreshList(true);
      authorize();
      for (const id of selected) {
        const ledger = sharedLedgerFor(id)!;
        this.forgetCredentials(ledger.shareId);
        const engine = await this.engineFor(ledger);
        const result = await this.syncLedger(engine, ledger.shareId);
        if (result.applyError) throw result.applyError;
        engines.push({ engine, snapshot: await engine.prepareSnapshotRestore() });
      }
    }
    await saveSafetyBackup();
    if (selected.length) {
      await this.refreshList(true);
      authorize();
      // Read again after the safety backup; include cloud-only rows in the replacement.
      for (const entry of engines) entry.snapshot = await entry.engine.prepareSnapshotRestore();
    }
    const result = await runExclusive(() =>
      applyBackupData(backup, {
        ...options,
        beforeCommit: () => {
          for (const entry of engines) entry.engine.stageSnapshotRestore(entry.snapshot);
        },
      }),
    );
    if (!result.success) return result;
    for (const entry of engines) {
      try {
        const synced = await this.syncLedger(entry.engine, entry.snapshot.channel);
        if (synced.applyError) throw synced.applyError;
        session?.announce?.(entry.snapshot.channel);
      } catch {
        // The intent/replica is durable: retry rather than losing a completed local restore.
        this.retry = true;
        return { ...result, syncPending: true };
      }
    }
    return result;
  }

  // -------------------------------------------------------------------------
  // Actions

  /** Shares one of the user's ledgers. Its rows move to the new database on the next sync. */
  async share(ledger: { id: string; name: string; emoji: string | null }): Promise<SharedLedger> {
    // The main ledger holds the shared albums, and holds none once it is shared.
    if (ledger.id === DEFAULT_LEDGER_ID && listAlbumShares().length > 0) {
      throw new Error('main ledger has shared albums');
    }
    const remote = await shareLedger(await this.token(), {
      ledgerId: ledger.id,
      name: ledger.name,
      emoji: ledger.emoji,
    });
    const shared = fromRemote(remote, this.requireSession().userId);
    // Its rows route to the new channel now; its first sync uploads them.
    saveSharedLedger(shared);
    await this.syncAll().catch(() => undefined);
    return shared;
  }

  /**
   * Shares one of the user's albums, as it is made: its group gets a
   * database of its own, starting with the user (`selfName`), who is in it
   * once this returns. Everyone else joins with its link.
   */
  async shareAlbum(album: { id: string; name: string }, selfName: string): Promise<SharedLedger> {
    const session = this.requireSession();
    // Only an album of the main ledger, while that ledger is not shared.
    if (albumLedgerId(album.id) !== DEFAULT_LEDGER_ID || !mainLedgerTakesSharedAlbums()) {
      throw new Error('album is not in the main ledger');
    }
    const remote = await shareLedger(await this.token(), {
      ledgerId: album.id,
      name: album.name,
      emoji: null,
      kind: 'album',
    });
    saveSharedLedger(fromRemote(remote, session.userId));
    await this.joinAlbumGroup(album.id, selfName);
    return sharedLedgerFor(album.id) ?? fromRemote(remote, session.userId);
  }

  /**
   * Puts the user on a shared album's list as themselves, which the Worker
   * writes (as for someone joining on the website; it plans joins one at a
   * time, so two people joining at once never take one name), then brings the
   * album down so the user is in it here. Throws only when the join itself
   * did not go: a sync that fails after it is retried like any other.
   */
  async joinAlbumGroup(groupId: string, name: string): Promise<void> {
    const share = sharedAlbumFor(groupId);
    if (!share) throw new CloudSyncApiError('not_found', 404);
    const session = this.requireSession();
    await joinAlbum(
      await session.getSessionToken(),
      share.shareId,
      name,
      session.liveDeviceId ?? '',
    );
    try {
      const engine = await this.engineFor(share);
      // A round already running may have pulled before the join was written:
      // let it finish, then pull again.
      if (engine.isSyncing()) await engine.syncNow().catch(() => undefined);
      await this.syncLedger(engine, share.shareId);
    } catch {
      // The album is joined; the next sync brings the user down.
    }
  }

  /**
   * Owner: everyone else loses the ledger, and its cloud database is deleted.
   * With `whenUnreachable: 'local'` (deleting the ledger) it also works
   * signed out, after the account was deleted elsewhere, or offline: the
   * ledger is let go here and the Worker is told after the next sign-in.
   */
  async stopSharing(
    ledgerId: string,
    opts: { whenUnreachable?: WhenUnreachable } = {},
  ): Promise<void> {
    const ledger = sharedLedgerFor(ledgerId);
    if (!ledger || ledger.role !== 'owner') return;
    const local = opts.whenUnreachable === 'local';
    if (this.session) {
      // Unreachable, a local delete goes ahead; a row this phone could not
      // store never lets the database go.
      const failure = await this.takeLatest(ledger).catch((error: unknown) => {
        if (!local) throw error;
        return null;
      });
      if (failure) throw failure;
    }
    try {
      await stopSharing(await this.token(), ledger.shareId);
    } catch (error) {
      // Already gone on the Worker: finish the local half.
      if (!isCode(error, 'not_found')) {
        if (!local || !isUnreachable(error)) throw error;
        await addPendingLedgerAction({
          shareId: ledger.shareId,
          action: 'stop',
          userId: this.lastUserId,
        });
      }
    }
    await this.letGo(ledger, { requeue: true });
  }

  /**
   * Before an owned ledger's database goes (stop sharing, deleting the
   * account): takes members' latest entries. A paused ledger (or one the
   * Worker turns out to have paused) takes them with a read-only token, as
   * nothing can go up. Returns the first row that could not be written: the
   * caller must not let the database go then. A ledger already gone on the
   * Worker, or a Worker that refuses a paused ledger's last download, has
   * nothing more to give.
   */
  private async takeLatest(ledger: SharedLedger): Promise<Error | null> {
    const download = async (paused: boolean): Promise<Error | null> => {
      if (!paused) {
        return (await this.syncLedger(await this.engineFor(ledger), ledger.shareId)).applyError;
      }
      // One connection per replica file: the read-only one replaces any kept.
      this.closeEngine(ledger.shareId);
      const engine = await this.openEngine(ledger, true);
      try {
        return await engine.pullAndApply();
      } finally {
        engine.close();
      }
    };
    try {
      return await download(!ledger.active).catch((error: unknown) => {
        if (ledger.active && isCode(error, 'ledger_paused')) return download(true);
        throw error;
      });
    } catch (error) {
      if (isCode(error, 'not_found', 'ledger_paused')) return null;
      throw error;
    }
  }

  /** Account deletion: every ledger the user shares takes members' latest entries first. */
  async takeLatestOfOwned(): Promise<void> {
    for (const ledger of listSharedLedgers()) {
      if (ledger.role !== 'owner') continue;
      const failure = await this.takeLatest(ledger);
      if (failure) throw failure;
    }
  }

  /**
   * Member: leaves, and this phone's copy of the ledger goes. Entries not sent
   * yet go up first; when they cannot (offline, or the ledger is paused), it
   * refuses with `unsent_changes` unless `force` (the user chose to lose
   * them). Otherwise, signed out or offline, it still leaves here and tells
   * the Worker after the next sign-in. A shared album, which the phone keeps
   * as it was, takes the group's latest first, when it can.
   */
  async leave(ledgerId: string, opts: { force?: boolean } = {}): Promise<void> {
    const ledger = sharedLedgerFor(ledgerId);
    if (!ledger || ledger.role !== 'member') return;
    if (ledger.kind === 'album' && !this.hasUnsent(ledger) && ledger.active && this.session) {
      await this.engineFor(ledger)
        .then((engine) => this.syncLedger(engine, ledger.shareId))
        .catch(() => undefined);
    }
    if (!opts.force && this.hasUnsent(ledger)) {
      if (ledger.active && this.session) {
        await this.engineFor(ledger)
          .then((engine) => this.syncLedger(engine, ledger.shareId))
          .catch(() => undefined);
      }
      if (this.hasUnsent(ledger)) throw new CloudSyncApiError('unsent_changes', 0);
    }
    try {
      await leaveLedger(await this.token(), ledger.shareId);
    } catch (error) {
      if (!isCode(error, 'not_found')) {
        if (!isUnreachable(error)) throw error;
        await addPendingLedgerAction({
          shareId: ledger.shareId,
          action: 'leave',
          userId: this.lastUserId,
        });
      }
    }
    await this.letGo(ledger, { requeue: false });
  }

  /**
   * Whether entries made on this phone have not all reached a ledger's
   * database, paused or not: still queued, or flushed into its replica by a
   * sync whose push failed (recorded, so it holds across a restart). An image
   * the cloud refused counts too, since its row went up without it and leaves
   * the only copy here. Not an album's cover: the phone keeps the album.
   */
  private hasUnsent(ledger: SharedLedger): boolean {
    return (
      pendingSharedChangeCount([ledger.ledgerId]) > 0 ||
      hasUnpushedChanges(ledger.shareId) ||
      (ledger.kind !== 'album' && hasPendingImages(ledger.shareId))
    );
  }

  /** Sign-out: whether a joined ledger, which leaves the phone with it, has unsent entries. */
  joinedHaveUnsent(): boolean {
    return listSharedLedgers().some((ledger) => ledger.role === 'member' && this.hasUnsent(ledger));
  }

  /** Joins with an invite code and downloads the ledger. Returns its id. */
  async join(code: string): Promise<string> {
    // Before taking a seat: a ledger whose id is already one of this phone's
    // own ledgers (or another share's) is never written into.
    const preview = await previewInvite(code);
    // An album's group never writes into a ledger: the album it shows as is
    // the user's own, so one already here is simply joined again. But its id
    // is whatever its owner sent, and must not be one of this phone's
    // ledgers: nothing of a ledger may ever be taken for a group's.
    const album = preview.kind === 'album';
    if (preview.ledgerId && album) this.assertNotLedger(preview.ledgerId);
    if (preview.ledgerId && !album) this.assertJoinable(preview.ledgerId, null);
    const remote = await acceptInvite(await this.token(), code);
    if (remote.kind === 'album') return this.joinAlbum(remote);
    this.assertJoinable(remote.ledgerId, remote.id);
    // Joined again after leaving offline: the queued leave no longer applies.
    await removePendingLedgerAction(remote.id);
    const shared = fromRemote(remote, this.requireSession().userId);
    saveSharedLedger(shared);
    try {
      await this.syncLedger(await this.engineFor(shared), shared.shareId);
    } catch (error) {
      // Joined, but nothing has come down yet. The screen says so and Join
      // again retries (the Worker answers a member with the same share).
      this.retry = true;
      throw error;
    }
    return shared.ledgerId;
  }

  /** The album half of `join`: the group syncs down, and the album it shows as is made. */
  private async joinAlbum(remote: RemoteSharedLedger): Promise<string> {
    this.assertNotLedger(remote.ledgerId);
    const known = sharedLedgerFor(remote.ledgerId);
    if (known && known.shareId !== remote.id) throw new CloudSyncApiError('own_ledger', 409);
    await removePendingLedgerAction(remote.id);
    const shared = fromRemote(remote, this.requireSession().userId);
    await runExclusive(() => {
      saveSharedLedger(shared);
      ensureLocalAlbum({ ledgerId: shared.ledgerId, name: shared.name });
    });
    try {
      await this.syncLedger(await this.engineFor(shared), shared.shareId);
    } catch (error) {
      this.retry = true;
      throw error;
    }
    return shared.ledgerId;
  }

  /**
   * A shared album's id is never the id of a ledger on this phone, deleted or
   * not, nor of an album of another ledger than the main one (a member of a
   * shared ledger knows its albums' ids): a group only ever writes into the
   * album it shows as, in the main ledger.
   */
  private assertNotLedger(albumId: string): void {
    if (albumId === DEFAULT_LEDGER_ID || ledgerExists(albumId) || albumOutsideMain(albumId)) {
      throw new CloudSyncApiError('own_ledger', 409);
    }
  }

  private assertJoinable(ledgerId: string, shareId: string | null): void {
    const known = sharedLedgerFor(ledgerId);
    const conflict = known
      ? shareId !== null && known.shareId !== shareId
      : ledgerExists(ledgerId) && !getDeferredLedgerDeletes().includes(ledgerId);
    if (conflict) throw new CloudSyncApiError('own_ledger', 409);
  }

  /**
   * Deletes joined ledgers whose sharing ended while open (see `letGo`),
   * except the one still open. Run by LedgerProGuard on the main screens.
   */
  async finishDeferredDeletes(): Promise<boolean> {
    const open = getActiveLedgerId();
    const due = getDeferredLedgerDeletes().filter((id) => id !== open);
    if (!due.length) return false;
    await runExclusive(() => {
      // Joined again meanwhile: it is a shared ledger again, keep it.
      const gone = due.filter((id) => !sharedLedgerFor(id));
      for (const id of gone) deleteLedgerLocally(id);
    });
    clearDeferredLedgerDeletes(due);
    return true;
  }

  /**
   * Sign-out and account deletion: members' copies go (they are other
   * people's data), owners keep theirs as their own ledgers.
   */
  forgetAll(userId: string | undefined): void {
    this.closeAll();
    for (const ledger of listSharedLedgers()) {
      removeSharedLedger(ledger.ledgerId);
      forgetChannel(ledger.shareId);
      if (ledger.kind === 'album') releaseAlbumGroup(ledger.ledgerId);
      else if (ledger.role === 'member') deleteLedgerLocally(ledger.ledgerId);
      if (userId) deleteReplicaFiles(userId, ledger.shareId);
    }
    this.session = null;
    this.listedAt = 0;
  }
}

export const sharedLedgerSync = new SharedLedgerSync();
