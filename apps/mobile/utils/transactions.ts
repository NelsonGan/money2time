import type { MonthCycleInput, TransactionWithRelations } from '~/types';
import { financialMonthKeyForIso } from '~/utils/financialMonth';
import { sameData } from '~/utils/sameData';
import { countsAsExpenseRow, countsAsIncomeRow } from '~/utils/spending';
import {
  insertTransactionsByDateDesc,
  mergeTransactionsByDateDesc,
  sortTransactions,
} from '~/utils/transactionSorting';

/**
 * Calculate hours only for rows a screen reads. The ledger replaces edited
 * objects, so a new amount or date gets a fresh value even with the same id.
 * Removed rows and temporary copies can be collected with their cache entries.
 */
export function createTransactionDisplayValue(
  isTimeMode: boolean,
  toHours: (amount: number, date: string) => number,
): (tx: TransactionWithRelations) => number {
  if (!isTimeMode) return (tx) => tx.amount;
  const hours = new WeakMap<TransactionWithRelations, number>();
  return (tx) => {
    const cached = hours.get(tx);
    if (cached !== undefined) return cached;
    const value = toHours(tx.reportingAmount ?? tx.amount, tx.date);
    hours.set(tx, value);
    return value;
  };
}

export interface MonthSummary {
  count: number;
  income: number;
  expense: number;
}

export interface MonthTransactionBuckets {
  transactionsMap: Map<string, TransactionWithRelations[]>;
  summaries: Map<string, MonthSummary>;
}

function emptyMonthSummary(): MonthSummary {
  return { count: 0, income: 0, expense: 0 };
}

function accumulateSummary(
  summary: MonthSummary,
  transaction: TransactionWithRelations,
  resolveValue: (transaction: TransactionWithRelations) => number,
): void {
  summary.count += 1;
  if (!countsAsIncomeRow(transaction) && !countsAsExpenseRow(transaction)) return;
  const value = resolveValue(transaction);
  if (countsAsIncomeRow(transaction)) summary.income += value;
  if (countsAsExpenseRow(transaction)) summary.expense += value;
}

export function bucketTransactionsByMonth(
  transactions: TransactionWithRelations[],
  resolveValue: (transaction: TransactionWithRelations) => number,
  monthCycle: MonthCycleInput = 1,
): MonthTransactionBuckets {
  const transactionsMap = new Map<string, TransactionWithRelations[]>();
  const summaries = new Map<string, MonthSummary>();

  transactions.forEach((transaction) => {
    const key = financialMonthKeyForIso(transaction.date, monthCycle);
    const list = transactionsMap.get(key);
    if (list) {
      list.push(transaction);
    } else {
      transactionsMap.set(key, [transaction]);
    }

    let summary = summaries.get(key);
    if (!summary) {
      summary = emptyMonthSummary();
      summaries.set(key, summary);
    }
    accumulateSummary(summary, transaction, resolveValue);
  });

  return { transactionsMap, summaries };
}

/**
 * The ledger is newest first and financial months never overlap. Probe
 * exponentially farther into a month, then bisect the last gap. A sparse
 * month needs only a few reads and a busy one avoids converting every date.
 */
export function groupLedgerMonths(
  rows: readonly TransactionWithRelations[],
  cycle: MonthCycleInput,
  previous?: ReadonlyMap<string, TransactionWithRelations[]> | null,
): Map<string, TransactionWithRelations[]> {
  const groups = new Map<string, TransactionWithRelations[]>();
  const keyAt = (index: number) => financialMonthKeyForIso(rows[index].date, cycle);
  let start = 0;
  while (start < rows.length) {
    const key = keyAt(start);
    let low = start + 1;
    let high = low;
    while (high < rows.length && keyAt(high) === key) {
      low = high + 1;
      high = start + 2 * (high - start);
    }
    high = Math.min(high, rows.length);
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (keyAt(middle) === key) low = middle + 1;
      else high = middle;
    }

    // A save in another month should leave this page's array untouched.
    const old = previous?.get(key);
    const unchanged =
      old && old.length === low - start && old.every((row, index) => row === rows[start + index]);
    groups.set(key, unchanged ? old : rows.slice(start, low));
    start = low;
  }
  return groups;
}

/**
 * On a reload this runs for every row. Named reads avoid enumerating two
 * objects and looking up 59 properties by string per transaction on Hermes.
 * The exhaustive fixture in transactions.test.ts checks every field.
 */
