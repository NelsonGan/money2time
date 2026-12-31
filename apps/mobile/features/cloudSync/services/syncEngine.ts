// Cloud Sync engine.
//
// The app database (expo-sqlite, read synchronously everywhere) stays the
// source of truth on the phone. Beside it sits a local Turso Sync replica of
// the user's cloud database, which carries changes to and from Turso Cloud:
//
//   app tables ──triggers──▶ sync_outbox ──flush──▶ replica.sync_rows ──push──▶ Turso Cloud
//   app tables ◀──apply──── diff of revisions ◀──── replica.sync_rows ◀──pull── Turso Cloud
//
// A row is stored in the replica as JSON with a revision. After a pull, every
// revision that differs from the one this phone last wrote or applied
// (sync_row_meta) is a change from another phone and is written into the app
// table with the triggers quiet. A row still waiting in the outbox wins over
// the pulled copy: it is newer and goes up on the next flush.
//
// The replica's sync_rows is never written with an upsert: in the Turso engine
// (0.8.3) `INSERT … ON CONFLICT DO UPDATE` on its two-column key fails once the
// replica has pulled. Plain UPDATE and INSERT are used instead.
//
// One engine runs per channel: the user's own cloud copy ('personal') and each
// shared ledger's database (services/ledgerChannels.ts routes the rows). They
// share the outbox and the bookkeeping, which records each row's channel, and
// take turns on one queue. A shared album's channel is one of them: its
// group's rows (written on the phone by features/albums/services/
// albumGroupWrites.ts) go up and come down like a shared ledger's.

import { Directory, File, Paths } from 'expo-file-system';

import { getSQLite } from '~/lib/db/client';
import { DEFAULT_LEDGER_ID } from '~/lib/db/ledgerScope';
import { reportError } from '~/services/errorReporting';
import { collectReferencedAssetPaths } from '~/services/userAssetGc';
import { assetRelativePathFromRef, invalidateCustomUriCache } from '~/services/userAssets';
import { newId } from '~/utils/id';
import { assetRefsInColumnValue } from '~/utils/receiptList';

import {
  captureSignature,
  captureTriggersSql,
  dropCaptureTriggersSql,
  ENQUEUE_ROW_SQL,
  enqueueAllSql,
} from '../lib/capture';
import {
  inLedgersSql,
  isLedgerScoped,
  LEDGER_CHILD_SYNC_TABLES,
  LEDGER_ROOT_SYNC_TABLES,
  LEDGER_TABLES_ONCE_PERSONAL,
  NO_CHANNEL,
  PERSONAL_CHANNEL,
} from '../lib/ledgerRows';
import {
  buildWrite,
  decodeRow,
  deletedElsewhere,
  diffRevs,
  encodeRow,
  generatedElsewhere,
  groupEntryAccount,
  groupEntryStands,
  makeRev,
  parseStored,
  REFRESH_REV,
  type RevEntry,
  type Row,
  rowKey,
  type RowValue,
  sameExceptUpdatedAt,
  withOwnFields,
} from '../lib/rowCodec';
import { SPENDING_CHOICE_PREFIX, spendingChoiceKey } from '../lib/spendingChoice';
import {
  ASSET_COLUMNS,
  CURRENT_SYNCED_SHAPE,
  hasMeaningfulRows,
  isDeviceLocalColumn,
  isGroupTable,
  isSyncedRow,
  isSyncTable,
  isUserAssetRelativePath,
  type LiveRows,
  MEANINGFUL_ROWS,
  shapeAdditions,
  SYNC_TABLES,
  syncedRowSql,
  type SyncedShape,
  type SyncTable,
} from '../lib/syncTables';
import { downloadMedia, existingMedia, uploadMedia } from './cloudSyncApi';
import {
  attachedKey,
  channelOfRow,
  detachedKey,
  enqueueLedgerRows,
  personalRowsSql,
  reattachLedgersHolding,
  recordedChannel,
  sharedLedgerIds,
  unpushedKey,
} from './ledgerChannels';
import {
  listAlbumShares,
  listLedgerShares,
  listSharedLedgers,
  sharedAlbumFor,
} from './sharedLedgerStore';

type TursoModule = typeof import('@tursodatabase/sync-react-native');
type Replica = InstanceType<TursoModule['Database']>;

/** The cloud copy's tables. Identical to `CLOUD_SCHEMA_SQL` in the Worker's src/turso.ts. */
const CLOUD_SCHEMA_SQL = [
  `CREATE TABLE IF NOT EXISTS sync_rows (
    table_name TEXT NOT NULL,
    row_id TEXT NOT NULL,
    data TEXT NOT NULL,
    rev TEXT NOT NULL,
    origin TEXT NOT NULL,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (table_name, row_id)
  )`,
  `CREATE TABLE IF NOT EXISTS sync_info (key TEXT NOT NULL PRIMARY KEY, value TEXT)`,
];

const FLUSH_BATCH = 250;
const FETCH_BATCH = 200;
const MEDIA_BATCH = 100;
const DOWNLOAD_CONCURRENCY = 4;
/** A missing image is tried this many times, then left to its fallback. */
const MAX_DOWNLOAD_ATTEMPTS = 10;
const SHAPE_STATE_KEY = 'synced_shape';
/** The tables this phone last routed by ledger (`catchUpLedgerRoutes`). */
const LEDGER_ROUTES_STATE_KEY = 'ledger_routed_tables';
/** The synced tables routed by ledger in this app version. */
const LEDGER_ROUTED_TABLES: readonly SyncTable[] = SYNC_TABLES.filter(isLedgerScoped);
/** This phone's data replaces the cloud copy on the next personal sync. */
const REPLACE_STATE_KEY = 'replace_cloud';
/**
 * Set while the settings row migration 118 queued waits to go up
 * (`mergeMigratedSettings`): the settings columns this phone had before it.
 */
const MIGRATED_SETTINGS_KEY = 'settings_118_queued';
/** The cloud's settings as this phone last synced them, kept while that row waits. */
const MIGRATED_BASE_KEY = 'settings_118_base';
/** The settings columns an app update added, until their cloud values are taken. */
const ADDED_SETTINGS_KEY = 'settings_added';
/** Some were taken and no sync has finished since: the app still shows its old ones. */
const TAKEN_SETTINGS_KEY = 'settings_taken';
/** Looked once for what a phone that updated before `ADDED_SETTINGS_KEY` missed. */
const MONEY_SETTINGS_KEY = 'settings_121_checked';
/** What migration 121 added. */
const MONEY_SETTINGS = ['money_pages_json', 'stay_on_money_page'];
/** Synced settings newer than the apps that kept no list of their columns. */
const SETTINGS_SINCE_LIST = [...MONEY_SETTINGS, 'items_sort'];
/** Looked once for a private spending choice an app from before its marker left unsent. */
const SPENDING_CHOICE_CHECKED_KEY = 'spending_choice_checked';
/** A replica WAL past this is checkpointed after a sync. */
const CHECKPOINT_WAL_BYTES = 4 * 1024 * 1024;
/** Images that failed to download are tried again at most this often. */
const MISSING_MEDIA_RETRY_MS = 10 * 60_000;
const UPLOAD_CONCURRENCY = 4;
/**
 * Waits before each further try of an image upload that failed. One failed
 * upload stops the round, and while Cloud Sync is being turned on that sends
 * the user back to the sign-in screen, so a blip (the upload breaking on the
 * phone, a server error, a 408 from something on the way) gets two more tries
 * first.
 */
const UPLOAD_RETRY_DELAYS_MS = [500, 2_000];
/**
 * Answers that refuse one image for good: empty, too large, or not an image.
 * It is left out, and tried again later in case the Worker comes to take it.
 */
const REFUSED_IMAGE = new Set([411, 413, 415]);
const REFUSED_IMAGE_RETRY_MS = 6 * 60 * 60_000;
/** Answers that refuse every image for a while (too many at once, storage full), and how long. */
const UPLOADS_PAUSED_MS: Readonly<Record<number, number>> = { 429: 60_000, 507: 60 * 60_000 };
/** Each kind of refusal is reported once per launch. */
const reportedRefusals = new Set<number>();
/** The `sync_info` key that names one phone (`origin` in `sync_rows`). */
const deviceNameKey = (origin: string) => `device_name:${origin}`;

export interface DataSummary {
  transactions: number;
  accounts: number;
  hasMeaningfulData: boolean;
  /** Cloud only: when and from which phone the copy last changed. */
  lastSyncedAt?: number | null;
  lastDeviceName?: string | null;
}

export interface EngineConfig {
  userId: string;
  /** PERSONAL_CHANNEL, or a shared ledger's share id. */
  channel: string;
  /** A shared ledger's channel: the app's id of the ledger it carries. */
  ledgerId?: string;
  url: string;
  /** Returns a current Turso token for the user's database. */
  getTursoToken: () => Promise<string>;
  /** Returns the Worker session token, for images. */
  getSessionToken: () => Promise<string>;
  /** The channel's image routes on the Worker: `/v1/media` or `/v1/ledgers/<id>/media`. */
  mediaPath: string;
  /** Personal channel: refreshes the shared-ledger list before ledger rows are removed. */
  beforeLedgerRemovals?: () => Promise<void>;
  deviceName: string;
}

export interface SyncOutcome {
  /** Rows written to or removed from the app tables. */
  appliedRows: number;
  /** This phone's changes reached the cloud: other phones can be told to sync. */
  pushed: boolean;
  /** A pulled row could not be written; it is retried on the next sync. */
  applyError: Error | null;
}

export interface RestoreSnapshot {
  channel: string;
  rows: { table: SyncTable; id: string; rev: string }[];
}

let turso: TursoModule | null | undefined;

/** The Turso native module, or null on a build without it. */
function loadTurso(): TursoModule | null {
  if (turso !== undefined) return turso;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    turso = require('@tursodatabase/sync-react-native') as TursoModule;
    turso.getDbPath('probe.db');
  } catch {
    turso = null;
  }
  return turso;
}

export function isCloudSyncAvailable(): boolean {
  return loadTurso() !== null;
}

function replicaFileName(userId: string, channel: string): string {
  if (channel !== PERSONAL_CHANNEL) return `m2t-ledger-${channel.replace(/[^a-z0-9]/gi, '')}.db`;
  let hash = 0;
  for (let i = 0; i < userId.length; i++) hash = (hash * 31 + userId.charCodeAt(i)) | 0;
  return `m2t-cloud-${(hash >>> 0).toString(36)}.db`;
}

// ---------------------------------------------------------------------------
// App database helpers (synchronous, like the rest of the app)

const columnCache = new Map<string, Set<string>>();
const nullableColumnCache = new Map<string, Set<string>>();

function loadTableColumns(table: string): void {
  const info = getSQLite().getAllSync<{ name: string; notnull: number; pk: number }>(
    `PRAGMA table_info("${table}")`,
  );
  if (!info.length) return;
  columnCache.set(table, new Set(info.map((c) => c.name)));
  nullableColumnCache.set(
    table,
    new Set(info.filter((c) => c.notnull === 0 && c.pk === 0).map((c) => c.name)),
  );
}

function localColumns(table: string): Set<string> {
  let cols = columnCache.get(table);
  if (!cols) {
    loadTableColumns(table);
    cols = columnCache.get(table) ?? new Set();
  }
  return cols;
}

function localNullableColumns(table: string): Set<string> {
  let cols = nullableColumnCache.get(table);
  if (!cols) {
    loadTableColumns(table);
    cols = nullableColumnCache.get(table) ?? new Set();
  }
  return cols;
}

function tableExists(table: string): boolean {
  return localColumns(table).size > 0;
}

function getState(key: string): string | null {
  const row = getSQLite().getFirstSync<{ value: string | null }>(
    'SELECT value FROM sync_state WHERE key = ?',
    [key],
  );
  return row?.value ?? null;
}

function setState(key: string, value: string | null): void {
  getSQLite().runSync(
    'INSERT INTO sync_state (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, value],
  );
}

let cachedDeviceId: string | null = null;

/** This install's id in revisions and `origin`; kept across sign-outs. */
function deviceId(): string {
  if (cachedDeviceId) return cachedDeviceId;
  let id = getState('device_id');
  if (!id) {
    id = newId().replace(/-/g, '').slice(0, 16);
    setState('device_id', id);
  }
  cachedDeviceId = id;
  return id;
}

let revCounter = 0;
function nextRev(): string {
  revCounter += 1;
  return makeRev(deviceId(), Date.now(), revCounter);
}

/** Runs `fn` in one app-database transaction with the capture triggers quiet. */
function applyQuietly(fn: () => void): void {
  const db = getSQLite();
  db.withTransactionSync(() => {
    setState('applying', '1');
    try {
      fn();
    } finally {
      setState('applying', '0');
    }
  });
}

function outboxKeys(): Set<string> {
  return new Set(
    getSQLite()
      .getAllSync<{ table_name: string; row_id: string }>(
        'SELECT table_name, row_id FROM sync_outbox',
      )
      .map((r) => rowKey(r.table_name, r.row_id)),
  );
}

function recordRev(table: string, id: string, rev: string | null, channel: string): void {
  if (rev) {
    getSQLite().runSync(
      'INSERT OR REPLACE INTO sync_row_meta (table_name, row_id, rev, channel) VALUES (?, ?, ?, ?)',
      [table, id, rev, channel],
    );
  } else {
    getSQLite().runSync('DELETE FROM sync_row_meta WHERE table_name = ? AND row_id = ?', [
      table,
      id,
    ]);
  }
}

interface UniqueIndex {
  columns: string[];
  /** Partial indexes here are all `WHERE deleted_at IS NULL`. */
  partial: boolean;
}

const uniqueIndexCache = new Map<string, UniqueIndex[]>();

