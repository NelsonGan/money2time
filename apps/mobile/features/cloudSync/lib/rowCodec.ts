// Turning an app row into the JSON stored in the cloud copy, and back. Pure.
//
// The cloud keeps each row as one JSON object, so app updates that add columns
// need no cloud migration. Two rules keep mixed app versions safe:
// - Writing merges over the stored JSON, so a phone on an older app version
//   keeps the fields it does not know about instead of erasing them.
// - Reading keeps only the columns this phone's table has.
// Device-local columns (syncTables.ts: some settings, and a shared ledger's
// preferences) never leave the phone and are never overwritten by another
// phone's values. `shared`: the row syncs with a shared ledger's database.

import { PAYMENT_ACCOUNT_STAMP } from '../../albums/lib/groupPlan';
import { isDeviceLocalColumn } from './syncTables';

export type RowValue = string | number | null;
export type Row = Record<string, RowValue>;

function isRowValue(value: unknown): value is RowValue {
  return value === null || typeof value === 'string' || typeof value === 'number';
}

/**
 * Whether two stored copies of a row hold the same data apart from
 * `updated_at`. Saving a device-local setting (a backup time, the open
 * ledger, the last rate fetch) still stamps the settings row's `updated_at`,
 * and a stamp alone is nothing for another phone to download.
 */
export function sameExceptUpdatedAt(a: string, b: string): boolean {
  if (a === b) return true;
  const left = parseStored(a);
  const right = parseStored(b);
  if (!('updated_at' in left) || !('updated_at' in right)) return false;
  delete left.updated_at;
  delete right.updated_at;
  return JSON.stringify(left) === JSON.stringify(right);
}

/**
 * Tables with pre-existing singleton rows (`settings` `'primary'`, `ledgers`
 * `'default'`) that arrive via UPDATE rather than INSERT on another phone:
 * keep explicit `null` values so clearing a field on one phone always clears
 * any pre-existing local value on another phone.
 */
const KEEP_EXPLICIT_NULL_TABLES: ReadonlySet<string> = new Set(['settings', 'ledgers']);

/**
 * The JSON to store for `localRow`, merged over the stored copy if any.
 *
 * For UUID-keyed tables, columns that are `null` and have never been set in
 * `storedJson` are omitted: SQLite defaults every nullable column in the
 * schema to `NULL` on INSERT, so older and newer app versions write identical
 * rows while cutting JSON payload size by ~45–68% on wide tables like
 * `transactions` and `accounts`. If a column already exists in `storedJson`
 * (e.g. a previously non-null value cleared to `null`, or a legacy row), the
 * explicit `null` is kept so older apps clear it on UPDATE and existing rows
 * do not churn on full re-uploads.
 */
export function encodeRow(
  table: string,
  localRow: Row,
  storedJson: string | null,
  shared = false,
): string {
  const merged: Row = {};
  const stored = parseStored(storedJson);
  for (const [column, value] of Object.entries(stored)) {
    if (!isDeviceLocalColumn(table, column, shared)) merged[column] = value;
  }
  const keepNulls = KEEP_EXPLICIT_NULL_TABLES.has(table);
  for (const [column, value] of Object.entries(localRow)) {
    if (isDeviceLocalColumn(table, column, shared)) continue;
    // Blobs never occur in the app's tables; anything not JSON-safe is skipped.
    if (!isRowValue(value)) continue;
    if (value === null && !keepNulls && !(column in merged)) continue;
    merged[column] = value;
  }
  return JSON.stringify(merged);
}

/**
 * The column values to write locally for a stored row: only columns this
 * phone's table has, never a device-local setting. Returns null when the JSON
 * is unreadable or has no id.
 */
export function decodeRow(
  table: string,
  storedJson: string,
  localColumns: ReadonlySet<string>,
  shared = false,
): Row | null {
  const stored = parseStored(storedJson);
  if (typeof stored.id !== 'string' || !stored.id) return null;
  const row: Row = {};
  for (const [column, value] of Object.entries(stored)) {
    if (!localColumns.has(column) || isDeviceLocalColumn(table, column, shared)) continue;
    row[column] = value;
  }
  return row;
}

