import {
  type AlbumSettlement,
  NO_TRANSACTION_LOCATION,
  type TransactionWithRelations,
} from '~/types';

import { paidFrom } from './groupDebts';

/** Record a payment's batches start so (`rec-<id>.<n>`), to be listed whatever they paid. */
export const RECORDING_BATCH_PREFIX = 'rec-';

/** One payment between two members, as its row in the group's Transactions tab shows it. */
export interface GroupRecording {
  /** One of its rows: deleting it deletes the whole act (`undonePaymentRows`). */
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
 * The live payments that have no entry of anyone's to change them from,
 * newest first, one per act (`<batch>.<n>` ids): every Record a payment, and
 * any other act with money on no bill (paying such money back). The group's
 * Transactions tab lists them. A Settle up only on bills is left out (its
 * entries say it), and so are the rows the app writes by itself to close an
 * even group (`even-…`): nobody recorded them.
 */
export function groupRecordings(settlements: readonly AlbumSettlement[]): GroupRecording[] {
  const batchOf = (id: string) => (id.includes('.') ? id.slice(0, id.indexOf('.')) : id);
  const byBatch = new Map<string, AlbumSettlement[]>();
  for (const item of settlements) {
    if (item.deletedAt) continue;
    const batch = batchOf(item.id);
    const list = byBatch.get(batch);
    if (list) list.push(item);
    else byBatch.set(batch, [item]);
  }
  const recordings: GroupRecording[] = [];
  for (const [batch, rows] of byBatch) {
    if (batch.startsWith('even-')) continue;
    const recorded = batch.startsWith(RECORDING_BATCH_PREFIX);
    if (!recorded && !rows.some((item) => item.expenseId === null)) continue;
    // An act is one payment in one currency, from whoever gave the most to
    // whoever got the most, however many bills it went along.
    const first = rows[0];
    const moves = rows
      .filter((item) => item.currency === first.currency)
      .map((item) => ({ from: item.fromMember, to: item.toMember, amount: item.amount }));
    const net = new Map<string, number>();
    for (const move of moves) {
      net.set(move.from, (net.get(move.from) ?? 0) - move.amount);
      net.set(move.to, (net.get(move.to) ?? 0) + move.amount);
    }
    const ranked = [...net].sort((a, b) => a[1] - b[1]);
    const from = ranked[0][0];
    const to = ranked[ranked.length - 1][0];
    recordings.push({
      settlementId: first.id,
      from,
      to,
      currency: first.currency,
      amount: paidFrom(moves, from),
      date: first.date,
      createdAt: first.createdAt,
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
  recordings: readonly GroupRecording[],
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
