// A shared album's group in its own database, as the Worker reads and writes
// it.
//
// Phones write their album's database themselves, through Cloud Sync: they
// plan each change by the app's rules (apps/mobile/features/albums/lib/
// groupPlan.ts) and apply it to their own copy, which then goes up. The
// Worker writes by the same rules, from a copy of that file, only for what
// happens here: someone joining or leaving, and changes made on the website.
//
// Rows are stored as the app stores them (`sync_rows`: table, id, JSON, a
// revision), so phones apply what the Worker wrote like any other synced row.
// The Worker writes a row only if it still has the revision it was read at,
// and plans again otherwise, so it never overwrites a change (a phone's push,
// another join) that landed while it planned. A website change also names
// the revisions it was planned from on the page (`WriteBase`), and is refused
// as `stale` when they moved since, since the page's read may be minutes old.

import {
  ALBUM_CATEGORY_OTHER,
  albumCategoryColumns,
  type GroupState,
  GROUP_TABLES,
  type GroupTable,
  GroupWriteError,
  isText,
  MAX_MEMBER_ROWS,
  membersOf,
  type Plan,
  type PlanContext,
  planJoin,
  rowKey,
  type Row,
  selfOf,
  type StoredRow,
  visibleRows,
  type WriteRequest,
} from './groupPlan.generated';
import { json } from './http';

export { GroupWriteError, planLeave, planWrite, type WriteRequest } from './groupPlan.generated';

// ---------------------------------------------------------------------------
// The group's database

interface Statement {
  sql: string;
  args: (string | number | null)[];
}

/** What the Worker needs of an album's database. */
export interface GroupDb {
  /**
   * Runs the statements in order, in one round trip, and returns each one's
   * rows. For reads only: it may run them twice.
   */
  queryAll(statements: Statement[]): Promise<Row[][]>;
  /**
   * Runs the statements as one transaction; false when one failed (another
   * write won). `rehearse` always rolls it back: whether it would have gone.
   */
  transaction(statements: Statement[], options?: { rehearse?: boolean }): Promise<boolean>;
}

/** What the Worker read, with each row's revision (`rowKey` to `rev`) for its guard. */
interface LoadedState extends GroupState {
  revs: Map<string, string>;
  /** Every member row and its revision, as read: a join elsewhere changes it. */
  membersStamp: string;
  /** Every bill and payment and its revision, as read, when the write records payments. */
  moneyStamp?: string;
}

/** The member rows and their revisions, in one value, so a write can tell they changed. */
const MEMBERS_STAMP_SQL = `COALESCE((SELECT group_concat(row_id || ':' || rev, ',') FROM
  (SELECT row_id, rev FROM sync_rows WHERE table_name = 'album_members' ORDER BY row_id)), '')`;

/**
 * Every bill and payment and its revision, in one value: what is owed is
 * worked out from all of them, so a payment the website planned is written
 * only while none of them changed (`moneyRev`).
 */
const MONEY_STAMP_SQL = `COALESCE((SELECT group_concat(table_name || ':' || row_id || ':' || rev, ',') FROM
  (SELECT table_name, row_id, rev FROM sync_rows
   WHERE table_name IN ('album_expenses', 'album_settlements') ORDER BY table_name, row_id)), '')`;

/**
 * The money stamp as the website is given it and sends it back (`moneyRev`,
 * `moneyBase`): a hash, since the stamp itself grows with the album.
 */
export async function moneyRevOf(stamp: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(stamp));
  return [...new Uint8Array(digest)]
    .slice(0, 16)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

const MEMBER_ROWS_SQL = `SELECT table_name, row_id, data, rev FROM sync_rows
  WHERE table_name = 'album_members' LIMIT ${MAX_MEMBER_ROWS}`;

/** A stored row read with its revision; null when it is not JSON. */
function parseStored(raw: Row, revs: Map<string, string>): StoredRow | null {
  try {
    const data = JSON.parse(String(raw.data)) as Row;
    if (!data || typeof data !== 'object') return null;
    const row = { table: String(raw.table_name), id: String(raw.row_id), data };
    revs.set(rowKey(row.table, row.id), String(raw.rev));
    return row;
  } catch {
    return null;
  }
}

