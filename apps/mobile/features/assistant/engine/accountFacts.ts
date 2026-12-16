import { computeGoalProgress, monthlyEquivalentRate } from '~/features/goals/lib/goalMath';
import type { InstalmentProgress } from '~/features/instalments/lib/instalmentPlan';
import { computeLoanProgress, loanInterestModelOf } from '~/features/loans/lib/loanMath';
import { aggregateSettleUpByPerson } from '~/features/transactions/lib/settleUp';
import type { Account } from '~/types';
import { dayKeyFromDateLocal } from '~/utils/formatters';
import {
  addCalendarDays,
  computeCreditCycleSummary,
  getCreditCycleDates,
  getCurrentStatementCycleStart,
  statementPeriodFromAnchor,
} from '~/utils/statementPeriods';

import { daysBetween, money, ratio, txDay } from './data';
import type { AssistantData, Cell } from './types';

/**
 * What an account's card on the Accounts page says beyond its balance: a
 * credit card's statement (what the last one billed, what has been spent
 * since, the period running now and the due date), a loan's payoff and a
 * goal's pace. The same helpers the page uses, so the assistant gives the
 * figures the person sees there.
 */

/** Local noon of a day key: the statement helpers work in local dates. */
function dateOf(dayKey: string): Date {
  return new Date(`${dayKey}T12:00:00`);
}

const day = (date: Date | null): string | null => (date ? dayKeyFromDateLocal(date) : null);

function balanceOf(data: AssistantData, account: Account): number {
  const found = data.accountBalances.find((b) => b.accountId === account.id);
  return found?.balance ?? account.startingBalance;
}

interface CreditFacts {
  /** Day of the month statements are issued, or null when not set. */
  statement_day: number | null;
  /** The statement period running now (from the last statement to the day before the next). */
  cycle_from: string | null;
  cycle_to: string | null;
  /** The last statement issued, and what it billed that is still unpaid. */
  last_statement: string | null;
  statement_unpaid: number;
  /** Spent on the card since the last statement: on the next bill. */
  unbilled: number;
  /** The part of unbilled moved to other accounts (wallet top-ups, cash advances): not spending. */
  unbilled_transfers?: number;
  /** The rest of unbilled, read off so the model need not subtract. */
  unbilled_spending?: number;
  /** More paid in than the card owed: credit on the card, nothing to pay. */
  overpaid?: number;
  /** The bill's due date to show: the unpaid one, else the next. */
  due_date: string | null;
  days_to_due: number | null;
  /** With a bill still unpaid, when the statement running now will be due. */
  next_bill_due?: string;
}

export function creditFacts(data: AssistantData, account: Account): CreditFacts {
  const now = dateOf(data.today);
  const balance = balanceOf(data, account);
  const statementDay = account.creditStatementDay ?? null;
  const transactions = data.transactions.filter(
    (tx) =>
      !tx.deletedAt &&
      (tx.accountId === account.id ||
        tx.fromAccountId === account.id ||
        tx.toAccountId === account.id),
  );
  const summary = computeCreditCycleSummary(account, transactions, balance, now);
  const unpaid = money(summary.payable) > 0;
  const { statementDate, dueDate } = getCreditCycleDates(
    statementDay,
    account.creditDueDay ?? null,
    now,
    unpaid,
    account.creditDueDaysAfterStatement ?? null,
    money(summary.earlierPayable) > 0,
  );
  let cycleFrom: string | null = null;
  let cycleTo: string | null = null;
  let lastStatement: string | null = null;
  if (statementDay != null) {
    const start = getCurrentStatementCycleStart(statementDay, now);
    const next = statementPeriodFromAnchor(start, statementDay, 0).end;
    cycleFrom = day(start);
    cycleTo = day(addCalendarDays(next, -1));
    lastStatement = day(start);
  }
  let moved = 0;
  if (cycleFrom != null) {
    // By local day: a date saved as a bare day key ("2026-12-05") is not an
    // instant to compare with the statement's ISO start.
    for (const tx of transactions) {
      if (tx.type === 'transfer' && tx.fromAccountId === account.id && txDay(tx) >= cycleFrom) {
        moved += tx.amount;
      }
    }
  }
  const due = day(dueDate);
  const next = unpaid
    ? day(
        getCreditCycleDates(
          statementDay,
          account.creditDueDay ?? null,
          now,
          false,
          account.creditDueDaysAfterStatement ?? null,
          false,
        ).dueDate,
      )
    : null;
  return {
    statement_day: statementDay,
    cycle_from: cycleFrom,
    cycle_to: cycleTo,
    last_statement: lastStatement ?? (unpaid ? day(statementDate) : null),
    statement_unpaid: money(summary.payable),
    unbilled: money(Math.max(0, summary.outstanding)),
    ...(money(summary.outstanding) < 0 ? { overpaid: money(-summary.outstanding) } : {}),
    ...(moved > 0.005 && summary.outstanding > 0.005
      ? {
          unbilled_transfers: money(Math.min(moved, summary.outstanding)),
          unbilled_spending: money(Math.max(0, summary.outstanding - moved)),
        }
      : {}),
    due_date: due,
    days_to_due: due ? daysBetween(data.today, due) : null,
    ...(next && next !== due ? { next_bill_due: next } : {}),
  };
}

