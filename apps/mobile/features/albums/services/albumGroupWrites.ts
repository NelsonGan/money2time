// Changes to a shared album's group, made on this phone. A change is planned
// by the album's rules (../lib/groupPlan.ts: checked, stamped with who made
// it, with its activity entries) and written to the phone's own copy of the
// group in one transaction; Cloud Sync's triggers queue it, and the album's
// channel sends it to the album's database like any shared row. So a change
// saves offline and goes up when the phone is back online. This is the only
// code that writes the group's tables (a test refuses any other write that
// names one), so no change skips the log. The caller then brings the user's own entries in step
// (`projectGroup`).

import { notifyLocalDataChanged } from '~/features/cloudSync/lib/outboxWake';
import { spendingChoiceKey } from '~/features/cloudSync/lib/spendingChoice';
import { CloudSyncApiError } from '~/features/cloudSync/services/cloudSyncApi';
import {
  listAlbumShares,
  sharedAlbumFor,
  type SharedLedger,
} from '~/features/cloudSync/services/sharedLedgerStore';
import { getSQLite } from '~/lib/db/client';
import { I18n } from '~/lib/i18n';
import { newId, nowIso } from '~/utils/id';

import { personNameKey } from '../lib/albumPeople';
import {
  GROUP_TABLES,
  type GroupState,
  GroupWriteError,
  MAX_MEMBER_ROWS,
  type Plan,
  type PlannedWrite,
  planWrite,
  type Row,
  rowKey,
  type StoredRow,
  type WriteRequest,
} from '../lib/groupPlan';
import { type GroupRowWrite, renameRow } from '../lib/groupRows';

/** The group's tables: the only ones a change names, checked before any SQL names one. */
const SAFE_TABLE = new Set<string>(GROUP_TABLES);

const columnCache = new Map<string, Set<string>>();

function columnsOf(table: string): Set<string> {
  let columns = columnCache.get(table);
  if (!columns) {
    columns = new Set(
      getSQLite()
        .getAllSync<{ name: string }>(`PRAGMA table_info("${table}")`)
        .map((column) => column.name),
    );
    if (columns.size) columnCache.set(table, columns);
  }
  return columns;
}

/**
 * What a change reads first, from this phone's copy of the group: its
 * members, and the rows the change names (with the bills its payments are
 * for). Only the group's own rows: an id is the group's to choose, so a row
 * of another group is never reached through it.
 */
function loadGroupState(groupId: string, request: WriteRequest): GroupState {
  const db = getSQLite();
  const members: StoredRow[] = db
    .getAllSync<Row>(`SELECT * FROM album_members WHERE ledger_id = ? LIMIT ${MAX_MEMBER_ROWS}`, [
      groupId,
    ])
    .map((data) => ({ table: 'album_members', id: String(data.id), data }));
  const rows = new Map<string, StoredRow>();
  for (const row of members) rows.set(rowKey(row.table, row.id), row);
  const wanted = new Map<string, Set<string>>();
  const want = (table: unknown, id: unknown) => {
    if (typeof table !== 'string' || typeof id !== 'string' || !SAFE_TABLE.has(table)) return;
    if (!wanted.has(table)) wanted.set(table, new Set());
    wanted.get(table)!.add(id);
  };
  for (const item of request.rows) {
    want(item?.table, item?.row?.id);
    if (item?.table === 'album_settlements') want('album_expenses', item.row.expense_id);
  }
  for (const [table, ids] of wanted) {
    if (table === 'album_members') continue;
    const list = [...ids];
    for (let start = 0; start < list.length; start += 200) {
      const part = list.slice(start, start + 200);
      const found = db.getAllSync<Row>(
        `SELECT * FROM "${table}" WHERE ledger_id = ? AND id IN (${part.map(() => '?').join(', ')})`,
        [groupId, ...part],
      );
      for (const data of found) {
        rows.set(rowKey(table, String(data.id)), { table, id: String(data.id), data });
      }
    }
  }
  return { members, rows };
}

type Value = string | number | null;

function toValue(value: unknown): Value {
  if (value === null || value === undefined) return null;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'number' || typeof value === 'string') return value;
  return JSON.stringify(value);
}

/**
 * Writes a plan's rows whole, in one transaction, with the triggers on so
 * Cloud Sync sends them. A row id held by another group's row is never taken
 * over: the whole change is refused (`bad_row`), log entries included.
 */