/**
 * Reads the group's members and the rows a write names (with the bills its
 * payments are for), in one round trip; with `money`, the money stamp too.
 * The stamps are read before the rows, so a change landing in between makes
 * the write's guard fail (and plan again) rather than pass on rows older than
 * the stamp.
 */
async function loadState(
  db: GroupDb,
  request: WriteRequest | null,
  money = false,
): Promise<LoadedState> {
  const keys: { table: string; id: string }[] = [];
  for (const item of request?.rows ?? []) {
    const id = item?.row?.id;
    if (!isText(item?.table) || !isText(id)) continue;
    keys.push({ table: item.table, id });
    if (item.table === 'album_settlements' && isText(item.row.expense_id)) {
      keys.push({ table: 'album_expenses', id: item.row.expense_id });
    }
  }
  const statements: Statement[] = [
    {
      sql: `SELECT ${MEMBERS_STAMP_SQL} AS stamp${money ? `, ${MONEY_STAMP_SQL} AS money` : ''}`,
      args: [],
    },
    { sql: MEMBER_ROWS_SQL, args: [] },
  ];
  for (let start = 0; start < keys.length; start += 100) {
    const part = keys.slice(start, start + 100);
    statements.push({
      sql: `SELECT table_name, row_id, data, rev FROM sync_rows WHERE ${part
        .map(() => '(table_name = ? AND row_id = ?)')
        .join(' OR ')}`,
      args: part.flatMap((key) => [key.table, key.id]),
    });
  }
  const [stamps, memberRows, ...found] = await db.queryAll(statements);
  const revs = new Map<string, string>();
  const members = memberRows
    .map((raw) => parseStored(raw, revs))
    .filter((row): row is StoredRow => row !== null);
  const rows = new Map<string, StoredRow>();
  for (const row of members) rows.set(rowKey(row.table, row.id), row);
  for (const raw of found.flat()) {
    const row = parseStored(raw, revs);
    if (row) rows.set(rowKey(row.table, row.id), row);
  }
  return {
    members,
    rows,
    revs,
    membersStamp: String(stamps[0]?.stamp ?? ''),
    ...(money ? { moneyStamp: String(stamps[0]?.money ?? '') } : null),
  };
}

/** The newest log entries the website is sent; older ones stay in the database. */
const MAX_READ_ACTIVITY = 1000;
/** Bills and payments the website is sent at most: far past any trip. */
const MAX_READ_ROWS = 20000;

/** One stored row of a group, as the website reads it, with its revision. */
export interface StoredGroupRow {
  table: GroupTable;
  id: string;
  data: Row;
  /** What a website write names as its `base`, so it never overwrites a newer change. */
  rev: string;
}

/**
 * The whole group for the website (GET /v1/ledgers/<id>/album): its members,
 * bills (deleted ones too, whose payments still count), payments, settings,
 * categories, and the newest log entries, each with its revision, and the money stamp
 * (`moneyRev`) a payment planned from them is sent back with. One round trip,
 * the stamp read first (a change landing meanwhile makes a payment stale,
 * never let through). The website checks every row again, as a phone does
 * (`toAlbumMember` and the rest): a member can write anything the rules
 * allow, so nothing here is trusted for more than its shape. What another
 * member keeps to themselves (`visibleRows`) never leaves the Worker; the money
 * stamp still counts it, as every write is checked against all of the rows.
 */
