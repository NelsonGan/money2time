import { normalizeMoneyAmount } from '~/utils/formatters';

/**
 * Reimbursements: an expense someone else is going to pay you back for.
 *
 * Money can come back in parts. Every part is an income row of its own that
 * points at the expense (`reimbursementOfId`), so what is still owed is the
 * expense less its parts, and `reimbursedAt` is stamped once nothing is
 * left. The expense points at its refund (`reimbursementTransactionId`) only
 * when one payment settled it whole: an app from before parts gives the row it
 * points at the expense's full amount on every edit, so a part must never be
 * pointed at. Read the parts from their rows instead.
 *
 * Everything here is pure so the spending filter can be tested on its own, and
 * so the aggregation modules that consume it (insights, budget, review, the
 * calendar, the widgets) stay free of context.
 */

/**
 * The reimbursement columns as they sit on a row that has nothing to do with a
 * reimbursement. Spread into freshly-built transactions (optimistic rows, test
 * fixtures) so a new column here does not have to be repeated at every site.
 */
export const NO_REIMBURSEMENT: {
  reimbursable: boolean;
  reimbursedAt: string | null;
  reimbursementAccountId: string | null;
  reimbursementTransactionId: string | null;
  reimbursementOfId: string | null;
} = {
  reimbursable: false,
  reimbursedAt: null,
  reimbursementAccountId: null,
  reimbursementTransactionId: null,
  reimbursementOfId: null,
};

/** The reimbursement fields any spending aggregation needs to see. */
export interface ReimbursementFields {
  type: string;
  reimbursable: boolean;
  reimbursementOfId: string | null;
}

/** The extra fields the reimbursements page reads on top of the above. */
export interface ReimbursementEntryFields extends ReimbursementFields {
  id: string;
  date: string;
  amount: number;
  currency: string;
  reimbursedAt: string | null;
  reimbursementAccountId: string | null;
  reimbursementTransactionId: string | null;
  deletedAt?: string | null;
}

/**
 * True for both halves of a reimbursement: the flagged expense and the income
 * row written when it was paid back.
 *
 * They are treated as one unit on purpose. Excluding only the expense would
 * leave the refund counting as income, so turning the setting off would show a
 * surplus that never existed.
 */
export function isReimbursementLinked(transaction: ReimbursementFields): boolean {
  // The type is checked for the same reason the page checks it: a flagged
  // expense can be edited into a transfer, and a stray flag on a row that is no
  // longer an expense must not quietly drop it from the totals while the
  // Reimbursements page shows nothing to explain why.
  return (
    (transaction.type === 'expense' && transaction.reimbursable) ||
    transaction.reimbursementOfId !== null
  );
}

/**
 * Whether a transaction belongs in spending analytics (expense totals, category
 * breakdowns, budgets, trends, the calendar, the widgets).
 *
 * Note this governs *analytics only*. Account balances, credit-card statement
 * periods and asset history always count every row, because the money really
 * did leave the account whatever the user's preference says.
 */
export function countsTowardSpending(
  transaction: ReimbursementFields,
  reimbursementsCountAsExpense: boolean,
): boolean {
  if (reimbursementsCountAsExpense) return true;
  return !isReimbursementLinked(transaction);
}

/**
 * Drops the reimbursement rows out of a list bound for a spending aggregation.
 * Returns the original array untouched when the setting is on, so the default
 * path allocates nothing.
 */
export function filterSpendingTransactions<T extends ReimbursementFields>(
  transactions: T[],
  reimbursementsCountAsExpense: boolean,
): T[] {
  if (reimbursementsCountAsExpense) return transactions;
  return transactions.filter((transaction) => !isReimbursementLinked(transaction));
}

/**
 * Only an expense can be reimbursed. The type is checked rather than assumed
 * because a flagged expense can be edited into a transfer, which leaves the
 * flag behind on a row that must not show up as something to claim.
 */
function isReimbursableRow(transaction: ReimbursementEntryFields): boolean {
  return transaction.type === 'expense' && transaction.reimbursable && !transaction.deletedAt;
}

/**
 * Whether the parts that came back cover the expense. A claim can get there
 * without `reimbursedAt`: two phones each recorded a part while offline, a part
 * was edited, or a friend's payback made the expense smaller.
 */
