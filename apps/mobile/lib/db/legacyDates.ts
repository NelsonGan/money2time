// Rewrites the dates older versions stored as UTC instants (`…Z`) into the
// form the app stores now: the calendar day, plus the clock time when it has
// one, as they read where they were written (see `utils/transactionDate`).
//
// Read in whatever zone the phone was in, those instants moved: an entry for
// 1 December saved in Kuala Lumpur (stored as local midnight,
// `2026-11-30T16:00:00.000Z`) showed on 30 November once the phone was in
// Hanoi. Each is rewritten here once, as the day and time it showed at home.
//
// Home is the zone the dates were written in, which is not always the one the
// phone is in when this runs: an update installed on a trip would freeze every
// entry a day early. The dates say where home is. A day picked in the editor
// was stored as local midnight, so the offset it implies is the zone it was
// written in. Only entries the user made count: recurring runs and rule dates
// were also stepped in UTC by versions older still, and their UTC midnights
// would vote for UTC. When the phone's own zone explains the picked days (the
// usual case, and the only one that follows daylight saving), it is used;
// when one fixed offset explains more of them, the phone is away and that
// offset is home.
//
// Run by migration 105 and after a restore (a backup from an older version
// brings its instants back). `updated_at` is left alone, as migration 076 does:
// every phone rewrites its own copy the same way, and a newer stamp would make
// Cloud Sync keep this phone's copy over a newer edit from another. Deleted
// rows are left as they are: nothing shows them, and rewriting them would only
// send them through Cloud Sync again.

import { recurringRunRuleId, runDayKeyOfAt } from '~/utils/recurringRules';
import { deviceEastOffsetMinutes, isZonedDate, storedDateAtOffset } from '~/utils/transactionDate';

/** The part of expo-sqlite's database this needs (the app's, or a test's). */
export interface LegacyDatesDb {
  getAllSync<T>(source: string, params: (string | number | null)[]): T[];
  runSync(source: string, params: (string | number | null)[]): unknown;
}

const MINUTE_MS = 60_000;
const DAY_MINUTES = 1440;
/** UTC offsets in use span UTC−12 to UTC+14. */
const MIN_OFFSET = -12 * 60;
const MAX_OFFSET = 14 * 60;

/** The offset east of UTC, in minutes, to read the instant `timeMs` at. */
export type OffsetAt = (timeMs: number) => number;

/**
 * Whether `timeMs` is on a whole quarter hour with no seconds: the shape of a
 * local midnight in any zone. A time something was entered at almost never
 * lands exactly on one, to the millisecond.
 */
function isMidnightShaped(timeMs: number): boolean {
  return timeMs % (15 * MINUTE_MS) === 0;
}