export async function readGroup(
  db: GroupDb,
  userId: string,
): Promise<{ rows: StoredGroupRow[]; moneyRev: string }> {
  const groupRowsSql = `SELECT table_name, row_id, data, rev FROM sync_rows
            WHERE table_name IN ('album_members', 'album_expenses', 'album_settlements', 'album_groups',
              'album_categories')
            ORDER BY CASE table_name WHEN 'album_members' THEN 0 WHEN 'album_groups' THEN 1
              WHEN 'album_categories' THEN 1 WHEN 'album_expenses' THEN 2 ELSE 3 END, updated_at
            LIMIT ${MAX_READ_ROWS}`;
  const activitySql = `SELECT table_name, row_id, data, rev FROM sync_rows WHERE table_name = 'album_activity'
            ORDER BY updated_at DESC, row_id DESC LIMIT ${MAX_READ_ACTIVITY}`;
  let [rows, activity] = await db.queryAll([
    // People and settings first, then bills before payments: past the cap
    // (far beyond any trip) the newest payments go, never a member.
    { sql: groupRowsSql, args: [] },
    { sql: activitySql, args: [] },
  ]);
  // Compute the money stamp from the rows already read instead of scanning
  // sync_rows a second time (identical to MONEY_STAMP_SQL unless capped).
  let stamp: string;
  if (rows.length < MAX_READ_ROWS) {
    const moneyRows = rows
      .filter(
        (raw) => raw.table_name === 'album_expenses' || raw.table_name === 'album_settlements',
      )
      .map((raw) => ({
        table: String(raw.table_name),
        id: String(raw.row_id),
        rev: String(raw.rev),
      }))
      .sort((a, b) =>
        a.table !== b.table
          ? a.table < b.table
            ? -1
            : 1
          : a.id !== b.id
            ? a.id < b.id
              ? -1
              : 1
            : 0,
      );
    stamp = moneyRows.map((row) => `${row.table}:${row.id}:${row.rev}`).join(',');
  } else {
    // Past the cap: re-read the whole group with MONEY_STAMP_SQL first in one
    // round trip so a change landing meanwhile fails safe as stale.
    const [stampRow, freshRows, freshActivity] = await db.queryAll([
      { sql: `SELECT ${MONEY_STAMP_SQL} AS money`, args: [] },
      { sql: groupRowsSql, args: [] },
      { sql: activitySql, args: [] },
    ]);
    rows = freshRows;
    activity = freshActivity;
    stamp = String(stampRow[0]?.money ?? '');
  }
  const out: StoredGroupRow[] = [];
  for (const raw of [...rows, ...activity]) {
    const table = String(raw.table_name) as GroupTable;
    if (!(GROUP_TABLES as readonly string[]).includes(table)) continue;
    try {
      const data = JSON.parse(String(raw.data)) as unknown;
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        out.push({ table, id: String(raw.row_id), data: data as Row, rev: String(raw.rev) });
      }
    } catch {
      // A row that is not JSON is passed over, as a phone passes it over.
    }
  }
  return { rows: visibleRows(out, userId), moneyRev: await moneyRevOf(stamp) };
}

/** The name the account goes by in the group, while it is in it; null when it is not. */
export async function readOwnerName(db: GroupDb, userId: string): Promise<string | null> {
  const [rows] = await db.queryAll([{ sql: MEMBER_ROWS_SQL, args: [] }]);
  const members = rows
    .map((raw) => parseStored(raw, new Map()))
    .filter((row): row is StoredRow => row !== null);
  return selfOf(membersOf({ members, rows: new Map() }), userId)?.name ?? null;
}

/** A revision of the Worker's, in the app's shape (`<time>.<counter>.<origin>`). */
function workerRev(index: number, nowMs: number, salt: string): string {
  return `${nowMs.toString(36)}.${index.toString(36)}.w${salt}`;
}

/** A row the Worker wrote, and what it was before (null: it was not there). */
export interface WrittenRow {
  table: string;
  id: string;
  data: string;
  rev: string;
  before: string | null;
}

/** Fails the transaction (integer overflow) unless the row still has this revision (null: is not there). */
const rowIsAt = (table: string, id: string, rev: string | null): Statement => ({
  sql: `SELECT CASE WHEN (SELECT rev FROM sync_rows WHERE table_name = ? AND row_id = ?) IS ?
             THEN 1 ELSE abs(-9223372036854775807 - 1) END`,
  args: [table, id, rev],
});

/**
 * Writes a plan as one transaction. Each row is written only if it still has
 * the revision it was read at (`revs`; a row not read must not exist), and
 * only while the members are as they were read (a join planned at the same
 * time would otherwise take the same name), and, for a website payment,
 * while every bill and payment is (`moneyStamp`), so a change that landed
 * meanwhile is never overwritten or planned past. Null when one had.
 */