function sameTransactionFields(a: TransactionWithRelations, b: TransactionWithRelations): boolean {
  if (a === b) return true;
  return (
    a.id === b.id &&
    a.type === b.type &&
    a.amount === b.amount &&
    a.currency === b.currency &&
    a.reportingCurrency === b.reportingCurrency &&
    a.reportingAmount === b.reportingAmount &&
    a.fxRate === b.fxRate &&
    a.toAmount === b.toAmount &&
    a.accountAmount === b.accountAmount &&
    a.date === b.date &&
    a.accountId === b.accountId &&
    a.fromAccountId === b.fromAccountId &&
    a.toAccountId === b.toAccountId &&
    a.categoryId === b.categoryId &&
    a.note === b.note &&
    a.details === b.details &&
    a.tags === b.tags &&
    a.receiptUri === b.receiptUri &&
    a.recurrencePattern === b.recurrencePattern &&
    a.recurrenceInterval === b.recurrenceInterval &&
    a.recurrenceEndDate === b.recurrenceEndDate &&
    a.recurrenceParentId === b.recurrenceParentId &&
    a.sentiment === b.sentiment &&
    a.reimbursable === b.reimbursable &&
    a.reimbursedAt === b.reimbursedAt &&
    a.reimbursementAccountId === b.reimbursementAccountId &&
    a.reimbursementTransactionId === b.reimbursementTransactionId &&
    a.reimbursementOfId === b.reimbursementOfId &&
    a.countsAsExpense === b.countsAsExpense &&
    a.countsAsIncome === b.countsAsIncome &&
    a.feeOfId === b.feeOfId &&
    a.dayOrder === b.dayOrder &&
    a.instalmentRuleId === b.instalmentRuleId &&
    a.instalmentNumber === b.instalmentNumber &&
    a.createdBy === b.createdBy &&
    a.memberId === b.memberId &&
    a.albumGroupId === b.albumGroupId &&
    a.albumCategory === b.albumCategory &&
    a.albumCategoryName === b.albumCategoryName &&
    a.albumCategoryIcon === b.albumCategoryIcon &&
    a.latitude === b.latitude &&
    a.longitude === b.longitude &&
    a.placeName === b.placeName &&
    a.placeAddress === b.placeAddress &&
    a.placeId === b.placeId &&
    a.placeCategory === b.placeCategory &&
    a.createdAt === b.createdAt &&
    a.updatedAt === b.updatedAt &&
    a.deletedAt === b.deletedAt &&
    a.instalmentCount === b.instalmentCount &&
    a.accountName === b.accountName &&
    a.fromAccountName === b.fromAccountName &&
    a.toAccountName === b.toAccountName &&
    a.categoryName === b.categoryName &&
    a.categoryParentId === b.categoryParentId &&
    a.categoryParentName === b.categoryParentName &&
    a.categoryIcon === b.categoryIcon &&
    sameData(a.extraReceiptUris, b.extraReceiptUris) &&
    sameData(a.splits, b.splits) &&
    sameData(a.splitsSummary, b.splitsSummary)
  );
}

/**
 * Keeps the previous object for every re-read row that did not change, and
 * the previous array when nothing changed at all. A reload hands back a fresh
 * object for all of them otherwise, and every memoized consumer (month pages,
 * rows, grids) re-renders for rows that are exactly as they were.
 */
export function reuseUnchangedTransactions(
  prev: TransactionWithRelations[],
  next: TransactionWithRelations[],
): TransactionWithRelations[] {
  if (prev.length === 0) return next;
  let prevById: Map<string, TransactionWithRelations> | undefined;
  let merged: TransactionWithRelations[] | undefined;
  for (let index = 0; index < next.length; index += 1) {
    const tx = next[index];
    let old: TransactionWithRelations | undefined = prev[index];
    if (old?.id !== tx.id) {
      // Most reloads have exactly the same order. Only index the remaining
      // rows if an insertion, deletion or move shifted their positions.
      if (!prevById) {
        prevById = new Map();
        for (let i = index; i < prev.length; i += 1) prevById.set(prev[i].id, prev[i]);
      }
      old = prevById.get(tx.id);
    }
    const row = old && sameTransactionFields(old, tx) ? old : tx;
    if (!merged && row !== prev[index]) merged = prev.slice(0, index);
    merged?.push(row);
  }
  return merged ?? (prev.length === next.length ? prev : prev.slice(0, next.length));
}

/** Look up just the requested rows, keeping the order of the ledger. */
export function transactionsForIds(
  transactions: readonly TransactionWithRelations[],
  ids: ReadonlySet<string>,
): Map<string, TransactionWithRelations> {
  const selected = new Map<string, TransactionWithRelations>();
  if (ids.size === 0) return selected;
  for (const tx of transactions) {
    if (ids.has(tx.id)) selected.set(tx.id, tx);
    if (selected.size === ids.size) break;
  }
  return selected;
}

