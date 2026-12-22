import {
  buildReviewSummary,
  type ReviewAlbum,
  type ReviewCategory,
  UNCATEGORIZED_ID,
} from '~/features/review/lib/reviewMath';
import { periodContains } from '~/features/review/lib/reviewPeriods';
import type { Category, TransactionWithRelations } from '~/types';
import { dateFromDayKeyLocal, dayKeyFromIsoLocal } from '~/utils/formatters';
import { recurringRunRuleId } from '~/utils/recurringRules';
import { minutesOfStoredDate } from '~/utils/transactionDate';

import { pickRecapBird, type RecapBird } from './recapBird';
import { recapPeriod } from './recapSeason';

/** Below this a recap has nothing to tell, so it is not offered at all. */
const RECAP_MIN_ENTRIES = 20;
const RECAP_MIN_DAYS = 10;

/** A year of only a few hours says more in money. */
const MIN_HOURS = 10;
const MAX_HAPPY_PICKS = 3;
const MORNING_START = 4 * 60;
const NOON = 12 * 60;
const NIGHT_START = 21 * 60;

export interface RecapCategory extends Pick<ReviewCategory, 'id' | 'label' | 'icon' | 'album'> {
  /** In the recap's unit. */
  value: number;
}

interface RecapHappyPick {
  label: string;
  icon: string | null;
  value: number;
}

export interface RecapStats {
  year: number;
  /** Hours when the user has set what they earn, else the main currency. */
  unit: 'hours' | 'money';
  spentMoney: number;
  /** Spending in the recap's unit. */
  spent: number;
  /** January to December, in the recap's unit. */
  months: number[];
  /** Index into `months`. */
  peakMonth: number;
  categories: RecapCategory[];
  /** One flag per day of the whole year: whether something was logged on it. */
  dayFlags: boolean[];
  /** Days of the year that have passed, so days still to come are not "missed". */
  elapsedDays: number;
  loggedDays: number;
  longestStreak: number;
  /** First day index of the longest streak. */
  streakStart: number;
  entryCount: number;
  happy: { value: number; picks: RecapHappyPick[] } | null;
  /** The day income caught up with the whole year's spending, and what was kept. */
  keep: { dayKey: string; value: number } | null;
  bird: RecapBird;
}