function applyPlanLocally(groupId: string, plan: Plan, request: WriteRequest): void {
  if (!plan.writes.length) return;
  const db = getSQLite();
  db.withTransactionSync(() => {
    for (const write of plan.writes) writeRow(groupId, write);
    for (const { table, row } of request.rows) {
      if (table !== 'album_members' || !('hide_own_spending' in row)) continue;
      db.runSync("INSERT OR REPLACE INTO sync_state (key, value) VALUES (?, '1')", [
        spendingChoiceKey(String(row.id)),
      ]);
    }
  });
  notifyLocalDataChanged();
}

function writeRow(groupId: string, write: PlannedWrite): void {
  const columns = columnsOf(write.table);
  if (!SAFE_TABLE.has(write.table) || !columns.size) throw new GroupWriteError('bad_row');
  const data: Row = { ...write.data, id: write.id, ledger_id: groupId };
  const names = Object.keys(data).filter((name) => columns.has(name));
  const updates = names.filter((name) => name !== 'id');
  const result = getSQLite().runSync(
    `INSERT INTO "${write.table}" (${names.map((name) => `"${name}"`).join(', ')})
     VALUES (${names.map(() => '?').join(', ')})
     ON CONFLICT (id) DO UPDATE SET ${updates.map((name) => `"${name}" = excluded."${name}"`).join(', ')}
     WHERE "${write.table}".ledger_id = excluded.ledger_id`,
    names.map((name) => toValue(data[name])),
  );
  // The guard skipped it: the id is another group's.
  if (!result.changes) throw new GroupWriteError('bad_row');
}

/**
 * Makes a change to a shared album's group on this phone: planned by the
 * album's rules as the account the user is in it as, then written to the
 * phone's copy, which Cloud Sync sends up. `reason: 'close_even'` marks
 * payments the app records by itself to close an even group, so the log
 * says so. Throws `GroupWriteError` for a change the album does not allow
 * (`not_member` when the album is not shared here). Works offline.
 */
export function writeGroup(
  groupId: string,
  rows: readonly GroupRowWrite[],
  opts: { reason?: 'close_even' } = {},
): void {
  if (!rows.length) return;
  const share = sharedAlbumFor(groupId);
  if (!share?.userId) throw new GroupWriteError('not_member', 403);
  planAndWrite(groupId, share, rows, opts.reason);
}

/** Plans a change as the account the user is in the album as, and writes it. */
function planAndWrite(
  groupId: string,
  share: SharedLedger,
  rows: readonly GroupRowWrite[],
  reason?: 'close_even',
): void {
  const request: WriteRequest = { rows: [...rows], reason };
  const plan = planWrite(
    loadGroupState(groupId, request),
    { groupId, userId: share.userId ?? '', now: nowIso(), newId },
    request,
    share.ownerUserId ?? (share.role === 'owner' ? (share.userId ?? '') : ''),
  );
  applyPlanLocally(groupId, plan, request);
}

/**
 * The user's Settings name changed: they take it in each shared album where
 * they still go by a name they never picked there (`was`: the old Settings
 * name, the sign-in name, the address's first part). An album where they
 * chose another name keeps it, and so does one where someone else already has
 * the new name. Each rename is logged like any other, and goes up with Cloud
 * Sync. Returns how many albums changed.
 */
export function followProfileName(was: readonly string[], name: string): number {
  const automatic = new Set(was.map(personNameKey));
  let renamed = 0;
  for (const share of listAlbumShares()) {
    if (!share.userId) continue;
    const self = getSQLite().getFirstSync<{ id: string; name: string }>(
      'SELECT id, name FROM album_members WHERE ledger_id = ? AND user_id = ? AND deleted_at IS NULL',
      [share.ledgerId, share.userId],
    );
    if (!self || !automatic.has(personNameKey(self.name))) continue;
    if (personNameKey(self.name) === personNameKey(name)) continue;
    try {
      planAndWrite(share.ledgerId, share, [renameRow(self.id, name)]);
      renamed += 1;
    } catch (error) {
      if (!(error instanceof GroupWriteError)) throw error;
    }
  }
  return renamed;
}

/** Why a change to a shared album did not go, in words. */
export function groupWriteMessage(error: unknown): string {
  if (error instanceof GroupWriteError && error.code === 'not_member') {
    return I18n.t('albums.write.not_member');
  }
  return I18n.t('albums.write.failed');
}

/** Whether a failed change is worth reporting: not a refusal by the album's rules. */
export function isExpectedGroupWriteError(error: unknown): boolean {
  if (error instanceof GroupWriteError) {
    return ['not_member', 'name_taken', 'not_a_member', 'forbidden'].includes(error.code);
  }
  return (
    error instanceof CloudSyncApiError &&
    ['network', 'not_found', 'unauthorized'].includes(error.code)
  );
}