function isCovered(
  transaction: ReimbursementEntryFields,
  refunds: readonly Pick<MoneyRow, 'amount' | 'currency'>[] | undefined,
): boolean {
  return (
    isReimbursableRow(transaction) && !!refunds?.length && claimLeft(transaction, refunds) === 0
  );
}

/** An expense the user ticked that still has something to come back. */
export function isPendingReimbursement(
  transaction: ReimbursementEntryFields,
  refunds?: readonly Pick<MoneyRow, 'amount' | 'currency'>[],
): boolean {
  return (
    isReimbursableRow(transaction) &&
    transaction.amount > 0 &&
    !transaction.reimbursedAt &&
    !isCovered(transaction, refunds)
  );
}

/**
 * An expense the user ticked and has since been paid back for in full.
 *
 * Deliberately looser than the pending check: a settled row keeps its refund
 * entry, so it has to stay reachable here for undo even if it somehow lost the
 * flag or stopped being an expense.
 */
export function isSettledReimbursement(
  transaction: ReimbursementEntryFields,
  refunds?: readonly Pick<MoneyRow, 'amount' | 'currency'>[],
): boolean {
  return !transaction.deletedAt && (!!transaction.reimbursedAt || isCovered(transaction, refunds));
}

/**
 * How many expenses are waiting to be claimed. The Settings tile badge only
 * needs the number, so this only counts rather than going through
 * `bucketReimbursements`, which also allocates and sorts two arrays.
 */
export function countPendingReimbursements(transactions: ReimbursementEntryFields[]): number {
  const refunds = refundsByExpense(transactions);
  let count = 0;
  for (const transaction of transactions) {
    if (isPendingReimbursement(transaction, refunds.get(transaction.id))) count += 1;
  }
  return count;
}

export interface ReimbursementBuckets<T> {
  pending: T[];
  settled: T[];
}

/** Less than half a cent is nothing. */
const HALF_CENT = 0.005;

interface MoneyRow {
  id: string;
  type: string;
  amount: number;
  currency: string;
  reimbursementOfId: string | null;
  deletedAt?: string | null;
}

/**
 * The live money-back rows of every expense that has any, in list order. One
 * the user turned into something other than income brings nothing back.
 */
export function refundsByExpense<T extends MoneyRow>(transactions: readonly T[]): Map<string, T[]> {
  const found = new Map<string, T[]>();
  for (const row of transactions) {
    if (!row.reimbursementOfId || row.type !== 'income' || row.deletedAt) continue;
    const rows = found.get(row.reimbursementOfId);
    if (rows) rows.push(row);
    else found.set(row.reimbursementOfId, [row]);
  }
  return found;
}

