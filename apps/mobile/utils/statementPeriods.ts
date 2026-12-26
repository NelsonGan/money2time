import type {
  Account,
  MonthCycleInput,
  TransactionSplit,
  TransactionType,
  TransactionWithRelations,
} from '~/types';
import { type LocalFormatter, localFormatter } from '~/utils/dateFormat';
import { financialMonthKeyForIso, financialMonthRange } from '~/utils/financialMonth';
import {
  dayKeyFromDateLocal,
  monthKeyFromDateLocal,
  monthKeyFromIsoLocal,
} from '~/utils/formatters';
import { dateOfStoredDate, toStoredDate } from '~/utils/transactionDate';

/** The days one statement bills, both ends included: it closes on its own date (`end`). */
export interface StatementPeriod {
  start: Date;
  end: Date;
  key: string;
}

const rangeFormatterCache = new Map<string, LocalFormatter>();
function getRangeFormatter(locale: string): LocalFormatter {
  const cached = rangeFormatterCache.get(locale);
  if (cached) return cached;
  const formatter = localFormatter(locale, { month: 'short', day: 'numeric' });
  rangeFormatterCache.set(locale, formatter);
  return formatter;
}

export function formatStatementRangeSublabel(
  start: Date,
  endInclusive: Date,
  locale: string,
): string {
  const formatter = getRangeFormatter(locale);
  return `${formatter.format(start)} – ${formatter.format(endInclusive)}`;
}

/**
 * The days a financial month covers ("Nov 25 – Dec 24"), shown under its name:
 * a month is named after the one it starts in, so on a payday cycle most of
 * "November" falls in December. Null when it is just the calendar month.
 */
export function monthCycleRangeLabel(
  monthKey: string,
  cycle: MonthCycleInput,
  locale: string,
): string | null {
  const { start, endInclusive } = financialMonthRange(monthKey, cycle);
  if (Number.isNaN(start.getTime()) || Number.isNaN(endInclusive.getTime())) return null;
  const isCalendarMonth =
    start.getDate() === 1 &&
    endInclusive.getTime() === new Date(start.getFullYear(), start.getMonth() + 1, 0).getTime();
  return isCalendarMonth ? null : formatStatementRangeSublabel(start, endInclusive, locale);
}

export function formatStatementDateLabel(date: Date, locale: string): string {
  return getRangeFormatter(locale).format(date);
}

export function clampStatementDate(year: number, month: number, day: number): Date {
  const lastDay = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(Math.max(day, 1), lastDay));
}

/**
 * The latest statement date on or before `now`. A statement has the entries of
 * its own date on it, as a bank's does, so what comes after starts the day after.
 */
export function latestStatementDate(statementDay: number, now: Date): Date {
  const thisMonth = clampStatementDate(now.getFullYear(), now.getMonth(), statementDay);
  if (thisMonth.getTime() <= now.getTime()) return thisMonth;
  return clampStatementDate(now.getFullYear(), now.getMonth() - 1, statementDay);
}

/** The statement date `offset` statements after `statementDate`. */
function shiftStatementDate(statementDate: Date, statementDay: number, offset: number): Date {
  return clampStatementDate(
    statementDate.getFullYear(),
    statementDate.getMonth() + offset,
    statementDay,
  );
}

/**
 * The statement date the period `now` is in counts from: the last one before
 * today, since a statement day is still the last day of its own period.
 */
export function statementPeriodAnchor(statementDay: number, now: Date): Date {
  return latestStatementDate(statementDay, addCalendarDays(now, -1));
}

/**
 * The month a period is picked by: the one it starts in. From day 28 on, a
 * period starts at the very end of a month or, after a short one, on the 1st
 * of the next, so it goes by the month it closes in, which most of it is in.
 * Every period has a month of its own either way.
 */
export function statementPeriodMonth(
  anchor: Date,
  statementDay: number,
): { year: number; monthIndex: number } {
  const month = statementDay >= 28 ? shiftStatementDate(anchor, statementDay, 1) : anchor;
  return { year: month.getFullYear(), monthIndex: month.getMonth() };
}

/** The period after the statement of `anchor`, or `offset` periods from it. */
export function statementPeriodFromAnchor(
  anchor: Date,
  statementDay: number,
  offset: number,
): StatementPeriod {
  const end = shiftStatementDate(anchor, statementDay, offset + 1);
  return {
    start: addCalendarDays(shiftStatementDate(anchor, statementDay, offset), 1),
    end,
    key: monthKeyFromDateLocal(end),
  };
}

