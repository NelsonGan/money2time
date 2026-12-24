// How much each account stores in R2, and the caps on it.
//
// Every space (a user's own copy, a shared ledger, a shared album) has a row in
// `media_bytes`, charged to the account that owns it. An upload reserves its
// bytes there before it is written, in one D1 statement, so uploads at once
// cannot pass a cap together. The totals are not trusted blindly: a space is
// measured from R2 before its first upload counts, every few days by the cron,
// and again before an upload is refused.

import type { Env } from './env';
import { withR2Retry } from './r2';

/** Where a space's images live, whom they are charged to, and the D1 row that counts them. */
export interface MediaSpace {
  prefix: string;
  /** The account the bytes are charged to: a shared ledger's or album's owner. */
  ownerId: string;
  /** Null for a user's own space. */
  ledgerId: string | null;
  usageTable: 'media_usage' | 'ledger_media_usage';
  usageColumn: 'user_id' | 'ledger_id';
  usageId: string;
}

export function userSpace(userId: string): MediaSpace {
  return {
    prefix: `u/${userId}/`,
    ownerId: userId,
    ledgerId: null,
    usageTable: 'media_usage',
    usageColumn: 'user_id',
    usageId: userId,
  };
}

export function ledgerSpace(sharedLedgerId: string, ownerId: string): MediaSpace {
  return {
    prefix: `l/${sharedLedgerId}/`,
    ownerId,
    ledgerId: sharedLedgerId,
    usageTable: 'ledger_media_usage',
    usageColumn: 'ledger_id',
    usageId: sharedLedgerId,
  };
}

const GB = 1024 * 1024 * 1024;
/**
 * What one account may store, with the ledgers and albums it owns. On
 * 2026-12-24 the largest held 470 files, a few hundred MB of the app's
 * re-encoded photos.
 */
export const MAX_ACCOUNT_BYTES = 5 * GB;
/**
 * And what one shared ledger or album may take of it, so the people invited to
 * it cannot use up the storage its owner's own copy needs.
 */
export const MAX_SHARED_BYTES = 1 * GB;
/** Nor by filling several: what an owner's shared ledgers and albums may take together. */
export const MAX_ALL_SHARED_BYTES = 4 * GB;
/** At most this many images per space, a backstop against floods of tiny files. */
const MAX_OBJECTS = 20_000;
/** A space measured this recently is not listed again for one more refused upload. */
const RECOUNT_AFTER_MS = 10 * 60 * 1000;
/** Spaces the cron measures in a run, and how many it lists at once. */
const RECOUNT_BATCH = 200;
const LISTS_AT_ONCE = 5;

/** Visits every stored file of the space, a page at a time. */
export async function forEachPage(
  env: Env,
  space: MediaSpace,
  visit: (files: { key: string; size: number }[]) => Promise<void>,
): Promise<void> {
  let cursor: string | undefined;
  do {
    const listed = await withR2Retry(() =>
      env.MEDIA.list({ prefix: space.prefix, cursor, limit: 1000 }),
    );
    if (listed.objects.length) await visit(listed.objects);
    cursor = listed.truncated ? listed.cursor : undefined;
  } while (cursor);
}

/** Storage taken for one upload before it is written. */
export interface Reservation {
  /** The file was stored: gives back what a larger one it replaced took. */
  settle: () => Promise<void>;
  /** The file was not stored: gives back everything. */
  release: () => Promise<void>;
}

/** Takes room for `size` bytes at `key`, or returns null when there is none. */
export async function reserve(
  env: Env,
  space: MediaSpace,
  key: string,
  size: number,
): Promise<Reservation | null> {
  const replaced = await withR2Retry(() => env.MEDIA.head(key));
  const files = replaced ? 0 : 1;
  const growth = size - (replaced?.size ?? 0);
  if (!(await take(env, space, files, growth))) {
    await recount(env, space);
    // Tried again whatever was measured here: an upload beside this one may
    // have just done it.
    if (!(await take(env, space, files, growth))) return null;
  }
  return {
    settle: () => giveBack(env, space, 0, Math.max(0, -growth)),
    release: () => giveBack(env, space, files, Math.max(0, growth)),
  };
}

/** A stored file of `size` bytes is gone. */
export const forget = (env: Env, space: MediaSpace, size: number): Promise<void> =>
  giveBack(env, space, 1, size);

async function take(env: Env, space: MediaSpace, files: number, bytes: number): Promise<boolean> {
  const [counted, fits] = await Promise.all([
    files === 0 || countFile(env, space),
    bytes <= 0 || takeBytes(env, space, bytes),
  ]);
  if (counted && fits) return true;
  await giveBack(env, space, counted ? files : 0, fits ? Math.max(0, bytes) : 0);
  return false;
}

/**
 * Adds the bytes only where they fit every cap. Also refuses while a space of
 * the owner has no row yet, since their total is not known then: `recount`
 * measures it and the upload tries again.
 */
async function takeBytes(env: Env, space: MediaSpace, bytes: number): Promise<boolean> {
  const row = await env.AUTH_DB.prepare(
    `UPDATE media_bytes SET bytes = bytes + ?2
     WHERE prefix = ?1 AND bytes + ?2 <= ?3
       AND (SELECT SUM(b.bytes) FROM media_bytes b WHERE b.owner_user_id = ?4) + ?2 <= ?5
       AND (ledger_id IS NULL OR (SELECT SUM(b.bytes) FROM media_bytes b
         WHERE b.owner_user_id = ?4 AND b.ledger_id IS NOT NULL) + ?2 <= ?6)
       AND EXISTS (SELECT 1 FROM media_bytes b WHERE b.prefix = 'u/' || ?4 || '/')
       AND NOT EXISTS (
         SELECT 1 FROM shared_ledgers s LEFT JOIN media_bytes b ON b.prefix = 'l/' || s.id || '/'
         WHERE s.owner_user_id = ?4 AND b.prefix IS NULL
       )
     RETURNING bytes`,
  )
    .bind(
      space.prefix,
      bytes,
      space.ledgerId === null ? MAX_ACCOUNT_BYTES : MAX_SHARED_BYTES,
      space.ownerId,
      MAX_ACCOUNT_BYTES,
      MAX_ALL_SHARED_BYTES,
    )
    .first();
  return row !== null;
}

