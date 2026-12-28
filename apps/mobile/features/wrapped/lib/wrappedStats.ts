import {
  buildReviewSummary,
  type ReviewAlbum,
  UNCATEGORIZED_ID,
} from '~/features/review/lib/reviewMath';
import { periodContains, type ReviewPeriod } from '~/features/review/lib/reviewPeriods';
import type { Category, TransactionWithRelations } from '~/types';
import { dateFromDayKeyLocal, dayKeyFromIsoLocal } from '~/utils/formatters';
import { recurringRunRuleId } from '~/utils/recurringRules';

import { wrappedPeriod } from './wrappedSeason';

/** Below this a Wrapped has nothing to tell, so it is not offered at all. */
const WRAPPED_MIN_ENTRIES = 20;
const WRAPPED_MIN_DAYS = 10;

/** A year of only a few hours is not told in them. */
const MIN_HOURS = 10;
const MINUTE = 1 / 60;
/** The poster of happy spending is a list of three: fewer say little about a year. */
const HAPPY_PICKS = 3;
/** Coming back to something needs a few visits before it says anything. */
const MIN_VISITS = 10;

export interface WrappedCategory {
  id: string;
  label: string;
  value: number;
}

interface WrappedHappyPick {
  label: string;
  value: number;
}

export type WrappedUnit = 'money' | 'hours';

export interface WrappedStats {
  year: number;
  /** What every value here is in: the main currency, or hours of work. */
  unit: WrappedUnit;
  spent: number;
  /** Spending from January to December. */
  months: number[];
  /** Index into `months`. */
  peakMonth: number;
  categories: WrappedCategory[];
  /** Spending on each day of the whole year. */
  days: number[];
  /** The category paid for most often. */
  often: { label: string; count: number } | null;
  /** The biggest single expense someone made, rather than a rent or a loan on repeat. */
  biggest: { label: string; value: number } | null;
  /** One flag per day of the whole year: whether something was logged on it. */
  dayFlags: boolean[];
  /** Days of the year that have passed, so days still to come are not "missed". */
  elapsedDays: number;
  /** First day of the year with an entry: before it, days were not missed, just not kept yet. */
  firstDay: number;
  loggedDays: number;
  /** Days logged in each month. */
  monthDays: number[];
  longestStreak: number;
  /** First day index of the longest streak. */
  streakStart: number;
  happy: { value: number; picks: WrappedHappyPick[] } | null;
  /** The day income caught up with the whole year's spending, and what was kept. */
  keep: { dayKey: string; value: number } | null;
  /** The last day told: 31 December, or today while the year still runs. */
  lastDay: string;
}

/** The same year told twice. Hours are null without an hourly rate. */
export interface WrappedYear {
  money: WrappedStats;
  hours: WrappedStats | null;
}

export interface WrappedInput {
  year: number;
  today: Date;
  /** The ledger's rows as the spending reports read them (counted transfers reshaped). */
  transactions: readonly TransactionWithRelations[];
  categories: Pick<Category, 'id' | 'parentId' | 'name' | 'icon'>[];
  albumOf?: (transactionId: string) => ReviewAlbum | null;
  /** The hourly rate that applied on a date, 0 when none is set. */
  rateForDate: (dateIso: string) => number;
}

/** In the main currency, at the rate of the day it was entered. */
function valueOf(row: Pick<TransactionWithRelations, 'amount' | 'reportingAmount'>): number {
  return row.reportingAmount ?? row.amount;
}

/** An entry someone made, rather than a recurring rule on its own. */
function isTypedIn(row: Pick<TransactionWithRelations, 'id'>): boolean {
  return recurringRunRuleId(row.id) === null;
}

function daysInYear(year: number): number {
  return new Date(year, 1, 29).getMonth() === 1 ? 366 : 365;
}

/** 0 for 1 January. */
function dayIndexOf(dayKey: string): number {
  const date = dateFromDayKeyLocal(dayKey);
  const first = new Date(date.getFullYear(), 0, 1);
  return Math.round((date.getTime() - first.getTime()) / 86_400_000);
}

export function longestRun(flags: readonly boolean[]): { length: number; start: number } {
  let best = { length: 0, start: 0 };
  let length = 0;
  flags.forEach((flag, index) => {
    length = flag ? length + 1 : 0;
    if (length > best.length) best = { length, start: index - length + 1 };
  });
  return best;
}

