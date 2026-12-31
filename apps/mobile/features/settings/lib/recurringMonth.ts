import type {
  MonthCycleInput,
  RecurringTransactionRule,
  TransactionWithRelations,
  WeekStartsOn,
} from '~/types';
import { financialMonthDayKeys } from '~/utils/financialMonth';
import { dateFromDayKeyLocal, dayKeyFromIsoLocal } from '~/utils/formatters';
import {
  addDaysToDayKey,
  isRecurringRunTransaction,
  projectRecurringOccurrences,
  recurringRunRuleId,
  recurringRunSpend,
} from '~/utils/recurringRules';
import { countsAsExpenseRow } from '~/utils/spending';
import { compareText } from '~/utils/transactionSorting';

/**
 * One month of the Recurring page's calendar: what the rules already charged
 * in it (read back from the entries they wrote) and what they still will
 * (projected from their next run date).
 */

const DAYS_PER_WEEK = 7;
const MS_PER_DAY = 86_400_000;

type ConvertToReporting = (amount: number, currency: string) => number;

/** An entry an ordinary rule wrote. The rule itself may be gone by now. */
export interface RecurringRun {
  ruleId: string;
  dayKey: string;
  transaction: TransactionWithRelations;
  /** What it added to spending with its transfer fee, in the reporting currency. */
  spend: number;
}

export type RecurringChargeStatus = 'paid' | 'due' | 'overdue';

export interface RecurringCharge {
  key: string;
  ruleId: string;
  dayKey: string;
  status: RecurringChargeStatus;
  /** What it adds to spending, in the reporting currency; 0 for income. */
  spend: number;
  /** Null once the rule is deleted: only its past entries are left. */
  rule: RecurringTransactionRule | null;
  /** The entry it wrote, on a paid charge only. */
  transaction: TransactionWithRelations | null;
}

export interface RecurringDay {
  dayKey: string;
  day: number;
  /** False on the neighbouring months' days that fill the first and last week. */
  inMonth: boolean;
  charges: RecurringCharge[];
}

export interface RecurringMonth {
  monthKey: string;
  lastDayKey: string;
  phase: 'past' | 'current' | 'future';
  weeks: RecurringDay[][];
  /** In date order. */
  charges: RecurringCharge[];
  dueSpend: number;
  paidSpend: number;
}

/** Every entry the ordinary rules wrote, with a transfer's fee folded into it. */
export function collectRecurringRuns(
  transactions: readonly TransactionWithRelations[],
  planRuleIds: ReadonlySet<string>,
  convertToReporting: ConvertToReporting,
): RecurringRun[] {
  const runs = new Map<string, RecurringRun>();
  const fees: { transferId: string; spend: number }[] = [];
  transactions.forEach((transaction) => {
    if (!isRecurringRunTransaction(transaction, planRuleIds)) return;
    const spend = countsAsExpenseRow(transaction)
      ? (transaction.reportingAmount ??
        convertToReporting(transaction.amount, transaction.currency))
      : 0;
    if (transaction.feeOfId) {
      fees.push({ transferId: transaction.feeOfId, spend });
      return;
    }
    // A bill paid ahead keeps its tick on the scheduled day. Spending and
    // balances still use the actual payment date. Older run ids can name the
    // previous UTC day, so never move a charge back to the date in its id.
    const paidDay = dayKeyFromIsoLocal(transaction.date);
    const due =
      transaction.type === 'expense'
        ? /^rr:[^:]+:(\d{4}-\d{2}-\d{2})$/.exec(transaction.id)?.[1]
        : null;
    runs.set(transaction.id, {
      ruleId: recurringRunRuleId(transaction.id)!,
      dayKey: due && due > paidDay ? due : paidDay,
      transaction,
      spend,
    });
  });
  fees.forEach(({ transferId, spend }) => {
    const run = runs.get(transferId);
    if (run) run.spend += spend;
  });
  return [...runs.values()];
}

function daysBetween(from: string, to: string): number {
  // Rounded: a span with a clock change is not a whole number of 24h days.
  return Math.round(
    (dateFromDayKeyLocal(to).getTime() - dateFromDayKeyLocal(from).getTime()) / MS_PER_DAY,
  );
}

/** The month's days in whole weeks, padded with the neighbouring months' days. */
function weeksOf(
  dayKeys: readonly string[],
  weekStartsOn: WeekStartsOn,
  chargesByDay: ReadonlyMap<string, RecurringCharge[]>,
): RecurringDay[][] {
  const first = dayKeys[0]!;
  const leading =
    (dateFromDayKeyLocal(first).getDay() - weekStartsOn + DAYS_PER_WEEK) % DAYS_PER_WEEK;
  const weekCount = Math.ceil((leading + dayKeys.length) / DAYS_PER_WEEK);
  return Array.from({ length: weekCount }, (_week, week) =>
    Array.from({ length: DAYS_PER_WEEK }, (_day, weekday) => {
      const index = week * DAYS_PER_WEEK + weekday - leading;
      const dayKey = dayKeys[index] ?? addDaysToDayKey(first, index);
      return {
        dayKey,
        day: Number(dayKey.slice(8, 10)),
        inMonth: index >= 0 && index < dayKeys.length,
        charges: chargesByDay.get(dayKey) ?? [],
      };
    }),
  );
}

