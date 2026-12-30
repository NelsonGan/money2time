// Cloud Sync state for the app: who is signed in, whether this phone's data
// and the cloud copy are linked, and when syncs run.
//
// Linking happens once per sign-in on a phone (lib/linking.ts decides how).
// Once linked, syncs run on the schedule in hooks/useSyncScheduler.ts.
// Shared ledgers (services/sharedLedgerSync.ts) sync on the same schedule,
// and also for a signed-in user who is not Pro (a member). Anyone can sign
// in: the account's Pro (any of its phones) unlocks Pro on this phone too
// (services/accountPro.ts), and a live socket (services/liveSync.ts) tells
// this phone when another one changed something.

import * as Device from 'expo-device';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';

import { useApp } from '~/context/AppContext';
import { usePro } from '~/context/ProContext';
import { settingsRow } from '~/features/albums/lib/groupRows';
import { albumCoverPath } from '~/features/albums/services/albumGroupStore';
import { holdNewEntriesWhile } from '~/features/albums/services/albumGroupSync';
import { writeGroup } from '~/features/albums/services/albumGroupWrites';
import { albumNewsFor } from '~/features/albums/services/albumPushEvents';
import { ownAlbumName, writeOwnLedgerProfiles } from '~/features/sharedLedgers/lib/ledgerPeople';
import { DEFAULT_LEDGER_ID, getActiveLedgerId } from '~/lib/db/ledgerScope';
import { I18n } from '~/lib/i18n';
import { investmentsRepository } from '~/lib/repositories/investmentsRepository';
import { restoreLostTransferLines } from '~/lib/repositories/investmentTransfers';
import { ledgersRepository } from '~/lib/repositories/ledgersRepository';
import {
  clearAccountPro,
  getAccountProAnswer,
  onAccountProCheckRequested,
  setAccountPro,
  waitForAccountPro,
} from '~/services/accountPro';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { runAutoBackupIfDue, saveRestoreSafetyBackup } from '~/services/autoBackup';
import type {
  BackupData,
  BackupRestoreOptions,
  ImportResult,
} from '~/services/dataManagementService';
import { reportError } from '~/services/errorReporting';
import {
  enabledPushTopics,
  getPermissionStatus,
  requestPermissions,
  subscribePushTokenChanges,
} from '~/services/notifications';
import { runUserAssetGc } from '~/services/userAssetGc';

import { useSyncScheduler } from './hooks/useSyncScheduler';
import {
  accountCheckDue,
  PAUSED_CHECK_EVERY_MS,
  PAUSED_CHECK_MIN_GAP_MS,
  pausedCheckDue,
} from './lib/accountCheck';
import { PERSONAL_CHANNEL } from './lib/ledgerRows';
import { decideLink } from './lib/linking';
import { isOfflineMessage } from './lib/offlineError';
import { credentialsWouldBeRefused, type KnownProAnswer } from './lib/pausedCheck';
import { turnOnRefusal } from './lib/turnOnRefusal';
import {
  type AccountStatus,
  CloudSyncApiError,
  type CloudUser,
  deleteAccount as apiDeleteAccount,
  getAccountStatus,
  getSyncCredentials,
  notifyChanged,
  PERSONAL_MEDIA_PATH,
  type PurchaseAccount,
  sendAppleAuthorization,
  sendEmailCode as apiSendEmailCode,
  signInWithEmailCode,
  type SyncCredentials,
} from './services/cloudSyncApi';
import {
  clearSession,
  getLastLinkedUser,
  loadSession,
  saveSession,
  setLastLinkedUser,
  type StoredSession,
} from './services/cloudSyncSession';
import { LIVE_DEVICE_ID, startLiveSync } from './services/liveSync';
import {
  authenticateWithNativeProvider,
  type NativeProvider,
  reportSignInError,
} from './services/nativeSignIn';
import { finishPendingSignOut, unlinkAndEndSession } from './services/pendingSignOut';
import { forgetPushRegistration, syncPushRegistration } from './services/pushRegistration';
import {
  listLedgerShares,
  type SharedLedger,
  sharedLedgerFor,
  subscribeSharedLedgers,
} from './services/sharedLedgerStore';
import { sharedLedgerSync } from './services/sharedLedgerSync';
import {
  type DataSummary,
  deleteReplicaFiles,
  disableCapture,
  enableCapture,
  isCloudSyncAvailable,
  pendingChangeCount,
  pendingChannels,
  pendingSharedChangeCount,
  resetLocalSyncState,
  runExclusive,
  summarizeLocal,
  SyncEngine,
} from './services/syncEngine';

const TOKEN_REFRESH_MARGIN_MS = 24 * 60 * 60 * 1000;
/**
 * A paused phone's check made this soon before a live reconnect covers what
 * the socket missed: the return to the app that reconnected it ran one.
 */
const RECONNECT_COVERED_MS = 15_000;

export type CloudSyncStatus =
  /** A build without the native sync module. */
  | 'unavailable'
  | 'loading'
  | 'signedOut'
  /**
   * Signed in, Cloud Sync off: the user's own data does not sync until they
   * turn it on (`turnOnSync`). Shared ledgers and albums still sync.
   */
  | 'syncOff'
  /** Signed in; bringing this phone and the cloud copy together (retried while offline). */
  | 'linking'
  /** Both have data: waiting for the user to pick one. */
  | 'needsChoice'
  | 'ready'
  /** Signed in, but the account is not Pro: nothing syncs (see `linked`). */
  | 'notPro';

type SignInMethod = NativeProvider | 'email';

export interface CloudSyncChoice {
  local: DataSummary;
  cloud: DataSummary;
}

export type CloudSyncErrorKind = 'offline' | 'session_expired' | 'server' | 'unknown';

type LinkMode = 'uploaded' | 'downloaded' | 'kept_cloud' | 'kept_phone';

export interface CloudSyncContextValue {
  status: CloudSyncStatus;
  user: CloudUser | null;
  isSyncing: boolean;
  lastSyncedAt: number | null;
  lastError: CloudSyncErrorKind | null;
  choice: CloudSyncChoice | null;
  /**
   * This phone's data has been linked to the cloud copy in this sign-in. A
   * `notPro` phone that never linked has not started syncing, as opposed to
   * one whose Pro ended.
   */
  linked: boolean;
  /** The account is Pro, but this phone is past the 5 phones its Pro reaches. */
  phoneLimited: boolean;
  signInWithNative: (provider: NativeProvider) => Promise<'ok' | 'cancelled'>;
  sendEmailCode: (email: string, captchaToken?: string) => Promise<void>;
  verifyEmailCode: (email: string, code: string) => Promise<void>;
  resolveChoice: (keep: 'cloud' | 'phone') => Promise<void>;
  /**
   * Turns Cloud Sync on after a sign-in left it off: links this phone and the
   * cloud copy. `needsPro` when Get Pro is what is missing: it stays off. A
   * phone with its own purchase never gets that answer; why it was refused is
   * in `purchaseAccounts` or `lastError`.
   */
  turnOnSync: () => Promise<'started' | 'needsPro'>;
  /**
   * Turning on was refused because this phone's own purchase is linked to
   * another account, which signs in these ways. Kept until shown.
   */
  purchaseAccounts: PurchaseAccount[] | null;
  clearPurchaseAccounts: () => void;
  /** Cancel on the keep-which-data choice: stays signed in, Cloud Sync off, nothing changed. */
  cancelTurnOn: () => Promise<void>;
  syncNow: () => Promise<void>;
  /**
   * Signs out. Ledgers others shared leave the phone with it, so while one
   * still has entries that could not be sent it throws `unsent_changes`,
   * unless `force` (the user chose to sign out anyway).
   */
  signOut: (opts?: { force?: boolean }) => Promise<void>;
  deleteAccount: () => Promise<void>;
  /** Shares one of the user's ledgers (Pro, signed in). */
  shareLedger: (ledger: {
    id: string;
    name: string;
    emoji: string | null;
  }) => Promise<SharedLedger>;
  /**
   * Shares one of the user's albums (signed in; it needs no Pro): its people and split
   * bills become a group others can join.
   */
  shareAlbum: (album: { id: string; name: string }) => Promise<SharedLedger>;
  /**
   * Owner: stop sharing; members lose the ledger and its cloud database goes.
   * `whenUnreachable: 'local'` also stops it with no session or network (the
   * Worker is told after the next sign-in), as deleting the ledger needs.
   */
  stopSharingLedger: (
    ledgerId: string,
    opts?: { whenUnreachable?: 'fail' | 'local' },
  ) => Promise<void>;
  /** Member: leave; this phone's copy goes. */
  /** Leaves; throws `unsent_changes` while it holds unsent entries, unless `force`. */
  leaveLedger: (ledgerId: string, opts?: { force?: boolean }) => Promise<void>;
  /** Joins with an invite code; returns the ledger's id, now on this phone. */
  joinLedger: (code: string) => Promise<string>;
  /** The Worker session token, for the shared-ledger screens' own calls. */
  getSessionToken: () => Promise<string>;
  /** Re-reads the shared-ledger list now; ledgers no longer shared leave the phone. */
  refreshSharedLedgers: () => Promise<void>;
  restoreBackup: (backup: BackupData, options: BackupRestoreOptions) => Promise<ImportResult>;
}