async function commitPlan(
  db: GroupDb,
  plan: Plan,
  read: LoadedState,
  nowMs = Date.now(),
): Promise<WrittenRow[] | null> {
  if (!plan.writes.length) return [];
  const salt = crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
  const written = plan.writes.map((write, index) => ({
    table: write.table,
    id: write.id,
    data: JSON.stringify(write.data),
    rev: workerRev(index, nowMs, salt),
    expect: read.revs.get(rowKey(write.table, write.id)) ?? null,
  }));
  // Each check fails (integer overflow) unless what it reads is as it was read.
  const statements: Statement[] = [
    {
      sql: `SELECT CASE WHEN ${MEMBERS_STAMP_SQL} IS ? THEN 1 ELSE abs(-9223372036854775807 - 1) END`,
      args: [read.membersStamp],
    },
  ];
  if (read.moneyStamp !== undefined) {
    statements.push({
      sql: `SELECT CASE WHEN ${MONEY_STAMP_SQL} IS ? THEN 1 ELSE abs(-9223372036854775807 - 1) END`,
      args: [read.moneyStamp],
    });
  }
  for (const { table, id, data, rev, expect } of written) {
    statements.push(rowIsAt(table, id, expect));
    statements.push(
      expect === null
        ? {
            sql: `INSERT INTO sync_rows (table_name, row_id, data, rev, origin, updated_at)
                  VALUES (?, ?, ?, ?, 'worker', ?)`,
            args: [table, id, data, rev, nowMs],
          }
        : {
            sql: `UPDATE sync_rows SET data = ?, rev = ?, origin = 'worker', updated_at = ?
                  WHERE table_name = ? AND row_id = ?`,
            args: [data, rev, nowMs, table, id],
          },
    );
  }
  let saved: boolean;
  try {
    saved = await db.transaction(statements);
  } catch (error) {
    // The answer was lost, not always the write: its revisions say which.
    const [first] = written;
    const [[row]] = await db.queryAll([
      {
        sql: 'SELECT rev FROM sync_rows WHERE table_name = ? AND row_id = ?',
        args: [first.table, first.id],
      },
    ]);
    if (row?.rev !== first.rev) throw error;
    saved = true;
  }
  if (!saved) return null;
  return written.map(({ table, id, data, rev }) => {
    const before = read.rows.get(rowKey(table, id));
    return { table, id, data, rev, before: before ? JSON.stringify(before.data) : null };
  });
}

/**
 * What is left of a new row that is taken back. Phones made entries for a bill
 * or a payment, and follow it being deleted; nothing of what it said stays for
 * the others to read. Null for the rest, which nothing hangs on: its log line,
 * or a category or settings row, whose absence means the album's default.
 */
function emptied(table: string, data: string, now: string): string | null {
  const blank: Row | null =
    table === 'album_expenses'
      ? { note: null, amount: 0, shares_json: '[]', ...albumCategoryColumns(ALBUM_CATEGORY_OTHER) }
      : table === 'album_settlements'
        ? { amount: 0 }
        : null;
  return (
    blank &&
    JSON.stringify({ ...(JSON.parse(data) as Row), ...blank, deleted_at: now, updated_at: now })
  );
}

/**
 * Takes back what `writeGroup` just wrote, for a change whose other half, in
 * the user's own copy, could not be saved. A phone may have synced it by now,
 * so a new bill or payment is left deleted and empty (`emptied`), which phones
 * follow, rather than gone, which would leave them the entries they made for
 * it. False, with nothing taken back, when someone changed one of the
 * rows since, or paid on a new bill.
 */
export async function takeBack(
  db: GroupDb,
  written: readonly WrittenRow[],
  nowMs = Date.now(),
): Promise<boolean> {
  if (!written.length) return true;
  const salt = crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
  const now = new Date(nowMs).toISOString();
  // Bills that were not there before, or were deleted: taken back, a payment on one is left over.
  const bills = written.filter(
    ({ table, before, data }) =>
      table === 'album_expenses' &&
      (JSON.parse(data) as Row).deleted_at == null &&
      (before === null || (JSON.parse(before) as Row).deleted_at != null),
  );
  // Never empty, which not every engine takes in a list.
  const payments = ['', ...written.flatMap((row) => (row.table === 'album_settlements' ? [row.id] : []))];
  const marks = (rows: readonly unknown[]) => rows.map(() => '?').join(',');
  return db.transaction([
    ...written.map(({ table, id, rev }) => rowIsAt(table, id, rev)),
    ...(bills.length
      ? [
          {
            sql: `SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name = 'album_settlements'
                    AND json_extract(data, '$.deleted_at') IS NULL
                    AND json_extract(data, '$.expense_id') IN (${marks(bills)})
                    AND row_id NOT IN (${marks(payments)}))
                  THEN 1 ELSE abs(-9223372036854775807 - 1) END`,
            args: [...bills.map((row) => row.id), ...payments],
          },
        ]
      : []),
    ...written.map(({ table, id, before, data }, index) => {
      const left = before ?? emptied(table, data, now);
      return left === null
        ? { sql: 'DELETE FROM sync_rows WHERE table_name = ? AND row_id = ?', args: [table, id] }
        : {
            sql: `UPDATE sync_rows SET data = ?, rev = ?, origin = 'worker', updated_at = ?
                  WHERE table_name = ? AND row_id = ?`,
            args: [left, workerRev(index, nowMs, salt), nowMs, table, id],
          };
    }),
  ]);
}

