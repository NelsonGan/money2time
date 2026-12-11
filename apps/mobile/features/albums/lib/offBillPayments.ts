import type { AlbumSettlement } from '~/types';

import { paidFrom } from './groupDebts';

/** A Record a payment that put some of its money on no bill: what its line on Balances shows. */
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
 * undo them from, so Balances lists them. The rows the app writes by itself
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