async function countFile(env: Env, space: MediaSpace): Promise<boolean> {
  const row = await env.AUTH_DB.prepare(
    `INSERT INTO ${space.usageTable} (${space.usageColumn}, objects) VALUES (?1, 1)
     ON CONFLICT(${space.usageColumn}) DO UPDATE SET objects = objects + 1
     WHERE objects < ?2
     RETURNING objects`,
  )
    .bind(space.usageId, MAX_OBJECTS)
    .first();
  return row !== null;
}

async function giveBack(env: Env, space: MediaSpace, files: number, bytes: number): Promise<void> {
  await Promise.all([
    files > 0 &&
      env.AUTH_DB.prepare(
        `UPDATE ${space.usageTable} SET objects = MAX(0, objects - ?2) WHERE ${space.usageColumn} = ?1`,
      )
        .bind(space.usageId, files)
        .run(),
    bytes > 0 &&
      env.AUTH_DB.prepare('UPDATE media_bytes SET bytes = MAX(0, bytes - ?2) WHERE prefix = ?1')
        .bind(space.prefix, bytes)
        .run(),
  ]);
}

interface Known {
  owner: string;
  ledger: string | null;
  /** Null: never measured. */
  bytes: number | null;
  measured_at: number | null;
}

/**
 * Measures the owner's spaces that were never measured, or not lately.
 */
async function recount(env: Env, space: MediaSpace): Promise<void> {
  const { results } = await env.AUTH_DB.prepare(
    `SELECT ?1 AS owner, NULL AS ledger, b.bytes, b.measured_at
     FROM (SELECT 1) LEFT JOIN media_bytes b ON b.prefix = 'u/' || ?1 || '/'
     UNION ALL
     SELECT ?1, s.id, b.bytes, b.measured_at
     FROM shared_ledgers s LEFT JOIN media_bytes b ON b.prefix = 'l/' || s.id || '/'
     WHERE s.owner_user_id = ?1`,
  )
    .bind(space.ownerId)
    .all<Known>();
  const before = Date.now() - RECOUNT_AFTER_MS;
  const due = results.filter((known) => (known.measured_at ?? 0) < before);
  await inBatches(due, (known) => measure(env, known));
}

/**
 * Sets a space's totals to what R2 holds. A first measure never replaces a row
 * another request made meanwhile, and a later one only a total that has not
 * moved since it was read, so an upload beside it stays counted.
 */
async function measure(env: Env, known: Known): Promise<void> {
  const space =
    known.ledger === null ? userSpace(known.owner) : ledgerSpace(known.ledger, known.owner);
  const now = Date.now();
  let files = 0;
  let bytes = 0;
  await forEachPage(env, space, async (page) => {
    files += page.length;
    for (const { size } of page) bytes += size;
  });
  if (known.bytes === null) {
    await env.AUTH_DB.prepare(
      `INSERT INTO media_bytes (prefix, owner_user_id, ledger_id, bytes, measured_at)
       VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(prefix) DO NOTHING`,
    )
      .bind(space.prefix, space.ownerId, space.ledgerId, bytes, now)
      .run();
    return;
  }
  const updated = await env.AUTH_DB.prepare(
    'UPDATE media_bytes SET bytes = ?2, measured_at = ?3 WHERE prefix = ?1 AND bytes = ?4',
  )
    .bind(space.prefix, bytes, now, known.bytes)
    .run();
  if (!updated.meta.changes) return;
  await env.AUTH_DB.prepare(
    `UPDATE ${space.usageTable} SET objects = ?2 WHERE ${space.usageColumn} = ?1`,
  )
    .bind(space.usageId, files)
    .run();
}

/**
 * Daily: measures the spaces never measured (everything stored before
 * 2026-12-24), then the ones measured longest ago, so a total that drifted is
 * put right within days.
 */
export async function recountSpaces(env: Env): Promise<void> {
  const { results } = await env.AUTH_DB.prepare(
    `SELECT u.user_id AS owner, NULL AS ledger, b.bytes, b.measured_at
     FROM media_usage u LEFT JOIN media_bytes b ON b.prefix = 'u/' || u.user_id || '/'
     UNION ALL
     SELECT s.owner_user_id, s.id, b.bytes, b.measured_at
     FROM ledger_media_usage l JOIN shared_ledgers s ON s.id = l.ledger_id
     LEFT JOIN media_bytes b ON b.prefix = 'l/' || s.id || '/'
     ORDER BY 4 LIMIT ?1`,
  )
    .bind(RECOUNT_BATCH)
    .all<Known>();
  await inBatches(results, (known) =>
    // One that fails (an account deleted meanwhile) must not stop the rest.
    measure(env, known).catch((error: unknown) =>
      console.error('[cloud-sync] recount', error instanceof Error ? error.message : 'unknown'),
    ),
  );
}

async function inBatches<T>(items: T[], run: (item: T) => Promise<void>): Promise<void> {
  for (let i = 0; i < items.length; i += LISTS_AT_ONCE) {
    await Promise.all(items.slice(i, i + LISTS_AT_ONCE).map(run));
  }
}