/** The offsets (east, minutes) at which `timeMs` is exactly local midnight. */
function midnightOffsets(timeMs: number): number[] {
  const utcMinutes = (((timeMs / MINUTE_MS) % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  const east = (DAY_MINUTES - utcMinutes) % DAY_MINUTES;
  return [east, east - DAY_MINUTES].filter(
    (offset) => offset >= MIN_OFFSET && offset <= MAX_OFFSET,
  );
}

/**
 * Where the instants were written (see the file comment): the phone's zone,
 * unless one fixed offset puts more of the midnight-shaped instants on
 * midnight than the phone's zone does. With no midnight-shaped instants there
 * is nothing to go on, and the phone's zone is the best guess.
 */
export function homeOffsetFor(
  instants: readonly number[],
  deviceOffsetAt: OffsetAt = deviceEastOffsetMinutes,
): OffsetAt {
  let deviceHits = 0;
  const hitsByOffset = new Map<number, number>();
  instants.forEach((timeMs) => {
    if (!isMidnightShaped(timeMs)) return;
    const offsets = midnightOffsets(timeMs);
    if (offsets.includes(deviceOffsetAt(timeMs))) deviceHits += 1;
    offsets.forEach((offset) => hitsByOffset.set(offset, (hitsByOffset.get(offset) ?? 0) + 1));
  });
  let best: number | null = null;
  let bestHits = 0;
  hitsByOffset.forEach((hits, offset) => {
    if (hits > bestHits) {
      best = offset;
      bestHits = hits;
    }
  });
  if (best === null || bestHits <= deviceHits) return deviceOffsetAt;
  const fixed: number = best;
  return () => fixed;
}

interface DatedRow {
  id: string;
  value: string;
}

function hasColumns(db: LegacyDatesDb, table: string, columns: readonly string[]): boolean {
  const names = new Set(
    db.getAllSync<{ name: string }>(`PRAGMA table_info("${table}")`, []).map((row) => row.name),
  );
  return columns.every((column) => names.has(column));
}

function zonedRows(db: LegacyDatesDb, table: string, column: string): DatedRow[] {
  if (!hasColumns(db, table, ['id', 'deleted_at', column])) return [];
  return db
    .getAllSync<{ id: string; value: string | null }>(
      `SELECT id, "${column}" AS value FROM "${table}"
        WHERE deleted_at IS NULL AND "${column}" IS NOT NULL
          AND ("${column}" LIKE '%Z' OR "${column}" LIKE '%z'
            OR "${column}" GLOB '*T*[+-][0-9][0-9]:[0-9][0-9]'
            OR "${column}" GLOB '*T*[+-][0-9][0-9][0-9][0-9]')`,
      [],
    )
    .filter((row): row is DatedRow => typeof row.value === 'string' && isZonedDate(row.value));
}

export interface LegacyDatesResult {
  /** Transaction dates rewritten. */
  transactions: number;
  /** Recurring rule dates rewritten (each column counted). */
  ruleDates: number;
  /** The offset home was taken at, when it was not the phone's own zone. */
  fixedHomeOffset: number | null;
}

/** Rewrites every stored instant (see the file comment). Safe to run again: it finds none. */
export function rewriteLegacyDates(
  db: LegacyDatesDb,
  deviceOffsetAt: OffsetAt = deviceEastOffsetMinutes,
): LegacyDatesResult {
  const transactions = zonedRows(db, 'transactions', 'date');
  const nextRuns = zonedRows(db, 'recurring_rules', 'next_run_date');
  const planStarts = zonedRows(db, 'recurring_rules', 'instalment_start_date');
  const ruleEnds = zonedRows(db, 'recurring_rules', 'end_date');
  const result: LegacyDatesResult = { transactions: 0, ruleDates: 0, fixedHomeOffset: null };
  if (!transactions.length && !nextRuns.length && !planStarts.length && !ruleEnds.length) {
    return result;
  }

  const timeOf = (row: DatedRow) => Date.parse(row.value);
  const offsetAt = homeOffsetFor(
    transactions
      .filter((row) => recurringRunRuleId(row.id) === null)
      .map(timeOf)
      .filter(Number.isFinite),
    deviceOffsetAt,
  );
  if (offsetAt !== deviceOffsetAt) result.fixedHomeOffset = offsetAt(0);

  // A transaction keeps its day and clock time; a local midnight is a day.
  transactions.forEach((row) => {
    const time = timeOf(row);
    if (!Number.isFinite(time)) return;
    db.runSync('UPDATE transactions SET date = ? WHERE id = ?', [
      storedDateAtOffset(time, offsetAt(time)),
      row.id,
    ]);
    result.transactions += 1;
  });

  // A run date is a day, read as the runner always read it (an older
  // version's UTC-stepped forms included; see `runDayOf`).
  const writeRuleDay = (column: string) => (row: DatedRow) => {
    const time = timeOf(row);
    if (!Number.isFinite(time)) return;
    const day = runDayKeyOfAt(row.value, offsetAt(time));
    if (!day) return;
    db.runSync(`UPDATE recurring_rules SET "${column}" = ? WHERE id = ?`, [day, row.id]);
    result.ruleDates += 1;
  };
  nextRuns.forEach(writeRuleDay('next_run_date'));
  planStarts.forEach(writeRuleDay('instalment_start_date'));

  // An end date is a cutoff with its time (the end of a day, usually).
  ruleEnds.forEach((row) => {
    const time = timeOf(row);
    if (!Number.isFinite(time)) return;
    db.runSync('UPDATE recurring_rules SET end_date = ? WHERE id = ?', [
      storedDateAtOffset(time, offsetAt(time)),
      row.id,
    ]);
    result.ruleDates += 1;
  });
  return result;
}
