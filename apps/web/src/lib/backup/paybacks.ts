/**
 * A friend's paybacks on a split bill, as the app records them. Mark paid (or
 * a part payment) into another account than the bill's writes a transfer the
 * share points at (`paid_transaction_id`); one into the bill's own account, or
 * on a bill with no account, writes nothing but the paid share, and the
 * transaction lists show it as a row of its own (`Model.paybackRows`), as the
 * app's `buildPaybackRows` does. It imports only `order.ts`, which imports
 * nothing, so the tests can load it.
 */

import { compareNewestFirst, type Orderable } from "./order.ts";

/** Context attached to a payback row or transfer so lists can fold lump sums. */
export type PaybackMeta = {
  billId: string;
  billTitle: string | null;
  personName: string | null;
  personKey: string | null;
  albumGroupId: string | null;
  albumName: string | null;
  settlementBatch: string | null;
};

/** A paid share that wrote no transfer, so the lists show it as a payback row. */
export function paidWithoutTransfer<T extends {
  is_self?: number | boolean | null;
  paid_at?: string | null;
  paid_transaction_id?: string | null;
  amount: number;
}>(split: T): split is T & { paid_at: string } {
  return !split.is_self && !!split.paid_at && !split.paid_transaction_id && split.amount > 0;
}

/**
 * A payback's note, as the app writes it on a payback transfer
 * (`buildPaybackTransferNote`): "Aisha: Dinner", a name over 8 characters cut
 * to 7 and "..".
 */
export function paybackNote(personName: string | null | undefined, billNote: string | null | undefined): string {
  const name = (personName ?? "").trim();
  const short = name.length > 8 ? `${name.slice(0, 7)}..` : name;
  const note = (billNote ?? "").trim();
  if (short && note) return `${short}: ${note}`;
  return short || note;
}

/** Batch prefix of a multi-bill group settlement id (`<batch>.<n>` -> `<batch>`). */
export function settlementBatchOf(settlementId: string | null | undefined): string | null {
  if (!settlementId) return null;
  const dot = settlementId.indexOf(".");
  return dot > 0 ? settlementId.slice(0, dot) : null;
}

/** Canonical person key for folding lump-sum paybacks across bills; null when unnamed. */
export function paybackPersonKey(split: {
  person_name?: string | null;
  member_id?: string | null;
  album_member_id?: string | null;
}): string | null {
  if (split.album_member_id) return `album-member:${split.album_member_id}`;
  if (split.member_id) return `member:${split.member_id}`;
  const trimmed = (split.person_name ?? "").trim();
  return trimmed.length > 0 ? trimmed.toLowerCase() : null;
}

/**
 * `txs` with the payback rows (`Model.paybackRows`) merged in, newest first
 * (stored rows first on the same moment); the same list back when there are
 * none.
 */
export function withPaybackRows<T extends Orderable>(txs: T[], paybackRows: T[]): T[] {
  if (paybackRows.length === 0) return txs;
  return [...txs, ...paybackRows].sort(compareNewestFirst);
}

export type PaybackDayEntry<T> =
  | { kind: "row"; tx: T }
  | {
      kind: "paybacks";
      billId: string;
      billTitle: string | null;
      txs: T[];
      personNames: string[];
    }
  | {
      kind: "settlement";
      groupKey: string;
      personName: string | null;
      personKey: string;
      albumGroupId: string | null;
      albumName: string | null;
      billCount: number;
      txs: T[];
    };

/**
 * One day's rows with paybacks folded the same way the mobile app does:
 * 1. A person's lump-sum payback covering 2+ distinct bills on the day (by
 *    settlement batch first, then by scope + person) folds into one settlement.
 * 2. Remaining paybacks (2+) for the same bill fold into one per-bill group.
 * 3. Everything else stays a plain row in its original order.
 */