export interface RecapInput {
  year: number;
  today: Date;
  /** The ledger's rows as the spending reports read them (counted transfers reshaped). */
  transactions: readonly TransactionWithRelations[];
  categories: Pick<Category, 'id' | 'parentId' | 'name' | 'icon'>[];
  albumOf?: (transactionId: string) => ReviewAlbum | null;
  currencyCode: string;
  /** The hourly rate that applied on a date, 0 when none is set. */
  rateForDate: (dateIso: string) => number;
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

/** Whether a year holds enough to be told. Cheap: it only counts. */
export function hasRecap(
  rows: readonly Pick<TransactionWithRelations, 'id' | 'date' | 'type' | 'deletedAt'>[],
  year: number,
  today: Date,
): boolean {
  const period = recapPeriod(year, today);
  const days = new Set<string>();
  let expenses = 0;
  for (const row of rows) {
    if (row.deletedAt || row.type !== 'expense' || !isTypedIn(row)) continue;
    const dayKey = dayKeyFromIsoLocal(row.date);
    if (!periodContains(period, dayKey)) continue;
    expenses += 1;
    days.add(dayKey);
    if (expenses >= RECAP_MIN_ENTRIES && days.size >= RECAP_MIN_DAYS) return true;
  }
  return false;
}

/**
 * Everything the recap tells about one year.
 *
 * Totals, months and categories come from Review's own year summary, so the
 * two always agree. With an hourly rate the same summary is built once more
 * over rows valued in hours, each at the rate of its own day, so a raise in
 * July does not change what January cost.
 */
export function buildRecapStats({
  year,
  today,
  transactions,
  categories,
  albumOf,
  currencyCode,
  rateForDate,
}: RecapInput): RecapStats {
  const period = recapPeriod(year, today);
  const rows = transactions.filter(
    (row) => !row.deletedAt && periodContains(period, dayKeyFromIsoLocal(row.date)),
  );
  const summarize = (valued: TransactionWithRelations[]) =>
    buildReviewSummary({ period, transactions: valued, categories, hourlyRate: 0, albumOf });
  const money = summarize(rows);

  let unit: RecapStats['unit'] = 'money';
  let unitRows = rows;
  let summary = money;
  const rateNow = rateForDate(period.end);
  if (rateNow > 0) {
    const hourRows = rows.map((row) => {
      // A month without pay has no rate of its own: today's stands in for it.
      const rate = rateForDate(row.date) || rateNow;
      return { ...row, reportingAmount: (row.reportingAmount ?? row.amount) / rate };
    });
    const hours = summarize(hourRows);
    if (hours.expense >= MIN_HOURS) {
      unit = 'hours';
      unitRows = hourRows;
      summary = hours;
    }
  }

  const months = Array.from({ length: 12 }, () => 0);
  for (const bar of summary.bars) months[Number(bar.key.slice(5, 7)) - 1] = bar.value;
  const peakMonth = months.indexOf(Math.max(...months));

  const elapsedDays = dayIndexOf(period.end) + 1;
  const dayFlags = Array.from({ length: daysInYear(year) }, () => false);
  const typedIn = rows.filter(isTypedIn);
  for (const row of typedIn) dayFlags[dayIndexOf(dayKeyFromIsoLocal(row.date))] = true;
  const loggedDays = dayFlags.filter(Boolean).length;
  const streak = longestRun(dayFlags);

  const happyRows = unitRows.filter((row) => row.type === 'expense' && row.sentiment === 'happy');
  const happySlice = summary.sentiment.find((slice) => slice.sentiment === 'happy');
  const happyPicks = happyPicksOf(happyRows);
  const happy =
    happySlice && happySlice.amount > 0 && happyPicks.length > 0
      ? { value: happySlice.amount, picks: happyPicks }
      : null;

  const minutes = typedIn
    .filter((row) => row.type !== 'transfer')
    .map((row) => minutesOfStoredDate(row.date))
    .filter((value): value is number => value !== null);
  const foreignCurrencies = new Set(
    rows
      .filter((row) => row.type === 'expense' && row.currency !== currencyCode)
      .map((row) => row.currency),
  );
  // Only months that are over: the running one is still short.
  const finishedMonths = period.end.endsWith('-12-31') ? 12 : Number(period.end.slice(5, 7)) - 1;

  return {
    year,
    unit,
    spentMoney: money.expense,
    spent: summary.expense,
    months,
    peakMonth,
    categories: summary.categories
      .filter((category) => category.id !== UNCATEGORIZED_ID && category.label !== '')
      .map(({ id, label, icon, album, amount }) => ({
        id,
        label,
        icon,
        ...(album ? { album } : null),
        value: amount,
      })),
    dayFlags,
    elapsedDays,
    loggedDays,
    longestStreak: streak.length,
    streakStart: streak.start,
    entryCount: money.standouts.entryCount,
    happy,
    // Valued from the money kept, at today's rate: hours earned less hours spent
    // would count a raise during the year as saving.
    keep: keepOf(
      rows,
      money.expense,
      unit === 'hours' ? money.net / rateNow : money.net,
      period.end,
    ),
    bird: pickRecapBird({
      savedRatio: money.savedRatio,
      timedCount: minutes.length,
      morningCount: minutes.filter((value) => value >= MORNING_START && value < NOON).length,
      nightCount: minutes.filter((value) => value >= NIGHT_START || value < MORNING_START).length,
      happyShare: happySlice?.share ?? 0,
      happyCount: happyRows.length,
      splitCount: rows.filter((row) => (row.splitsSummary?.count ?? 0) > 0).length,
      foreignCurrencyCount: foreignCurrencies.size,
      monthTotals: months.slice(0, finishedMonths).filter((value) => value > 0),
      loggedDays,
      elapsedDays,
    }),
  };
}

/** The happiest spending by name: the same note bought twice counts as one. */
function happyPicksOf(rows: readonly TransactionWithRelations[]): RecapHappyPick[] {
  const byLabel = new Map<string, RecapHappyPick>();
  for (const row of rows) {
    const label = row.note?.trim() || row.categoryName || '';
    if (!label) continue;
    const key = label.toLocaleLowerCase();
    const pick = byLabel.get(key);
    const value = row.reportingAmount ?? row.amount;
    if (pick) pick.value += value;
    else byLabel.set(key, { label, icon: row.categoryIcon ?? null, value });
  }
  return [...byLabel.values()].sort((a, b) => b.value - a.value).slice(0, MAX_HAPPY_PICKS);
}

/**
 * The first day by which the year's income covered everything the year cost.
 * Null when it never did: the recap then leaves the slide out rather than
 * pointing at a shortfall.
 */
function keepOf(
  rows: readonly TransactionWithRelations[],
  expense: number,
  kept: number,
  lastDay: string,
): RecapStats['keep'] {
  if (expense <= 0 || Math.round(kept) < 1) return null;
  const incomeByDay = new Map<string, number>();
  for (const row of rows) {
    if (row.type !== 'income') continue;
    const dayKey = dayKeyFromIsoLocal(row.date);
    incomeByDay.set(dayKey, (incomeByDay.get(dayKey) ?? 0) + (row.reportingAmount ?? row.amount));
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