/** The table's unique indexes other than its primary key. */
function uniqueIndexes(table: string): UniqueIndex[] {
  let found = uniqueIndexCache.get(table);
  if (found) return found;
  const db = getSQLite();
  found = db
    .getAllSync<{ name: string; unique: number; origin: string; partial: number }>(
      `PRAGMA index_list("${table}")`,
    )
    .filter((index) => index.unique === 1 && index.origin !== 'pk')
    .map((index) => ({
      columns: db
        .getAllSync<{ name: string }>(`PRAGMA index_info("${index.name}")`)
        .map((c) => c.name),
      partial: index.partial === 1,
    }));
  uniqueIndexCache.set(table, found);
  return found;
}

/** Queues images to upload on the next sync of `channel` (kept until they are up). */
function queueMedia(paths: Iterable<string>, channel: string): void {
  const db = getSQLite();
  for (const path of paths) {
    db.runSync('INSERT OR IGNORE INTO sync_media_pending (path, channel) VALUES (?, ?)', [
      path,
      channel,
    ]);
  }
}

/** Images rows use that are not on this phone: the next sync of the channel gets them. */
function queueMissingMedia(paths: Iterable<string>, channel: string): void {
  const db = getSQLite();
  for (const path of paths) {
    db.runSync('INSERT OR IGNORE INTO sync_media_missing (path, channel) VALUES (?, ?)', [
      path,
      channel,
    ]);
  }
}

/**
 * Unique indexes whose clash costs the losing row a link instead of the row:
 * a tax claim is an amount with its own description and receipts, and the
 * entry tagged to it is one of its fields. Two claims tagged to one entry
 * (two phones, or a tag moved on one phone while the other still had it)
 * keep both amounts; the loser loses only its tag.
 */
const CLASH_DROPS_COLUMN: Readonly<Partial<Record<string, string>>> = {
  tax_claims: 'transaction_id',
};

/**
 * Two phones can each make a row with the same natural key (the week's
 * auto-created budget, an exchange-rate pair, a wage month) under different
 * ids, which the table's unique index refuses. The lower id wins on every
 * phone: a losing local row is retired (soft-deleted, or deleted where the
 * table has no tombstones) and the change queued so the cloud follows; a
 * losing incoming row is skipped. Where the clash only drops a link
 * (`CLASH_DROPS_COLUMN`), the loser keeps its row with that column cleared.
 * Returns the incoming row to write (maybe with the link cleared), or null.
 */
function resolveUniqueClashes(table: string, incoming: Row): Row | null {
  let row = incoming;
  const db = getSQLite();
  const columns = localColumns(table);
  const tombstones = columns.has('deleted_at');
  for (const index of uniqueIndexes(table)) {
    // A NULL never clashes in a unique index (an unlinked tax claim).
    if (index.columns.some((c) => row[c] == null)) continue;
    const live = index.partial && tombstones;
    if (live && row.deleted_at != null) continue;
    const where =
      index.columns.map((c) => `"${c}" IS ?`).join(' AND ') +
      (live ? ' AND deleted_at IS NULL' : '') +
      ' AND id <> ?';
    const clashes = db.getAllSync<{ id: string; synced: number }>(
      `SELECT id, ${syncedRowSql(table)} AS synced FROM "${table}" WHERE ${where}`,
      [...index.columns.map((c) => row[c] ?? null), row.id ?? null],
    );
    const dropped = CLASH_DROPS_COLUMN[table];
    const dropsLink = !!dropped && index.columns.includes(dropped) && columns.has(dropped);
    for (const clash of clashes) {
      // A row that stays on the phone (a downloaded rate) makes way for a
      // synced one, and the cloud never had it.
      if (!clash.synced) {
        db.runSync(`DELETE FROM "${table}" WHERE id = ?`, [clash.id]);
        continue;
      }
      if (dropsLink && dropped) {
        if (String(row.id) > clash.id) {
          // The incoming row is written without the link, and the cloud follows.
          row = { ...row, [dropped]: null };
          db.runSync(ENQUEUE_ROW_SQL, [table, String(row.id)]);
          break;
        }
        db.runSync(
          columns.has('updated_at')
            ? `UPDATE "${table}" SET "${dropped}" = NULL, updated_at = ? WHERE id = ?`
            : `UPDATE "${table}" SET "${dropped}" = NULL WHERE id = ?`,
          columns.has('updated_at') ? [new Date().toISOString(), clash.id] : [clash.id],
        );
        db.runSync(ENQUEUE_ROW_SQL, [table, clash.id]);
        continue;
      }
      if (String(row.id) > clash.id) return null;
      if (live) {
        const now = new Date().toISOString();
        db.runSync(
          columns.has('updated_at')
            ? `UPDATE "${table}" SET deleted_at = ?, updated_at = ? WHERE id = ?`
            : `UPDATE "${table}" SET deleted_at = ? WHERE id = ?`,
          columns.has('updated_at') ? [now, now, clash.id] : [now, clash.id],
        );
      } else {
        db.runSync(`DELETE FROM "${table}" WHERE id = ?`, [clash.id]);
      }
      db.runSync(ENQUEUE_ROW_SQL, [table, clash.id]);
    }
  }
  return row;
}

/** Writes one pulled row, keeping this phone's device-local settings. */
function writeRow(table: string, incoming: Row, shared = false): boolean {
  const db = getSQLite();
  const exists = !!db.getFirstSync('SELECT 1 FROM "' + table + '" WHERE id = ?', [
    incoming.id ?? '',
  ]);
  // A settings row only ever updates this phone's own row.
  if (!exists && table === 'settings') return false;
  const resolved = resolveUniqueClashes(table, incoming);
  if (!resolved) return false;
  const row = resolved;
  // On UPDATE, null-fill absent nullable non-device-local columns so a compact
  // row (omitted never-set nulls) clears any stale local value from a backup
  // restore, cloud reset, or newly attached shared ledger.
  let toWrite = row;
  if (exists) {
    const nullable = localNullableColumns(table);
    let filled: Row | null = null;
    for (const column of nullable) {
      if (column in row || isDeviceLocalColumn(table, column, shared)) continue;
      filled ??= { ...row };
      filled[column] = null;
    }
    if (filled) toWrite = filled;
  }
  const [sql, params] = buildWrite(table, toWrite, exists);
  db.runSync(sql, params);
  return true;
}

/**
 * Writes one pulled row in its own savepoint, so a row this app version cannot
 * store (a constraint another version allows) does not stop the rows after it.
 * Returns whether it was written, or the error that stopped it.
 */
function writeRowSafely(table: string, row: Row, shared = false): boolean | Error {
  const db = getSQLite();
  db.execSync('SAVEPOINT m2t_sync_row');
  try {
    const written = writeRow(table, row, shared);
    db.execSync('RELEASE m2t_sync_row');
    return written;
  } catch (error) {
    db.execSync('ROLLBACK TO m2t_sync_row; RELEASE m2t_sync_row');
    return new Error(`Could not apply a pulled ${table} row`, { cause: error });
  }
}

/**
 * Whether a copy of a shared album's entry was deleted, and its bill is no
 * longer in a group on this phone: the entry is then the user's own, and the
 * delete stands. While the group has the bill, deleted there or not (it can be
 * restored), the entry follows the group and keeps the account it had.
 */
function deletedForGood(table: string, row: Row): boolean {
  if (row.deleted_at == null) return false;
  const bill =
    table === 'transaction_splits' ? row.transaction_id : String(row.id).replace(/:[tx]:.*$/, '');
  return !getSQLite().getFirstSync('SELECT 1 FROM album_expenses WHERE id = ?', [bill ?? '']);
}

/** Whether this phone's copy of a shared album's entry stands over the cloud's. */
function localGroupEntryStands(table: string, local: Row, stored: Row): boolean {
  return groupEntryStands(table, local, stored) && !deletedForGood(table, stored);
}

/**
 * This phone's copy of a shared album's entry when it stands over a pulled
 * one, else null. Not on an account that is gone (another phone replaced or
 * erased the user's data): it would come back on it, on every phone.
 */
function groupEntryKeptHere(table: string, pulled: Row): Row | null {
  if (table !== 'transactions' && table !== 'transaction_splits') return null;
  const db = getSQLite();
  const local = db.getFirstSync<Row>(`SELECT * FROM "${table}" WHERE id = ?`, [
    String(pulled.id ?? ''),
  ]);
  if (!local || !localGroupEntryStands(table, local, pulled)) return null;
  const account = groupEntryAccount(table, local);
  const gone =
    account !== null &&
    !db.getFirstSync('SELECT 1 FROM accounts WHERE id = ? AND deleted_at IS NULL', [account]);
  return gone ? null : local;
}

function collectAssetRefs(
  table: string,
  row: Row | null,
  into: Set<string>,
  except?: ReadonlySet<string>,
): void {
  if (!row || !isSyncTable(table)) return;
  for (const column of ASSET_COLUMNS[table] ?? []) {
    // A column holds one ref, or a JSON array of them (a claim's extra receipts).
    for (const ref of assetRefsInColumnValue(row[column])) {
      const rel = assetRelativePathFromRef(ref);
      if (rel && isUserAssetRelativePath(rel) && !except?.has(rel)) into.add(rel);
    }
  }
}

/** The images a cloud row already points at (the phone that wrote it uploaded them). */
function storedAssetRefs(table: string, data: string | undefined): Set<string> {
  const refs = new Set<string>();
  if (!data) return refs;
  try {
    collectAssetRefs(table, JSON.parse(data) as Row, refs);
  } catch {
    // An unreadable cloud row: queue every image, as for a new row.
  }
  return refs;
}

/** Remembers what this app version syncs, after the phone holds all of it. */
function saveSyncedShape(): void {
  setState(SHAPE_STATE_KEY, JSON.stringify(CURRENT_SYNCED_SHAPE));
}

/**
 * After an app update that routes more tables by ledger (Tax Relief's, once
 * always the user's own), once, before any channel syncs:
 * - the shared ledgers this phone holds rows of them in attach again, so the
 *   rows go to the ledger's database (and only then leave the user's own copy);
 * - every shared ledger applies its whole copy again: an older version pulled
 *   those tables' rows but never wrote them, so they would wait for the next
 *   change in the ledger.
 * Run by every channel (a phone signed in with Cloud Sync off syncs only its
 * shared ledgers). With nothing saved the phone is taken for an update from
 * before routes were saved: on a fresh install that finds nothing to move.
 */
function catchUpLedgerRoutes(): void {
  const raw = getState(LEDGER_ROUTES_STATE_KEY);
  if (raw === JSON.stringify(LEDGER_ROUTED_TABLES)) return;
  let saved: readonly string[] | null = null;
  try {
    saved = raw ? (JSON.parse(raw) as string[]) : null;
  } catch {
    saved = null;
  }
  // Before routes were saved, every ledger table routed by ledger but the
  // ones once kept on the personal channel.
  const before = new Set(
    saved ?? LEDGER_ROUTED_TABLES.filter((table) => !LEDGER_TABLES_ONCE_PERSONAL.includes(table)),
  );
  const moved = LEDGER_ROUTED_TABLES.filter((table) => !before.has(table));
  getSQLite().withTransactionSync(() => {
    if (moved.length) {
      reattachLedgersHolding(moved);
      for (const share of listLedgerShares()) setState(`apply_pending:${share.shareId}`, '1');
    }
    setState(LEDGER_ROUTES_STATE_KEY, JSON.stringify(LEDGER_ROUTED_TABLES));
  });
}

/**
 * Queues the images a table's rows already name, each on its row's channel: to
 * upload when this phone has the file, to download when another phone does.
 */
function queueExistingImages(table: string): void {
  const db = getSQLite();
  for (const row of db.getAllSync<Row>(`SELECT * FROM "${table}" WHERE deleted_at IS NULL`)) {
    const paths = new Set<string>();
    collectAssetRefs(table, row, paths);
    if (!paths.size) continue;
    const channel = channelOfRow(table, row);
    if (channel === NO_CHANNEL) continue;
    const isHere = (path: string) => assetFile(path).exists;
    queueMedia([...paths].filter(isHere), channel);
    queueMissingMedia(
      [...paths].filter((path) => !isHere(path)),
      channel,
    );
  }
}

/**
 * After an app update that syncs more (a new table, a new image column), the
 * rows and images that already existed are queued once, and remote rows of
 * the new tables applied on the next pull.
 */
function catchUpSyncedShape(): void {
  const raw = getState(SHAPE_STATE_KEY);
  if (raw === JSON.stringify(CURRENT_SYNCED_SHAPE)) return;
  let saved: SyncedShape | null = null;
  try {
    saved = raw ? (JSON.parse(raw) as SyncedShape) : null;
  } catch {
    saved = null;
  }
  const { newTables, newAssetTables } = shapeAdditions(saved);
  const db = getSQLite();
  db.withTransactionSync(() => {
    for (const table of newTables) {
      if (tableExists(table)) db.execSync(enqueueAllSql(table));
    }
    for (const table of newAssetTables) {
      if (tableExists(table)) queueExistingImages(table);
    }
    if (newTables.length) setState('apply_pending', '1');
    saveSyncedShape();
  });
}

/**
 * Every phone needs the default ledger, and its open ledger must exist. After
 * the cloud copy replaced this phone's data (which may come from an app
 * before ledgers, or not have the ledger this phone had open), put both right,
 * as a backup restore does. The app then reopens the default ledger.
 */
function ensureDefaultLedger(): void {
  if (!tableExists('ledgers')) return;
  const db = getSQLite();
  const now = new Date().toISOString();
  db.runSync(
    `INSERT OR IGNORE INTO ledgers (id, sort_order, created_at, updated_at) VALUES (?, 0, ?, ?)`,
    [DEFAULT_LEDGER_ID, now, now],
  );
  db.runSync('UPDATE ledgers SET deleted_at = NULL WHERE id = ? AND deleted_at IS NOT NULL', [
    DEFAULT_LEDGER_ID,
  ]);
  db.runSync(
    `UPDATE settings SET active_ledger_id = NULL
     WHERE active_ledger_id IS NOT NULL
       AND active_ledger_id NOT IN (SELECT id FROM ledgers WHERE deleted_at IS NULL)`,
  );
}

// ---------------------------------------------------------------------------
// Capture

