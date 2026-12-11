import {
  type AlbumSettlement,
  NO_TRANSACTION_LOCATION,
  type TransactionWithRelations,
} from '~/types';

import { paidFrom } from './groupDebts';

/** A Record a payment that put some of its money on no bill: what its row in the Transactions tab shows. */
export interface OffBillRecording {
  /** One of its rows: undoing it undoes the whole recording (`undonePaymentRows`). */
  settlementId: string;
  from: string;
  to: string;
  currency: string;
  /** All of it, the part paid on bills included. */
  amount: number;
  date: string;
  createdAt: string;
}

/**
 * The live recordings with a part on no bill, newest first, one per act
 * (`<batch>.<n>` ids). Those are the only payments that have no entry to
 * change them from, so the group's Transactions tab lists them. The rows the app writes by itself
 * to close an even group (`even-…`) are left out: nobody recorded them.
 */
export function offBillRecordings(settlements: readonly AlbumSettlement[]): OffBillRecording[] {
  const live = settlements.filter((item) => !item.deletedAt);
  const batchOf = (id: string) => (id.includes('.') ? id.slice(0, id.indexOf('.')) : id);
  const byBatch = new Map<string, AlbumSettlement[]>();
  for (const item of live) {
    const batch = batchOf(item.id);
    const list = byBatch.get(batch);
    if (list) list.push(item);
    else byBatch.set(batch, [item]);
  }
  const recordings: OffBillRecording[] = [];
  for (const [batch, rows] of byBatch) {
    const offBill = rows.find((item) => item.expenseId === null);
    if (!offBill || batch.startsWith('even-')) continue;
    const inCurrency = rows
      .filter((item) => item.currency === offBill.currency)
      .map((item) => ({ from: item.fromMember, to: item.toMember, amount: item.amount }));
    recordings.push({
      settlementId: offBill.id,
      from: offBill.fromMember,
      to: offBill.toMember,
      currency: offBill.currency,
      amount: paidFrom(inCurrency, offBill.fromMember),
      date: offBill.date,
      createdAt: offBill.createdAt,
    });
  }
  return recordings.sort((a, b) =>
    a.createdAt !== b.createdAt
      ? a.createdAt < b.createdAt
        ? 1
        : -1
      : a.settlementId < b.settlementId
        ? 1
        : -1,
  );
}

const ROW_PREFIX = 'group-payment:';

/** Whether a Transactions tab row is a recording's (`groupPaymentRows`). */
export function isGroupPaymentRow(transaction: Pick<TransactionWithRelations, 'id'>): boolean {
  return transaction.id.startsWith(ROW_PREFIX);
}

/** The recording a `groupPaymentRows` row stands for: one of its settlement ids. */
export function groupPaymentSettlementId(rowId: string): string | null {
  return rowId.startsWith(ROW_PREFIX) ? rowId.slice(ROW_PREFIX.length) : null;
}

/**
 * The recordings as rows for the group's Transactions tab, so they are found,
 * changed and deleted where the bills are: a payment from one member to the
 * other ("Mei → Ali"), the whole amount, on no account of the user's. A
 * transfer that counts as nobody's spending, so day totals leave it out.
 */
export function groupPaymentRows(
  recordings: readonly OffBillRecording[],
  nameOf: (memberId: string) => string,
  groupId: string,
  title: string,
): TransactionWithRelations[] {
  return recordings.map((item) => ({
    id: `${ROW_PREFIX}${item.settlementId}`,
    type: 'transfer',
    amount: item.amount,
    currency: item.currency,
    reportingCurrency: null,
    reportingAmount: item.amount,
    fxRate: null,
    toAmount: null,
    accountAmount: null,
    date: item.date,
    accountId: null,
    fromAccountId: null,
    toAccountId: null,
    categoryId: null,
    note: title,
    details: null,
    receiptUri: null,
    recurrencePattern: 'none',
    recurrenceInterval: 1,
    recurrenceEndDate: null,
    recurrenceParentId: null,
    sentiment: 'neutral',
    reimbursable: false,
    reimbursedAt: null,
    reimbursementAccountId: null,
    reimbursementTransactionId: null,
    reimbursementOfId: null,
    countsAsExpense: false,
    feeOfId: null,
    dayOrder: null,
    instalmentRuleId: null,
    instalmentNumber: null,
    createdBy: null,
    memberId: null,
    albumGroupId: groupId,
    albumCategory: null,
    albumCategoryName: null,
    albumCategoryIcon: null,
    ...NO_TRANSACTION_LOCATION,
    createdAt: item.createdAt,
    updatedAt: item.createdAt,
    deletedAt: null,
    fromAccountName: nameOf(item.from),
    toAccountName: nameOf(item.to),
    categoryName: null,
    categoryIcon: null,
    categoryParentId: null,
    categoryParentName: null,
  }));
}