/**
 * Whether a year holds enough to be told. Home asks on every change, so it reads
 * the entries as they are and stops as soon as there are enough.
 */
export function hasWrapped<
  Row extends Pick<TransactionWithRelations, 'id' | 'date' | 'type' | 'deletedAt'>,
>(
  rows: readonly Row[],
  year: number,
  today: Date,
  counts: (row: Row) => boolean = () => true,
): boolean {
  const period = wrappedPeriod(year, today);
  const days = new Set<string>();
  let expenses = 0;
  for (const row of rows) {
    if (row.deletedAt || row.type !== 'expense' || !isTypedIn(row) || !counts(row)) continue;
    const dayKey = dayKeyFromIsoLocal(row.date);
    if (!periodContains(period, dayKey)) continue;
    expenses += 1;
    days.add(dayKey);
    if (expenses >= WRAPPED_MIN_ENTRIES && days.size >= WRAPPED_MIN_DAYS) return true;
  }
  return false;
}

/**
 * Everything Wrapped tells about one year.
 *
 * Totals, months and categories come from Review's own year summary, so the
 * two always agree. For hours the same is built over rows valued at the rate of
 * their own day, so a raise in July does not change what January cost.
 */
export function buildWrappedYear(input: WrappedInput): WrappedYear {
  const { year, today, transactions, rateForDate } = input;
  const period = wrappedPeriod(year, today);
  const rows = transactions.filter(
    (row) => !row.deletedAt && periodContains(period, dayKeyFromIsoLocal(row.date)),
  );
  const money = tell(input, period, rows, 'money', () => 1);
  const rateNow = rateForDate(period.end);
  if (rateNow <= 0) return { money, hours: null };
  // A month without pay has no rate of its own: today's stands in for it.
  const hours = tell(input, period, rows, 'hours', (row) => rateForDate(row.date) || rateNow);
  // Valued from the money kept, at today's rate: hours earned less hours spent
  // would count a raise during the year as saving.
  const keep = money.keep && {
    ...money.keep,
    value: Math.max(MINUTE, money.keep.value / rateNow),
  };
  return { money, hours: hours.spent >= MIN_HOURS ? { ...hours, keep } : null };
}

function tell(
  { year, categories, albumOf }: WrappedInput,
  period: ReviewPeriod,
  rows: readonly TransactionWithRelations[],
  unit: WrappedUnit,
  rateOf: (row: TransactionWithRelations) => number,
): WrappedStats {
  const valued = rows.map((row) => ({ ...row, reportingAmount: valueOf(row) / rateOf(row) }));
  const summary = buildReviewSummary({
    period,
    transactions: valued,
    categories,
    hourlyRate: 0,
    albumOf,
  });

  const months = Array.from({ length: 12 }, () => 0);
  for (const bar of summary.bars) months[Number(bar.key.slice(5, 7)) - 1] = bar.value;
  const peakMonth = months.indexOf(Math.max(...months));

  const elapsedDays = dayIndexOf(period.end) + 1;
  const dayFlags = Array.from({ length: daysInYear(year) }, () => false);
  const typedIn = rows.filter(isTypedIn);
  for (const row of typedIn) dayFlags[dayIndexOf(dayKeyFromIsoLocal(row.date))] = true;
  const loggedDays = dayFlags.filter(Boolean).length;
  const streak = longestRun(dayFlags);

  const happyRows = valued.filter((row) => row.type === 'expense' && row.sentiment === 'happy');
  const happySlice = summary.sentiment.find((slice) => slice.sentiment === 'happy');
  const happyPicks = happyPicksOf(happyRows);
  const happy =
    happySlice && happySlice.amount > 0 && happyPicks.length === HAPPY_PICKS
      ? { value: happySlice.amount, picks: happyPicks }
      : null;

  const days = Array.from({ length: daysInYear(year) }, () => 0);
  const monthDays = Array.from({ length: 12 }, () => 0);
  dayFlags.forEach((flag, index) => {
    if (flag) monthDays[new Date(year, 0, index + 1).getMonth()] += 1;
  });
  let biggest: WrappedStats['biggest'] = null;
  // Picked by price in either unit, so both tell of the same thing.
  let price = 0;
  rows.forEach((row, index) => {
    if (row.type !== 'expense') return;
    const value = valueOf(valued[index]);
    days[dayIndexOf(dayKeyFromIsoLocal(row.date))] += value;
    const label = row.note?.trim() || row.categoryName || '';
    if (!label || !isTypedIn(row) || valueOf(row) <= price) return;
    price = valueOf(row);
    biggest = { label, value };
  });

  const named = summary.categories.filter(
    (category) => category.id !== UNCATEGORIZED_ID && category.label !== '',
  );
  const often = mostOften(rows, categories, albumOf);

  return {
    year,
    unit,
    spent: summary.expense,
    months,
    peakMonth,
    days,
    categories: named.map(({ id, label, amount }) => ({ id, label, value: amount })),
    often: often && often.count >= MIN_VISITS ? often : null,
    biggest,
    dayFlags,
    elapsedDays,
    firstDay: rows.reduce(
      (first, row) => Math.min(first, dayIndexOf(dayKeyFromIsoLocal(row.date))),
      elapsedDays - 1,
    ),
    loggedDays,
    monthDays,
    longestStreak: streak.length,
    streakStart: streak.start,
    happy,
    // In hours it is worked out from the money (see buildWrappedYear).
    keep: unit === 'money' ? keepOf(rows, summary.expense, summary.net, period.end) : null,
    lastDay: period.end,
  };
}