/** Next occurrence of a day-of-month strictly after `after` (clamped to month length). */
export function nextOccurrenceOfMonthDay(day: number, after: Date): Date {
  const sameMonth = clampStatementDate(after.getFullYear(), after.getMonth(), day);
  if (sameMonth.getTime() > after.getTime()) return sameMonth;
  return clampStatementDate(after.getFullYear(), after.getMonth() + 1, day);
}

/** Grace period a "days after statement" due date starts at (most Malaysian banks give ~20). */
export const DEFAULT_DUE_DAYS_AFTER_STATEMENT = 20;
export const MAX_DUE_DAYS_AFTER_STATEMENT = 45;

export function isDueDaysAfterStatement(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= MAX_DUE_DAYS_AFTER_STATEMENT
  );
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** `date` moved by whole calendar days, at local midnight (safe across DST). */
export function addCalendarDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export interface CreditCycleDates {
  statementDate: Date | null;
  dueDate: Date | null;
}

/**
 * Statement/due dates to surface for a credit card. With an unpaid statement
 * the last issued statement date (and its due date) is returned so the user
 * sees the bill they still owe; otherwise the upcoming cycle's dates.
 *
 * The bill is due on `dueDay` of the month after the statement, or, when
 * `dueDaysAfterStatement` is set, that many days after the statement date (so
 * months of different lengths do not move it). Without a statement day there
 * is nothing to count from, and the fixed `dueDay` is used.
 */
export function getCreditCycleDates(
  statementDay: number | null,
  dueDay: number | null,
  now: Date,
  hasUnpaidStatement: boolean,
  dueDaysAfterStatement: number | null = null,
  hasUnpaidEarlierStatement = false,
): CreditCycleDates {
  if (statementDay == null) {
    return {
      statementDate: null,
      dueDate: dueDay == null ? null : nextOccurrenceOfMonthDay(dueDay, now),
    };
  }
  const lastStatement = latestStatementDate(statementDay, now);
  if (hasUnpaidEarlierStatement && dueDaysAfterStatement != null) {
    // Shown even once its date has passed: it is the bill that is late.
    const earlier = earlierStatement(statementDay, dueDaysAfterStatement, now);
    if (earlier) return earlier;
  }
  const statementDate = hasUnpaidStatement
    ? lastStatement
    : shiftStatementDate(lastStatement, statementDay, 1);
  let dueDate: Date | null = null;
  if (dueDaysAfterStatement != null)
    dueDate = addCalendarDays(statementDate, dueDaysAfterStatement);
  else if (dueDay != null) dueDate = nextOccurrenceOfMonthDay(dueDay, statementDate);
  return { statementDate, dueDate };
}

/**
 * The statement before the latest one and its due date, when a days-after
 * rule's grace period is longer than a cycle: that bill was not yet due when
 * the latest statement was issued, so it is still its own bill and falls due
 * first. A card that still owes on it shows it ahead of the latest one. Null
 * for a grace period that ends before the next statement (under four weeks),
 * where the latest statement is the bill to pay.
 */
export function earlierStatement(
  statementDay: number,
  dueDaysAfterStatement: number,
  now: Date,
): { statementDate: Date; dueDate: Date } | null {
  const lastStatement = latestStatementDate(statementDay, now);
  const statementDate = shiftStatementDate(lastStatement, statementDay, -1);
  const dueDate = addCalendarDays(statementDate, dueDaysAfterStatement);
  return dueDate.getTime() > lastStatement.getTime() ? { statementDate, dueDate } : null;
}

/**
 * The first bill due on or after today under a days-after rule: the latest
 * statement's, or the next statement's once that one's due date has passed.
 * With `hasUnpaidEarlierStatement` (the card still owes on the statement
 * before the latest, `earlierStatement`), that earlier bill's date while it
 * is still ahead, as the card's chips show it. The account editor previews it under the field.
 */
export function nextDueDateAfterStatement(
  statementDay: number,
  dueDaysAfterStatement: number,
  now: Date,
  hasUnpaidEarlierStatement = false,
): Date {
  const today = startOfDay(now).getTime();
  if (hasUnpaidEarlierStatement) {
    const earlier = earlierStatement(statementDay, dueDaysAfterStatement, now);
    if (earlier && earlier.dueDate.getTime() >= today) return earlier.dueDate;
  }
  const lastStatement = latestStatementDate(statementDay, now);
  const lastDue = addCalendarDays(lastStatement, dueDaysAfterStatement);
  if (lastDue.getTime() >= today) return lastDue;
  const nextStatement = shiftStatementDate(lastStatement, statementDay, 1);
  return addCalendarDays(nextStatement, dueDaysAfterStatement);
}