/**
 * What a website write was planned from (`via: 'web'`): the revision each row
 * it changes had on the page (`base`, null for a row the page did not have),
 * and for payments the money stamp (`moneyBase`, the read's `moneyRev`). The
 * page plans from its last read, which may be minutes old, so a row changed
 * since (a phone's edit or delete) or any bill or payment changed since (a
 * payment recorded on a phone) makes the write `stale`: refused, not planned
 * again, for the page to read the album again and the user to look.
 */
export interface WriteBase {
  rows: { table: string; id: string; base: string | null }[];
  moneyBase?: string;
}

/**
 * Reads what a change needs, plans it and writes it, planning again on what
 * landed if another write came first (unless `base` says the change was
 * planned from what is no longer there). Returns the rows written.
 */
export async function writeGroup(
  db: GroupDb,
  request: WriteRequest | null,
  plan: (state: GroupState) => Plan,
  base?: WriteBase,
): Promise<WrittenRow[]> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const state = await loadState(db, request, base?.moneyBase !== undefined);
    if (base) await assertBase(state, base);
    const written = await commitPlan(db, plan(state), state);
    if (written) return written;
  }
  throw new GroupWriteError('busy', 409);
}

async function assertBase(state: LoadedState, base: WriteBase): Promise<void> {
  for (const row of base.rows) {
    if ((state.revs.get(rowKey(row.table, row.id)) ?? null) !== row.base) {
      throw new GroupWriteError('stale', 409);
    }
  }
  if (
    base.moneyBase !== undefined &&
    (await moneyRevOf(state.moneyStamp ?? '')) !== base.moneyBase
  ) {
    throw new GroupWriteError('stale', 409);
  }
}

/** `planJoin`, written, with the album's settings row read first. */
export function joinGroup(db: GroupDb, ctx: PlanContext, name: string) {
  const request: WriteRequest = { rows: [{ table: 'album_groups', row: { id: ctx.groupId } }] };
  return writeGroup(db, request, (state) => planJoin(state, ctx, name));
}

// ---------------------------------------------------------------------------
// Turso's HTTP API (Hrana over HTTP)

type HranaValue =
  | { type: 'null' }
  | { type: 'integer'; value: string }
  | { type: 'float'; value: number }
  | { type: 'text'; value: string }
  | { type: 'blob'; base64: string };

function toHrana(value: string | number | null): HranaValue {
  if (value === null) return { type: 'null' };
  if (typeof value === 'number') {
    return Number.isInteger(value)
      ? { type: 'integer', value: String(value) }
      : { type: 'float', value };
  }
  return { type: 'text', value };
}

function fromHrana(value: HranaValue): unknown {
  switch (value.type) {
    case 'null':
      return null;
    case 'integer':
      return Number(value.value);
    case 'float':
      return value.value;
    case 'text':
      return value.value;
    default:
      return null;
  }
}

interface HranaResult {
  cols: { name: string | null }[];
  rows: HranaValue[][];
}

/**
 * How long Turso may take to answer a read. Nearly every one takes a few
 * seconds at most; past this the connection has stalled, and would hold the
 * caller for minutes before it failed.
 */
const READ_TIMEOUT_MS = 20_000;
/**
 * Second tries end this long after the database was opened, however many reads
 * stall. Longer than a first try, so a read that is only slow can finish.
 */
const RETRY_UNTIL_MS = 60_000;

/**
 * A database over Turso's HTTP API, with the Worker's own token. `retryReads`
 * gives each read a time limit and a second try; open it once per request. It
 * is for the assistant's tools: a phone stops waiting after 20 s itself.
 */