export function enableCapture(): void {
  const db = getSQLite();
  const create = () => {
    for (const table of SYNC_TABLES) {
      if (tableExists(table)) db.execSync(captureTriggersSql(table, localColumns(table)));
    }
  };
  const signature = captureSignature(localColumns('settings'));
  const previous = getState('capture_version');
  if (getState(MONEY_SETTINGS_KEY) === null) {
    // Migration 121 came with an app that did not keep what an update added: a
    // setting saved there and not sent yet may be one put back to its default.
    // An app that kept no list of columns is older than the migration.
    const kept = columnsIn(previous ?? '');
    if (
      !kept ||
      (kept.split(',').includes(MONEY_SETTINGS[0]!) &&
        !db.getFirstSync("SELECT 1 FROM sync_outbox WHERE table_name = 'settings'"))
    ) {
      queueAddedSettings(MONEY_SETTINGS);
    }
    setState(MONEY_SETTINGS_KEY, '1');
  }
  if (getState(SPENDING_CHOICE_CHECKED_KEY) === null) {
    // Only one that hides: whether a choice or a rename queued the row is not
    // known, and hidden is the side to be wrong on.
    if (localColumns('album_members').has('hide_own_spending')) {
      db.runSync(
        `INSERT OR REPLACE INTO sync_state (key, value)
           SELECT ? || id, '1' FROM album_members WHERE hide_own_spending = 1
             AND id IN (SELECT row_id FROM sync_outbox WHERE table_name = 'album_members')`,
        [SPENDING_CHOICE_PREFIX],
      );
    }
    setState(SPENDING_CHOICE_CHECKED_KEY, '1');
  }
  if (previous === signature) {
    create();
    return;
  }
  // An app from before the signature was kept says nothing of its columns.
  const justMigrated =
    hasColumnNamed(signature, COUNTED) &&
    (previous
      ? !hasColumnNamed(previous, COUNTED)
      : !!db.getFirstSync(
          `SELECT 1 FROM sync_row_meta WHERE table_name = 'settings' AND channel = '${PERSONAL_CHANNEL}'`,
        ));
  // Triggers an earlier app version (or schema) made are replaced, once.
  db.withTransactionSync(() => {
    for (const table of SYNC_TABLES) db.execSync(dropCaptureTriggersSql(table));
    create();
    setState('capture_version', signature);
    if (justMigrated) setState(MIGRATED_SETTINGS_KEY, columnsIn(previous ?? ''));
    if (previous && columnsIn(previous)) {
      queueAddedSettings(
        columnsIn(signature)
          .split(',')
          .filter((column) => !hasColumnNamed(previous, column)),
      );
    } else {
      queueAddedSettings(SETTINGS_SINCE_LIST);
    }
  });
}

/** Has the next sync take the cloud's values of settings an update added (`takeAddedSettings`). */
function queueAddedSettings(columns: string[]): void {
  if (!columns.length) return;
  const waiting = getState(ADDED_SETTINGS_KEY)?.split(',') ?? [];
  setState(ADDED_SETTINGS_KEY, [...new Set([...waiting, ...columns])].join(','));
}

/** What migration 118 added, and what it turned off. */
const COUNTED = 'include_investments_in_totals';
const SHOWN = 'show_investments_in_accounts';
/** Settings that only make sense together: a change to one keeps the others with it. */
const LINKED_SETTINGS: readonly (readonly string[])[] = [
  ['currency_code', 'currency_symbol'],
  ['first_day_of_month', 'first_day_overrides_json'],
];
/** The columns in a `captureSignature`. */
const columnsIn = (signature: string) => signature.split(':')[1] ?? '';
const hasColumnNamed = (signature: string, column: string) =>
  columnsIn(signature).split(',').includes(column);

/**
 * The settings to store when their row waits because migration 118 queued it:
 * the cloud's, with only what was changed on this phone since its last sync.
 * Sent whole, the row would undo every setting changed on another phone since,
 * the main currency too. Null for any other row, which goes up as it is.
 *
 * What changed here is told by value, never by `updated_at`: the daily rate
 * download stamps that too.
 */
function mergeMigratedSettings(
  table: string,
  seenRev: string | undefined,
  stored: StoredRow,
  local: Row,
): Row | null {
  if (table !== 'settings' || !seenRev) return null;
  const known = getState(MIGRATED_SETTINGS_KEY);
  if (known === null) return null;
  const cloud = parseStored(stored.data);
  const savedBase = getState(MIGRATED_BASE_KEY);
  const base = savedBase ? parseStored(savedBase) : null;
  const cloudIsNewer = String(cloud.updated_at ?? '') >= String(local.updated_at ?? '');
  // Without the copy last synced, all there is to go by is when each was saved.
  if (!base && !cloudIsNewer) return null;
  // An app that kept no list of them is older than these.
  const had = new Set(
    known
      ? known.split(',')
      : Object.keys(base ?? {}).filter((column) => !SETTINGS_SINCE_LIST.includes(column)),
  );
  const defaults = columnDefaults('settings');
  const changed = (column: string): boolean => {
    const value = local[column] ?? null;
    if (column === COUNTED || column === SHOWN) return value !== 0;
    if (!base) return false;
    // One the update added starts at its default here, whatever the base has:
    // the app before it could not store what it pulled.
    return had.has(column) && column in base
      ? value !== base[column]
      : value !== (defaults.get(column) ?? null);
  };
  const changedHere = (column: string) =>
    (LINKED_SETTINGS.find((group) => group.includes(column)) ?? [column]).some(changed);
  const merged: Row = { ...local };
  for (const column of Object.keys(local)) {
    if (column === 'id' || isDeviceLocalColumn(table, column) || !(column in cloud)) continue;
    // An app before the migration still has its old default.
    if (column === SHOWN && !(COUNTED in cloud)) continue;
    if (column === 'updated_at' ? cloudIsNewer : !changedHere(column))
      merged[column] = cloud[column];
    // Holds the use counts beside the choices, so its keys are told apart.
    else if (column === 'quick_entry_prefs_json')
      merged[column] = mergeJsonKeys(base?.[column], local[column], cloud[column]);
  }
  return merged;
}