/** The two columns that say when a credit card's bill is due. */
interface CreditDueColumns {
  creditDueDay: number | null;
  creditDueDaysAfterStatement: number | null;
}

/**
 * What a credit card saves for its due date. A fixed day is saved as it is.
 * A days-after rule also saves, as `creditDueDay`, the day of the month it
 * lands on for the latest statement, so readers that predate the rule (older
 * app versions, older backups and Web Dashboard pages) still show a due day
 * within a day or two of the real one (for a grace period that reaches past
 * the next statement, that statement's day: the latest date they can show).
 * Without a statement day the rule has
 * nothing to count from, so it is dropped and the fixed day stays, whoever
 * asked for it (the app's editor refuses that, but a Web Dashboard page may
 * clear the statement day).
 */
export function creditDueColumns(
  statementDay: number | null,
  dueDay: number | null,
  dueDaysAfterStatement: number | null,
  now: Date,
): CreditDueColumns {
  if (dueDaysAfterStatement == null || statementDay == null) {
    return { creditDueDay: dueDay, creditDueDaysAfterStatement: null };
  }
  const latest = latestStatementDate(statementDay, now);
  const due = addCalendarDays(latest, dueDaysAfterStatement);
  // Older readers put the due day on its first date after the statement, so
  // they can show nothing later than the next statement date. A grace period
  // that reaches past it saves that day: the closest they can show, early
  // rather than a month early.
  const nextStatement = shiftStatementDate(latest, statementDay, 1);
  const creditDueDay = (due.getTime() > nextStatement.getTime() ? nextStatement : due).getDate();
  return { creditDueDay, creditDueDaysAfterStatement: dueDaysAfterStatement };
}

export function statementPeriodKeyForTransactionDate(
  transactionIsoDate: string,
  statementDay: number,
): string {
  const date = dateOfStoredDate(transactionIsoDate);
  if (Number.isNaN(date.getTime())) return monthKeyFromIsoLocal(transactionIsoDate);
  // The statement that bills it: this month's up to its own date, else the next.
  const thisMonth = clampStatementDate(date.getFullYear(), date.getMonth(), statementDay);
  const statementDate =
    startOfDay(date).getTime() <= thisMonth.getTime()
      ? thisMonth
      : shiftStatementDate(thisMonth, statementDay, 1);
  return monthKeyFromDateLocal(statementDate);
}

type BilledTransaction = Pick<TransactionWithRelations, 'type' | 'date'> & {
  id?: string;
  accountId?: string | null;
  fromAccountId?: string | null;
  splits?: readonly Pick<TransactionSplit, 'paidAt' | 'paidTransactionId'>[] | null;
};

/**
 * The day the bank charged each entry of a card. That is its own date, except
 * for a friend's payback into another account: it takes their share off the
 * bill and adds a transfer out of the card on the day they paid, though the
 * bank charged the whole bill on the bill's own day. `transactions` are the
 * card's, the bills among them.
 */
function billedDates(
  transactions: readonly BilledTransaction[],
): (transaction: BilledTransaction) => string {
  const bills = new Map<string, BilledTransaction>();
  for (const bill of transactions) {
    for (const { paidAt, paidTransactionId } of bill.splits ?? []) {
      if (paidAt && paidTransactionId) bills.set(paidTransactionId, bill);
    }
  }
  return (transaction) => {
    const bill =
      transaction.type === 'transfer' && transaction.id ? bills.get(transaction.id) : undefined;
    return bill?.accountId && bill.accountId === transaction.fromAccountId
      ? bill.date
      : transaction.date;
  };
}

export function bucketTransactionsByAccountPeriod(
  transactions: TransactionWithRelations[],
  statementDay: number | null,
  monthCycle: MonthCycleInput = 1,
): Map<string, TransactionWithRelations[]> {
  const map = new Map<string, TransactionWithRelations[]>();
  const billedOn = statementDay != null ? billedDates(transactions) : null;
  transactions.forEach((transaction) => {
    const key =
      statementDay != null && billedOn
        ? statementPeriodKeyForTransactionDate(billedOn(transaction), statementDay)
        : financialMonthKeyForIso(transaction.date, monthCycle);
    const list = map.get(key);
    if (list) list.push(transaction);
    else map.set(key, [transaction]);
  });
  return map;
}

/** Statement split of a credit card's balance, in the card's own currency. */
export interface CreditSummary {
  /** Billed on an issued statement and not yet paid. */
  payable: number;
  /**
   * Spent since the last statement, not billed yet. Negative when more has
   * been paid into the card than it owes: that credit is the card's whole
   * balance, so `payable + outstanding` always equals the balance.
   */
  outstanding: number;
  /**
   * The part of `payable` billed before the latest statement: what is still
   * owed on an earlier statement once payments have settled the oldest first.
   */
  earlierPayable: number;
}

