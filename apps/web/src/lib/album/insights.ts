/**
 * The figures the album's Insights tab charts, as the app's Insights tab
 * reads them (apps/mobile/features/albums/lib/albumInsights.ts): for one
 * currency, nothing converted, in cents. Each person's spending is their
 * shares of the bills, what they paid is the bills they paid; the days run
 * from the first bill's to the last one's, the quiet ones at zero.
 */

import type { Bill } from "./group.ts";

const cents = (value: number) => Math.round(value * 100);

/** The longest run of days the daily chart draws; a longer album shows its last ones. */
export const MAX_CHART_DAYS = 31;

export type MemberSpend = { memberId: string; cents: number };
export type PaidShare = { memberId: string; paid: number; share: number; diff: number };
export type DaySpend = { day: string; cents: number };

export type CurrencyInsights = {
  currency: string;
  members: MemberSpend[];
  paid: PaidShare[];
};

const live = (bills: readonly Bill[], currency: string) => bills.filter((bill) => !bill.deleted && bill.currency === currency);

/** A bill's value for one person (their shares), or for everyone (`""`: its whole amount). */
export function billCents(bill: Pick<Bill, "amount" | "shares">, person: string): number {
  if (!person) return cents(bill.amount);
  return bill.shares.reduce((sum, share) => (share.memberId === person ? sum + cents(share.amount) : sum), 0);
}

function dayDate(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
}

function dayKey(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The group's figures in one currency: each person's spending and what each paid against their share. */
export function currencyInsights(bills: readonly Bill[], currency: string): CurrencyInsights {
  const shown = live(bills, currency);
  const spent = new Map<string, number>();
  const paid = new Map<string, number>();
  for (const bill of shown) {
    paid.set(bill.paidBy, (paid.get(bill.paidBy) ?? 0) + cents(bill.amount));
    for (const share of bill.shares) spent.set(share.memberId, (spent.get(share.memberId) ?? 0) + cents(share.amount));
  }
  const members = [...spent.entries()]
    .filter(([, value]) => value > 0)
    .map(([memberId, value]) => ({ memberId, cents: value }))
    .sort((a, b) => b.cents - a.cents);
  const ids = new Set([...spent.keys(), ...paid.keys()]);
  const paidRows = [...ids]
    .map((memberId) => {
      const paidCents = paid.get(memberId) ?? 0;
      const shareCents = spent.get(memberId) ?? 0;
      return { memberId, paid: paidCents, share: shareCents, diff: paidCents - shareCents };
    })
    .filter((row) => row.paid > 0 || row.share > 0)
    .sort((a, b) => b.diff - a.diff);
  return { currency, members, paid: paidRows };
}

/** Each day's spending for one person (`""`: everyone), only the days with any. */
function spendByDay(bills: readonly Bill[], currency: string, person: string): Map<string, number> {
  const byDay = new Map<string, number>();
  for (const bill of live(bills, currency)) {
    const value = billCents(bill, person);
    if (value > 0) byDay.set(bill.date, (byDay.get(bill.date) ?? 0) + value);
  }
  return byDay;
}

/** Every day from the first of `days` to the last, at most `MAX_CHART_DAYS`, the latest. */
function chartDays(days: Iterable<string>): string[] {
  const sorted = [...days].sort();
  if (!sorted.length) return [];
  const end = dayDate(sorted[sorted.length - 1]);
  let cursor = dayDate(sorted[0]);
  const earliest = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (MAX_CHART_DAYS - 1));
  if (cursor < earliest) cursor = earliest;
  const out: string[] = [];
  while (cursor <= end) {
    out.push(dayKey(cursor));
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1);
  }
  return out;
}

/** Spending on each day for one person (`""`: everyone), first day to last, at most `MAX_CHART_DAYS`, the latest. */
export function dailySpending(bills: readonly Bill[], currency: string, person: string): DaySpend[] {
  const byDay = spendByDay(bills, currency, person);
  return chartDays(byDay.keys()).map((day) => ({ day, cents: byDay.get(day) ?? 0 }));
}

/** Each person's spending on each day, over the days anyone spent: one line per person, in `memberIds`' order. */
export function memberDailySpending(
  bills: readonly Bill[],
  currency: string,
  memberIds: readonly string[],
): { days: string[]; series: { memberId: string; cents: number[] }[] } {
  const byMember = memberIds.map((memberId) => spendByDay(bills, currency, memberId));
  const days = chartDays(new Set(byMember.flatMap((byDay) => [...byDay.keys()])));
  return { days, series: memberIds.map((memberId, index) => ({ memberId, cents: days.map((day) => byMember[index].get(day) ?? 0) })) };
}

/** The biggest bills for one person (`""`: everyone), by their value to them. */
export function biggestBills(bills: readonly Bill[], currency: string, person: string, limit = 3): { bill: Bill; cents: number }[] {
  return live(bills, currency)
    .map((bill) => ({ bill, cents: billCents(bill, person) }))
    .filter((row) => row.cents > 0)
    .sort((a, b) => b.cents - a.cents)
    .slice(0, limit);
}
