/**
 * The figures an album's Insights tab charts beside its category donut:
 * each person's spending, what each paid against their share, spending by
 * day and the biggest bills. Pure, so the screen and the tests share one set
 * of rules. Every value is in display units (money in the main currency, or
 * hours), as the caller's `valueOf` reads an entry.
 */

import type { AlbumExpense, TransactionWithRelations } from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';

import type { BreakdownMember, BreakdownMemberOption } from './memberShare';

/** One entry's value for a person (null: all of it), or null when it is not theirs. */
export type EntryValueOf = (
  entry: TransactionWithRelations,
  member: BreakdownMember | null,
) => number | null;

export interface MemberSpendRow {
  key: string;
  name: string;
  member: BreakdownMember;
  value: number;
  /** Of everyone's spending, 0-1. */
  share: number;
}

/** Each person's share of the album's spending, biggest first; nobody at zero. */
export function memberSpending(
  entries: readonly TransactionWithRelations[],
  options: readonly BreakdownMemberOption[],
  valueOf: EntryValueOf,
): MemberSpendRow[] {
  const rows = options.map((option) => {
    let value = 0;
    for (const entry of entries) value += valueOf(entry, option.member) ?? 0;
    return { key: option.key, name: option.name, member: option.member, value };
  });
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  return rows
    .filter((row) => row.value > 0)
    .map((row) => ({ ...row, share: total > 0 ? row.value / total : 0 }))
    .sort((a, b) => b.value - a.value);
}

export interface PaidShareRow {
  key: string;
  name: string;
  paid: number;
  share: number;
  /** Paid less share: above zero paid for others, below zero others paid for them. */
  diff: number;
}

/**
 * A shared album's people: what each paid for the group's bills against what
 * their shares of them come to. Only bills with an entry in `entries` count,
 * so it reads the same bills as the rest of the tab.
 */
export function paidVersusShare(
  entries: readonly TransactionWithRelations[],
  bills: readonly Pick<AlbumExpense, 'id' | 'paidBy' | 'deletedAt'>[],
  options: readonly BreakdownMemberOption[],
  /** The option key of the member who paid (`self` for the user). */
  keyOfMember: (memberId: string) => string | null,
  valueOf: EntryValueOf,
): PaidShareRow[] {
  const entryById = new Map(entries.map((entry) => [entry.id, entry]));
  const paid = new Map<string, number>();
  const counted: TransactionWithRelations[] = [];
  for (const bill of bills) {
    if (bill.deletedAt) continue;
    const entry = entryById.get(bill.id);
    if (!entry) continue;
    counted.push(entry);
    const key = keyOfMember(bill.paidBy);
    if (!key) continue;
    paid.set(key, (paid.get(key) ?? 0) + (valueOf(entry, null) ?? 0));
  }
  if (counted.length === 0) return [];
  return options
    .map((option) => {
      let share = 0;
      for (const entry of counted) share += valueOf(entry, option.member) ?? 0;
      const paidValue = paid.get(option.key) ?? 0;
      return {
        key: option.key,
        name: option.name,
        paid: paidValue,
        share,
        diff: paidValue - share,
      };
    })
    .filter((row) => row.paid > 0 || row.share > 0)
    .sort((a, b) => b.diff - a.diff);
}

export interface DaySpend {
  /** `YYYY-MM-DD`. */
  day: string;
  value: number;
}

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

function dayKeyOf(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function dateOfDayKey(day: string): Date {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
}

/** How many calendar days the entries span, first to last, both counted; 0 with none. */
export function daySpan(entries: readonly TransactionWithRelations[]): number {
  let first: string | null = null;
  let last: string | null = null;
  for (const entry of entries) {
    const day = dayKeyFromIsoLocal(entry.date);
    if (first === null || day < first) first = day;
    if (last === null || day > last) last = day;
  }
  if (first === null || last === null) return 0;
  return (
    Math.round((dateOfDayKey(last).getTime() - dateOfDayKey(first).getTime()) / 86_400_000) + 1
  );
}

/** The longest run of days the daily chart draws; a longer album shows its last ones. */
export const MAX_CHART_DAYS = 31;

/**
 * Spending on each day from the first entry's to the last one's, the quiet
 * days in between at zero, so the bars read as the trip's calendar. At most
 * `MAX_CHART_DAYS`, the latest ones.
 */
export function dailySpending(
  entries: readonly TransactionWithRelations[],
  valueOf: (entry: TransactionWithRelations) => number | null,
): DaySpend[] {
  const byDay = new Map<string, number>();
  for (const entry of entries) {
    const value = valueOf(entry);
    if (value === null || !(value > 0)) continue;
    const day = dayKeyFromIsoLocal(entry.date);
    byDay.set(day, (byDay.get(day) ?? 0) + value);
  }
  if (byDay.size === 0) return [];
  const days = [...byDay.keys()].sort();
  const last = dateOfDayKey(days[days.length - 1]);
  let cursor = dateOfDayKey(days[0]);
  const earliest = new Date(last);
  earliest.setDate(earliest.getDate() - (MAX_CHART_DAYS - 1));
  if (cursor < earliest) cursor = earliest;
  const out: DaySpend[] = [];
  while (cursor <= last) {
    const day = dayKeyOf(cursor);
    out.push({ day, value: byDay.get(day) ?? 0 });
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1);
  }
  return out;
}

export interface TopEntry {
  entry: TransactionWithRelations;
  value: number;
}

/** The biggest entries by their value, at most `limit`. */
export function biggestEntries(
  entries: readonly TransactionWithRelations[],
  valueOf: (entry: TransactionWithRelations) => number | null,
  limit = 3,
): TopEntry[] {
  const rows: TopEntry[] = [];
  for (const entry of entries) {
    const value = valueOf(entry);
    if (value !== null && value > 0) rows.push({ entry, value });
  }
  return rows.sort((a, b) => b.value - a.value).slice(0, limit);
}