interface CreditDeltaTransaction {
  type: TransactionType;
  amount: number;
  toAmount?: number | null;
  accountAmount?: number | null;
  accountId?: string | null;
  fromAccountId?: string | null;
  toAccountId?: string | null;
}

/**
 * How much a transaction moves a credit account's balance, **in that account's
 * own currency**. Mirrors the balance SQL in `accountsRepository.getBalances`:
 * a row entered in another currency carries the account-currency value in
 * `accountAmount` (`toAmount` for the receiving side of a transfer), so a
 * foreign-currency row must never be counted at its entered `amount`.
 */
export function creditDeltaForAccountTransaction(
  tx: CreditDeltaTransaction,
  creditAccountId: string,
) {
  const isLegacyBalanceAdjustmentTransfer =
    tx.type === 'transfer' && !!tx.accountId && !tx.fromAccountId && !tx.toAccountId;
  const ownAmount = tx.accountAmount ?? tx.amount;
  if (tx.type === 'expense' && tx.accountId === creditAccountId) return ownAmount;
  if (tx.type === 'income' && tx.accountId === creditAccountId) return -ownAmount;
  // A transfer's `amount` is in the sending account's currency, `toAmount` in
  // the receiving account's.
  if (tx.type === 'transfer' && tx.fromAccountId === creditAccountId) return tx.amount;
  if (tx.type === 'transfer' && tx.toAccountId === creditAccountId)
    return -(tx.toAmount ?? tx.amount);
  if (
    (tx.type === 'balance_adjustment' || isLegacyBalanceAdjustmentTransfer) &&
    tx.accountId === creditAccountId
  ) {
    return ownAmount;
  }
  return 0;
}

/**
 * Money paid into a card: a transfer to it, or a refund or cashback logged on
 * it as income. Either settles the billed statement before newer spending.
 */
export function isCreditPaymentTransaction(
  tx: { type: TransactionType; accountId?: string | null; toAccountId?: string | null },
  creditAccountId: string,
) {
  return (
    (tx.type === 'transfer' && tx.toAccountId === creditAccountId) ||
    (tx.type === 'income' && tx.accountId === creditAccountId)
  );
}

/**
 * Splits a credit card's balance into what an issued statement still bills
 * (payable) and what has been spent since (outstanding). Both come out in the
 * card's own currency, since `balance` and the per-transaction deltas are.
 *
 * An overpaid card (a negative balance) bills nothing: its credit is carried
 * as a negative `outstanding`, so the card shows what it really holds rather
 * than 0. A friend's payback counts from the day of its bill (`billedDates`).
 */
export function computeCreditCycleSummary(
  account: Pick<Account, 'id' | 'creditStatementDay'>,
  txns: (CreditDeltaTransaction & BilledTransaction)[],
  balance: number,
  now: Date,
): CreditSummary {
  if (balance < 0 || !account.creditStatementDay) {
    return { outstanding: balance, payable: 0, earlierPayable: 0 };
  }
  const lastStatement = latestStatementDate(account.creditStatementDay, now);
  // First days of the two cycles as stored dates (a bare day), which a
  // transaction's stored date compares against as text (`utils/transactionDate`).
  const firstDayAfter = (statementDate: Date) =>
    dayKeyFromDateLocal(addCalendarDays(statementDate, 1));
  const currentCycleStartIso = firstDayAfter(lastStatement);
  const previousCycleStartIso = firstDayAfter(
    shiftStatementDate(lastStatement, account.creditStatementDay, -1),
  );
  const billedOn = billedDates(txns);
  let cycleDelta = 0;
  let previousCycleDelta = 0;
  txns.forEach((tx) => {
    // An instant an older version stored is on the day it was here.
    const date = toStoredDate(billedOn(tx));
    if (date < previousCycleStartIso) return;
    // Payments and refunds settle the statement payable first.
    if (isCreditPaymentTransaction(tx, account.id)) return;
    const delta = creditDeltaForAccountTransaction(tx, account.id);
    if (date < currentCycleStartIso) previousCycleDelta += delta;
    else cycleDelta += delta;
  });
  const outstandingFromCycle = Math.max(0, cycleDelta);
  const outstanding = Math.min(outstandingFromCycle, balance);
  const payable = Math.max(0, balance - outstanding);
  // Payments settle the oldest bill first, so whatever is owed beyond the
  // latest statement's own charges is left from an earlier one.
  const earlierPayable = Math.max(0, payable - Math.max(0, previousCycleDelta));
  return { outstanding, payable, earlierPayable };
}