const CloudSyncContext = createContext<CloudSyncContextValue | null>(null);

/**
 * Whether to show Cloud Sync and shared ledgers: the build can sync (it has
 * the native Turso module). Open to everyone since the public launch; the
 * engine runs on the same condition. Ledgers themselves are never gated.
 */
export function useCloudSyncEnabled(): boolean {
  return isCloudSyncAvailable();
}

/**
 * Whether the Settings Cloud Sync tile shows a PRO tag: syncing is
 * Pro, signing in is not. Waits for the Pro status so a Pro user never sees it.
 */
export function useCloudSyncProTag(): boolean {
  const { isPro, isStatusKnown } = usePro();
  const status = useContext(CloudSyncContext)?.status;
  return isStatusKnown && !isPro && status === 'signedOut';
}

/** The Worker refused this phone Pro: the account has none, or this phone is past its limit. */
function isNotPro(error: unknown): boolean {
  return (
    error instanceof CloudSyncApiError && (error.code === 'not_pro' || error.code === 'phone_limit')
  );
}

function isPhoneLimit(error: unknown): boolean {
  return error instanceof CloudSyncApiError && error.code === 'phone_limit';
}

function errorKind(error: unknown): CloudSyncErrorKind {
  if (error instanceof CloudSyncApiError) {
    if (error.code === 'network') return 'offline';
    if (error.code === 'unauthorized') return 'session_expired';
    return 'server';
  }
  const message = error instanceof Error ? error.message : String(error);
  // Turso's IO errors when the network is down.
  if (isOfflineMessage(message)) return 'offline';
  return 'unknown';
}