export function hranaDb(url: string, token: string, { retryReads = false } = {}): GroupDb {
  const endpoint = `${url.replace(/^libsql:\/\//, 'https://').replace(/\/+$/, '')}/v2/pipeline`;
  const opened = Date.now();
  const post = async (requests: unknown[], signal?: AbortSignal) => {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ requests: [...requests, { type: 'close' }] }),
      signal,
    });
    if (!res.ok) {
      // An unread body would hold one of the request's few connections.
      await res.body?.cancel().catch(() => undefined);
      throw new Error(`turso_pipeline_failed_${res.status}`);
    }
    const body = (await res.json().catch((error: unknown) => {
      // The connection closed mid-answer. The parser's own message can quote
      // the user's rows, so it stays out of the logs.
      throw error instanceof SyntaxError ? new Error('turso_answer_incomplete') : error;
    })) as {
      results: (
        | { type: 'ok'; response: Record<string, unknown> }
        | { type: 'error'; error: { message: string; code?: string } }
      )[];
    };
    return body.results;
  };
  /** Asks once more when Turso stalls or drops the connection, as it does for a moment at times. */
  const read = async (requests: unknown[]) => {
    if (!retryReads) return post(requests);
    try {
      return await post(requests, AbortSignal.timeout(READ_TIMEOUT_MS));
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'unknown';
      // Turso refused it (a bad token, a bad request), and would again.
      if (/^turso_pipeline_failed_4/.test(reason)) throw error;
      const left = opened + RETRY_UNTIL_MS - Date.now();
      if (left <= 0) throw error;
      console.warn('[cloud-sync] asking Turso again:', reason);
      return post(requests, AbortSignal.timeout(left));
    }
  };
  const stmt = (statement: Statement) => ({
    sql: statement.sql,
    args: statement.args.map(toHrana),
  });
  return {
    async queryAll(statements) {
      if (!statements.length) return [];
      const results = await read(
        statements.map((statement) => ({ type: 'execute', stmt: stmt(statement) })),
      );
      return statements.map((_, index) => {
        const result = results[index];
        if (result?.type !== 'ok') {
          throw new Error(`turso_query_failed: ${result?.error?.code ?? 'no code'}`);
        }
        const { cols, rows } = (result.response as { result: HranaResult }).result;
        return rows.map((values) =>
          Object.fromEntries(
            values.map((value, i) => [cols[i]?.name ?? String(i), fromHrana(value)]),
          ),
        );
      });
    },
    async transaction(statements, { rehearse = false } = {}) {
      // BEGIN, each statement only if everything before it went, COMMIT only
      // if all did, else ROLLBACK: one round trip.
      const steps: { stmt: unknown; condition?: unknown }[] = [
        { stmt: { sql: 'BEGIN IMMEDIATE' } },
      ];
      for (const statement of statements) {
        steps.push({ stmt: stmt(statement), condition: { type: 'ok', step: steps.length - 1 } });
      }
      // The step that ran only if everything went: the commit, or the last statement.
      const done = rehearse ? steps.length - 1 : steps.length;
      if (!rehearse)
        steps.push({ stmt: { sql: 'COMMIT' }, condition: { type: 'ok', step: done - 1 } });
      steps.push({
        stmt: { sql: 'ROLLBACK' },
        condition: rehearse
          ? { type: 'ok', step: 0 }
          : { type: 'not', cond: { type: 'ok', step: done } },
      });
      // Never sent twice, and with no time limit: a write that got no answer may have been saved.
      const [result] = await post([{ type: 'batch', batch: { steps } }]);
      if (result?.type !== 'ok') throw new Error('turso_batch_failed');
      const outcome = (
        result.response as { result: { step_results: unknown[]; step_errors: unknown[] } }
      ).result;
      if (outcome.step_results[done] != null) return true;
      // A failed check is another write that landed first; anything else is not.
      const failed = outcome.step_errors.find((error) => error != null) as
        | { message?: string }
        | undefined;
      if (failed && !/overflow/i.test(failed.message ?? '')) {
        throw new Error(`turso_write_failed: ${failed.message ?? ''}`);
      }
      return false;
    },
  };
}

/** The response for a refused write. */
export function groupWriteErrorResponse(error: unknown): Response | null {
  return error instanceof GroupWriteError ? json({ error: error.code }, error.status) : null;
}
