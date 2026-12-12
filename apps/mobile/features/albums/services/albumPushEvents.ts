// A group's push notifications start on the phone that made the change
// (README: Notifications Worker). The group's rows go up to its database from
// the phones, so the Worker learns of a new bill or payment only from the
// phone that wrote it: once the change has gone up, the phone names its new
// log entries (`album_activity` rows of its account) in its notify, and the
// Worker checks each in the group's database before telling the people it is
// about. An entry is named until the Worker has seen it (it sends each at
// most once, whoever names it), and only while it is news (two days): after
// the group's next change goes up, or after any sync of it, at most a minute
// apart (`again`), when a notify failed.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { listAlbumShares } from '~/features/cloudSync/services/sharedLedgerStore';
import { getSQLite } from '~/lib/db/client';

const STATE_KEY = 'm2t.albumPushEvents.v1';
/** The Worker sends nothing older (EVENT_MAX_AGE_MS there); a little less, for clocks. */
export const NEWS_WINDOW_MS = 47 * 60 * 60 * 1000;
/** The most entries one notify names (MAX_EVENTS in the Worker). */
export const MAX_NAMED = 50;
/** Entries the Worker has seen are remembered this long, past the news window. */
const SEEN_TTL_MS = 72 * 60 * 60 * 1000;
/**
 * The first time a phone names entries for an account, those it wrote this
 * long before are still news (the change that brought the first notify).
 */
const FIRST_RUN_MARGIN_MS = 30 * 60 * 1000;
/** Entries named again after a sync that sent nothing go at most this often per group. */
export const RETRY_GAP_MS = 60 * 1000;

interface PushEventsState {
  userId: string;
  /**
   * When this phone began naming entries for the account: older ones were
   * never news from here (the app before this, or another account).
   */
  since: string;
  /** Entries the Worker has seen, and when. */
  seen: Record<string, number>;
}

/** The stored record for the account, or null (none, another account's, or broken). */
function parseState(raw: string | null, userId: string): PushEventsState | null {
  try {
    const state = raw ? (JSON.parse(raw) as Partial<PushEventsState>) : null;
    if (
      state?.userId === userId &&
      typeof state.since === 'string' &&
      state.seen &&
      typeof state.seen === 'object'
    ) {
      return { userId, since: state.since, seen: state.seen };
    }
  } catch {
    // A broken record starts again.
  }
  return null;
}

let stateCache: PushEventsState | null = null;
/** When each share last named entries again (`again`). */
const namedAgainAt = new Map<string, number>();

async function loadState(userId: string, now: number): Promise<PushEventsState> {
  if (stateCache?.userId === userId) return stateCache;
  const raw = await AsyncStorage.getItem(STATE_KEY).catch(() => null);
  const stored = parseState(raw, userId);
  if (stored) {
    stateCache = stored;
    return stored;
  }
  const fresh = { userId, since: new Date(now - FIRST_RUN_MARGIN_MS).toISOString(), seen: {} };
  await saveState(fresh);
  return fresh;
}

async function saveState(state: PushEventsState): Promise<void> {
  stateCache = state;
  await AsyncStorage.setItem(STATE_KEY, JSON.stringify(state)).catch(() => undefined);
}

/** The user's own new bills and payments in an album, newest last, at most MAX_NAMED. */
export function ownNewsEntries(albumId: string, userId: string, sinceIso: string): string[] {
  return getSQLite()
    .getAllSync<{ id: string }>(
      `SELECT id FROM album_activity
       WHERE ledger_id = ? AND actor_user_id = ? AND deleted_at IS NULL
         AND kind IN ('bill_added', 'payment_recorded') AND created_at >= ?
       ORDER BY created_at DESC, sort_order DESC
       LIMIT ?`,
      [albumId, userId, sinceIso, MAX_NAMED * 2],
    )
    .map((row) => row.id)
    .reverse();
}

export interface AlbumNews {
  /** The entries to name in the notify. */
  ids: string[];
  /** After the notify: the Worker saw all but `retry`. */
  done: (retry: readonly string[]) => Promise<void>;
}

/**
 * What a share's notify names after its change went up: the user's own
 * bills and payments the Worker has not seen, when the share is a group.
 * Null for a ledger, or with nothing to name. `again`: after a sync that sent
 * nothing, so only entries a failed notify left, at most RETRY_GAP_MS apart.
 */
export async function albumNewsFor(
  shareId: string,
  now = Date.now(),
  again = false,
): Promise<AlbumNews | null> {
  const share = listAlbumShares().find((entry) => entry.shareId === shareId);
  if (!share?.userId) return null;
  const userId = share.userId;
  const state = await loadState(userId, now);
  const windowStart = new Date(now - NEWS_WINDOW_MS).toISOString();
  const since = state.since > windowStart ? state.since : windowStart;
  const ids = ownNewsEntries(share.ledgerId, userId, since)
    .filter((id) => !(id in state.seen))
    .slice(-MAX_NAMED);
  if (!ids.length) return null;
  if (again) {
    if (now - (namedAgainAt.get(shareId) ?? -Infinity) < RETRY_GAP_MS) return null;
    namedAgainAt.set(shareId, now);
  }
  return {
    ids,
    done: async (retry) => {
      const current = await loadState(userId, now);
      const waiting = new Set(retry);
      const at = Date.now();
      const seen: Record<string, number> = {};
      for (const [id, when] of Object.entries(current.seen)) {
        if (at - when < SEEN_TTL_MS) seen[id] = when;
      }
      for (const id of ids) if (!waiting.has(id)) seen[id] = at;
      await saveState({ ...current, seen });
    },
  };
}

/** Tests: forget the cached record. */
export function resetAlbumPushEventsForTests(): void {
  stateCache = null;
  namedAgainAt.clear();
}