export function buildRecurringMonth({
  monthKey,
  monthCycle,
  weekStartsOn,
  todayKey,
  rules,
  runs,
  convertToReporting,
}: {
  monthKey: string;
  monthCycle: MonthCycleInput;
  weekStartsOn: WeekStartsOn;
  todayKey: string;
  rules: readonly RecurringTransactionRule[];
  runs: readonly RecurringRun[];
  convertToReporting: ConvertToReporting;
}): RecurringMonth {
  const dayKeys = financialMonthDayKeys(monthKey, monthCycle);
  const firstDay = dayKeys[0]!;
  const lastDay = dayKeys[dayKeys.length - 1]!;
  const ruleById = new Map(rules.map((rule) => [rule.id, rule]));

  const charges: RecurringCharge[] = runs
    .filter((run) => run.dayKey >= firstDay && run.dayKey <= lastDay)
    .map((run) => ({
      key: run.transaction.id,
      ruleId: run.ruleId,
      dayKey: run.dayKey,
      status: 'paid' as const,
      spend: run.spend,
      rule: ruleById.get(run.ruleId) ?? null,
      transaction: run.transaction,
    }));

  if (lastDay >= todayKey) {
    // Always walked from today, not from the month's first day: a rule that is
    // behind lands on the first day of the window it is projected into.
    projectRecurringOccurrences(rules, {
      fromDayKey: todayKey,
      days: daysBetween(todayKey, lastDay) + 1,
    }).forEach(({ rule, dayKey, overdue }) => {
      if (dayKey < firstDay) return;
      charges.push({
        key: `${rule.id}:${dayKey}${overdue ? ':overdue' : ''}`,
        ruleId: rule.id,
        dayKey,
        status: overdue ? 'overdue' : 'due',
        spend: recurringRunSpend(rule, convertToReporting),
        rule,
        transaction: null,
      });
    });
  }
  charges.sort((a, b) => compareText(a.dayKey, b.dayKey));

  const chargesByDay = new Map<string, RecurringCharge[]>();
  let dueSpend = 0;
  let paidSpend = 0;
  charges.forEach((charge) => {
    const day = chargesByDay.get(charge.dayKey);
    if (day) day.push(charge);
    else chargesByDay.set(charge.dayKey, [charge]);
    if (charge.status === 'paid') paidSpend += charge.spend;
    else dueSpend += charge.spend;
  });

  return {
    monthKey,
    lastDayKey: lastDay,
    phase: lastDay < todayKey ? 'past' : firstDay > todayKey ? 'future' : 'current',
    weeks: weeksOf(dayKeys, weekStartsOn, chargesByDay),
    charges,
    dueSpend,
    paidSpend,
  };
}

/** A rule's charges in the list: one row however often it runs in the month. */
export interface RecurringChargeGroup {
  ruleId: string;
  /** In date order, never empty. */
  charges: RecurringCharge[];
}

export function groupChargesByRule(charges: readonly RecurringCharge[]): RecurringChargeGroup[] {
  const groups = new Map<string, RecurringChargeGroup>();
  charges.forEach((charge) => {
    const group = groups.get(charge.ruleId);
    if (group) group.charges.push(charge);
    else groups.set(charge.ruleId, { ruleId: charge.ruleId, charges: [charge] });
  });
  return [...groups.values()];
}

/**
 * Whether a rule runs too often to put its logo on every day it runs: a daily
 * coffee would bury the month under one brand. The calendar marks it with a dot.
 */
export function runsMostDays(rule: RecurringTransactionRule | null): boolean {
  if (!rule) return false;
  if (rule.recurrencePattern === 'daily') return rule.recurrenceInterval <= 3;
  return rule.recurrenceInterval === 1 && (rule.recurrenceWeekdays?.length ?? 0) >= 3;
}

/** The day a group's row shows: the last one charged, or the next one due. */
export function rowDayOf({ charges }: RecurringChargeGroup): string {
  const shown = charges[0]!.status === 'paid' ? charges[charges.length - 1]! : charges[0]!;
  return shown.dayKey;
}

/** What a rule's entries add up to, and in which currency. */
export interface PaidTotal {
  amount: number;
  currency: string;
  /** What each entry was, when they were all the same; null when they were not. */
  each: number | null;
}

/**
 * Adds up a paid group in the currency it was charged in. A rule moved to
 * another currency within the month has no such sum, so that one is converted.
 */
export function paidTotalOf(
  { charges }: RecurringChargeGroup,
  reportingCurrency: string,
  convertToReporting: ConvertToReporting,
): PaidTotal {
  const entries = charges.flatMap(({ transaction }) => (transaction ? [transaction] : []));
  const { amount, currency } = entries[0]!;
  if (entries.some((entry) => entry.currency !== currency)) {
    return {
      amount: entries.reduce(
        (sum, entry) =>
          sum + (entry.reportingAmount ?? convertToReporting(entry.amount, entry.currency)),
        0,
      ),
      currency: reportingCurrency,
      each: null,
    };
  }
  return {
    amount: entries.reduce((sum, entry) => sum + entry.amount, 0),
    currency,
    each: entries.every((entry) => entry.amount === amount) ? amount : null,
  };
}