export function CloudSyncProvider({ children }: { children: React.ReactNode }) {
  // The engine runs whenever the build can sync, as the UI shows (useCloudSyncEnabled).
  const enabled = isCloudSyncAvailable();
  const { settings, refreshAll, switchLedger, syncAlbumGroups, notificationPrefs } = useApp();
  const { isPro, isStorePro, isStatusKnown } = usePro();
  const appUserId = settings?.appUserId ?? null;

  const [status, setStatus] = useState<CloudSyncStatus>(enabled ? 'loading' : 'unavailable');
  const statusRef = useRef(status);
  statusRef.current = status;
  const [user, setUser] = useState<CloudUser | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [lastError, setLastError] = useState<CloudSyncErrorKind | null>(null);
  /** The last round of shared-ledger syncs failed: shown like a failed personal sync. */
  const [sharedError, setSharedError] = useState<CloudSyncErrorKind | null>(null);
  const [choice, setChoice] = useState<CloudSyncChoice | null>(null);
  const [linked, setLinked] = useState(false);
  /** The account is Pro, but this phone is past the 5 phones its Pro reaches. */
  const [phoneLimited, setPhoneLimited] = useState(false);
  const [purchaseAccounts, setPurchaseAccounts] = useState<PurchaseAccount[] | null>(null);
  const clearPurchaseAccounts = useCallback(() => setPurchaseAccounts(null), []);
  /**
   * The user was sent to sign in to another account: Google asks which one,
   * instead of silently signing in to the remembered one again.
   */
  const chooseAccountRef = useRef(false);

  const sessionRef = useRef<StoredSession | null>(null);
  const engineRef = useRef<SyncEngine | null>(null);
  /** The engine being opened, so concurrent callers share it. */
  const openingRef = useRef<Promise<SyncEngine> | null>(null);
  /** The sign-in generation the engine being opened belongs to. */
  const openingGenerationRef = useRef(-1);
  const credentialsRef = useRef<SyncCredentials | null>(null);
  /** Bumped on every sign-out: work started before it is discarded. */
  const generationRef = useRef(0);
  /** The last sync failed; its changes may already be in the replica, so retry soon. */
  const retryRef = useRef(false);
  /** A failure streak is reported once, not on every retry. */
  const reportedRef = useRef(false);
  const sharedReportedRef = useRef(false);
  const linkingRef = useRef(false);
  /** Signing out or deleting the account: no new sync may start. */
  const closingRef = useRef(false);
  /** The latest sign-out or account deletion, which can still be refused or fail. */
  const closeWorkRef = useRef<Promise<void> | null>(null);
  /** The personal sync in flight, and whether another was asked for meanwhile. */
  const syncingRef = useRef<Promise<void> | null>(null);
  const syncAgainRef = useRef(false);
  /** Shared scope to run on the queued follow-up sync (`false`: personal only, `true`: all). */
  const syncAgainSharedRef = useRef<boolean | Set<string>>(false);
  /**
   * Whether the account has any other active phone signed in. Starts true
   * conservatively until the Worker reports `hasOtherPhones: false`; flipped
   * back to true immediately if a personal live nudge arrives (e.g. a second
   * phone signing in). Lets single-phone accounts skip no-op personal notify
   * requests.
   */
  const hasOtherPhonesRef = useRef(true);
  const accountCheckedAtRef = useRef(0);
  const accountAskRef = useRef(0);
  /**
   * The Worker's last answer about this phone's Pro in this session (an
   * account status, or a credentials request), which holds back credentials
   * requests it says would be refused (`credentialsWouldBeRefused`).
   */
  const proAnswerRef = useRef<(KnownProAnswer & { userId: string }) | null>(null);
  /** A paused check waiting for its turn (`checkWhilePaused`). */
  const pausedCheckRef = useRef<{
    timer: ReturnType<typeof setTimeout>;
    since: number;
    userId: string;
  } | null>(null);
  const appUserIdRef = useRef(appUserId);
  appUserIdRef.current = appUserId;
  const isStoreProRef = useRef(isStorePro);
  isStoreProRef.current = isStorePro;
  const isStatusKnownRef = useRef(isStatusKnown);
  isStatusKnownRef.current = isStatusKnown;
  /**
   * This install may hold a purchase of its own: RevenueCat says so, or has
   * not answered yet. Before linking, the status call cannot count one (it
   * sends no install id), so only a credentials request can.
   */
  const mayHoldPurchase = useCallback(() => isStoreProRef.current || !isStatusKnownRef.current, []);
  const refreshAllRef = useRef(refreshAll);
  refreshAllRef.current = refreshAll;
  const switchLedgerRef = useRef(switchLedger);
  switchLedgerRef.current = switchLedger;
  const syncAlbumGroupsRef = useRef(syncAlbumGroups);
  syncAlbumGroupsRef.current = syncAlbumGroups;
  /**
   * The user's own data has not come down in this session yet: the entries of
   * shared albums it lacks are not made meanwhile (`holdNewEntriesWhile`).
   */
  const ownDataBehindRef = useRef(true);
  /** Whether this launch has read who is signed in: until then, someone may be. */
  const sessionReadRef = useRef(false);
  useEffect(() => {
    // With Cloud Sync off or paused, nothing is on its way.
    holdNewEntriesWhile(() => {
      if (!sessionReadRef.current) return isCloudSyncAvailable();
      const session = sessionRef.current;
      return (
        !!session && !session.syncOff && ownDataBehindRef.current && statusRef.current !== 'notPro'
      );
    });
    // Ending, leaving or losing a shared album keeps the user's own entries
    // for the bills its last download brought.
    sharedLedgerSync.beforeAlbumRelease = (groupId) => {
      syncAlbumGroupsRef.current(groupId);
    };
    return () => {
      sharedLedgerSync.beforeAlbumRelease = null;
      holdNewEntriesWhile(null);
    };
  }, []);

  /**
   * Reloads the app after rows came from the cloud. If the ledger open on this
   * phone is gone (deleted on another phone, or not in a cloud copy just
   * taken), the default ledger opens instead. `settled` is a sync that brought
   * all there was: what is still missing its other half then is put right.
   */
  const reloadAfterApply = useCallback((settled = false) => {
    // A shared album's group may have changed: the user's own entries for its
    // bills follow before the reload reads them.
    try {
      syncAlbumGroupsRef.current();
    } catch (error) {
      console.warn('[cloudSync] could not apply shared albums', error);
    }
    if (settled) {
      try {
        investmentsRepository.reconcile();
        restoreLostTransferLines();
      } catch (error) {
        reportError(error, { scope: 'cloud_sync', stage: 'investments' });
      }
    }
    const open = getActiveLedgerId();
    if (open !== DEFAULT_LEDGER_ID && !ledgersRepository.getById(open)) {
      switchLedgerRef.current(DEFAULT_LEDGER_ID);
    } else {
      refreshAllRef.current();
    }
  }, []);

  /** Makes the shared albums' entries that waited for the user's own data. */
  const applyHeldEntries = useCallback(() => {
    try {
      if (syncAlbumGroupsRef.current()) refreshAllRef.current();
    } catch (error) {
      console.warn('[cloudSync] could not apply shared albums', error);
    }
  }, []);
  // Signed out, paused, or turned off while linking: they wait for nothing any more.
  useEffect(() => {
    if (status === 'signedOut' || status === 'notPro' || status === 'syncOff') applyHeldEntries();
  }, [applyHeldEntries, status]);

  // This account's name and photo in each of its shared ledgers, so the
  // others see who added an entry. Written again when the list or the
  // Settings profile changes; unchanged rows are left alone, so nothing
  // syncs for nothing.
  // Ledgers only: a shared album's people are its group's members, by name.
  const sharedLedgerList = React.useSyncExternalStore(subscribeSharedLedgers, listLedgerShares);
  const profileName = settings?.profileName ?? null;
  const profileAvatarUri = settings?.profileAvatarUri ?? null;
  const signedInUserId = user?.id ?? null;
  useEffect(() => {
    if (!signedInUserId || !sharedLedgerList.length) return;
    try {
      writeOwnLedgerProfiles(sharedLedgerList, signedInUserId);
    } catch (error) {
      console.warn('[cloudSync] could not write ledger profiles', error);
    }
  }, [sharedLedgerList, signedInUserId, profileName, profileAvatarUri]);

  const sessionToken = useCallback(async () => {
    const token = sessionRef.current?.token;
    if (!token) throw new CloudSyncApiError('unauthorized', 401);
    return token;
  }, []);

  /**
   * Tells the other phones that `channel` changed. Best effort. `pro`: this
   * phone's own Pro began, so the user's paused phones ask again. Single-phone
   * accounts skip personal `data` nudges because no other phone is signed in
   * (shared ledgers and shared albums always notify for members and the web).
   * `unchanged`: a shared sync that sent nothing; a group's entries the Worker
   * did not take before (a failed notify) are named again, at most a minute
   * apart, and nobody's phone is nudged.
   */
  const announce = useCallback((channel: string, reason?: 'pro' | 'unchanged') => {
    const token = sessionRef.current?.token;
    if (!token) return;
    if (channel === PERSONAL_CHANNEL && reason !== 'pro' && !hasOtherPhonesRef.current) return;
    void (async () => {
      // A group's change names this phone's new bills and payments, which
      // the Worker pushes to the people on them (albumPushEvents.ts).
      const unchanged = reason === 'unchanged';
      const news =
        channel === PERSONAL_CHANNEL
          ? null
          : await albumNewsFor(channel, Date.now(), unchanged).catch(() => null);
      if (unchanged && !news) return;
      const { retry } = await notifyChanged(
        token,
        channel,
        LIVE_DEVICE_ID,
        reason === 'pro' ? 'pro' : undefined,
        { events: news?.ids, unchanged },
      );
      await news?.done(retry);
    })().catch(() => undefined);
  }, []);
  const announceRef = useRef(announce);
  announceRef.current = announce;

  /**
   * Keeps the Worker's answer about this phone's Pro. When this phone's own
   * purchase turned a "not Pro" into Pro (bought or restored here, or linked
   * with a purchase), the account's paused phones hear it at once over the
   * live socket rather than at their next check.
   */
  const rememberProAnswer = useCallback((userId: string, answer: AccountStatus) => {
    const previous = proAnswerRef.current?.userId === userId ? proAnswerRef.current : null;
    proAnswerRef.current = { ...answer, at: Date.now(), userId };
    if (previous && !previous.isPro && answer.isPro && isStoreProRef.current) {
      announceRef.current(PERSONAL_CHANNEL, 'pro');
    }
  }, []);

  /**
   * Asks the Worker whether the account is Pro (any of its phones), and links
   * this install if it is Pro itself. The answer makes this phone Pro too,
   * but only once its data is linked to the account: a phone that just signed
   * in, or is waiting on the keep-which-data choice, is not Pro through it.
   * Sharing a sign-in to share Pro would mean sharing one's money data.
   * A failed read keeps the last answer (offline keeps Pro for a while), and
   * is asked again on the next event or the next routine check: with a sync,
   * 30 minutes after the last answer, or a day for a linked phone with its
   * own purchase, which is Pro whatever the account says
   * (`accountCheckDue`). Returns the Worker's answer when this call got one.
   */
  const refreshAccountPro = useCallback(
    async (force = false): Promise<AccountStatus | null> => {
      const session = sessionRef.current;
      if (!session) return null;
      const ownPurchase = session.linked && isStoreProRef.current;
      if (!force && !accountCheckDue(Date.now(), accountCheckedAtRef.current, ownPurchase)) {
        return null;
      }
      accountCheckedAtRef.current = Date.now();
      const asked = ++accountAskRef.current;
      try {
        // The install is linked to the account only once its data is: a Pro
        // phone signing in to someone else's account and backing out lends it
        // nothing.
        const answer = await getAccountStatus(
          session.token,
          session.linked ? appUserIdRef.current : null,
          isStatusKnownRef.current ? isStoreProRef.current : undefined,
        );
        const current = sessionRef.current;
        // Signed out meanwhile, or a newer answer is on its way.
        if (current?.user.id !== session.user.id || asked !== accountAskRef.current) return null;
        if (typeof answer.hasOtherPhones === 'boolean') {
          hasOtherPhonesRef.current = answer.hasOtherPhones;
        }
        rememberProAnswer(session.user.id, answer);
        setAccountPro(session.user.id, answer.isPro && current.linked);
        setPhoneLimited(answer.limited);
        return answer;
      } catch {
        // Offline, or a Worker without the route: the last answer stands.
        return null;
      }
    },
    [rememberProAnswer],
  );

  const refreshAccountProRef = useRef(refreshAccountPro);
  refreshAccountProRef.current = refreshAccountPro;

  // A Worker refused this phone's Pro while the app counts it as Pro (the
  // receipt scanner): the account's answer may be out of date, so ask now.
  useEffect(
    () =>
      onAccountProCheckRequested(() => {
        void refreshAccountProRef.current(true);
      }),
    [],
  );

  /** Points the shared-ledger side at the session (or at none). */
  const bindShared = useCallback(
    (session: StoredSession | null) => {
      sharedLedgerSync.configure(
        session
          ? {
              userId: session.user.id,
              getSessionToken: sessionToken,
              deviceName: deviceName(),
              liveDeviceId: LIVE_DEVICE_ID,
              personalInactive: () =>
                statusRef.current === 'notPro' && sessionRef.current?.linked !== true,
              announce: (shareId, unchanged) =>
                announceRef.current(shareId, unchanged ? 'unchanged' : undefined),
            }
          : null,
      );
    },
    [sessionToken],
  );

  const fetchCredentials = useCallback(async (): Promise<SyncCredentials> => {
    const current = credentialsRef.current;
    if (current && current.expiresAt - Date.now() > TOKEN_REFRESH_MARGIN_MS) return current;
    const id = appUserIdRef.current;
    if (!id) throw new Error('no_app_user_id');
    const session = sessionRef.current;
    if (!session) throw new CloudSyncApiError('unauthorized', 401);
    // Every path that asks (a sync, linking, a live nudge, a launch) stops
    // here while the last answer says the Worker would refuse: its refusal
    // costs a request and tells nothing new. The paused checks ask the status.
    const known = proAnswerRef.current?.userId === session.user.id ? proAnswerRef.current : null;
    if (credentialsWouldBeRefused(known, Date.now(), session.linked, mayHoldPurchase())) {
      throw new CloudSyncApiError(known?.limited ? 'phone_limit' : 'not_pro', 403);
    }
    try {
      const next = await getSyncCredentials(
        session.token,
        id,
        isStatusKnownRef.current ? isStoreProRef.current : undefined,
      );
      if (sessionRef.current?.user.id === session.user.id) {
        if (typeof next.hasOtherPhones === 'boolean') {
          hasOtherPhonesRef.current = next.hasOtherPhones;
        }
        rememberProAnswer(session.user.id, { isPro: true, limited: false });
      }
      credentialsRef.current = next;
      return next;
    } catch (error) {
      // The Worker refuses credentials with the same check as the account
      // status (`checkInPhone`), so the refusal is a fresh answer: kept like
      // one, so nothing asks again before a check says Pro, and the next
      // launch asks the status first instead of being refused again.
      if (isNotPro(error) && sessionRef.current?.user.id === session.user.id) {
        accountCheckedAtRef.current = Date.now();
        rememberProAnswer(session.user.id, { isPro: false, limited: isPhoneLimit(error) });
        setAccountPro(session.user.id, false);
      }
      throw error;
    }
  }, [mayHoldPurchase, rememberProAnswer]);

  const closeEngine = useCallback(() => {
    engineRef.current?.close();
    engineRef.current = null;
    credentialsRef.current = null;
  }, []);

  /**
   * Drops the session but keeps this phone's data. A deliberate sign-out also
   * lets go of shared ledgers (a member's copies are deleted), the sync
   * bookkeeping and the account's Pro. An expired session keeps all three:
   * edits made meanwhile stay queued, Pro stays for its offline grace, and
   * signing in again to the same account carries on without relinking.
   */
  const forgetSession = useCallback(
    async (opts: { deleteReplica: boolean }) => {
      generationRef.current += 1;
      const userId = sessionRef.current?.user.id;
      sessionRef.current = null;
      // Between replica operations, so no engine is closed mid-sync.
      await runExclusive(() => {
        if (opts.deleteReplica) sharedLedgerSync.forgetAll(userId);
        bindShared(null);
        closeEngine();
        if (opts.deleteReplica) {
          resetLocalSyncState();
          if (userId) deleteReplicaFiles(userId);
        }
      });
      retryRef.current = false;
      reportedRef.current = false;
      hasOtherPhonesRef.current = true;
      setPurchaseAccounts(null);
      accountCheckedAtRef.current = 0;
      proAnswerRef.current = null;
      if (pausedCheckRef.current) clearTimeout(pausedCheckRef.current.timer);
      pausedCheckRef.current = null;
      if (opts.deleteReplica) {
        // The account's Pro was this account's; the phone keeps its own.
        clearAccountPro();
        await setLastLinkedUser(null);
      }
      await clearSession();
      // The Worker dropped this install's push token with the sign-out.
      await forgetPushRegistration().catch(() => undefined);
      setUser(null);
      setLinked(false);
      setPhoneLimited(false);
      setChoice(null);
      setLastSyncedAt(null);
      setLastError(null);
      setSharedError(null);
      setStatus('signedOut');
      if (opts.deleteReplica) reloadAfterApply();
    },
    [bindShared, closeEngine, reloadAfterApply],
  );

  /** Reports a failure once per streak (`streak`: the personal sync's, or the shared ledgers'). */
  const report = useCallback(
    (error: unknown, stage: string, kind: CloudSyncErrorKind, streak = reportedRef) => {
      if (kind === 'offline' || streak.current) return;
      streak.current = true;
      void trackEvent(AnalyticsEvents.CLOUD_SYNC_FAILED, { stage, error_kind: kind });
      reportError(error, { scope: 'cloud_sync', stage });
    },
    [],
  );

  const handleError = useCallback(
    async (error: unknown, stage: string, generation: number) => {
      if (generation !== generationRef.current) return;
      if (isNotPro(error)) {
        closeEngine();
        setPhoneLimited(isPhoneLimit(error));
        setStatus('notPro');
        return;
      }
      const kind = errorKind(error);
      if (kind === 'session_expired') {
        await forgetSession({ deleteReplica: false });
        setLastError(kind);
        return;
      }
      setLastError(kind);
      // At launch the status waits for the first sync, so a failure still
      // shows the signed-in screen with its error.
      setStatus((current) => (current === 'loading' ? 'ready' : current));
      report(error, stage, kind);
    },
    [closeEngine, forgetSession, report],
  );

  const openEngine = useCallback((): Promise<SyncEngine> => {
    const session = sessionRef.current;
    if (!session) return Promise.reject(new CloudSyncApiError('unauthorized', 401));
    if (engineRef.current?.userId === session.user.id) return Promise.resolve(engineRef.current);
    // An opening from before a sign-out belongs to that session: never reuse it.
    if (openingRef.current && openingGenerationRef.current === generationRef.current) {
      return openingRef.current;
    }
    closeEngine();
    const generation = generationRef.current;
    const opening = (async () => {
      const credentials = await fetchCredentials();
      const engine = new SyncEngine({
        userId: session.user.id,
        channel: PERSONAL_CHANNEL,
        url: credentials.url,
        getTursoToken: async () => (await fetchCredentials()).authToken,
        getSessionToken: sessionToken,
        mediaPath: PERSONAL_MEDIA_PATH,
        beforeLedgerRemovals: async () => {
          await sharedLedgerSync.refreshList(true, { letGo: false });
        },
        deviceName: deviceName(),
      });
      await engine.open();
      if (generation !== generationRef.current) {
        engine.close();
        throw new Error('signed_out');
      }
      engineRef.current = engine;
      return engine;
    })().finally(() => {
      if (openingRef.current === opening) openingRef.current = null;
    });
    openingRef.current = opening;
    openingGenerationRef.current = generation;
    return opening;
  }, [closeEngine, fetchCredentials, sessionToken]);

  /** Syncs the shared ledgers (all, or specific `channels`). A failure shows until a round succeeds. */
  const runSharedSync = useCallback(
    async (opts: { forceList?: boolean; channels?: readonly string[] } = {}) => {
      if (!sessionRef.current || closingRef.current) return;
      const generation = generationRef.current;
      let failure: unknown = null;
      try {
        const outcome = await sharedLedgerSync.syncAll(opts);
        if (generation !== generationRef.current) return;
        if (outcome.appliedRows > 0 || outcome.removedLedgers > 0) {
          reloadAfterApply(!outcome.error);
        }
        failure = outcome.error;
      } catch (error) {
        if (generation !== generationRef.current) return;
        if (errorKind(error) === 'session_expired') {
          await forgetSession({ deleteReplica: false });
          setLastError('session_expired');
          return;
        }
        failure = error;
      }
      if (failure === null) {
        sharedReportedRef.current = false;
        setSharedError(null);
        return;
      }
      const kind = errorKind(failure);
      setSharedError(kind);
      report(failure, 'shared_sync', kind, sharedReportedRef);
    },
    [forgetSession, reloadAfterApply, report],
  );

  const runSyncOnce = useCallback(
    async (shared: boolean | readonly string[] = true) => {
      if (closingRef.current) return;
      if (!sessionRef.current?.linked) {
        if (shared === true) await runSharedSync();
        else if (Array.isArray(shared) && shared.length) {
          await runSharedSync({ channels: shared });
        }
        return;
      }
      const generation = generationRef.current;
      setIsSyncing(true);
      try {
        void refreshAccountPro();
        // Which ledgers are shared decides where rows go, so learn of a ledger
        // shared from another phone before its rows leave the user's own copy.
        // A failed read is retried later, but a rejected session is not: the
        // account may have been deleted on another phone, while the cached
        // Turso token would keep syncing for days.
        const removed = await sharedLedgerSync.refreshList().catch((error: unknown) => {
          if (errorKind(error) === 'session_expired') throw error;
          return 0;
        });
        if (removed > 0) reloadAfterApply();
        const engine = await openEngine();
        const outcome = await engine.syncNow();
        if (generation !== generationRef.current) return;
        const caughtUp = ownDataBehindRef.current;
        ownDataBehindRef.current = false;
        if (outcome.pushed) announce(PERSONAL_CHANNEL);
        setStatus('ready');
        setPhoneLimited(false);
        setLastSyncedAt(Date.now());
        // No image sweep here: a photo just picked in an editor is not in a
        // row yet, and the sweep would delete it.
        if (outcome.appliedRows > 0) reloadAfterApply(!outcome.applyError);
        else if (caughtUp) applyHeldEntries();
        if (outcome.applyError) {
          // A pulled row could not be written: it is retried, and shown until it is.
          retryRef.current = true;
          await handleError(outcome.applyError, 'apply', generation);
        } else {
          retryRef.current = false;
          reportedRef.current = false;
          setLastError(null);
        }
      } catch (error) {
        retryRef.current = true;
        await handleError(error, 'sync', generation);
      } finally {
        setIsSyncing(false);
      }
      if (shared === true) await runSharedSync();
      else if (Array.isArray(shared) && shared.length) {
        await runSharedSync({ channels: shared });
      }
    },
    [
      announce,
      applyHeldEntries,
      handleError,
      openEngine,
      refreshAccountPro,
      reloadAfterApply,
      runSharedSync,
    ],
  );

  /**
   * One personal sync at a time. A call while one runs (an edit, a live
   * nudge) is not dropped: one more sync follows, which picks up everything
   * asked for meanwhile (merging any requested shared-channel scopes).
   */
  const runSync = useCallback(
    (opts: { shared?: boolean | readonly string[] } = {}): Promise<void> => {
      const requested = opts.shared ?? true;
      if (syncingRef.current) {
        if (!syncAgainRef.current) {
          syncAgainRef.current = true;
          syncAgainSharedRef.current =
            typeof requested === 'boolean' ? requested : new Set(requested);
        } else if (syncAgainSharedRef.current !== true) {
          if (requested === true) {
            syncAgainSharedRef.current = true;
          } else if (Array.isArray(requested)) {
            if (syncAgainSharedRef.current === false) {
              syncAgainSharedRef.current = new Set(requested);
            } else {
              for (const id of requested) syncAgainSharedRef.current.add(id);
            }
          }
        }
        return syncingRef.current;
      }
      const run = (async () => {
        try {
          let nextShared: boolean | readonly string[] = requested;
          for (;;) {
            syncAgainRef.current = false;
            syncAgainSharedRef.current = false;
            await runSyncOnce(nextShared);
            if (!syncAgainRef.current || closingRef.current) break;
            const queued = syncAgainSharedRef.current;
            nextShared = typeof queued === 'boolean' ? queued : [...queued];
          }
        } finally {
          // In the same tick as the last check, so no request falls between.
          syncingRef.current = null;
          syncAgainRef.current = false;
          syncAgainSharedRef.current = false;
        }
      })();
      syncingRef.current = run;
      return run;
    },
    [runSyncOnce],
  );

  const markLinked = useCallback(async (mode: LinkMode) => {
    const session = sessionRef.current;
    if (!session) return;
    const next = { ...session, linked: true };
    sessionRef.current = next;
    await saveSession(next);
    await setLastLinkedUser(session.user.id);
    setLinked(true);
    setChoice(null);
    setLastError(null);
    setStatus('ready');
    setPhoneLimited(false);
    setLastSyncedAt(Date.now());
    void trackEvent(AnalyticsEvents.CLOUD_SYNC_ENABLED, { mode });
    // This phone's data replaced the cloud copy: the other phones take it now.
    if (mode === 'uploaded' || mode === 'kept_phone') announceRef.current(PERSONAL_CHANNEL);
    // Linked: the account's Pro now counts on this phone too.
    void refreshAccountProRef.current(true);
  }, []);

  /** Replaces this phone's data with the cloud copy and finishes linking. */
  const adoptCloudCopy = useCallback(
    async (engine: SyncEngine, mode: 'downloaded' | 'kept_cloud') => {
      await engine.replaceLocalWithCloud();
      ownDataBehindRef.current = false;
      reloadAfterApply();
      runUserAssetGc();
      await markLinked(mode);
      void runSync();
    },
    [markLinked, reloadAfterApply, runSync],
  );

  /** Signed in with Cloud Sync off (a fresh sign-in, or turning on without Pro). */
  const keepSyncOff = useCallback(async (session: StoredSession) => {
    const next: StoredSession = { ...session, linked: false, syncOff: true };
    sessionRef.current = next;
    await saveSession(next);
    setLinked(false);
    setPhoneLimited(false);
    setStatus('syncOff');
  }, []);

  /**
   * Brings this phone and the cloud copy together after a sign-in. `asked`:
   * the caller has just asked the account status (even if it got no answer),
   * so it is not asked twice. Returns whether Get Pro is what is missing.
   */
  const link = useCallback(
    async (asked?: { answer: AccountStatus | null }): Promise<boolean> => {
      if (linkingRef.current) return false;
      linkingRef.current = true;
      const generation = generationRef.current;
      setStatus('linking');
      // A retry after going offline is setting up again, not offline.
      setLastError(null);
      setPurchaseAccounts(null);
      try {
        // A free account stops at notPro without a credentials request:
        // `fetchCredentials` holds back the one this answer says is refused.
        if (!asked) await refreshAccountPro(true);
        const engine = await openEngine();
        await engine.pullLatest();
        const cloud = await engine.summarizeCloud();
        const local = summarizeLocal();
        if (generation !== generationRef.current) return false;
        const decision = decideLink(cloud, local);
        if (decision === 'upload') {
          await engine.uploadAllReplacingCloud();
          ownDataBehindRef.current = false;
          applyHeldEntries();
          await markLinked('uploaded');
        } else if (decision === 'download') {
          await adoptCloudCopy(engine, 'downloaded');
        } else {
          setChoice({ local, cloud });
          setStatus('needsChoice');
        }
        return false;
      } catch (error) {
        if (generation !== generationRef.current) return false;
        if (isNotPro(error)) {
          closeEngine();
          const session = sessionRef.current;
          const accounts = error instanceof CloudSyncApiError ? error.purchaseAccounts : undefined;
          const refusal = turnOnRefusal({
            purchaseAccounts: accounts,
            phoneLimited: isPhoneLimit(error),
            storePro: isStoreProRef.current,
            storeKnown: isStatusKnownRef.current,
          });
          if (session && !session.linked && refusal !== 'limited') {
            // Never synced and no Pro: Cloud Sync is simply off, not paused.
            await keepSyncOff(session);
            if (refusal === 'elsewhere' && accounts) {
              chooseAccountRef.current = accounts.includes('google');
              setPurchaseAccounts(accounts);
            } else if (refusal === 'error') {
              setLastError('unknown');
            }
            return refusal === 'needsPro';
          }
          setPhoneLimited(isPhoneLimit(error));
          setStatus('notPro');
          return false;
        }
        const kind = errorKind(error);
        if (kind === 'offline') {
          // Keep the sign-in: linking starts again once the phone is online.
          closeEngine();
          setLastError(kind);
          return false;
        }
        report(error, 'link', kind);
        const session = sessionRef.current;
        if (kind === 'session_expired' || !session) {
          // Start over from the sign-in screen, with the reason shown there.
          await forgetSession({ deleteReplica: true });
        } else {
          // Stay signed in with Cloud Sync off; turning it on tries again.
          closeEngine();
          await keepSyncOff(session);
        }
        setLastError(kind);
        return false;
      } finally {
        linkingRef.current = false;
      }
    },
    [
      adoptCloudCopy,
      applyHeldEntries,
      closeEngine,
      forgetSession,
      keepSyncOff,
      markLinked,
      openEngine,
      refreshAccountPro,
      report,
    ],
  );

  const resolveChoice = useCallback(
    async (keep: 'cloud' | 'phone') => {
      const generation = generationRef.current;
      // The choice screen stays up (with its own progress) so a failure can
      // be shown on it.
      try {
        const engine = await openEngine();
        if (keep === 'cloud') {
          // A copy of this phone's data first, so it can be restored later.
          const backup = await runAutoBackupIfDue({ force: true });
          if (!backup.written.length) throw new Error('backup_failed');
          await adoptCloudCopy(engine, 'kept_cloud');
        } else {
          await engine.uploadAllReplacingCloud();
          ownDataBehindRef.current = false;
          applyHeldEntries();
          await markLinked('kept_phone');
        }
      } catch (error) {
        await handleError(error, 'choice', generation);
        throw error;
      }
    },
    [adoptCloudCopy, applyHeldEntries, handleError, markLinked, openEngine],
  );

  const completeSignIn = useCallback(
    async (token: string, signedIn: CloudUser, method: SignInMethod) => {
      // An earlier sign-out that could not unlink this phone does so first,
      // whichever account this is: then linking below starts from a clean slate.
      await finishPendingSignOut();
      // Signing in again to the account this phone was linked to when its
      // session expired carries on: its queued edits and sync bookkeeping are
      // still here. Anyone else (or after a sign-out) links afresh.
      const resume = (await getLastLinkedUser()) === signedIn.id;
      if (!resume) {
        resetLocalSyncState();
        await setLastLinkedUser(null);
      }
      closingRef.current = false;
      chooseAccountRef.current = false;
      retryRef.current = false;
      reportedRef.current = false;
      hasOtherPhonesRef.current = true;
      // Another account's Pro does not carry over.
      if (getAccountProAnswer()?.userId !== signedIn.id) clearAccountPro();
      accountCheckedAtRef.current = 0;
      proAnswerRef.current = null;
      // A fresh sign-in leaves Cloud Sync off until the user turns it on.
      // Signing in again after the session expired carries on syncing.
      const session: StoredSession = resume
        ? { token, user: signedIn, linked: true }
        : { token, user: signedIn, linked: false, syncOff: true };
      ownDataBehindRef.current = true;
      sessionReadRef.current = true;
      sessionRef.current = session;
      bindShared(session);
      await saveSession(session);
      setUser(signedIn);
      setLastError(null);
      void trackEvent(AnalyticsEvents.CLOUD_SYNC_SIGNED_IN, { method });
      // Which ledgers are shared decides what linking compares and replaces.
      // Ledgers this account no longer shares (stopped on another phone, or
      // shared by an account since deleted) are let go first, so an owner's
      // ledger goes into their own copy with the rest of their data.
      await sharedLedgerSync.refreshList(true, { notice: false }).catch(() => 0);
      if (resume) {
        setLinked(true);
        enableCapture();
        setStatus('loading');
        void refreshAccountPro(true);
        await runSync();
      } else {
        setLinked(false);
        setStatus('syncOff');
      }
      // Shared ledgers this account already belongs to come down too.
      void runSharedSync({ forceList: true });
    },
    [bindShared, refreshAccountPro, runSharedSync, runSync],
  );

  const turnOnSync = useCallback(async (): Promise<'started' | 'needsPro'> => {
    const session = sessionRef.current;
    // Signing out: there is nothing to turn on any more.
    if (!session?.syncOff || closingRef.current) return 'started';
    // The account's Pro (any of its phones) first, so a free account goes to
    // Get Pro without a setting-up screen. This install's own purchase only
    // counts once linking asks for credentials (`mayHoldPurchase`).
    const answer = await refreshAccountPro(true);
    if (sessionRef.current?.user.id !== session.user.id || closingRef.current) return 'started';
    if (answer && !answer.isPro && !mayHoldPurchase()) return 'needsPro';
    const next: StoredSession = { ...session, syncOff: false };
    sessionRef.current = next;
    await saveSession(next);
    return (await link({ answer })) ? 'needsPro' : 'started';
  }, [link, mayHoldPurchase, refreshAccountPro]);

  const cancelTurnOn = useCallback(async () => {
    const session = sessionRef.current;
    if (!session || session.linked) return;
    await runExclusive(closeEngine);
    setChoice(null);
    setLastError(null);
    await keepSyncOff(session);
  }, [closeEngine, keepSyncOff]);

  const signInWithNative = useCallback(
    async (provider: NativeProvider): Promise<'ok' | 'cancelled'> => {
      const outcome = await authenticateWithNativeProvider(
        provider,
        {},
        { chooseAccount: chooseAccountRef.current },
      );
      if (!outcome.ok) return 'cancelled';
      if (outcome.authorizationCode) {
        // Apple only, best effort: without it, deleting the account cannot
        // revoke Apple's tokens.
        void sendAppleAuthorization(outcome.signedIn.token, outcome.authorizationCode).catch(
          () => undefined,
        );
      }
      try {
        await completeSignIn(outcome.signedIn.token, outcome.signedIn.user, provider);
      } catch (error) {
        reportSignInError(error, { stage: 'complete_sign_in', provider });
        throw error;
      }
      return 'ok';
    },
    [completeSignIn],
  );

  const sendEmailCode = useCallback(async (email: string, captchaToken?: string) => {
    try {
      await apiSendEmailCode(email.trim().toLowerCase(), captchaToken);
    } catch (error) {
      reportSignInError(error, { stage: 'send_email_code', provider: 'email' });
      throw error;
    }
  }, []);

  const verifyEmailCode = useCallback(
    async (email: string, code: string) => {
      let signedIn: Awaited<ReturnType<typeof signInWithEmailCode>>;
      try {
        signedIn = await signInWithEmailCode(email.trim().toLowerCase(), code.trim());
      } catch (error) {
        reportSignInError(error, { stage: 'verify_email_code', provider: 'email' });
        throw error;
      }
      try {
        await completeSignIn(signedIn.token, signedIn.user, 'email');
      } catch (error) {
        reportSignInError(error, { stage: 'complete_sign_in', provider: 'email' });
        throw error;
      }
    },
    [completeSignIn],
  );

  const syncNow = useCallback(async () => {
    const session = sessionRef.current;
    if (!session) return;
    // Pro may have been restored since the last answer, here or on another phone.
    if (status === 'notPro') {
      credentialsRef.current = null;
      const kept = proAnswerRef.current?.userId === session.user.id ? proAnswerRef.current : null;
      // A Pro answer from the check that has just resumed it (whose Pro
      // turning on calls this again) is not asked twice.
      const answer =
        kept?.isPro && !pausedCheckDue(Date.now(), accountCheckedAtRef.current)
          ? kept
          : await refreshAccountPro(true);
      // Stay paused until the next check when the answer says the
      // credentials would be refused.
      const known = proAnswerRef.current?.userId === session.user.id ? proAnswerRef.current : null;
      if (credentialsWouldBeRefused(known, Date.now(), session.linked, mayHoldPurchase())) return;
      if (session.linked) await runSync();
      else await link({ answer });
      return;
    }
    if (session.linked) await runSync();
    else await link();
  }, [link, mayHoldPurchase, refreshAccountPro, runSync, status]);
  const syncNowRef = useRef(syncNow);
  syncNowRef.current = syncNow;

  /**
   * A paused phone asks whether Pro is back (`syncNow` asks the account
   * status first), at most once per `PAUSED_CHECK_MIN_GAP_MS` unless
   * `always`: a return to the app, the 15-minute check and a live nudge can
   * all come at once. `later`: one asked too soon runs when the gap is up
   * instead of being dropped (a `pro` nudge, a missed nudge, a purchase the
   * Worker has not seen yet), unless a check made after `since` (when it was
   * asked for; default now) has covered it meanwhile.
   */
  const checkWhilePaused = useCallback(
    (opts: { always?: boolean; later?: boolean; since?: number } = {}) => {
      const session = sessionRef.current;
      if (!session) return;
      const now = Date.now();
      const checkedAt = accountCheckedAtRef.current;
      if (opts.always || pausedCheckDue(now, checkedAt)) {
        void syncNowRef.current();
        return;
      }
      const since = opts.since ?? now;
      if (!opts.later || checkedAt >= since) return;
      const pending = pausedCheckRef.current;
      if (pending?.userId === session.user.id) {
        pending.since = Math.max(pending.since, since);
        return;
      }
      if (pending) clearTimeout(pending.timer);
      const entry = {
        since,
        userId: session.user.id,
        timer: setTimeout(
          () => {
            if (pausedCheckRef.current !== entry) return;
            pausedCheckRef.current = null;
            if (statusRef.current !== 'notPro' || sessionRef.current?.user.id !== entry.userId) {
              return;
            }
            // A return to the app or the 15-minute check ran meanwhile.
            if (accountCheckedAtRef.current >= entry.since) return;
            checkWhilePaused({ always: true });
          },
          Math.max(0, checkedAt + PAUSED_CHECK_MIN_GAP_MS - now),
        ),
      };
      pausedCheckRef.current = entry;
    },
    [],
  );
  useEffect(
    () => () => {
      if (pausedCheckRef.current) clearTimeout(pausedCheckRef.current.timer);
    },
    [],
  );

  const runSignOut = useCallback(
    async (opts: { force?: boolean } = {}) => {
      const wasLinked = sessionRef.current?.linked ?? false;
      // Let work in flight finish, then push what is waiting, before the
      // replica is closed and deleted. No scheduled sync starts meanwhile.
      closingRef.current = true;
      await syncingRef.current?.catch(() => undefined);
      const engine = engineRef.current;
      if (engine) {
        await engine.waitIdle();
        // Only once linked: Cancel on the keep-which-data choice signs out too,
        // and must leave the cloud copy as it is.
        if (wasLinked && pendingChangeCount() > 0) await engine.syncNow().catch(() => undefined);
      }
      await sharedLedgerSync.waitIdle();
      // A failed sync may have left changes in a replica, out of the outbox.
      await sharedLedgerSync.syncAll().catch(() => undefined);
      if (!opts.force && sharedLedgerSync.joinedHaveUnsent()) {
        closingRef.current = false;
        throw new CloudSyncApiError('unsent_changes', 0);
      }
      const token = sessionRef.current?.token;
      // This phone no longer makes the account Pro (before the session goes);
      // offline, that is retried later and the user is signed out here anyway.
      if (token) await unlinkAndEndSession(token, appUserIdRef.current);
      try {
        await forgetSession({ deleteReplica: true });
      } finally {
        closingRef.current = false;
      }
      if (wasLinked) void trackEvent(AnalyticsEvents.CLOUD_SYNC_SIGNED_OUT);
    },
    [forgetSession],
  );

  const signOut = useCallback(
    (opts?: { force?: boolean }) => (closeWorkRef.current = runSignOut(opts)),
    [runSignOut],
  );

  const runDeleteAccount = useCallback(async () => {
    const token = await sessionToken();
    // Nothing may start while the account goes: a list read in flight would
    // otherwise write the deleted account's shared ledgers back afterwards.
    closingRef.current = true;
    try {
      await syncingRef.current?.catch(() => undefined);
      await engineRef.current?.waitIdle();
      await sharedLedgerSync.waitIdle();
      // Members' latest entries first: the shared databases go with the account.
      await sharedLedgerSync.takeLatestOfOwned();
      await apiDeleteAccount(token);
    } catch (error) {
      closingRef.current = false;
      throw error;
    }
    try {
      await forgetSession({ deleteReplica: true });
    } finally {
      closingRef.current = false;
    }
    void trackEvent(AnalyticsEvents.CLOUD_SYNC_ACCOUNT_DELETED);
  }, [forgetSession, sessionToken]);
  const deleteAccount = useCallback(
    () => (closeWorkRef.current = runDeleteAccount()),
    [runDeleteAccount],
  );

  // Restore the session at launch; stop capturing changes on a build that cannot sync.
  useEffect(() => {
    if (!enabled) {
      closeEngine();
      disableCapture();
      setStatus('unavailable');
      return;
    }
    if (!appUserId) return;
    let cancelled = false;
    void (async () => {
      void finishPendingSignOut();
      const session = await loadSession();
      // The answer kept from the last run decides what this launch asks.
      await waitForAccountPro();
      if (cancelled) return;
      sessionRef.current = session;
      sessionReadRef.current = true;
      bindShared(session);
      if (!session) {
        // An answer kept for an expired session of the account this phone
        // was linked to stays for its grace; any other is stale.
        const answer = getAccountProAnswer();
        if (answer && answer.userId !== (await getLastLinkedUser())) clearAccountPro();
        setStatus('signedOut');
        return;
      }
      if (getAccountProAnswer() && getAccountProAnswer()?.userId !== session.user.id) {
        clearAccountPro();
      }
      // Settings offers Sign out and Delete account from here on, while the
      // status still loads. Launch waits for one to end before it goes on:
      // done, there is nothing left to start; cancelled or failed, it carries on.
      const stillSignedIn = async () => {
        await closeWorkRef.current?.catch(() => undefined);
        return !cancelled && sessionRef.current === session;
      };
      if (session.linked) void setLastLinkedUser(session.user.id);
      setUser(session.user);
      setLinked(session.linked);
      // Signed in with Cloud Sync off: only shared ledgers and albums sync.
      if (session.syncOff) {
        setStatus('syncOff');
        await sharedLedgerSync.refreshList(true).catch(() => 0);
        void runSharedSync({ forceList: true });
        return;
      }
      // Not linked: the app closed during linking, or a session from before
      // sign-in left Cloud Sync off. Start linking again (it asks the account
      // status, and leaves Cloud Sync off without Pro).
      if (!session.linked) {
        await sharedLedgerSync.refreshList(true).catch(() => 0);
        if (!(await stillSignedIn())) return;
        await link();
        void runSharedSync({ forceList: true });
        return;
      }
      // Record edits even if this launch cannot sync (offline, Pro ended):
      // they go up with the next sync that can.
      enableCapture();
      const kept = getAccountProAnswer();
      if (kept?.userId === session.user.id) {
        // The launch's credentials request checks Pro anyway, so the
        // routine check waits its usual time from the last answer.
        accountCheckedAtRef.current = Math.min(kept.checkedAt, Date.now());
        if (!kept.isPro) {
          // Paused when the app last ran: ask the status first, so a launch
          // still paused stops at notPro without a credentials request
          // (`fetchCredentials` holds back the one it would refuse).
          await refreshAccountPro(true);
          if (!(await stillSignedIn())) return;
        }
      }
      await runSync();
    })();
    return () => {
      cancelled = true;
    };
    // Runs once per enable / app user id; the callbacks are stable enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, appUserId]);

  // When Pro ends on this phone, drop the cached access so the next sync asks
  // the Worker (the account may still be Pro through another phone) instead of
  // syncing on until the issued token expires. When it comes back, resume at
  // once: edits made while paused are still in the outbox.
  const wasProRef = useRef<boolean | null>(null);
  useEffect(() => {
    if (!isStatusKnown) return;
    const was = wasProRef.current;
    wasProRef.current = isPro;
    if (was === null || was === isPro) return;
    if (status !== 'ready' && status !== 'notPro') return;
    // Between replica operations: a sync may be running on the engine.
    if (!isPro) void runExclusive(closeEngine);
    // Pro ended on a phone already paused: the answer that ended it has just
    // come (a status, or a refused credentials request), so nothing is asked.
    if (isPro || status !== 'notPro') void syncNow();
    // A shared ledger of this user's resumes (or pauses) with it.
    void runSharedSync({ forceList: true });
    // Only a change of Pro matters here, not every new callback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPro, isStatusKnown]);

  // A sign-out that could not unlink this phone (offline) is retried on
  // every return to the app until the Worker hears it.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') void finishPendingSignOut();
    });
    return () => subscription.remove();
  }, []);

  // Push notifications (pushRegistration.ts): this phone's token goes to the
  // Worker while signed in, with notifications allowed and at least one kind
  // on in Settings › Notifications (PUSH_TOPICS: today Groups). Checked again
  // on every return to the app (the permission may have changed in the
  // system's settings) and when the OS hands out a new token.
  const pushTopics = enabledPushTopics(notificationPrefs).join(',');
  const pushTopicsRef = useRef(pushTopics);
  pushTopicsRef.current = pushTopics;
  const syncPush = useCallback(() => {
    const session = sessionRef.current;
    if (!session || closingRef.current) return;
    void syncPushRegistration({
      sessionToken: session.token,
      userId: session.user.id,
      appUserId: appUserIdRef.current,
      topics: pushTopicsRef.current ? pushTopicsRef.current.split(',') : [],
    }).catch((error: unknown) => {
      // Offline, or a build that cannot get a token: tried again later.
      console.warn('[cloudSync] push registration', error);
    });
  }, []);
  /**
   * The user made or joined a group: with Groups on (the default), the
   * system asks once whether the app may notify, since the people in it are
   * what the notifications are about.
   */
  const groupPushes = notificationPrefs.groupActivity.enabled;
  const groupPushesRef = useRef(groupPushes);
  groupPushesRef.current = groupPushes;
  const offerGroupPushes = useCallback(() => {
    if (!groupPushesRef.current) return;
    void (async () => {
      if ((await getPermissionStatus()) !== 'undetermined') return;
      await requestPermissions();
      syncPush();
    })().catch(() => undefined);
  }, [syncPush]);
  const appLocale = settings?.locale ?? null;
  useEffect(() => {
    if (signedInUserId) syncPush();
  }, [signedInUserId, pushTopics, appUserId, appLocale, syncPush]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') syncPush();
    });
    const unsubscribeToken = subscribePushTokenChanges(syncPush);
    return () => {
      subscription.remove();
      unsubscribeToken();
    };
  }, [syncPush]);

  // A purchase or restore on this phone (or its Pro ending) changes what the
  // account is worth to every phone: ask again at once. A restore here may
  // also have moved the purchase away from another phone, which then stays
  // Pro through the account because this install is linked now.
  const wasStoreProRef = useRef<boolean | null>(null);
  useEffect(() => {
    if (!isStatusKnown) return;
    const was = wasStoreProRef.current;
    wasStoreProRef.current = isStorePro;
    if (was === null || was === isStorePro || !sessionRef.current) return;
    void refreshAccountPro(true).then((answer) => {
      // Bought here while paused, but the Worker still keeps the "not Pro" it
      // read a moment ago (for a minute): ask again once it no longer does.
      // Once the answer is Pro, `rememberProAnswer` tells the other phones.
      if (isStorePro && answer && !answer.isPro && statusRef.current === 'notPro') {
        checkWhilePaused({ later: true });
      }
    });
    // Only a change of the store's answer matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStorePro, isStatusKnown]);

  const scheduledSync = useCallback(() => void runSync(), [runSync]);
  const syncPendingChannels = useCallback((): boolean => {
    const { personal, shared } = pendingChannels();
    if (personal) {
      void runSync({ shared: shared.size ? [...shared] : false });
      return true;
    }
    if (shared.size) {
      void runSharedSync({ channels: [...shared] });
      return true;
    }
    return false;
  }, [runSharedSync, runSync]);
  const syncWanted = useCallback(() => retryRef.current || pendingChangeCount() > 0, []);
  // An edit goes up within ~250 ms via local write wake (or the fallback poll),
  // unless a sync is running (it follows that one) or the last failed (the 15 s
  // retry has it). Only the channel(s) with pending edits are synced.
  const pushSoon = useCallback(() => {
    if (syncingRef.current || retryRef.current || sharedLedgerSync.retry) return false;
    const { personal, shared } = pendingChannels();
    return personal || shared.size > 0;
  }, []);
  useSyncScheduler(status === 'ready', scheduledSync, syncWanted, {
    pushSoon,
    onPushSoon: syncPendingChannels,
  });

  // Paused: check again on return to the app and every 15 minutes, so a
  // renewal on another phone resumes this one without a tap. A purchase on
  // another phone signed in says so at once over the live socket.
  const scheduledResume = useCallback(() => checkWhilePaused(), [checkWhilePaused]);
  const never = useCallback(() => false, []);
  useSyncScheduler(status === 'notPro', scheduledResume, never, {
    everyMs: PAUSED_CHECK_EVERY_MS,
    onBackground: false,
  });

  const scheduledLink = useCallback(() => void link(), [link]);
  const always = useCallback(() => true, []);
  useSyncScheduler(status === 'linking' && lastError === 'offline', scheduledLink, always);

  // Shared ledgers when the user's own data does not sync (a member without
  // Pro, or Pro paused): on their own schedule. Ready runs them with runSync.
  const hasShared = useHasSharedLedgers();
  const scheduledShared = useCallback(() => void runSharedSync(), [runSharedSync]);
  const syncPendingSharedChannels = useCallback((): boolean => {
    const { shared } = pendingChannels();
    if (!shared.size) return false;
    void runSharedSync({ channels: [...shared] });
    return true;
  }, [runSharedSync]);
  const sharedWanted = useCallback(
    () => sharedLedgerSync.retry || pendingSharedChangeCount() > 0,
    [],
  );
  const sharedPushSoon = useCallback(() => {
    if (sharedLedgerSync.isRunning() || sharedLedgerSync.retry) return false;
    return pendingChannels().shared.size > 0;
  }, []);
  useSyncScheduler(
    hasShared && user !== null && status !== 'ready' && status !== 'unavailable',
    scheduledShared,
    sharedWanted,
    { pushSoon: sharedPushSoon, onPushSoon: syncPendingSharedChannels },
  );

  // Live updates while signed in: another phone (this user's, or someone in a
  // shared ledger) pushed, so sync only that channel now.
  const runSyncRef = useRef(runSync);
  runSyncRef.current = runSync;
  const runSharedSyncRef = useRef(runSharedSync);
  runSharedSyncRef.current = runSharedSync;
  const userId = user?.id ?? null;
  useEffect(() => {
    if (!enabled || !userId) return;
    return startLiveSync({
      getSessionToken: sessionToken,
      onChange: ({ channel, reason, actor }) => {
        if (closingRef.current) return;
        if (reason === 'access' && actor === userId) sharedLedgerSync.noteLeftByUser(channel);
        if (channel === PERSONAL_CHANNEL) {
          // Another phone of this account is active: resume sending personal nudges.
          hasOtherPhonesRef.current = true;
        }
        if (channel === PERSONAL_CHANNEL && statusRef.current === 'notPro') {
          // Paused: its own data does not sync. Another phone's Pro (`pro`)
          // may resume it: asked, and never lost. An `access` change (the
          // account deleted on another phone) is asked at once, and signs
          // this phone out. A `data` change only says a Pro phone of the
          // account pushed (this one is past the phone limit, or the other
          // runs on its issued token): it waits for the next check, or a
          // phone past the limit would ask on every edit made elsewhere.
          if (reason === 'access') checkWhilePaused({ always: true });
          else if (reason === 'pro') checkWhilePaused({ later: true });
        } else if (channel === PERSONAL_CHANNEL) {
          // Sync only the personal channel (skip pulling every shared album/ledger).
          void runSyncRef.current({ shared: false });
        } else if (reason === 'access') {
          void runSharedSyncRef.current({ forceList: true });
        } else {
          // Sync only the specific shared ledger / shared album that changed.
          void runSharedSyncRef.current({ channels: [channel] });
        }
      },
      onReconnect: () => {
        if (closingRef.current) return;
        // If this phone thought it was alone, check the account on reconnect so
        // it learns immediately if a second phone signed in while disconnected.
        if (!hasOtherPhonesRef.current) void refreshAccountProRef.current(true);
        // A paused phone's own data has nothing to sync; its shared ledgers
        // catch up, and a nudge the socket missed is checked for, unless the
        // return to the app that reconnected it checked just now.
        if (statusRef.current === 'notPro') {
          void runSharedSyncRef.current();
          checkWhilePaused({ later: true, since: Date.now() - RECONNECT_COVERED_MS });
        } else {
          void runSyncRef.current();
        }
      },
    });
  }, [checkWhilePaused, enabled, sessionToken, userId]);

  const shareLedger = useCallback(
    async (ledger: { id: string; name: string; emoji: string | null }) => {
      const shared = await sharedLedgerSync.share(ledger);
      void trackEvent(AnalyticsEvents.SHARED_LEDGER_CREATED);
      // The personal sync takes the ledger's rows out of the user's own copy.
      void runSync();
      return shared;
    },
    [runSync],
  );

  const shareAlbum = useCallback(
    async (album: { id: string; name: string }) => {
      const shared = await sharedLedgerSync.shareAlbum(
        album,
        ownAlbumName() ?? I18n.t('albums.people.unnamed'),
      );
      // Its cover is the group's from the start, so everyone who joins gets
      // it (the image goes up with the row).
      const cover = albumCoverPath(album.id);
      if (cover) {
        try {
          writeGroup(album.id, [settingsRow(album.id, { coverPhotoUri: cover })]);
        } catch (error) {
          reportError(error, { scope: 'album_group_write' });
        }
      }
      void trackEvent(AnalyticsEvents.ALBUM_SHARED);
      reloadAfterApply();
      offerGroupPushes();
      return shared;
    },
    [offerGroupPushes, reloadAfterApply],
  );

  const stopSharingLedger = useCallback(
    async (ledgerId: string, opts?: { whenUnreachable?: 'fail' | 'local' }) => {
      const album = sharedLedgerFor(ledgerId)?.kind === 'album';
      await sharedLedgerSync.stopSharing(ledgerId, opts);
      void trackEvent(
        album ? AnalyticsEvents.ALBUM_SHARE_STOPPED : AnalyticsEvents.SHARED_LEDGER_STOPPED,
      );
      reloadAfterApply();
      void runSync();
    },
    [reloadAfterApply, runSync],
  );

  const leaveLedger = useCallback(
    async (ledgerId: string, opts?: { force?: boolean }) => {
      const album = sharedLedgerFor(ledgerId)?.kind === 'album';
      await sharedLedgerSync.leave(ledgerId, opts);
      void trackEvent(album ? AnalyticsEvents.ALBUM_LEFT : AnalyticsEvents.SHARED_LEDGER_LEFT);
      reloadAfterApply();
    },
    [reloadAfterApply],
  );

  const joinLedger = useCallback(
    async (code: string) => {
      const ledgerId = await sharedLedgerSync.join(code);
      if (sharedLedgerFor(ledgerId)?.kind === 'album') {
        void trackEvent(AnalyticsEvents.ALBUM_JOINED, { is_pro: isPro });
        reloadAfterApply();
        offerGroupPushes();
      } else {
        void trackEvent(AnalyticsEvents.SHARED_LEDGER_JOINED, {
          is_pro: isPro,
        });
        refreshAllRef.current();
      }
      return ledgerId;
    },
    [isPro, offerGroupPushes, reloadAfterApply],
  );

  const refreshSharedLedgers = useCallback(async () => {
    if (!sessionRef.current || closingRef.current) return;
    const removed = await sharedLedgerSync.refreshList(true);
    if (removed > 0) reloadAfterApply();
  }, [reloadAfterApply]);

  const restoreBackup = useCallback(
    async (backup: BackupData, options: BackupRestoreOptions): Promise<ImportResult> => {
      if (closingRef.current) throw new Error('restore_busy');
      closingRef.current = true;
      try {
        await syncingRef.current?.catch(() => undefined);
        await sharedLedgerSync.waitIdle();
        await engineRef.current?.waitIdle();
        return await sharedLedgerSync.restoreBackup(backup, options, saveRestoreSafetyBackup);
      } finally {
        closingRef.current = false;
        reloadAfterApply();
      }
    },
    [reloadAfterApply],
  );

  const value = useMemo<CloudSyncContextValue>(
    () => ({
      status,
      user,
      isSyncing,
      lastSyncedAt,
      // A failing shared ledger shows like a failing personal sync.
      lastError: lastError ?? sharedError,
      choice,
      linked,
      phoneLimited,
      purchaseAccounts,
      clearPurchaseAccounts,
      signInWithNative,
      sendEmailCode,
      verifyEmailCode,
      resolveChoice,
      turnOnSync,
      cancelTurnOn,
      syncNow,
      signOut,
      deleteAccount,
      shareLedger,
      shareAlbum,
      stopSharingLedger,
      leaveLedger,
      joinLedger,
      getSessionToken: sessionToken,
      refreshSharedLedgers,
      restoreBackup,
    }),
    [
      status,
      user,
      isSyncing,
      lastSyncedAt,
      lastError,
      sharedError,
      choice,
      linked,
      phoneLimited,
      purchaseAccounts,
      clearPurchaseAccounts,
      signInWithNative,
      sendEmailCode,
      verifyEmailCode,
      resolveChoice,
      turnOnSync,
      cancelTurnOn,
      syncNow,
      signOut,
      deleteAccount,
      shareLedger,
      shareAlbum,
      stopSharingLedger,
      leaveLedger,
      joinLedger,
      sessionToken,
      refreshSharedLedgers,
      restoreBackup,
    ],
  );

  return <CloudSyncContext.Provider value={value}>{children}</CloudSyncContext.Provider>;
}

function deviceName(): string {
  return Device.modelName ?? Device.deviceName ?? 'Phone';
}

/** Whether this phone has any shared ledger, kept current as the list changes. */
function useHasSharedLedgers(): boolean {
  return React.useSyncExternalStore(subscribeSharedLedgers, () => sharedLedgerSync.hasLedgers());
}

export function useCloudSync(): CloudSyncContextValue {
  const value = useContext(CloudSyncContext);
  if (!value) throw new Error('useCloudSync must be used inside CloudSyncProvider');
  return value;
}