/** Payments in the order they were recorded. */
export function byRecorded(
  a: { id: string; createdAt: string },
  b: { id: string; createdAt: string },
): number {
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? -1 : 1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** The payment recorded last, which Undo takes back. */
export function newestRefundOf<T extends { id: string; createdAt: string }>(
  refunds: readonly T[],
): T | undefined {
  let newest: T | undefined;
  for (const refund of refunds) {
    if (!newest || byRecorded(newest, refund) < 0) newest = refund;
  }
  return newest;
}

/**
 * What is still owed on a claim. A part is written in the expense's currency;
 * one the user has since moved to another currency says nothing about this one.
 */
export function claimLeft(
  expense: Pick<MoneyRow, 'amount' | 'currency'>,
  refunds: readonly Pick<MoneyRow, 'amount' | 'currency'>[] = [],
): number {
  let left = expense.amount;
  for (const refund of refunds) {
    if (refund.currency === expense.currency) left -= refund.amount;
  }
  return Math.max(0, normalizeMoneyAmount(left));
}

/** What several claims still owe, one total per currency, in the order they come. */
export function owedByCurrency(
  claims: readonly { left: number; currency: string }[],
): { currency: string; left: number }[] {
  const totals = new Map<string, number>();
  for (const { currency, left } of claims) {
    totals.set(currency, normalizeMoneyAmount((totals.get(currency) ?? 0) + left));
  }
  return [...totals].map(([currency, left]) => ({ currency, left }));
}

export interface ClaimPart {
  id: string;
  /** How much of it came back, in the expense's currency. */
  amount: number;
  /**
   * What was owed on it, and in which currency, when the amount was entered: a
   * claim changed since, by another phone or the same tap twice, is refused.
   */
  left?: number;
  currency?: string;
}

interface ClaimState {
  reimbursedAt: string | null;
  reimbursementAccountId: string | null;
  reimbursementTransactionId: string | null;
}

/**
 * What the expense's own columns say, given the money-back rows it has now.
 * A paid back claim with a part the user moved to another currency stays paid
 * back: what that part is worth here is not known.
 */
export function claimStateOf(
  expense: Pick<MoneyRow, 'amount' | 'currency'> & { reimbursedAt: string | null },
  refunds: readonly {
    id: string;
    amount: number;
    currency: string;
    accountId: string | null;
    createdAt: string;
  }[],
  now: string,
): ClaimState {
  const settled =
    refunds.length > 0 &&
    (claimLeft(expense, refunds) === 0 ||
      (!!expense.reimbursedAt && refunds.some((refund) => refund.currency !== expense.currency)));
  return {
    reimbursedAt: settled ? (expense.reimbursedAt ?? now) : null,
    reimbursementAccountId: newestRefundOf(refunds)?.accountId ?? null,
    reimbursementTransactionId: settled && refunds.length === 1 ? refunds[0]!.id : null,
  };
}

/**
 * What a part is worth in the main currency: its share of the value the
 * expense froze, so the pair cancels. The part that settles the claim takes
 * what `earlier` parts left, to the cent, unless one of them was given a value
 * of its own, which this part must not make up for. Null without a value.
 */
export function refundValue(
  expense: { amount: number; reportingAmount: number | null; fxRate: number | null },
  amount: number,
  earlier: readonly (number | null)[] | null,
): number | null {
  const rate =
    expense.fxRate ??
    (expense.reportingAmount !== null && expense.amount > 0
      ? expense.reportingAmount / expense.amount
      : null);
  if (rate === null) return null;
  const own = amount * rate;
  if (earlier === null) return own;
  const whole = expense.reportingAmount ?? expense.amount * rate;
  const rest = whole - earlier.reduce<number>((total, value) => total + (value ?? 0), 0);
  return earlier.length === 0 || (rest > 0 && isSameValue(rest, own)) ? rest : own;
}

/** Whether two main-currency values differ by rounding only. */
export function isSameValue(value: number, share: number): boolean {
  return Math.abs(value - share) <= Math.max(0.05, Math.abs(share) * 0.001);
}

/**
 * Shares one payment out over the claims it is for, oldest first, so a lump
 * sum that falls short leaves the newest claim part paid. Claims it does not
 * reach are left out. Null when there is nothing to record or it is more than
 * is owed.
 */
export function shareOutPayment(
  claims: readonly { id: string; date: string; left: number }[],
  received: number,
): ClaimPart[] | null {
  const owed = normalizeMoneyAmount(claims.reduce((total, claim) => total + claim.left, 0));
  if (!(received > 0) || received > owed + HALF_CENT) return null;
  let rest = received;
  const parts: ClaimPart[] = [];
  // Turned round first: claims come newest first, which tells those of one day apart.
  const oldestFirst = [...claims]
    .reverse()
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  for (const claim of oldestFirst) {
    const amount = normalizeMoneyAmount(Math.min(claim.left, rest));
    if (amount <= 0) continue;
    parts.push({ id: claim.id, amount });
    rest = normalizeMoneyAmount(rest - amount);
  }
  return parts;
}

/**
 * Keeps the money-back rows in step after the expense's amount changed. A paid
 * back claim stays paid back: its newest part takes the difference, and a part
 * left with nothing goes. A part paid claim keeps its parts, unless the
 * expense shrank to what already came back, which settles it.
 * `refunds` are oldest first.
 */
export function refitRefunds(
  amount: number,
  refunds: readonly { id: string; amount: number }[],
  settled: boolean,
): { kept: ClaimPart[]; droppedIds: string[]; settled: boolean } {
  const kept = refunds.map(({ id, amount: part }) => ({ id, amount: part }));
  const droppedIds: string[] = [];
  let over = normalizeMoneyAmount(kept.reduce((total, part) => total + part.amount, 0) - amount);
  if (!settled && over < 0) return { kept, droppedIds, settled: false };
  while (kept.length > 0 && over !== 0) {
    const newest = kept[kept.length - 1];
    const next = normalizeMoneyAmount(newest.amount - over);
    if (next > 0 || kept.length === 1) {
      newest.amount = Math.max(0, next);
      break;
    }
    over = normalizeMoneyAmount(over - newest.amount);
    droppedIds.push(newest.id);
    kept.pop();
  }
  return { kept, droppedIds, settled: true };
}

/** A pending claim as it stands: only what is still owed on it. */
export function withAmountLeft<
  T extends { amount: number; currency: string; reportingAmount: number | null },
>(expense: T, refunds: readonly Pick<MoneyRow, 'amount' | 'currency'>[] | undefined): T {
  if (!refunds?.length || !(expense.amount > 0)) return expense;
  const amount = claimLeft(expense, refunds);
  return {
    ...expense,
    amount,
    reportingAmount:
      expense.reportingAmount === null
        ? null
        : normalizeMoneyAmount((expense.reportingAmount * amount) / expense.amount),
  };
}

/**
 * Splits the flagged expenses into what is still owed and what has come back.
 * Pending is newest-first; settled is most-recently-reimbursed first, which is
 * the order the page reads them back in.
 */
export function bucketReimbursements<T extends ReimbursementEntryFields>(
  transactions: T[],
): ReimbursementBuckets<T> {
  const pending: T[] = [];
  const settled: T[] = [];
  const refunds = refundsByExpense(transactions);
  transactions.forEach((transaction) => {
    const parts = refunds.get(transaction.id);
    if (isPendingReimbursement(transaction, parts)) pending.push(transaction);
    else if (isSettledReimbursement(transaction, parts)) settled.push(transaction);
  });
  pending.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  settled.sort((a, b) => {
    const left = a.reimbursedAt ?? '';
    const right = b.reimbursedAt ?? '';
    return left < right ? 1 : left > right ? -1 : 0;
  });
  return { pending, settled };
}

interface MoneyBackRow {
  id: string;
  type?: string;
  accountId?: string | null;
  memberId?: string | null;
  reimbursementOfId?: string | null;
}

/**
 * Of one day's rows, the money back for two or more claims into one account:
 * each such row's id, with the key of the card the activity list folds it
 * into. A claim paid back on its own keeps its row.
 */
export function foldableRefunds(rows: readonly MoneyBackRow[]): Map<string, string> {
  const groups = new Map<string, MoneyBackRow[]>();
  for (const row of rows) {
    if (!row.reimbursementOfId || (row.type && row.type !== 'income')) continue;
    const key = `reimbursed:${row.accountId ?? ''}:${row.memberId ?? ''}`;
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  const keyById = new Map<string, string>();
  for (const [key, group] of groups) {
    if (new Set(group.map((row) => row.reimbursementOfId)).size < 2) continue;
    for (const row of group) keyById.set(row.id, key);
  }
  return keyById;
}

/** The claims a card covers, read back from the notes `buildRefundNote` wrote. */
export function refundTitles(rows: readonly { note?: string | null }[]): string[] {
  const titles = new Set<string>();
  for (const { note } of rows) {
    const at = note?.indexOf(': ') ?? -1;
    const title = at >= 0 ? note!.slice(at + 2).trim() : '';
    if (title) titles.add(title);
  }
  return [...titles];
}

/** Keeps the refund row's note readable when the expense note is long. */
const REFUND_NOTE_MAX_CHARS = 40;

/**
 * Note for the income row written when a reimbursement is paid back: the
 * localized prefix, plus the original expense's note when it had one.
 */
export function buildRefundNote(prefix: string, expenseNote: string | null | undefined): string {
  const note = expenseNote?.trim() ?? '';
  if (!note) return prefix;
  const short =
    note.length > REFUND_NOTE_MAX_CHARS ? `${note.slice(0, REFUND_NOTE_MAX_CHARS - 1)}..` : note;
  return `${prefix}: ${short}`;
}

/**
 * What the pending claims add up to in `currencyCode` (the reporting currency),
 * from each row's frozen reporting value, or its own amount when it was
 * entered in that currency. Null when a row has neither, so the page shows no
 * total rather than one that leaves a claim out.
 */
export function pendingReimbursementTotal(
  pending: readonly {
    amount: number;
    currency: string;
    reportingAmount: number | null;
    reportingCurrency: string | null;
  }[],
  currencyCode: string,
): number | null {
  let total = 0;
  for (const transaction of pending) {
    if (transaction.reportingCurrency === currencyCode && transaction.reportingAmount != null) {
      total += transaction.reportingAmount;
    } else if (transaction.currency === currencyCode) {
      total += transaction.amount;
    } else {
      return null;
    }
  }
  return total;
}