export function foldPaybackDay<T extends { id: string; paybackMeta?: PaybackMeta }>(
  txs: readonly T[],
): PaybackDayEntry<T>[] {
  const batchBills = new Map<string, Set<string>>();
  const batchIds = new Map<string, string[]>();
  for (const tx of txs) {
    const meta = tx.paybackMeta;
    if (!meta?.settlementBatch || !meta.personKey) continue;
    const key = `batch:${meta.settlementBatch}\u0000${meta.personKey}`;
    let bills = batchBills.get(key);
    if (!bills) {
      bills = new Set();
      batchBills.set(key, bills);
    }
    bills.add(meta.billId);
    let ids = batchIds.get(key);
    if (!ids) {
      ids = [];
      batchIds.set(key, ids);
    }
    ids.push(tx.id);
  }
  const settlementKeyByTxId = new Map<string, string>();
  const settlementBillCount = new Map<string, number>();
  for (const [key, bills] of batchBills) {
    if (bills.size < 2) continue;
    settlementBillCount.set(key, bills.size);
    for (const id of batchIds.get(key)!) settlementKeyByTxId.set(id, key);
  }

  const personBills = new Map<string, Set<string>>();
  const personIds = new Map<string, string[]>();
  for (const tx of txs) {
    if (settlementKeyByTxId.has(tx.id)) continue;
    const meta = tx.paybackMeta;
    if (!meta?.personKey) continue;
    const key = `person:${meta.albumGroupId ?? ""}\u0000${meta.personKey}`;
    let bills = personBills.get(key);
    if (!bills) {
      bills = new Set();
      personBills.set(key, bills);
    }
    bills.add(meta.billId);
    let ids = personIds.get(key);
    if (!ids) {
      ids = [];
      personIds.set(key, ids);
    }
    ids.push(tx.id);
  }
  for (const [key, bills] of personBills) {
    if (bills.size < 2) continue;
    settlementBillCount.set(key, bills.size);
    for (const id of personIds.get(key)!) settlementKeyByTxId.set(id, key);
  }

  const countByBill = new Map<string, number>();
  for (const tx of txs) {
    if (settlementKeyByTxId.has(tx.id)) continue;
    const meta = tx.paybackMeta;
    if (meta) countByBill.set(meta.billId, (countByBill.get(meta.billId) ?? 0) + 1);
  }

  const settlements = new Map<string, Extract<PaybackDayEntry<T>, { kind: "settlement" }>>();
  const groups = new Map<string, Extract<PaybackDayEntry<T>, { kind: "paybacks" }>>();
  const entries: PaybackDayEntry<T>[] = [];
  for (const tx of txs) {
    const meta = tx.paybackMeta;
    const settlementKey = settlementKeyByTxId.get(tx.id);
    if (meta && settlementKey) {
      let settlement = settlements.get(settlementKey);
      if (!settlement) {
        settlement = {
          kind: "settlement",
          groupKey: settlementKey,
          personName: meta.personName,
          personKey: meta.personKey!,
          albumGroupId: meta.albumGroupId,
          albumName: meta.albumName,
          billCount: settlementBillCount.get(settlementKey) ?? 1,
          txs: [],
        };
        settlements.set(settlementKey, settlement);
        entries.push(settlement);
      } else {
        if (!settlement.personName && meta.personName) settlement.personName = meta.personName;
        if (!settlement.albumName && meta.albumName) settlement.albumName = meta.albumName;
      }
      settlement.txs.push(tx);
      continue;
    }
    if (!meta || (countByBill.get(meta.billId) ?? 0) < 2) {
      entries.push({ kind: "row", tx });
      continue;
    }
    let group = groups.get(meta.billId);
    if (!group) {
      group = {
        kind: "paybacks",
        billId: meta.billId,
        billTitle: meta.billTitle,
        txs: [],
        personNames: [],
      };
      groups.set(meta.billId, group);
      entries.push(group);
    }
    group.txs.push(tx);
    if (meta.personName && !group.personNames.includes(meta.personName)) {
      group.personNames.push(meta.personName);
    }
  }
  return entries;
}