interface LoanFacts {
  monthly_payment: number | null;
  payment_day: number | null;
  next_due: string | null;
  interest_rate: number | null;
  left_to_pay: number;
  /** Every instalment since the loan started, also the ones from before the app tracked it. */
  paid_so_far: number | null;
  payments_made: number | null;
  payments_left: number | null;
  /** What the whole loan costs with its interest: paid_so_far + left_to_pay on a fixed contract. */
  total_repayable: number | null;
  started: string | null;
  payoff_date: string | null;
  paid_off: boolean;
}

export function loanFacts(data: AssistantData, account: Account): LoanFacts {
  const balance = balanceOf(data, account);
  const totalRepayable =
    account.loanTotalRepayable ??
    (account.loanMonthlyPayment != null && account.loanTermMonths != null
      ? account.loanMonthlyPayment * account.loanTermMonths
      : null);
  const progress = computeLoanProgress({
    balance,
    originalPrincipal: account.loanOriginalPrincipal ?? account.startingBalance,
    monthlyPayment: account.loanMonthlyPayment ?? 0,
    paymentDay: account.loanPaymentDay ?? null,
    annualRatePercent: account.loanInterestRate ?? null,
    interestModel: loanInterestModelOf(account),
    startDate: account.loanStartDate ?? null,
    termMonths: account.loanTermMonths ?? null,
    totalRepayable,
    rateChanges: account.loanRateChanges ?? null,
    todayIso: data.today,
  });
  return {
    monthly_payment: account.loanMonthlyPayment ?? null,
    payment_day: account.loanPaymentDay ?? null,
    next_due: progress.isPaidOff ? null : progress.nextDueDate,
    interest_rate: account.loanInterestRate ?? null,
    left_to_pay: money(progress.leftToPay),
    paid_so_far: progress.paidSoFar == null ? null : money(progress.paidSoFar),
    payments_made: progress.instalmentsPaid ?? null,
    payments_left: progress.paymentsRemaining,
    total_repayable:
      totalRepayable != null && loanInterestModelOf(account) !== 'reducing'
        ? money(totalRepayable)
        : null,
    started: account.loanStartDate ? txDay({ date: account.loanStartDate }) : null,
    payoff_date: progress.projectedPayoffDate,
    paid_off: progress.isPaidOff,
  };
}

interface GoalFacts {
  target: number;
  saved: number;
  left: number;
  progress: number | null;
  target_date: string | null;
  /** onTrack, behind or achieved against the target date (the Goals page's pace). */
  pace: string | null;
  /** Saving needed each month from now to reach the target by its date. */
  per_month_needed: number | null;
  /** Its auto-save rules, per month, and the date they reach the target. */
  auto_save_per_month: number | null;
  projected_date: string | null;
  /** What actually went in over the last 90 days, per month. */
  recent_per_month: number;
}