/** The cloud's JSON object with the keys changed here; this phone's if either is no object. */
function mergeJsonKeys(base: RowValue | undefined, local: RowValue, cloud: RowValue): RowValue {
  const read = (json: RowValue | undefined): Record<string, unknown> | null => {
    try {
      const value: unknown = JSON.parse(String(json ?? '{}'));
      return value && typeof value === 'object' && !Array.isArray(value)
        ? (value as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  };
  const [was, here, there] = [read(base), read(local), read(cloud)];
  if (!was || !here || !there) return local;
  for (const key of new Set([...Object.keys(was), ...Object.keys(here)])) {
    if (JSON.stringify(was[key]) === JSON.stringify(here[key])) continue;
    if (key in here) there[key] = here[key];
    else delete there[key];
  }
  return JSON.stringify(there);
}

/**
 * A group member's row, sent for another change (a rename), with the choice to
 * keep their own spending private (`hide_own_spending`) as the cloud has it: it
 * may have been made on the website or another phone and not have reached this
 * one. Null when it was made here (`spendingChoiceKey`) or is the same.
 */
function keepSpendingChoice(table: string, before: StoredRow, local: Row): Row | null {
  if (table !== 'album_members' || getState(spendingChoiceKey(String(local.id))) === '1') {
    return null;
  }
  const chosen = parseStored(before.data).hide_own_spending;
  return chosen == null || chosen === local.hide_own_spending
    ? null
    : { ...local, hide_own_spending: chosen };
}

/**
 * An expense changed here while it was moved into a group elsewhere (by a
 * connected assistant): the change goes up with the move, or it would undo it
 * for the user alone, and the group's bill would have no entry of theirs. The
 * entry then follows its bill, a delete here too: a bill is deleted in its
 * group. Null when there is no such move, the group has ended here, or its bill
 * was deleted: the expense may then have been made the user's own again.
 */
function keepMoveIntoGroup(
  table: string,
  seen: string | null | undefined,
  before: StoredRow,
  local: Row,
): Row | null {
  if (table !== 'transactions' || before.rev === seen) return null;
  if (local.album_group_id != null || local.album_category != null) return null;
  const cloud = parseStored(before.data);
  if (cloud.album_group_id == null || !sharedAlbumFor(String(cloud.album_group_id))) return null;
  const bill = getSQLite().getFirstSync<{ deleted_at: string | null; amount: number }>(
    'SELECT deleted_at, amount FROM album_expenses WHERE id = ?',
    [String(local.id)],
  );
  // One with no amount was never deleted: a first try to move it was taken back.
  if (bill?.deleted_at != null && bill.amount > 0) return null;
  return {
    ...local,
    album_group_id: cloud.album_group_id,
    album_category: cloud.album_category ?? null,
    album_category_name: cloud.album_category_name ?? null,
    album_category_icon: cloud.album_category_icon ?? null,
  };
}

/**
 * A row changed here before this app knew a column the cloud has a value in
 * (migration 125, `REFRESH_REV`): the change goes up with the cloud's value,
 * rather than the empty one the column was added with. Null when there is
 * nothing to keep.
 */
function keepAddedColumns(table: string, before: StoredRow, local: Row): Row | null {
  const cloud = parseStored(before.data);
  if (table === 'recurring_rules') {
    const days = cloud.recurrence_weekdays;
    return days != null &&
      local.recurrence_weekdays == null &&
      local.recurrence_pattern === 'weekly' &&
      cloud.recurrence_pattern === 'weekly'
      ? {
          ...local,
          // The whole schedule, which goes together: days picked elsewhere may
          // start later than the next run here.
          recurrence_weekdays: days,
          weekday_next_run: cloud.weekday_next_run ?? null,
          recurrence_interval: cloud.recurrence_interval ?? local.recurrence_interval,
          next_run_date: cloud.next_run_date ?? local.next_run_date,
          anchor_day: cloud.anchor_day ?? null,
        }
      : null;
  }
  return table === 'receipt_split_items' && cloud.is_fee === 1 && local.is_fee !== 1
    ? { ...local, is_fee: 1 }
    : null;
}

/** Each column's default, for the plain values settings use (`0`, `'spiral'`). */
function columnDefaults(table: string): Map<string, RowValue> {
  return new Map(
    getSQLite()
      .getAllSync<{ name: string; dflt_value: string | null }>(`PRAGMA table_info("${table}")`)
      .map(({ name, dflt_value: raw }) => {
        if (raw === null || raw.toUpperCase() === 'NULL') return [name, null];
        return [name, raw.startsWith("'") ? raw.slice(1, -1).replace(/''/g, "'") : Number(raw)];
      }),
  );
}

export function disableCapture(): void {
  const db = getSQLite();
  for (const table of SYNC_TABLES) db.execSync(dropCaptureTriggersSql(table));
}

/**
 * Whether a row of `table` could belong to a share on this phone: a group
 * table always (to an album's group or to nothing), any other only while a
 * ledger is shared. Someone who shares albums alone keeps the fast paths.
 */
function routesByShare(table: string): boolean {
  return isGroupTable(table) || listLedgerShares().length > 0;
}

/**
 * Changes waiting to go up. Those of a paused shared ledger are left out:
 * they wait for its owner's Pro, and must not keep the schedulers busy.
 */
export function pendingChangeCount(): number {
  const db = getSQLite();
  let count = db.getFirstSync<{ n: number }>('SELECT COUNT(*) AS n FROM sync_outbox')?.n ?? 0;
  const paused = listSharedLedgers()
    .filter((ledger) => !ledger.active)
    .map((ledger) => ledger.ledgerId);
  if (!count || !paused.length) return count;
  for (const table of SYNC_TABLES) {
    if (!isLedgerScoped(table) || !tableExists(table)) continue;
    count -=
      db.getFirstSync<{ n: number }>(
        `SELECT COUNT(*) AS n FROM sync_outbox WHERE table_name = ?
           AND row_id IN (SELECT id FROM "${table}" WHERE ${inLedgersSql(table, paused)})`,
        [table],
      )?.n ?? 0;
  }
  return Math.max(0, count);
}

/**
 * Changes waiting to go up in the given shared ledgers, by default those that
 * sync now (active ones). The shared-only schedule (a member without Pro, or
 * Pro paused) asks this, not `pendingChangeCount`: the user's own changes may
 * be kept for when their Pro is back, and must not make it sync every few
 * seconds meanwhile.
 */
export function pendingSharedChangeCount(
  ledgerIds: readonly string[] = listSharedLedgers()
    .filter((ledger) => ledger.active)
    .map((ledger) => ledger.ledgerId),
): number {
  if (!ledgerIds.length) return 0;
  const db = getSQLite();
  let count = 0;
  for (const table of SYNC_TABLES) {
    if (!isLedgerScoped(table) || !tableExists(table)) continue;
    count +=
      db.getFirstSync<{ n: number }>(
        `SELECT COUNT(*) AS n FROM sync_outbox WHERE table_name = ?
           AND row_id IN (SELECT id FROM "${table}" WHERE ${inLedgersSql(table, ledgerIds)})`,
        [table],
      )?.n ?? 0;
  }
  return count;
}

/**
 * Drops queued changes of the user's own data, keeping shared ledgers'. Run
 * inside a transaction: when the user's own data has no cloud copy to go to
 * (a member without Cloud Sync, whose linking uploads everything anyway), and
 * when a full upload or download replaces the user's own copy.
 */
export function dropPersonalOutbox(): void {
  const db = getSQLite();
  if (!listSharedLedgers().length) {
    db.runSync('DELETE FROM sync_outbox');
    return;
  }
  const entries = db.getAllSync<{ table_name: string; row_id: string }>(
    'SELECT table_name, row_id FROM sync_outbox',
  );
  for (const entry of entries) {
    const local = isSyncTable(entry.table_name)
      ? db.getFirstSync<Row>(`SELECT * FROM "${entry.table_name}" WHERE id = ?`, [entry.row_id])
      : null;
    const channel = local
      ? channelOfRow(entry.table_name, local)
      : (recordedChannel(entry.table_name, entry.row_id) ?? PERSONAL_CHANNEL);
    if (channel === PERSONAL_CHANNEL) {
      db.runSync('DELETE FROM sync_outbox WHERE table_name = ? AND row_id = ?', [
        entry.table_name,
        entry.row_id,
      ]);
    }
  }
}

/**
 * Which channels currently have edits waiting to go up (in `sync_outbox` or
 * flushed into a replica as `unpushed`). Paused shared ledgers are ignored.
 * Used by local-edit push wakes so a personal edit syncs only the personal
 * channel and a shared-album edit syncs only that album.
 */
export function pendingChannels(): { personal: boolean; shared: Set<string> } {
  const shared = new Set<string>();
  const allShares = listSharedLedgers();
  const activeShares = allShares.filter((ledger) => ledger.active);
  let personal = hasUnpushedChanges(PERSONAL_CHANNEL);
  for (const share of activeShares) {
    if (hasUnpushedChanges(share.shareId)) shared.add(share.shareId);
  }
  const db = getSQLite();
  const anyOutbox = db.getFirstSync('SELECT 1 FROM sync_outbox LIMIT 1');
  if (!anyOutbox) return { personal, shared };
  if (!allShares.length) return { personal: true, shared };
  const activeIds = new Set(activeShares.map((ledger) => ledger.shareId));
  const hasLedgerShares = listLedgerShares().length > 0;
  // Classify by table first so large personal imports skip per-row lookups when
  // only shared albums (no shared ledgers) exist, or for non-ledger tables.
  const tables = db
    .getAllSync<{ table_name: string }>('SELECT DISTINCT table_name FROM sync_outbox')
    .map((row) => row.table_name);
  const perRowTables: string[] = [];
  for (const table of tables) {
    if (!isSyncTable(table) || !isLedgerScoped(table)) {
      personal = true;
    } else if (isGroupTable(table)) {
      perRowTables.push(table);
    } else if (!hasLedgerShares) {
      personal = true;
    } else {
      perRowTables.push(table);
    }
  }
  if (!perRowTables.length || (personal && shared.size === activeIds.size)) {
    return { personal, shared };
  }
  const entries = db.getAllSync<{ table_name: string; row_id: string }>(
    `SELECT table_name, row_id FROM sync_outbox WHERE table_name IN (${perRowTables.map(() => '?').join(', ')})`,
    perRowTables,
  );
  for (const entry of entries) {
    if (personal && shared.size === activeIds.size) break;
    const local = db.getFirstSync<Row>(`SELECT * FROM "${entry.table_name}" WHERE id = ?`, [
      entry.row_id,
    ]);
    const channel = local
      ? channelOfRow(entry.table_name, local)
      : (recordedChannel(entry.table_name, entry.row_id) ?? PERSONAL_CHANNEL);
    if (channel === PERSONAL_CHANNEL) personal = true;
    else if (activeIds.has(channel)) shared.add(channel);
  }
  return { personal, shared };
}

/**
 * Whether a channel has changes flushed into its replica that no push has
 * carried yet (a sync failed after its flush). They are out of the outbox.
 */
export function hasUnpushedChanges(channel: string): boolean {
  return getState(unpushedKey(channel)) === '1';
}

/**
 * Whether this phone still holds images of a channel that the cloud does not
 * have, such as ones it refused. One no longer on disk was deleted by the user:
 * its place in the queue goes with the next upload.
 */
export function hasPendingImages(channel: string): boolean {
  return getSQLite()
    .getAllSync<{ path: string }>('SELECT path FROM sync_media_pending WHERE channel = ?', [
      channel,
    ])
    .some(({ path }) => assetFile(path).exists);
}

/** Forgets everything this phone knew about the cloud copy (sign-out, account switch). */
export function resetLocalSyncState(): void {
  disableCapture();
  getSQLite().execSync(`
    DELETE FROM sync_outbox;
    DELETE FROM sync_row_meta;
    DELETE FROM sync_media_pending;
    DELETE FROM sync_media_missing;
    DELETE FROM sync_state WHERE key NOT IN ('applying', 'device_id');
  `);
}

// ---------------------------------------------------------------------------
// Summaries for the "Keep which data?" choice

const SUMMARY_TABLES = Object.keys(MEANINGFUL_ROWS) as SyncTable[];

/** Counts and whether there is anything to keep, from a side's live rows. */
function summaryOf(side: LiveRows): DataSummary {
  return {
    transactions: side.count('transactions'),
    accounts: side.count('accounts'),
    hasMeaningfulData: hasMeaningfulRows(side),
  };
}

/** This phone's own data, without the shared ledgers (they sync on their own). */
export function summarizeLocal(): DataSummary {
  const db = getSQLite();
  // What came down with a shared album comes down again: its album, and the
  // entries made for its bills that the user has given nothing of their own.
  const albums = listAlbumShares().map((share) => share.ledgerId);
  const shared = inLedgersSql('ledgers', albums);
  const fromGroups: Partial<Record<SyncTable, string>> = albums.length
    ? {
        albums: shared,
        transactions: `account_id IS NULL AND type = 'expense' AND details IS NULL AND tags IS NULL
          AND receipt_uri IS NULL AND extra_receipt_uris IS NULL AND sentiment = 'neutral'
          AND reimbursable = 0 AND latitude IS NULL AND place_name IS NULL
          AND (album_group_id IS NOT NULL OR id LIKE '%:x:%')
          AND id IN (SELECT transaction_id FROM album_transactions
                     WHERE deleted_at IS NULL
                       AND album_id IN (SELECT id FROM albums WHERE ${shared}))`,
      }
    : {};
  const live = (table: SyncTable) =>
    `deleted_at IS NULL AND ${personalRowsSql(table)} AND NOT (${fromGroups[table] ?? '0'})`;
  return summaryOf({
    count: (table) =>
      tableExists(table)
        ? (db.getFirstSync<{ n: number }>(
            `SELECT COUNT(*) AS n FROM "${table}" WHERE ${live(table)}`,
          )?.n ?? 0)
        : 0,
    rows: (table) =>
      tableExists(table) ? db.getAllSync<Row>(`SELECT * FROM "${table}" WHERE ${live(table)}`) : [],
  });
}

// ---------------------------------------------------------------------------
// The engine

interface StoredRow {
  data: string;
  rev: string;
}

/**
 * Routes worked out for outbox entries during one flush pass over the
 * channels (see `entriesForChannel`), so each entry's row is read once rather
 * than once per channel. Cleared at the start of every sync of the user's own
 * channel and whenever the shared ledgers change: seq numbers restart once
 * the outbox empties, so an entry key alone does not stay unique.
 */
const routeMemo = new Map<string, string>();
let routeMemoList: unknown = null;

function routeMemoFresh(): Map<string, string> {
  const list = listSharedLedgers();
  if (routeMemoList !== list) {
    routeMemo.clear();
    routeMemoList = list;
  }
  return routeMemo;
}

/**
 * Serializes every operation on every replica (syncs, pulls, full
 * replacements): engines share the outbox and the app tables.
 */
let replicaQueue: Promise<unknown> = Promise.resolve();

/** Runs `fn` when no replica operation is in flight, holding the others back. */
export function runExclusive<T>(fn: () => Promise<T> | T): Promise<T> {
  const run = async () => fn();
  const result = replicaQueue.then(run, run);
  replicaQueue = result.catch(() => undefined);
  return result;
}

/**
 * Exponential cooldown for consecutive stuck-replica rebuilds on one channel.
 * The first recovery runs immediately (0 ms). If a replica keeps hitting a
 * stuck error without a clean non-rebuild pull in between, consecutive
 * rebuilds back off instead of re-downloading the whole Turso database every
 * 15 seconds (which previously caused hundreds of full-DB downloads per day).
 */
const REBUILD_BACKOFF_MS = [
  5 * 60_000,
  30 * 60_000,
  2 * 60 * 60_000,
  12 * 60 * 60_000,
  24 * 60 * 60_000,
];

function rebuildBackoffKey(channel: string): string {
  return `rebuild_backoff:${channel}`;
}

interface RebuildBackoffState {
  count: number;
  nextAt: number;
}

function readRebuildBackoff(channel: string): RebuildBackoffState {
  try {
    const raw = getState(rebuildBackoffKey(channel));
    if (!raw) return { count: 0, nextAt: 0 };
    const parsed = JSON.parse(raw) as { count?: unknown; nextAt?: unknown };
    return {
      count: typeof parsed.count === 'number' && parsed.count >= 0 ? parsed.count : 0,
      nextAt: typeof parsed.nextAt === 'number' && parsed.nextAt >= 0 ? parsed.nextAt : 0,
    };
  } catch {
    return { count: 0, nextAt: 0 };
  }
}

function noteRebuildAttempt(channel: string, now = Date.now()): void {
  const prev = readRebuildBackoff(channel);
  const nextCount = prev.count + 1;
  const delay = REBUILD_BACKOFF_MS[Math.min(nextCount - 1, REBUILD_BACKOFF_MS.length - 1)];
  setState(rebuildBackoffKey(channel), JSON.stringify({ count: nextCount, nextAt: now + delay }));
}

function clearRebuildBackoff(channel: string): void {
  if (getState(rebuildBackoffKey(channel)) !== null) {
    setState(rebuildBackoffKey(channel), null);
  }
}

export class SyncEngine {
  private replica: Replica | null = null;
  /** A rebuild failed (offline, say) after deleting the replica: the next pull opens a fresh one. */
  private rebuildPending = false;
  /** Whether `sync_info` has already been confirmed to hold this phone's `deviceName`. */
  private deviceNameRecorded = false;
  private running: Promise<SyncOutcome> | null = null;
  /** The last apply left ledger-row removals for later (see applyRemoteChanges). */
  private removalsDeferred = false;
  /** The first pulled row this sync could not write. */
  private applyFailure: Error | null = null;
  /** When images that failed to download are next tried (see downloadMedia). */
  private missingRetryAt = 0;
  /** Images named by rows the flush took from the cloud, for the end of the sync. */
  private readonly adoptedImages = new Set<string>();

  constructor(private readonly config: EngineConfig) {}

  get userId(): string {
    return this.config.userId;
  }

  get channel(): string {
    return this.config.channel;
  }

  private get isPersonal(): boolean {
    return this.config.channel === PERSONAL_CHANNEL;
  }

  /** Opens the replica, downloading the cloud copy on first use. Needs the network then. */
  async open(): Promise<void> {
    if (this.replica) return;
    const mod = loadTurso();
    if (!mod) throw new Error('turso_unavailable');
    const replica = new mod.Database({
      path: mod.getDbPath(replicaFileName(this.config.userId, this.config.channel)),
      url: this.config.url,
      authToken: () => this.config.getTursoToken(),
      clientName: 'money2time',
      bootstrapIfEmpty: true,
    });
    try {
      await replica.connect();
      // The engine writes temporary indexes (an `IN (…)` list, a large sort) to
      // $TMPDIR, or to /data/local/tmp on Android, which apps cannot write.
      // Android sets $TMPDIR only when the app's cache dir is ready at start-up,
      // so keep them in memory, as the app database does.
      await replica.exec('PRAGMA temp_store = MEMORY');
      for (const sql of CLOUD_SCHEMA_SQL) await replica.exec(sql);
    } catch (error) {
      try {
        replica.close();
      } catch {
        // Never opened: nothing to release.
      }
      throw error;
    }
    this.replica = replica;
  }

  close(): void {
    this.replica?.close();
    this.replica = null;
    this.deviceNameRecorded = false;
  }

  private exclusive<T>(fn: () => Promise<T>): Promise<T> {
    return runExclusive(fn);
  }

  /**
   * Brings the replica up to date with the cloud. Opening only downloads a
   * copy when the replica is empty, so one kept from an earlier session (an
   * expired sign-in, an app closed mid-link) must be pulled before any
   * decision is made from it.
   */
  pullLatest(): Promise<void> {
    return this.exclusive(async () => {
      await this.pullOrRebuild(true);
    });
  }

  /**
   * Pulls. Turso's engine records how far into the WAL its last pull reached;
   * a replica whose WAL no longer holds those frames, or whose files were put
   * back from an older copy, or whose file is damaged, fails every pull
   * (`isStuckReplicaError`). Such a replica is deleted and downloaded again
   * when it holds nothing the cloud lacks: always before a link (it is only a
   * copy of the cloud then), and in a sync when nothing waits to be pushed
   * (with exponential backoff across consecutive rebuilds so a persistent
   * error never triggers a full-database download loop).
   * Returns whether the pull may have brought changes.
   */
  private async pullOrRebuild(beforeLink = false): Promise<boolean> {
    await this.reopenAfterFailedRebuild();
    try {
      const pulled = await this.db().pull();
      if (!beforeLink) clearRebuildBackoff(this.channel);
      return pulled;
    } catch (error) {
      if (!isStuckReplicaError(error)) throw error;
      if (!beforeLink) {
        if (hasUnpushedChanges(this.channel)) throw error;
        const backoff = readRebuildBackoff(this.channel);
        if (Date.now() < backoff.nextAt) throw error;
        const replicaWrites = await this.db()
          .stats()
          .then(
            (stats) => stats.cdcOperations,
            () => 1,
          );
        if (replicaWrites > 0) throw error;
      }
      if (!beforeLink) noteRebuildAttempt(this.channel);
      await this.rebuildReplica(error);
      return true;
    }
  }

  /** Replaces a stuck replica with a fresh download of the cloud copy. */
  private async rebuildReplica(cause: unknown): Promise<void> {
    this.close();
    deleteReplicaFiles(this.config.userId, this.config.channel);
    this.rebuildPending = true;
    // Opening an empty replica downloads the latest cloud copy.
    await this.open();
    this.rebuildPending = false;
    // Fails again, safely, if a file could not be deleted and the stuck
    // replica was opened instead.
    await this.db().pull();
    // Recovered, but reported, so the rate of the engine fault stays visible.
    reportError(cause, { scope: 'cloud_sync', stage: 'replica_rebuilt' });
  }

  private async reopenAfterFailedRebuild(): Promise<void> {
    if (!this.rebuildPending) return;
    await this.open();
    this.rebuildPending = false;
  }

  /**
   * Takes the cloud's changes into the app without sending anything: a paused
   * shared ledger's last download, with a read-only token, before it stops.
   * Returns the first pulled row that could not be written, if any.
   */
  pullAndApply(): Promise<Error | null> {
    return this.exclusive(async () => {
      this.applyFailure = null;
      await this.db().pull();
      await this.applyRemoteChanges();
      return this.applyFailure;
    });
  }

  /** Resolves once every operation started so far has finished (sign-out waits for it). */
  async waitIdle(): Promise<void> {
    await replicaQueue;
  }

  private db(): Replica {
    if (!this.replica) throw new Error('replica_closed');
    return this.replica;
  }

  async summarizeCloud(): Promise<DataSummary> {
    const replica = this.db();
    const live = new Map<string, Row[]>();
    const rows = await replica.all(
      `SELECT table_name, data FROM sync_rows WHERE table_name IN (${SUMMARY_TABLES.map(() => '?').join(', ')})`,
      [...SUMMARY_TABLES],
    );
    for (const row of rows) {
      let data: Row;
      try {
        data = JSON.parse(String(row.data)) as Row;
      } catch {
        continue;
      }
      if (data.deleted_at != null) continue;
      const table = String(row.table_name);
      const list = live.get(table) ?? [];
      list.push(data);
      live.set(table, list);
    }
    return {
      ...summaryOf({
        count: (table) => live.get(table)?.length ?? 0,
        rows: (table) => live.get(table) ?? [],
      }),
      ...(await this.lastChange()),
    };
  }

  /**
   * When the cloud copy last changed and from which phone: the newest row,
   * named by its phone's `device_name:` key. Older app versions write
   * `last_synced_at` and `last_device_name` on every push instead, so those
   * win when they are newer. Times are each phone's own clock, as before.
   */
  private async lastChange(): Promise<{
    lastSyncedAt: number | null;
    lastDeviceName: string | null;
  }> {
    const replica = this.db();
    const info = await this.readInfo();
    const [newest] = await replica.all(
      'SELECT origin, updated_at FROM sync_rows ORDER BY updated_at DESC LIMIT 1',
    );
    const rowAt = Number(newest?.updated_at ?? '') || null;
    const legacyAt = Number(info.get('last_synced_at') ?? '') || null;
    if (legacyAt && (!rowAt || legacyAt >= rowAt)) {
      return { lastSyncedAt: legacyAt, lastDeviceName: info.get('last_device_name') ?? null };
    }
    return {
      lastSyncedAt: rowAt,
      lastDeviceName: rowAt ? (info.get(deviceNameKey(String(newest.origin))) ?? null) : null,
    };
  }

  /** Makes this phone's data the cloud copy: other phones follow it. */
  uploadAllReplacingCloud(): Promise<void> {
    return this.exclusive(async () => {
      const db = getSQLite();
      // The whole phone is queued with the intent to replace, so an app killed
      // before the sync below finishes still replaces the copy on its next
      // sync. That sync pulls first: every row the cloud has is known when the
      // ones this phone lacks are deleted (`dropCloudRowsNotHere`).
      db.withTransactionSync(() => {
        // Shared ledgers' rows are queued too: their channels find them
        // unchanged and leave them be (a paused ledger's wait until it resumes).
        db.execSync(`DELETE FROM sync_row_meta WHERE channel = '${PERSONAL_CHANNEL}'`);
        dropPersonalOutbox();
        for (const table of SYNC_TABLES) {
          if (tableExists(table)) db.execSync(enqueueAllSql(table));
        }
        queueMedia(collectReferencedAssetPaths(), PERSONAL_CHANNEL);
        saveSyncedShape();
        setState(REPLACE_STATE_KEY, '1');
      });
      enableCapture();
      await this.runSync();
    });
  }

  /** Read the full channel before recovery, including rows this phone never received. */
  prepareSnapshotRestore(): Promise<RestoreSnapshot> {
    return this.exclusive(async () => {
      await this.db().pull();
      const rows = await this.db().all('SELECT table_name, row_id, data, rev FROM sync_rows');
      const decoded = rows.flatMap((stored) => {
        const table = String(stored.table_name);
        if (!isSyncTable(table) || !tableExists(table)) return [];
        const row = decodeRow(table, String(stored.data), localColumns(table), !this.isPersonal);
        return row ? [{ table, id: String(stored.row_id), rev: String(stored.rev), row }] : [];
      });
      const byKey = new Map(decoded.map((entry) => [rowKey(entry.table, entry.id), entry.row]));
      const belongs = (table: SyncTable, row: Row): boolean => {
        if (this.isPersonal) return this.accepts(table, row);
        if (!this.ownsLocalRow(table, String(row.id))) return false;
        if (table === 'ledgers') return row.id === this.config.ledgerId;
        if (LEDGER_ROOT_SYNC_TABLES.has(table)) return row.ledger_id === this.config.ledgerId;
        const child = LEDGER_CHILD_SYNC_TABLES[table];
        if (!child) return false;
        const parent = byKey.get(rowKey(child[1], String(row[child[0]])));
        return parent ? belongs(child[1], parent) : channelOfRow(table, row) === this.channel;
      };
      return {
        channel: this.channel,
        rows: decoded
          .filter((entry) => belongs(entry.table, entry.row))
          .map(({ table, id, rev }) => ({ table, id, rev })),
      };
    });
  }

  /** Called inside the restore's SQLite transaction: a crash cannot lose the upload intent. */
  stageSnapshotRestore(snapshot: RestoreSnapshot): void {
    if (snapshot.channel !== this.channel) throw new Error('restore_channel_changed');
    const db = getSQLite();
    for (const row of snapshot.rows) {
      recordRev(row.table, row.id, row.rev, this.channel);
      db.runSync(ENQUEUE_ROW_SQL, [row.table, row.id]);
    }
    for (const table of SYNC_TABLES) {
      if (!tableExists(table)) continue;
      const where = this.isPersonal
        ? personalRowsSql(table)
        : isLedgerScoped(table)
          ? inLedgersSql(table, [this.config.ledgerId ?? ''])
          : '0';
      for (const row of db.getAllSync<{ id: string }>(
        `SELECT id FROM "${table}" WHERE (${where}) AND ${syncedRowSql(table)}`,
      ))
        db.runSync(ENQUEUE_ROW_SQL, [table, row.id]);
    }
    const intent = Object.fromEntries(
      this.entriesForChannel(
        db.getAllSync<{ table_name: string; row_id: string; seq: number }>(
          'SELECT table_name, row_id, seq FROM sync_outbox',
        ),
      ).map((entry) => [rowKey(entry.table_name, entry.row_id), entry.seq]),
    );
    setState(`restore:${this.channel}`, JSON.stringify(intent));
  }

  /** Replaces this phone's synced data with the cloud copy. */
  replaceLocalWithCloud(): Promise<void> {
    return this.exclusive(async () => {
      const replica = this.db();
      const db = getSQLite();
      await replica.pull();
      const assets = new Set<string>();
      const perTable = new Map<string, { row_id: string; data: string; rev: string }[]>();
      for (const table of SYNC_TABLES) {
        const rows = await replica.all(
          'SELECT row_id, data, rev FROM sync_rows WHERE table_name = ?',
          [table],
        );
        perTable.set(
          table,
          rows.map((r) => ({ row_id: String(r.row_id), data: String(r.data), rev: String(r.rev) })),
        );
      }
      const shared = sharedLedgerIds();
      applyQuietly(() => {
        // Shared ledgers' changes waiting to go up stay queued.
        dropPersonalOutbox();
        db.execSync(
          `DELETE FROM sync_row_meta WHERE channel = '${PERSONAL_CHANNEL}';
           DELETE FROM sync_media_pending WHERE channel = '${PERSONAL_CHANNEL}';`,
        );
        // Shared ledgers stay as they are: they sync with their own databases,
        // and so do rows that never sync (downloaded rates).
        // Children go first, while their parents still say which ledger they are in.
        for (const table of [...SYNC_TABLES].reverse()) {
          // The settings row is updated in place so this phone keeps its own
          // device-local settings (and its purchase identity).
          if (!tableExists(table) || table === 'settings') continue;
          db.execSync(
            isLedgerScoped(table)
              ? `DELETE FROM "${table}" WHERE NOT (${inLedgersSql(table, shared)}) AND ${syncedRowSql(table)}`
              : `DELETE FROM "${table}" WHERE ${syncedRowSql(table)}`,
          );
        }
        for (const table of SYNC_TABLES) {
          if (!tableExists(table)) continue;
          const cols = localColumns(table);
          for (const stored of perTable.get(table) ?? []) {
            const row = decodeRow(table, stored.data, cols);
            if (!row || channelOfRow(table, row) !== PERSONAL_CHANNEL) continue;
            if (!isSyncedRow(table, row)) {
              // An older version's downloaded rate: this phone keeps its own.
              recordRev(table, stored.row_id, stored.rev, PERSONAL_CHANNEL);
              continue;
            }
            const written = writeRowSafely(table, row);
            if (written instanceof Error) {
              // Unrecorded, so the next sync's apply tries it again.
              setState('apply_pending', '1');
              continue;
            }
            if (written) collectAssetRefs(table, row, assets);
            recordRev(table, stored.row_id, stored.rev, PERSONAL_CHANNEL);
            // From an app before migration 118: the assistant counts investments
            // until the row says what this phone goes by.
            if (written && table === 'settings' && !(COUNTED in row)) {
              db.runSync(`UPDATE settings SET ${COUNTED} = 0, ${SHOWN} = 0`);
              db.runSync(ENQUEUE_ROW_SQL, [table, stored.row_id]);
              setState(MIGRATED_SETTINGS_KEY, [...cols].join(','));
              setState(MIGRATED_BASE_KEY, null);
            }
          }
        }
        ensureDefaultLedger();
        saveSyncedShape();
        setState(REPLACE_STATE_KEY, null);
      });
      enableCapture();
      // The settings are the cloud's already.
      setState(ADDED_SETTINGS_KEY, null);
      await this.downloadMedia(assets);
      await this.checkpointIfLarge();
    });
  }

  /** Whether a sync is running now (a call to `syncNow` would share it). */
  isSyncing(): boolean {
    return this.running !== null;
  }

  /** Flush, push, pull and apply. Concurrent calls share one run. */
  syncNow(): Promise<SyncOutcome> {
    if (this.running) return this.running;
    this.running = this.exclusive(() => this.runSync()).finally(() => {
      this.running = null;
    });
    return this.running;
  }

  private async runSync(): Promise<SyncOutcome> {
    await this.reopenAfterFailedRebuild();
    enableCapture();
    let appliedRows = 0;
    this.applyFailure = null;
    // Before `attaching` is read: an update may make this channel attach again.
    catchUpLedgerRoutes();
    // A ledger just shared, joined, or signed into again: take what the cloud
    // has (keeping this phone's newer edits), then send what only this phone
    // has. It counts as attached once that is pushed.
    const attaching = !this.isPersonal && getState(attachedKey(this.channel)) !== '1';
    if (this.isPersonal) {
      // The personal sync starts each round of syncs: routes start afresh.
      routeMemo.clear();
      catchUpSyncedShape();
      await this.detachSharedLedgers();
    } else if (attaching) {
      await this.pullOrRebuild();
      appliedRows += await this.applyRemoteChanges({ attaching: true });
      enqueueLedgerRows(this.config.ledgerId ?? '', this.channel);
    }
    if (this.isPersonal) await this.keepMigratedBase();
    // The cloud's latest before the flush, so it sees a row deleted elsewhere
    // that this phone changed meanwhile (`deletedElsewhere`). It is the only
    // pull: a change pushed by another phone after it comes with that phone's
    // live nudge, or the next scheduled sync.
    const pulled = !attaching && (await this.pullOrRebuild());
    // Until it is applied below: a push that fails first must not lose sight of it.
    const pendingKey = this.isPersonal ? 'apply_pending' : `apply_pending:${this.channel}`;
    if (pulled) setState(pendingKey, '1');
    const replacing = this.isPersonal && getState(REPLACE_STATE_KEY) === '1';
    if (this.isPersonal && !replacing) await this.takeAddedSettings();
    const droppedRows = replacing ? await this.dropCloudRowsNotHere() : 0;
    const { pushed: pushedRows, adopted } = await this.flushOutbox(replacing);
    // Only now: a flush cut short still replaces the copy on the next sync.
    if (replacing) {
      setState(REPLACE_STATE_KEY, null);
      setState(ADDED_SETTINGS_KEY, null);
    }
    appliedRows += adopted;
    // Kept until a push succeeds, across restarts: a failed push leaves the
    // rows in the replica, out of the outbox, and the retry that sends them
    // flushes nothing new.
    if (pushedRows + droppedRows > 0) {
      setState(unpushedKey(this.channel), '1');
      // Only the user's own copy has a choice screen to name phones on.
      if (this.isPersonal) await this.recordLastDevice();
    }
    // Images first: a row must never reach another phone before its image can.
    // Only an image the cloud refuses is left behind, and the row's fallback shows.
    await this.uploadPendingMedia();
    const pushed = hasUnpushedChanges(this.channel) || attaching;
    // A push costs two round trips even with nothing to send, so it runs only
    // when the replica holds changes the cloud has not had (any write, also
    // a ledger's detach, counts in the engine's change log).
    // The replica may have been downloaded again by the pull: read it afresh.
    const replica = this.db();
    if (pushed || (await replica.stats()).cdcOperations > 0) await replica.push();
    setState(unpushedKey(this.channel), '0');
    if (attaching) setState(attachedKey(this.channel), '1');
    // Also re-applies after an apply that failed, which a later pull with no
    // new changes would otherwise never retry.
    if (pulled || this.applyFailure || getState(pendingKey) !== '0') {
      setState(pendingKey, '1');
      this.removalsDeferred = false;
      appliedRows += await this.applyRemoteChanges();
      // Deferred removals and rows that failed keep the apply pending, so
      // the next sync retries.
      if (!this.removalsDeferred && !this.applyFailure) setState(pendingKey, '0');
    }
    await this.downloadMedia(this.adoptedImages);
    this.adoptedImages.clear();
    await this.checkpointIfLarge();
    // Only now: a sync that fails after taking them reports nothing to show.
    if (this.isPersonal && getState(TAKEN_SETTINGS_KEY) !== null) {
      appliedRows += 1;
      setState(TAKEN_SETTINGS_KEY, null);
    }
    return { appliedRows, pushed, applyError: this.applyFailure };
  }

  /**
   * The engine never checkpoints its replica by itself (its WAL is how it
   * finds local changes and rebases them on a pull), so the WAL grows with
   * every write and pull: 72 MB beside a 7 MB copy after one large upload.
   * A checkpoint folds it into the database file and truncates it.
   */
  private async checkpointIfLarge(): Promise<void> {
    const replica = this.db();
    try {
      if ((await replica.stats()).mainWalSize < CHECKPOINT_WAL_BYTES) return;
      await replica.checkpoint();
    } catch (error) {
      // Housekeeping only: the data is already synced, and the next sync
      // tries again.
      console.warn('[cloudSync] replica checkpoint failed', error);
    }
  }

  /**
   * Replacing the cloud copy with this phone's data: the rows the cloud has
   * that this phone does not are deleted. The rest is sent by the flush,
   * which leaves alone a row whose JSON is already the same, so a copy that
   * mostly matches (a second link, "Use this phone") costs only what
   * differs, here and on every other phone, rather than the whole copy.
   * Returns how many rows were deleted.
   */
  private async dropCloudRowsNotHere(): Promise<number> {
    const replica = this.db();
    const db = getSQLite();
    const here = new Set<string>();
    for (const table of SYNC_TABLES) {
      if (!tableExists(table)) continue;
      // A row that stays on the phone is not here: an older version's copy
      // of it leaves the cloud.
      for (const row of db.getAllSync<{ id: string }>(
        `SELECT id FROM "${table}" WHERE ${personalRowsSql(table)} AND ${syncedRowSql(table)}`,
      ))
        here.add(rowKey(table, row.id));
    }
    // The transfers of paybacks whose shares this phone takes from the cloud
    // (`mergeGroupEntry`: its own wait for an account) come along with them.
    let taken = false;
    for (const row of await replica.all(
      `SELECT data FROM sync_rows WHERE table_name = 'transaction_splits'`,
    )) {
      const stored = parseStored(String(row.data));
      if (stored.paid_transaction_id == null) continue;
      const key = rowKey('transactions', String(stored.paid_transaction_id));
      if (here.has(key)) continue;
      const local = db.getFirstSync<Row>('SELECT * FROM transaction_splits WHERE id = ?', [
        stored.id,
      ]);
      if (!local || groupEntryAccount('transaction_splits', local) !== null) continue;
      if (!groupEntryStands('transaction_splits', stored, local)) continue;
      // Only between accounts that stay: the cloud's others go with this.
      const id = String(stored.paid_transaction_id);
      const made = parseStored((await this.storedRows('transactions', [id])).get(id)?.data ?? null);
      const accounts = [stored.payback_account_id, made.from_account_id ?? made.account_id];
      if (!accounts.every((account) => here.has(rowKey('accounts', String(account))))) continue;
      here.add(key);
      taken = true;
    }
    if (taken) setState('apply_pending', '1');
    const gone = new Map<string, string[]>();
    let count = 0;
    for (const row of await replica.all('SELECT table_name, row_id FROM sync_rows')) {
      const table = String(row.table_name);
      const id = String(row.row_id);
      if (here.has(rowKey(table, id))) continue;
      const ids = gone.get(table) ?? [];
      ids.push(id);
      gone.set(table, ids);
      count += 1;
    }
    if (count) {
      await replica.transaction(async () => {
        for (const [table, ids] of gone) {
          for (let i = 0; i < ids.length; i += FETCH_BATCH) {
            const slice = ids.slice(i, i + FETCH_BATCH);
            await replica.run(
              `DELETE FROM sync_rows WHERE table_name = ? AND row_id IN (${slice.map(() => '?').join(',')})`,
              [table, ...slice],
            );
          }
        }
      });
      setState(unpushedKey(this.channel), '1');
    }
    return count;
  }

  /** `sync_info` as a map, all of it or only `keys`. */
  private async readInfo(keys?: string[]): Promise<Map<string, string | null>> {
    const rows = keys
      ? await this.db().all(
          `SELECT key, value FROM sync_info WHERE key IN (${keys.map(() => '?').join(', ')})`,
          keys,
        )
      : await this.db().all('SELECT key, value FROM sync_info');
    return new Map(rows.map((r) => [String(r.key), r.value == null ? null : String(r.value)]));
  }

  /**
   * Names this phone in the cloud copy, for the choice screen (`lastChange`).
   * Any write to `sync_info` costs every phone two more pages on its next
   * pull, twice what a one-row edit costs, so it is written only when this
   * phone's name is missing or changed. The keys older versions read
   * (`last_synced_at`, `last_device_name`) are no longer written.
   */
  private async recordLastDevice(): Promise<void> {
    if (this.deviceNameRecorded) return;
    const replica = this.db();
    const nameKey = deviceNameKey(deviceId());
    const name = this.config.deviceName;
    const info = await this.readInfo([nameKey]);
    if (info.get(nameKey) === name) {
      this.deviceNameRecorded = true;
      return;
    }
    await replica.transaction(async () => {
      await replica.run('DELETE FROM sync_info WHERE key = ?', [nameKey]);
      await replica.run('INSERT INTO sync_info (key, value) VALUES (?, ?)', [nameKey, name]);
    });
    this.deviceNameRecorded = true;
  }

  /**
   * Before a pull replaces them: the settings this phone last synced, for
   * `mergeMigratedSettings`. Kept in the app's database, as a sync that fails after
   * its pull leaves only the newer copy in the replica.
   */
  private async keepMigratedBase(): Promise<void> {
    if (getState(MIGRATED_SETTINGS_KEY) === null) return;
    const seen = getSQLite().getFirstSync<{ row_id: string; rev: string }>(
      "SELECT row_id, rev FROM sync_row_meta WHERE table_name = 'settings' AND channel = ?",
      [this.channel],
    );
    if (!seen) return;
    const stored = (await this.storedRows('settings', [seen.row_id])).get(seen.row_id);
    if (stored?.rev === seen.rev) setState(MIGRATED_BASE_KEY, stored.data);
  }

  /**
   * After an update that adds settings: takes the values another phone already
   * saved for them. The app before the update pulled that row but had no place
   * for them, so they would stay at their defaults here, and the next setting
   * saved on this phone would send those over the other phone's choices. One
   * changed here since the update is kept.
   */
  private async takeAddedSettings(): Promise<void> {
    const added = getState(ADDED_SETTINGS_KEY);
    // The row migration 118 queued is merged with the cloud's by the flush.
    if (!added || getState(MIGRATED_SETTINGS_KEY) !== null) return;
    const db = getSQLite();
    const id = db.getFirstSync<{ id: string }>('SELECT id FROM settings LIMIT 1')?.id;
    const stored = id ? (await this.storedRows('settings', [id])).get(id) : undefined;
    const cloud = stored && decodeRow('settings', stored.data, localColumns('settings'));
    applyQuietly(() => {
      const local = db.getFirstSync<Row>('SELECT * FROM settings LIMIT 1');
      const defaults = columnDefaults('settings');
      const row: Row = {};
      for (const column of added.split(',')) {
        if (!local || !cloud || !(column in cloud) || cloud[column] === local[column]) continue;
        if (local[column] === (defaults.get(column) ?? null)) row[column] = cloud[column];
      }
      if (local && Object.keys(row).length) {
        const [sql, params] = buildWrite('settings', { id: local.id, ...row }, true);
        db.runSync(sql, params);
        setState(TAKEN_SETTINGS_KEY, '1');
      }
      setState(ADDED_SETTINGS_KEY, null);
    });
  }

  /** The stored data and revision of `ids` in one table, read in batches. */
  private async storedRows(table: string, ids: string[]): Promise<Map<string, StoredRow>> {
    const found = new Map<string, StoredRow>();
    for (let i = 0; i < ids.length; i += FETCH_BATCH) {
      const slice = ids.slice(i, i + FETCH_BATCH);
      const rows = await this.db().all(
        `SELECT row_id, data, rev FROM sync_rows WHERE table_name = ? AND row_id IN (${slice.map(() => '?').join(',')})`,
        [table, ...slice],
      );
      for (const r of rows)
        found.set(String(r.row_id), { data: String(r.data), rev: String(r.rev) });
    }
    return found;
  }

  /**
   * The outbox entries this channel sends, with their rows as they are now.
   * An entry for a row that is gone goes where the row was last synced.
   */
  private entriesForChannel(
    batch: { table_name: string; row_id: string; seq: number }[],
  ): { table_name: string; row_id: string; seq: number; local: Row | null }[] {
    const db = getSQLite();
    const mine: { table_name: string; row_id: string; seq: number; local: Row | null }[] = [];
    for (const entry of batch) {
      if (!isSyncTable(entry.table_name)) {
        if (this.isPersonal) mine.push({ ...entry, local: null });
        continue;
      }
      // Each channel walks the whole outbox: an entry another channel
      // already routed (same change, same list of shared ledgers) is skipped
      // without reading its row.
      const key = `${entry.table_name}:${entry.row_id}:${entry.seq}`;
      const memo = routeMemoFresh();
      const known = memo.get(key);
      if (known !== undefined && known !== this.channel) continue;
      const found = db.getFirstSync<Row>(`SELECT * FROM "${entry.table_name}" WHERE id = ?`, [
        entry.row_id,
      ]);
      // A row that stays on the phone goes up as a delete: the cloud copy
      // must not keep it (it synced before, or an older version sent it).
      const local = found && isSyncedRow(entry.table_name, found) ? found : null;
      const channel = local
        ? channelOfRow(entry.table_name, local)
        : (recordedChannel(entry.table_name, entry.row_id) ?? PERSONAL_CHANNEL);
      memo.set(key, channel);
      if (channel === NO_CHANNEL) {
        // Goes nowhere (a ledger about to be deleted here): drop it.
        db.runSync('DELETE FROM sync_outbox WHERE table_name = ? AND row_id = ? AND seq = ?', [
          entry.table_name,
          entry.row_id,
          entry.seq,
        ]);
      } else if (channel === this.channel) mine.push({ ...entry, local });
    }
    return mine;
  }

  /**
   * Copies this channel's outbox rows into the replica. Returns how many rows
   * changed there, and how many local rows took a delete from the cloud.
   */
  private async flushOutbox(replacing = false): Promise<{ pushed: number; adopted: number }> {
    const db = getSQLite();
    const replica = this.db();
    const origin = deviceId();
    let changedRows = 0;
    let adoptedRows = 0;
    const restoreKey = `restore:${this.channel}`;
    const restoreIntent = JSON.parse(getState(restoreKey) ?? '{}') as Record<string, number>;
    // Other channels' entries stay behind, so walk the outbox in order. A
    // bulk queue gives many rows one seq, so the key is (seq, table, id).
    let after: [number, string, string] = [-1, '', ''];
    for (;;) {
      const page = db.getAllSync<{ table_name: string; row_id: string; seq: number }>(
        `SELECT table_name, row_id, seq FROM sync_outbox WHERE (seq, table_name, row_id) > (?, ?, ?)
         ORDER BY seq, table_name, row_id LIMIT ?`,
        [...after, FLUSH_BATCH],
      );
      if (!page.length) break;
      const last = page[page.length - 1];
      after = [last.seq, last.table_name, last.row_id];
      const batch = this.entriesForChannel(page);
      if (!batch.length) continue;
      const stored = new Map<string, StoredRow>();
      const idsByTable = new Map<string, string[]>();
      for (const entry of batch) {
        if (!isSyncTable(entry.table_name)) continue;
        const ids = idsByTable.get(entry.table_name) ?? [];
        ids.push(entry.row_id);
        idsByTable.set(entry.table_name, ids);
      }
      for (const [table, ids] of idsByTable) {
        for (const [id, row] of await this.storedRows(table, ids))
          stored.set(rowKey(table, id), row);
      }

      const results: { table: string; id: string; seq: number; rev: string | null }[] = [];
      // Local rows that take the cloud's delete instead (`deletedElsewhere`).
      // Or settings merged with the cloud's, `from` what they were here.
      const adopted: { table: string; id: string; data: string; from?: Row }[] = [];
      const assets = new Set<string>();
      await replica.transaction(async () => {
        for (const entry of batch) {
          const table = entry.table_name;
          const id = entry.row_id;
          if (!isSyncTable(table)) {
            results.push({ table, id, seq: entry.seq, rev: null });
            continue;
          }
          const local = entry.local;
          const before = stored.get(rowKey(table, id));
          const restoring = restoreIntent[rowKey(table, id)] === entry.seq;
          if (!local) {
            if (before) {
              // A recovery delete must beat stale edits on other phones too.
              if (restoring && localColumns(table).has('deleted_at')) {
                const previous = JSON.parse(before.data) as Row;
                let rev = before.rev;
                if (previous.deleted_at == null) {
                  const time = new Date().toISOString();
                  rev = nextRev();
                  await replica.run(
                    'UPDATE sync_rows SET data = ?, rev = ?, origin = ?, updated_at = ? WHERE table_name = ? AND row_id = ?',
                    [
                      JSON.stringify({ ...previous, deleted_at: time, updated_at: time }),
                      rev,
                      origin,
                      Date.now(),
                      table,
                      id,
                    ],
                  );
                  changedRows += 1;
                }
                results.push({ table, id, seq: entry.seq, rev });
                continue;
              }
              await replica.run('DELETE FROM sync_rows WHERE table_name = ? AND row_id = ?', [
                table,
                id,
              ]);
              changedRows += 1;
            }
            results.push({ table, id, seq: entry.seq, rev: null });
            continue;
          }
          const recorded = db.getFirstSync<{ rev: string }>(
            'SELECT rev FROM sync_row_meta WHERE table_name = ? AND row_id = ? AND channel = ?',
            [table, id, this.channel],
          )?.rev;
          const refreshes = !!recorded?.startsWith(REFRESH_REV);
          const seen = refreshes ? recorded?.slice(REFRESH_REV.length) : recorded;
          if (
            !restoring &&
            before &&
            ((deletedElsewhere(seen ?? null, before, local) &&
              !localGroupEntryStands(table, local, parseStored(before.data))) ||
              (!seen && generatedElsewhere(JSON.parse(before.data) as Row, local)))
          ) {
            adopted.push({ table, id, data: before.data });
            results.push({ table, id, seq: entry.seq, rev: before.rev });
            continue;
          }
          const groupEntry =
            before && !restoring
              ? await this.mergeGroupEntry(table, before, local, replacing)
              : null;
          if (groupEntry === 'stored') {
            if (before) {
              adopted.push({ table, id, data: before.data });
              results.push({ table, id, seq: entry.seq, rev: before.rev });
            }
            continue;
          }
          const merged =
            groupEntry ??
            (before && !restoring
              ? (mergeMigratedSettings(table, seen, before, local) ??
                keepSpendingChoice(table, before, local) ??
                // With this phone's data to be the cloud's, it goes up as it is.
                (replacing ? null : keepMoveIntoGroup(table, seen, before, local)) ??
                (refreshes ? keepAddedColumns(table, before, local) : null))
              : null);
          const data = encodeRow(table, merged ?? local, before?.data ?? null, !this.isPersonal);
          if (merged) adopted.push({ table, id, data, from: local });
          // Only device-local columns changed (a backup timestamp, say), with
          // at most the `updated_at` that saving them stamps: the cloud copy
          // stays as it is.
          if (before && sameExceptUpdatedAt(before.data, data)) {
            results.push({ table, id, seq: entry.seq, rev: before.rev });
            continue;
          }
          const rev = nextRev();
          if (before) {
            await replica.run(
              `UPDATE sync_rows SET data = ?, rev = ?, origin = ?, updated_at = ?
               WHERE table_name = ? AND row_id = ?`,
              [data, rev, origin, Date.now(), table, id],
            );
          } else {
            await replica.run(
              `INSERT INTO sync_rows (table_name, row_id, data, rev, origin, updated_at)
               VALUES (?, ?, ?, ?, ?, ?)`,
              [table, id, data, rev, origin, Date.now()],
            );
          }
          changedRows += 1;
          results.push({ table, id, seq: entry.seq, rev });
          // Only images this edit adds: one the stored row already pointed at
          // was queued when that row was written (and stays queued until it
          // is up), so editing the amount of a photographed expense, or any
          // setting beside the profile photo, uploads nothing again.
          collectAssetRefs(table, merged ?? local, assets, storedAssetRefs(table, before?.data));
        }
        // Queued before the replica commits these rows: an app killed in
        // between must not leave a stored row naming an image that no queue
        // holds (the next round would find the row unchanged and push it
        // without its image). If the commit fails instead, the outbox entry
        // stays and the extra queue entry only uploads the image early.
        queueMedia(assets, this.channel);
      });
      db.withTransactionSync(() => {
        for (const r of results) {
          // Only clear the entry if the row did not change again meanwhile.
          db.runSync('DELETE FROM sync_outbox WHERE table_name = ? AND row_id = ? AND seq = ?', [
            r.table,
            r.id,
            r.seq,
          ]);
          recordRev(r.table, r.id, r.rev, this.channel);
          // The choice went up, unless it was changed again meanwhile.
          if (r.table === 'album_members') {
            db.runSync(
              `DELETE FROM sync_state WHERE key = ? AND NOT EXISTS
                 (SELECT 1 FROM sync_outbox WHERE table_name = ? AND row_id = ?)`,
              [spendingChoiceKey(r.id), r.table, r.id],
            );
          }
          // A later user edit supersedes this row's recovery operation too.
          if ((restoreIntent[rowKey(r.table, r.id)] ?? Infinity) <= r.seq)
            delete restoreIntent[rowKey(r.table, r.id)];
        }
        setState(
          restoreKey,
          Object.keys(restoreIntent).length ? JSON.stringify(restoreIntent) : null,
        );
        if (results.some((r) => r.table === 'settings')) {
          setState(MIGRATED_SETTINGS_KEY, null);
          setState(MIGRATED_BASE_KEY, null);
          setState(ADDED_SETTINGS_KEY, null);
        }
        if (!adopted.length) return;
        setState('applying', '1');
        try {
          for (const { table, id, data, from } of adopted) {
            const row = decodeRow(table, data, localColumns(table), !this.isPersonal);
            if (row && from) {
              // A setting saved while this ran stays, and its own entry sends it.
              const now = db.getFirstSync<Row>(`SELECT * FROM "${table}" WHERE id = ?`, [id]);
              for (const column of Object.keys(row))
                if (column !== 'id' && now && now[column] !== from[column])
                  row[column] = now[column];
            }
            if (!row || writeRowSafely(table, row, !this.isPersonal) !== true) {
              // Not written: forget the revision, so the next pull applies it.
              recordRev(table, id, null, this.channel);
              continue;
            }
            adoptedRows += 1;
            if (row.deleted_at == null) collectAssetRefs(table, row, this.adoptedImages);
            queueMissingMedia(
              [...this.adoptedImages].filter((path) => !assetFile(path).exists),
              this.channel,
            );
          }
        } finally {
          setState('applying', '0');
        }
      });
    }
    // Nothing was queued after all: no later edit is to be taken for the update's.
    if (
      this.isPersonal &&
      getState(MIGRATED_SETTINGS_KEY) !== null &&
      !db.getFirstSync("SELECT 1 FROM sync_outbox WHERE table_name = 'settings'")
    ) {
      setState(MIGRATED_SETTINGS_KEY, null);
      setState(MIGRATED_BASE_KEY, null);
    }
    return { pushed: changedRows, adopted: adoptedRows };
  }

  /**
   * What goes up for a shared album's entry the cloud has another copy of
   * (`groupEntryStands`): the copy that stands, with what the user added to
   * the other. 'stored' when that is the cloud's as it is, null when it is
   * this phone's as it is (or both are one copy: an ordinary edit).
   */
  private async mergeGroupEntry(
    table: string,
    before: StoredRow,
    local: Row,
    replacing: boolean,
  ): Promise<Row | 'stored' | null> {
    const stored = parseStored(before.data);
    if (replacing) {
      // This phone's data is to be the cloud's: only an entry still waiting
      // for its account takes the cloud's, which knows it.
      const waiting =
        groupEntryAccount(table, local) === null && groupEntryAccount(table, stored) !== null;
      if (!waiting) return null;
    }
    if (await this.storedGroupEntryStands(table, stored, local)) {
      const merged = withOwnFields(stored, local);
      return merged === stored ? 'stored' : merged;
    }
    if (replacing) return null;
    if (!groupEntryStands(table, local, stored)) return null;
    if (deletedForGood(table, stored)) return 'stored';
    const merged = withOwnFields(local, stored);
    return merged === local ? null : merged;
  }

  /**
   * Whether the cloud's copy stands. Not when its account is gone from both
   * sides (this phone's data has just replaced the cloud copy).
   */
  private async storedGroupEntryStands(table: string, stored: Row, local: Row): Promise<boolean> {
    if (!groupEntryStands(table, stored, local) || deletedForGood(table, local)) return false;
    const account = groupEntryAccount(table, stored);
    return (
      !account ||
      !!getSQLite().getFirstSync('SELECT 1 FROM accounts WHERE id = ?', [account]) ||
      (await this.storedRows('accounts', [account])).size > 0
    );
  }

  /** Rows other phones changed or removed, minus those this phone is still sending. */
  private async remoteChanges(): Promise<{
    changed: RevEntry[];
    removed: { table: string; id: string }[];
  }> {
    const remote: RevEntry[] = (
      await this.db().all('SELECT table_name, row_id, rev FROM sync_rows')
    ).map((r) => ({ table: String(r.table_name), id: String(r.row_id), rev: String(r.rev) }));
    const local: RevEntry[] = getSQLite()
      .getAllSync<{ table_name: string; row_id: string; rev: string }>(
        'SELECT table_name, row_id, rev FROM sync_row_meta WHERE channel = ?',
        [this.channel],
      )
      .map((r) => ({ table: r.table_name, id: r.row_id, rev: r.rev }));
    const pending = outboxKeys();
    // A shared ledger's database only ever carries that ledger's rows, and a
    // shared album's only its group's tables (`channelOfRow` checks each row).
    const album = listAlbumShares().some((share) => share.shareId === this.channel);
    const carried = (table: string) =>
      this.isPersonal || (album ? isGroupTable(table) : isLedgerScoped(table));
    const keep = (e: { table: string; id: string }) =>
      isSyncTable(e.table) && carried(e.table) && !pending.has(rowKey(e.table, e.id));
    const diff = diffRevs(remote, local);
    return { changed: diff.changed.filter(keep), removed: diff.removed.filter(keep) };
  }

  /** Writes rows other phones changed into the app tables. Returns rows written or removed. */
  private async applyRemoteChanges(opts: { attaching?: boolean } = {}): Promise<number> {
    const { changed, removed } = await this.remoteChanges();
    if (!changed.length && !removed.length) return 0;
    // Ledger rows leaving the user's own copy may have moved to a ledger
    // shared from another phone: learn of it first, so they are kept.
    let deferLedgerRemovals = false;
    if (
      this.isPersonal &&
      this.config.beforeLedgerRemovals &&
      removed.some((item) => isLedgerScoped(item.table))
    ) {
      // Without the list (offline Worker), those removals wait for a later
      // sync; everything else applies now.
      deferLedgerRemovals = !(await this.config.beforeLedgerRemovals().then(
        () => true,
        () => false,
      ));
      this.removalsDeferred = deferLedgerRemovals;
    }

    const fetched: { table: SyncTable; id: string; rev: string; data: string }[] = [];
    const idsByTable = new Map<SyncTable, string[]>();
    for (const entry of changed) {
      const table = entry.table as SyncTable;
      const ids = idsByTable.get(table) ?? [];
      ids.push(entry.id);
      idsByTable.set(table, ids);
    }
    for (const [table, ids] of idsByTable) {
      for (const [id, row] of await this.storedRows(table, ids)) {
        fetched.push({ table, id, rev: row.rev, data: row.data });
      }
    }
    // Parents before children, so a child row can tell which ledger it is in.
    const order = (table: string) => SYNC_TABLES.indexOf(table as SyncTable);
    fetched.sort((a, b) => order(a.table) - order(b.table));

    const db = getSQLite();
    const assets = new Set<string>();
    let applied = 0;
    let failure: Error | null = null;
    applyQuietly(() => {
      // Re-read: the user may have edited a row while the data was fetched,
      // and their edit wins.
      const pendingNow = outboxKeys();
      // Deletions first, so a replacement row with a new id does not clash
      // with the one it replaces.
      for (const item of removed) {
        if (pendingNow.has(rowKey(item.table, item.id))) continue;
        if (deferLedgerRemovals && isLedgerScoped(item.table)) continue;
        // A row that moved to another channel (its ledger was shared) stays,
        // and so does one that never syncs (`isSyncedRow`).
        if (tableExists(item.table) && this.removableHere(item.table, item.id)) {
          // A typed rate returned to automatic elsewhere: keep the number until
          // this phone's next download, as amounts without a rate count 1:1.
          // No dates: it is no download, and is due one (`lastApiFetchFor`).
          const removeSql =
            item.table === 'exchange_rates'
              ? `UPDATE exchange_rates SET source = 'api', as_of_date = '', updated_at = '' WHERE id = ?`
              : `DELETE FROM "${item.table}" WHERE id = ?`;
          applied += db.runSync(removeSql, [item.id]).changes;
        }
        recordRev(item.table, item.id, null, this.channel);
      }
      for (const item of fetched) {
        if (!tableExists(item.table) || pendingNow.has(rowKey(item.table, item.id))) continue;
        const row = decodeRow(item.table, item.data, localColumns(item.table), !this.isPersonal);
        if (!row || !this.accepts(item.table, row)) continue;
        if (!isSyncedRow(item.table, row)) {
          // Sent by an older version (a downloaded rate): this phone keeps
          // its own.
          recordRev(item.table, item.id, item.rev, this.channel);
          continue;
        }
        if (opts.attaching && this.localIsNewer(item.table, row)) {
          // Edited here while signed out: this phone's copy goes up instead.
          db.runSync(ENQUEUE_ROW_SQL, [item.table, item.id]);
          recordRev(item.table, item.id, item.rev, this.channel);
          continue;
        }
        const here = this.isPersonal ? groupEntryKeptHere(item.table, row) : null;
        if (here) {
          // Another phone made this entry again (an older app guesses its
          // account): the user's own stays, and goes back up, with what the
          // user added to the other copy.
          const merged = withOwnFields(here, row);
          if (merged !== here) {
            const [sql, params] = buildWrite(item.table, merged, true);
            db.runSync(sql, params);
            collectAssetRefs(item.table, merged, assets);
          }
          db.runSync(ENQUEUE_ROW_SQL, [item.table, item.id]);
          recordRev(item.table, item.id, item.rev, this.channel);
          applied += 1;
          continue;
        }
        const written = writeRowSafely(item.table, row, !this.isPersonal);
        if (written instanceof Error) {
          if (isGroupTable(item.table)) {
            // A shared album's group is written by everyone in it. A row of
            // theirs this phone cannot store is passed over for good (until
            // it changes), never an error that stays up or keeps the owner
            // from stopping the share.
            recordRev(item.table, item.id, item.rev, this.channel);
            continue;
          }
          // Left unrecorded, so every later sync tries it again.
          failure ??= written;
          continue;
        }
        if (written) {
          applied += 1;
          collectAssetRefs(item.table, row, assets);
        }
        recordRev(item.table, item.id, item.rev, this.channel);
      }
    });
    this.applyFailure ??= failure;
    await this.downloadMedia(assets);
    return applied;
  }

  /** Whether this phone's copy of a row was edited after the pulled one. */
  private localIsNewer(table: string, row: Row): boolean {
    if (typeof row.updated_at !== 'string' || !localColumns(table).has('updated_at')) return false;
    const local = getSQLite().getFirstSync<Row>(`SELECT * FROM "${table}" WHERE id = ?`, [
      String(row.id ?? ''),
    ]);
    if (local && generatedElsewhere(row, local)) return false;
    return typeof local?.updated_at === 'string' && local.updated_at > row.updated_at;
  }

  /**
   * Whether a delete pulled from this channel may remove this phone's copy of
   * a row: it belongs to this channel (`ownsLocalRow`) and is one that syncs.
   */
  private removableHere(table: string, id: string): boolean {
    const shared = routesByShare(table);
    if (!shared && syncedRowSql(table) === '1') return this.isPersonal;
    const local = getSQLite().getFirstSync<Row>(`SELECT * FROM "${table}" WHERE id = ?`, [id]);
    if (!local) return shared || this.isPersonal;
    if (!isSyncedRow(table, local)) return false;
    return shared ? channelOfRow(table, local) === this.channel : this.isPersonal;
  }

  /** Whether this phone's copy of a row (if any) belongs to this channel. */
  private ownsLocalRow(table: string, id: string): boolean {
    // Nothing shared that could hold it: the row is the user's own.
    if (!routesByShare(table)) return this.isPersonal;
    const local = getSQLite().getFirstSync<Row>(`SELECT * FROM "${table}" WHERE id = ?`, [id]);
    return !local || channelOfRow(table, local) === this.channel;
  }

  /**
   * Whether a pulled row may be written. It must belong to this channel, and
   * so must the row it would replace: the user's own copy skips rows of
   * ledgers now shared, and a shared ledger's database (which its members
   * write to) can never reach the user's settings or another ledger.
   */
  private accepts(table: string, row: Row): boolean {
    if (channelOfRow(table, row) !== this.channel) return false;
    return this.ownsLocalRow(table, String(row.id ?? ''));
  }

  /**
   * Once a ledger is shared, its rows leave the user's own cloud copy (they
   * live in the ledger's database now), so other phones stop reading them
   * from there. Personal channel only; done once per shared ledger.
   */
  private async detachSharedLedgers(): Promise<void> {
    for (const ledger of listSharedLedgers()) {
      if (getState(detachedKey(ledger.shareId)) === '1') continue;
      // Only once the ledger's own database has its rows (this phone's
      // channel pushed them): until then the user's copy is the only one.
      if (getState(attachedKey(ledger.shareId)) !== '1') continue;
      await this.detachLedger(ledger.ledgerId);
      setState(detachedKey(ledger.shareId), '1');
    }
  }

  /**
   * Deletes a ledger's rows from the user's own cloud copy. Found by this
   * phone's rows of the ledger (their revisions are on the ledger's channel
   * by now, so they cannot be found through sync_row_meta).
   */
  private async detachLedger(ledgerId: string): Promise<void> {
    const replica = this.db();
    const db = getSQLite();
    await replica.transaction(async () => {
      for (const table of SYNC_TABLES) {
        if (!isLedgerScoped(table) || !tableExists(table)) continue;
        const ids = db
          .getAllSync<{
            id: string;
          }>(`SELECT id FROM "${table}" WHERE ${inLedgersSql(table, [ledgerId])}`)
          .map((row) => row.id);
        for (let i = 0; i < ids.length; i += FETCH_BATCH) {
          const slice = ids.slice(i, i + FETCH_BATCH);
          await replica.run(
            `DELETE FROM sync_rows WHERE table_name = ? AND row_id IN (${slice.map(() => '?').join(',')})`,
            [table, ...slice],
          );
        }
      }
    });
  }

  // -------------------------------------------------------------------------
  // Images

  /** Images the cloud refused, and when each is next tried. */
  private readonly refusedImages = new Map<string, number>();
  private uploadsPausedUntil = 0;

  /**
   * Uploads one image, and says whether the cloud has it now. A refusal does
   * not throw: the image stays queued, and the rows still sync without it. One
   * refused image used to stop every later sync, so nothing the user entered
   * left the phone.
   */
  private async sendImage(token: string, path: string): Promise<boolean> {
    if (Date.now() < this.uploadsPausedUntil) return false;
    try {
      await uploadWithRetry(() => uploadMedia(token, this.config.mediaPath, path, assetFile(path)));
      return true;
    } catch (error) {
      const status = Number((error as { status?: unknown } | null)?.status);
      const pause = UPLOADS_PAUSED_MS[status];
      if (pause) this.uploadsPausedUntil = Date.now() + pause;
      else if (REFUSED_IMAGE.has(status)) {
        this.refusedImages.set(path, Date.now() + REFUSED_IMAGE_RETRY_MS);
      } else throw error;
      if (!reportedRefusals.has(status)) {
        reportedRefusals.add(status);
        reportError(error, { scope: 'cloud_sync', stage: 'image_refused' });
      }
      return false;
    }
  }

  /** Uploads every queued image the cloud does not have yet. */
  private async uploadPendingMedia(): Promise<void> {
    if (Date.now() < this.uploadsPausedUntil) return;
    const db = getSQLite();
    const channel = this.channel;
    const queued = db
      .getAllSync<{
        path: string;
      }>('SELECT path FROM sync_media_pending WHERE channel = ?', [channel])
      .map((r) => r.path);
    if (!queued.length) return;
    const done = (path: string) =>
      db.runSync('DELETE FROM sync_media_pending WHERE path = ? AND channel = ?', [path, channel]);
    // An image no longer on disk cannot go up; nothing references it either.
    const onDisk: string[] = [];
    for (const path of queued) {
      if (!assetFile(path).exists) done(path);
      else if (Date.now() >= (this.refusedImages.get(path) ?? 0)) onDisk.push(path);
    }
    if (!onDisk.length) return;
    const token = await this.config.getSessionToken();
    const { mediaPath } = this.config;
    // A single newly-captured photo (receipt, cover, icon) skips `/exists` and
    // uploads directly, saving an entire HTTP + D1 + R2 HEAD round trip.
    if (onDisk.length === 1) {
      const path = onDisk[0];
      if (await this.sendImage(token, path)) done(path);
      return;
    }
    for (let i = 0; i < onDisk.length; i += MEDIA_BATCH) {
      const slice = onDisk.slice(i, i + MEDIA_BATCH);
      const existing = await existingMedia(token, mediaPath, slice);
      await inParallel(slice, UPLOAD_CONCURRENCY, async (path) => {
        if (existing.has(path) || (await this.sendImage(token, path))) done(path);
      });
    }
  }

  private askedForGivenUp = false;

  /**
   * Once per launch, asks in one request whether any image this phone gave up
   * on has arrived since: one the cloud refused at first (its storage was
   * full) goes up long after its row. Those are downloaded like new ones.
   */
  private async askForGivenUpImages(): Promise<void> {
    if (this.askedForGivenUp) return;
    this.askedForGivenUp = true;
    const db = getSQLite();
    const paths = db
      .getAllSync<{
        path: string;
      }>('SELECT path FROM sync_media_missing WHERE channel = ? AND attempts >= ?', [
        this.channel,
        MAX_DOWNLOAD_ATTEMPTS,
      ])
      .map((row) => row.path)
      .filter(isUserAssetRelativePath);
    try {
      for (let i = 0; i < paths.length; i += MEDIA_BATCH) {
        const token = await this.config.getSessionToken();
        const slice = paths.slice(i, i + MEDIA_BATCH);
        for (const path of await existingMedia(token, this.config.mediaPath, slice)) {
          db.runSync('UPDATE sync_media_missing SET attempts = 0 WHERE path = ? AND channel = ?', [
            path,
            this.channel,
          ]);
        }
      }
    } catch {
      // Asked again at the next launch: a missing image must not stop the data.
    }
  }

  /**
   * Downloads `paths` that are not on disk, plus (at most every 10 minutes)
   * any earlier download that failed. Never throws: a missing image must not
   * stop the data (the row shows its fallback), and it is retried later. Most
   * failures are images the cloud never had (gone from the phone that added
   * them), so trying them on every sync only held each sync up.
   */
  private async downloadMedia(paths: Set<string>): Promise<void> {
    const db = getSQLite();
    const channel = this.channel;
    queueMissingMedia(
      [...paths].filter((path) => isUserAssetRelativePath(path) && !assetFile(path).exists),
      channel,
    );
    const retryAll = Date.now() >= this.missingRetryAt;
    if (!retryAll && !paths.size) return;
    if (retryAll) await this.askForGivenUpImages();
    const rawMissing = db
      .getAllSync<{
        path: string;
      }>('SELECT path FROM sync_media_missing WHERE channel = ? AND attempts < ?', [
        channel,
        MAX_DOWNLOAD_ATTEMPTS,
      ])
      .map((r) => r.path);
    const missing: string[] = [];
    for (const path of rawMissing) {
      if (!isUserAssetRelativePath(path)) {
        // Clean up bogus bundled logo / card-design paths queued by older builds.
        db.runSync('DELETE FROM sync_media_missing WHERE path = ? AND channel = ?', [
          path,
          channel,
        ]);
        continue;
      }
      if (retryAll || paths.has(path)) missing.push(path);
    }
    if (retryAll) this.missingRetryAt = Date.now() + MISSING_MEDIA_RETRY_MS;
    if (!missing.length) return;
    let token: string;
    try {
      token = await this.config.getSessionToken();
    } catch {
      return;
    }
    let downloaded = 0;
    const next = async (): Promise<void> => {
      const path = missing.shift();
      if (!path) return;
      const file = assetFile(path);
      // Downloaded beside the image and moved into place once complete: an
      // interrupted download must not leave a partial file that looks done.
      const partial = assetFile(`${path}.part`);
      try {
        if (!file.exists) {
          const parent = file.parentDirectory;
          if (!parent.exists) parent.create({ intermediates: true });
          if (partial.exists) partial.delete();
          await downloadMedia(token, this.config.mediaPath, path, partial);
          partial.moveSync(file);
          downloaded += 1;
        }
        db.runSync('DELETE FROM sync_media_missing WHERE path = ? AND channel = ?', [
          path,
          channel,
        ]);
      } catch {
        if (partial.exists) partial.delete();
        db.runSync(
          'UPDATE sync_media_missing SET attempts = attempts + 1 WHERE path = ? AND channel = ?',
          [path, channel],
        );
      }
      await next();
    };
    await Promise.all(Array.from({ length: DOWNLOAD_CONCURRENCY }, next));
    // Icons drawn before their file arrived were remembered as missing.
    if (downloaded > 0) invalidateCustomUriCache();
  }
}

/**
 * Runs `fn` over `items`, `concurrency` at a time. The first failure stops
 * new work; it is thrown once the work in flight has settled.
 */
async function inParallel<T>(
  items: readonly T[],
  concurrency: number,
  fn: (item: T) => Promise<void>,
): Promise<void> {
  let next = 0;
  let failure: { error: unknown } | null = null;
  const worker = async () => {
    while (!failure && next < items.length) {
      const item = items[next++];
      try {
        await fn(item);
      } catch (error) {
        failure ??= { error };
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  if (failure) throw (failure as { error: unknown }).error;
}

/**
 * Runs one image upload, again after a short wait while the failure looks
 * passing: the upload broke on the phone (`network`), the server failed
 * (`server` without a 4xx status), or something on the way timed it out (a
 * 408, which the Worker never sends). A refused session, Pro or image is
 * final, and so is a full cloud (507).
 */
async function uploadWithRetry(upload: () => Promise<void>): Promise<void> {
  for (let attempt = 0; ; attempt++) {
    try {
      await upload();
      return;
    } catch (error) {
      const { code, status } = (error ?? {}) as { code?: unknown; status?: unknown };
      const refused =
        status === 507 ||
        (typeof status === 'number' && status >= 400 && status < 500 && status !== 408);
      const passing = code === 'network' || (code === 'server' && !refused);
      if (!passing || attempt >= UPLOAD_RETRY_DELAYS_MS.length) throw error;
      await new Promise((resolve) => setTimeout(resolve, UPLOAD_RETRY_DELAYS_MS[attempt]));
    }
  }
}

function assetFile(relativePath: string): File {
  return new File(Paths.document, 'user-assets', relativePath);
}

/**
 * Turso 0.8.3 refuses every pull into this replica, so only a fresh download
 * gets it syncing again:
 * - the engine's own bookkeeping no longer matches the replica's WAL (like
 *   tursodatabase/turso#8366);
 * - the replica's files were put back from an older copy (an Android or
 *   iCloud backup restored, a phone-to-phone transfer): the cloud's record of
 *   this replica's pushes is ahead of what its files remember;
 * - the replica's file is damaged (`Corrupt database`, such as a TEXT value
 *   that is not UTF-8, which the app cannot write): the same read fails every
 *   pull. A server's damage report carries its HTTP status and body (`status=500,
 *   body=…`, in either of the engine's two formats) and is not ours to rebuild.
 */
function isStuckReplicaError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes('unable to checkpoint synced portion of WAL') ||
    message.includes('remote_pull_gen > local_pull_gen') ||
    (message.includes('Corrupt database') && !/status=\d+, body=/.test(message))
  );
}

/**
 * Deletes the local replica files of a channel: the user's own (sign-out,
 * account deletion) or a shared ledger's (no longer shared or joined).
 */
export function deleteReplicaFiles(userId: string, channel: string = PERSONAL_CHANNEL): void {
  const mod = loadTurso();
  if (!mod) return;
  try {
    const path = mod.getDbPath(replicaFileName(userId, channel));
    const slash = path.lastIndexOf('/');
    const dir = new Directory(`file://${path.slice(0, slash)}`);
    const base = path.slice(slash + 1);
    if (!dir.exists) return;
    for (const entry of dir.list()) {
      if (entry.name.startsWith(base)) entry.delete();
    }
  } catch (error) {
    console.warn('[cloudSync] replica cleanup failed', error);
  }
}