function positionChanged(a: TransactionWithRelations, b: TransactionWithRelations): boolean {
  return a.date !== b.date || a.createdAt !== b.createdAt || a.dayOrder !== b.dayOrder;
}

/** Replace or drop rows in a newest-first ledger. Only moved rows need sorting. */
export function updateTransactionsByDateDesc(
  prev: TransactionWithRelations[],
  update: (transaction: TransactionWithRelations) => TransactionWithRelations | null,
): TransactionWithRelations[] {
  let next: TransactionWithRelations[] | undefined;
  const moved: TransactionWithRelations[] = [];
  for (let index = 0; index < prev.length; index += 1) {
    const current = prev[index];
    const row = update(current);
    if (!next && row !== current) next = prev.slice(0, index);
    if (!next || !row) continue;
    if (row !== current && positionChanged(current, row)) moved.push(row);
    else next.push(row);
  }
  if (!next || moved.length === 0) return next ?? prev;
  if (moved.length === 1) return insertTransactionsByDateDesc(next, moved);
  return mergeTransactionsByDateDesc(next, sortTransactions(moved, 'date_desc'));
}

/**
 * Puts the stored copy of a just-written row in place of its optimistic one,
 * or drops the row if the write did not land. With `restoreIfMissing` (a full
 * reload ran between the optimistic insert and the write: a sync, or any
 * `refreshAll`), a stored row the list no longer has goes
 * back in its place, since that reload read the table before the row was in
 * it; otherwise a missing row was deleted meanwhile and stays out. When the two already match field
 * for field, which is the norm because the optimistic row is built from the
 * same input and timestamp, `prev` itself is returned: React then skips the
 * render, instead of re-rendering every transaction consumer a second time for
 * a list that has not changed.
 */
export function reconcileTransactionRow(
  prev: TransactionWithRelations[],
  id: string,
  persisted: TransactionWithRelations | null,
  restoreIfMissing = false,
): TransactionWithRelations[] {
  const index = prev.findIndex((tx) => tx.id === id);
  if (index < 0) {
    return restoreIfMissing && persisted ? insertTransactionsByDateDesc(prev, [persisted]) : prev;
  }
  if (!persisted) return prev.filter((tx) => tx.id !== id);
  const current = prev[index];
  if (sameTransactionFields(current, persisted)) return prev;
  const next = prev.slice();
  if (positionChanged(current, persisted)) {
    next.splice(index, 1);
    return insertTransactionsByDateDesc(next, [persisted]);
  }
  next[index] = persisted;
  return next;
}

/**
 * Puts the stored copies of the rows a write touched (`ids`) in place of what
 * the list holds for them, and leaves every other row alone: the many-row form
 * of {@link reconcileTransactionRow}, for an edit that knows exactly which
 * rows it wrote. `stored` is what the database now has for those ids; a
 * touched row missing from it is gone and leaves the list, and a stored row
 * the list did not have joins it. The order is only looked at again when a
 * replaced row's own place could have moved. `prev` itself comes back when
 * nothing differs, which is the norm after an optimistic update, so React
 * skips the render.
 */
export function reconcileTransactionRows(
  prev: TransactionWithRelations[],
  ids: readonly string[],
  stored: readonly TransactionWithRelations[],
): TransactionWithRelations[] {
  if (ids.length === 0) return prev;
  if (ids.length === 1 && stored.length <= 1) {
    const id = ids[0];
    return reconcileTransactionRow(prev, id, stored[0]?.id === id ? stored[0] : null, true);
  }
  const touched = new Set(ids);
  const storedById = new Map<string, TransactionWithRelations>();
  for (const tx of stored) {
    if (touched.has(tx.id)) storedById.set(tx.id, tx);
  }
  const next = updateTransactionsByDateDesc(prev, (current) => {
    if (!touched.has(current.id)) return current;
    const persisted = storedById.get(current.id);
    storedById.delete(current.id);
    if (!persisted) return null;
    return sameTransactionFields(current, persisted) ? current : persisted;
  });
  if (storedById.size === 0) return next;
  const added = [...storedById.values()];
  if (added.length === 1) return insertTransactionsByDateDesc(next, added);
  return mergeTransactionsByDateDesc(next, sortTransactions(added, 'date_desc'));
}

/**
 * The text a search runs against: the one-line note and the longer details,
 * lowercased and joined by a newline so a query never matches across the
 * seam. Every text search over transactions goes through this, so a word
 * written only in the details is found the same way as one in the note.
 */
export function transactionSearchText(transaction: {
  note: string | null;
  details: string | null;
  tags?: string | null;
}): string {
  const { note, details, tags } = transaction;
  const text = details ? `${note ?? ''}\n${details}` : (note ?? '');
  return (tags ? `${text}\n${tags}` : text).normalize().toLowerCase();
}