/**
 * The category with the most expenses, grouped as Review groups them (a
 * subcategory under its parent, an album on its own line). Review lists only the
 * six that cost most, and the one paid for most often is rarely dear.
 */
function mostOften(
  rows: readonly TransactionWithRelations[],
  categories: WrappedInput['categories'],
  albumOf: WrappedInput['albumOf'],
): WrappedStats['often'] {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const counts = new Map<string, { label: string; count: number }>();
  for (const row of rows) {
    if (row.type !== 'expense') continue;
    const album = albumOf?.(row.id);
    const category = byId.get(row.categoryId ?? '');
    const root = byId.get(category?.parentId ?? '') ?? category;
    const label = album?.name ?? root?.name ?? '';
    if (!label) continue;
    const key = album ? `album:${album.id}` : (root?.id ?? '');
    const group = counts.get(key);
    if (group) group.count += 1;
    else counts.set(key, { label, count: 1 });
  }
  return [...counts.values()].sort((a, b) => b.count - a.count)[0] ?? null;
}

/** The happiest spending by name: the same note bought twice counts as one. */
function happyPicksOf(rows: readonly TransactionWithRelations[]): WrappedHappyPick[] {
  const byLabel = new Map<string, WrappedHappyPick>();
  for (const row of rows) {
    const label = row.note?.trim() || row.categoryName || '';
    if (!label) continue;
    const key = label.toLocaleLowerCase();
    const pick = byLabel.get(key);
    const value = valueOf(row);
    if (pick) pick.value += value;
    else byLabel.set(key, { label, value });
  }
  return [...byLabel.values()].sort((a, b) => b.value - a.value).slice(0, HAPPY_PICKS);
}

/**
 * The first day by which the year's income covered everything the year cost.
 * Null when it never did: Wrapped then leaves the slide out rather than
 * pointing at a shortfall.
 */
function keepOf(
  rows: readonly TransactionWithRelations[],
  expense: number,
  kept: number,
  lastDay: string,
): WrappedStats['keep'] {
  if (expense <= 0 || Math.round(kept) < 1) return null;
  const incomeByDay = new Map<string, number>();
  for (const row of rows) {
    if (row.type !== 'income') continue;
    const dayKey = dayKeyFromIsoLocal(row.date);
    incomeByDay.set(dayKey, (incomeByDay.get(dayKey) ?? 0) + valueOf(row));
  }
  let earned = 0;
  for (const dayKey of [...incomeByDay.keys()].sort()) {
    earned += incomeByDay.get(dayKey) ?? 0;
    if (earned + 0.005 < expense) continue;
    // Paid for on the last day, there is no "after" to keep anything from.
    return dayKey < lastDay ? { dayKey, value: kept } : null;
  }
  return null;
}