/** A stored row's JSON; empty when it cannot be read. */
export function parseStored(json: string | null): Row {
  if (!json) return {};
  try {
    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const row: Row = {};
    for (const [column, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (isRowValue(value)) row[column] = value;
    }
    return row;
  } catch {
    return {};
  }
}

/**
 * In front of a recorded revision whose row has to be taken from the cloud
 * again, since this app has columns now that the one that took it did not
 * (migration 125). It differs from every revision, so the next apply takes it.
 */
export const REFRESH_REV = 'refresh:';

/**
 * Whether the cloud's copy is a tombstone made after this phone last saw the
 * row (`seenRev`), while this phone changed its older, live copy: a phone that
 * was offline running a recurring rule deleted elsewhere, say. The delete
 * wins, since sending the stale copy would bring the row back on every phone.
 * A row this phone saw deleted and then revived itself (a budget line added
 * back) goes up as usual. A row merely missing from the cloud copy is not a
 * delete: sharing a ledger moves its rows out of the user's own copy.
 */
export function deletedElsewhere(
  seenRev: string | null,
  stored: { data: string; rev: string } | undefined,
  local: Row,
): boolean {
  if (!seenRev || !stored || stored.rev === seenRev || local.deleted_at != null) return false;
  return parseStored(stored.data).deleted_at != null;
}

/**
 * Whether a row is the user's own side of a shared album's bill, which every
 * phone of theirs makes again from the group when it lacks it, under the same
 * id: the bill's entry, a payment's entry (`<bill>:t:…`, `<bill>:x:…`) or a
 * share (`<bill>:…`). A bill keeps its album category once the album is no
 * longer shared, which `album_group_id` does not outlive. See features/albums/services/albumGroupSync.ts.
 */
function isGroupEntry(table: string, row: Row): boolean {
  if (table === 'transactions') {
    return (
      row.album_group_id != null || row.album_category != null || /:[tx]:/.test(String(row.id))
    );
  }
  return table === 'transaction_splits' && String(row.id).startsWith(`${row.transaction_id}:`);
}

/** The account a `isGroupEntry` row says its money went through, if any. */
export function groupEntryAccount(table: string, row: Row): string | null {
  const account =
    table === 'transaction_splits'
      ? row.payback_account_id
      : (row.account_id ?? row.from_account_id);
  return account == null ? null : String(account);
}

/**
 * Whether `kept` stands over `other`, two copies of one group entry that were
 * made independently. The copy with an account stands over one waiting
 * for it. An explicit account choice for a payment takes priority, then
 * the earlier copy. Two versions of one copy are ordinary edits.
 */
export function groupEntryStands(table: string, kept: Row, other: Row): boolean {
  if (!isGroupEntry(table, kept) && !isGroupEntry(table, other)) return false;
  const [mine, theirs] = [String(kept.created_at ?? ''), String(other.created_at ?? '')];
  if (!mine || !theirs || mine === theirs) return false;
  const explicit =
    table === 'transaction_splits' &&
    (mine === PAYMENT_ACCOUNT_STAMP || theirs === PAYMENT_ACCOUNT_STAMP);
  // The member's row is reused when a payment is undone or replaced. A
  // choice for one payment must never hold that row against the next one.
  if (explicit && kept.settlement_id !== other.settlement_id) return false;
  const placed = groupEntryAccount(table, kept) !== null;
  if (placed !== (groupEntryAccount(table, other) !== null)) return placed;
  if (explicit) return mine === PAYMENT_ACCOUNT_STAMP;
  return mine < theirs;
}

/**
 * What the user adds to a shared album's entry themselves, which making it
 * again never fills in. Each group goes together, read by its first column.
 */
const OWN_ENTRY_FIELDS: readonly (readonly string[])[] = [
  ['details'],
  ['tags'],
  ['receipt_uri', 'extra_receipt_uris'],
  ['sentiment'],
  ['reimbursable', 'reimbursed_at', 'reimbursement_account_id', 'reimbursement_transaction_id'],
  ['latitude', 'longitude', 'place_name', 'place_address', 'place_id', 'place_category'],
];
/** Whether a column holds what it does when the user has given nothing. */
const unfilled = (field: string, value: RowValue | undefined) =>
  value == null ||
  value === '' ||
  (field === 'sentiment' && value === 'neutral') ||
  (field === 'reimbursable' && value === 0);

/**
 * `kept`, with what the user added only to `other`: the copy of a group entry
 * that stands (`groupEntryStands`) replaces the whole row, and a note or a
 * receipt added to the other copy must not go with it. `kept` itself when
 * there is nothing to take.
 */
export function withOwnFields(kept: Row, other: Row): Row {
  const taken: Row = {};
  for (const fields of OWN_ENTRY_FIELDS) {
    const [first] = fields;
    if (!unfilled(first, kept[first]) || unfilled(first, other[first])) continue;
    for (const field of fields) taken[field] = other[field] ?? null;
  }
  return Object.keys(taken).length ? { ...kept, ...taken } : kept;
}

/**
 * SQL to write one decoded row, as `[sql, params]`: an UPDATE when this phone
 * already has the row, else an INSERT. Not an upsert: SQLite checks NOT NULL
 * on the insert half first, and a settings row arrives without its
 * device-local columns (purchase identity, created_at), which would fail.
 */
export function buildWrite(table: string, row: Row, exists: boolean): [string, RowValue[]] {
  const columns = Object.keys(row);
  if (exists) {
    const updates = columns.filter((c) => c !== 'id');
    if (!updates.length) return ['SELECT 1', []];
    return [
      `UPDATE "${table}" SET ${updates.map((c) => `"${c}" = ?`).join(', ')} WHERE id = ?`,
      [...updates.map((c) => row[c] ?? null), row.id ?? null],
    ];
  }
  return [
    `INSERT INTO "${table}" (${columns.map((c) => `"${c}"`).join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
    columns.map((c) => row[c] ?? null),
  ];
}

/** A new, unique revision: this phone's id and a time-ordered counter. */
export function makeRev(deviceId: string, nowMs: number, counter: number): string {
  return `${nowMs.toString(36)}.${counter.toString(36)}.${deviceId}`;
}

export interface RevEntry {
  table: string;
  id: string;
  rev: string;
}

export interface RevDiff {
  /** Rows the cloud has at a revision this phone has not applied. */
  changed: RevEntry[];
  /** Rows this phone had from the cloud that are no longer there. */
  removed: { table: string; id: string }[];
}

/** One key for a (table, id) pair, for sets and maps. */
export function rowKey(table: string, id: string): string {
  return `${table}\u0000${id}`;
}

/** Compares the cloud's revisions with the ones this phone last saw. */
export function diffRevs(remote: Iterable<RevEntry>, local: Iterable<RevEntry>): RevDiff {
  const localRevs = new Map<string, string>();
  for (const entry of local) localRevs.set(rowKey(entry.table, entry.id), entry.rev);
  const changed: RevEntry[] = [];
  const seen = new Set<string>();
  for (const entry of remote) {
    const k = rowKey(entry.table, entry.id);
    seen.add(k);
    if (localRevs.get(k) !== entry.rev) changed.push(entry);
  }
  const removed: { table: string; id: string }[] = [];
  for (const entry of local) {
    if (!seen.has(rowKey(entry.table, entry.id)))
      removed.push({ table: entry.table, id: entry.id });
  }
  return { changed, removed };
}

/** What the ids of an investment's contributions start with (investmentContributions.ts). */
export const GENERATED_ID = 'ic:';

/**
 * Whether the cloud's copy of a contribution stands over this phone's. Every
 * phone that adds one names it alike, so one added here before ever seeing the
 * cloud's is that same one: what was corrected or deleted there since holds,
 * unless this phone's was edited too, which only a delete beats.
 */
export function generatedElsewhere(stored: Row, local: Row): boolean {
  if (!String(local.id).startsWith(GENERATED_ID) || local.deleted_at != null) return false;
  return stored.deleted_at != null || local.updated_at === local.created_at;
}