export function goalFacts(data: AssistantData, account: Account): GoalFacts | null {
  if (!account.goalTargetAmount) return null;
  const saved = balanceOf(data, account);
  const progress = computeGoalProgress({
    balance: saved,
    startingBalance: account.startingBalance,
    target: account.goalTargetAmount,
    createdAt: account.createdAt,
    targetDate: account.goalTargetDate ?? null,
    achievedAt: account.goalAchievedAt ?? null,
    monthlyRate: monthlyEquivalentRate(data.recurringRules, account.id),
    todayIso: data.today,
  });
  // Money moved in over the last 90 days, as a monthly pace.
  const since = dateOf(data.today);
  since.setDate(since.getDate() - 90);
  const sinceKey = dayKeyFromDateLocal(since);
  let added = 0;
  for (const tx of data.transactions) {
    if (tx.deletedAt || txDay(tx) < sinceKey) continue;
    if (tx.type === 'transfer' && tx.toAccountId === account.id) added += tx.toAmount ?? tx.amount;
    if (tx.type === 'transfer' && tx.fromAccountId === account.id) added -= tx.amount;
    if (tx.type === 'income' && tx.accountId === account.id) added += tx.accountAmount ?? tx.amount;
    if (tx.type === 'expense' && tx.accountId === account.id)
      added -= tx.accountAmount ?? tx.amount;
  }
  return {
    target: money(account.goalTargetAmount),
    saved: money(saved),
    left: money(Math.max(0, account.goalTargetAmount - saved)),
    progress: ratio(saved, account.goalTargetAmount),
    target_date: account.goalTargetDate ?? null,
    pace: progress.pace,
    per_month_needed: progress.requiredMonthly == null ? null : money(progress.requiredMonthly),
    auto_save_per_month: progress.monthlyRate == null ? null : money(progress.monthlyRate),
    projected_date: progress.projectedDate,
    recent_per_month: money(added / 3),
  };
}

/** The facts as row fields, without the empty ones. */
export function factFields(facts: object | null): Record<string, Cell> {
  if (!facts) return {};
  return Object.fromEntries(
    Object.entries(facts).filter(([, value]) => value !== null && value !== undefined),
  ) as Record<string, Cell>;
}

/**
 * An instalment plan's payments still to go, as get_recurring and the
 * Instalments page's line for the Assistant both count them: a skipped
 * payment is not one of them, and is counted apart.
 */
export function instalmentCounts(plan: InstalmentProgress): {
  payments_left: number;
  skipped?: number;
} {
  const left = plan.entries.filter((entry) => entry.status === 'upcoming').length;
  const skipped = plan.entries.filter((entry) => entry.status === 'skipped').length;
  return { payments_left: left, ...(skipped ? { skipped } : {}) };
}

/** The day of a plan's last payment, in the user's time zone. */
export function planEnd(plan: InstalmentProgress): string | null {
  const last = plan.entries.at(-1);
  return last ? txDay({ date: last.dateIso }) : null;
}

/**
 * The Balances (Settle Up) page: bills split with people outside shared
 * groups (a group keeps its own balances), netted per person, in the
 * reporting currency. The context line and get_shared_balances both read it.
 */
export function sharedBalances(data: AssistantData) {
  // The entries the Balances page leaves to their groups: the app's own set
  // when given (only groups shared now), else every group's.
  let inGroups = data.settledInGroups;
  if (!inGroups) {
    const ids = new Set<string>();
    for (const album of data.albums ?? []) {
      if (album.kind === 'group') album.transactionIds.forEach((id) => ids.add(id));
    }
    inGroups = ids;
  }
  const leftOut = inGroups;
  return aggregateSettleUpByPerson(
    data.transactions.filter((tx) => !tx.deletedAt && !leftOut.has(tx.id)),
    { reportingCurrency: data.currency, rateToReporting: (code) => data.toReporting(1, code) },
  );
}
