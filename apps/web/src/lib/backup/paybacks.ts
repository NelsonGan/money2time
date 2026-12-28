/**
 * A friend's paybacks on a split bill, as the app records them. Mark paid (or
 * a part payment) into another account than the bill's writes a transfer the
 * share points at (`paid_transaction_id`); one into the bill's own account, or
 * on a bill with no account, writes nothing but the paid share, and the
 * transaction lists show it as a row of its own (`Model.paybackRows`), as the
 * app's `buildPaybackRows` does. It imports only `order.ts` and
 * `paid-back.ts`, which import nothing at run time, so the tests can load it.
 */

import { compareNewestFirst, type Orderable } from "./order.ts";
import { foldableRefunds } from "./paid-back.ts";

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

/** A split row as far as a shared album's payments go. */
type GroupPaymentSplit = {
  transaction_id: string;
  is_self?: number | boolean | null;
  is_payer?: number | boolean | null;
  part_of_split_id?: string | null;
  share_amount?: number | null;
  paid_at?: string | null;
  settlement_id?: string | null;
  amount: number;
};

/**
 * The shared album payments to the user that only set off what they paid in
 * the same act, as the app's `setOffSettlements` reads them: acts where, in a
 * currency, the user was both paid (on the bills they paid) and paid (on the
 * bills others paid), and paid at least as much as they got. A debt between
 * two other members paid along the user's bills (Simplify group debts), a
 * debt paid both ways between two members, or circles closed in an even
 * group: the shares are settled, but that money never reached the user, so
 * none of it is a payback. `billOf` gives a split's bill: its currency, and
 * whether it is a shared album's.
 */
export function setOffSettlements(
  splits: readonly GroupPaymentSplit[],
  billOf: (transactionId: string) => { currency: string; albumGroupId?: string | null } | undefined,
): Set<string> {
  const selfAmount = new Map<string, number>();
  for (const split of splits) if (split.is_self) selfAmount.set(split.transaction_id, split.amount);
  const acts = new Map<string, { net: number; ins: string[]; outs: number }>();
  for (const split of splits) {
    if (split.is_self || !split.settlement_id || !split.paid_at) continue;
    const bill = billOf(split.transaction_id);
    const batch = settlementBatchOf(split.settlement_id);
    if (!bill?.albumGroupId || !batch) continue;
    const payBackPart = !!split.part_of_split_id && split.share_amount != null;
    const out = !!split.is_payer || payBackPart;
    const amount = split.is_payer
      ? (selfAmount.get(split.transaction_id) ?? 0)
      : out
        ? (split.share_amount ?? 0)
        : split.amount;
    const cents = Math.max(0, Math.round(amount * 100));
    const key = `${batch}|${bill.currency}`;
    const act = acts.get(key) ?? { net: 0, ins: [], outs: 0 };
    act.net += out ? -cents : cents;
    if (out) act.outs += 1;
    else act.ins.push(split.settlement_id);
    acts.set(key, act);
  }
  const ids = new Set<string>();
  for (const act of acts.values()) {
    if (act.outs > 0 && act.ins.length > 0 && act.net <= 0) for (const id of act.ins) ids.add(id);
  }
  return ids;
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
      /** Who it came from: one person, or several in one settlement batch. */
      personNames: string[];
      albumGroupId: string | null;
      albumName: string | null;
      billCount: number;
      txs: T[];
    }
  | { kind: "reimbursements"; groupKey: string; txs: T[] };

/**
 * Where each page of a list sorted by day starts: about `pageSize` rows a
 * page, but a page runs on to its last day's end, so the day's paybacks fold
 * together (`foldPaybackDay`) and a lump sum keeps its card. A day too long
 * for that (past twice a page) is split as before.
 */
export function dayPageStarts(rows: readonly { dayKey: string }[], pageSize: number): number[] {
  const size = Math.max(1, pageSize);
  const starts = [0];
  for (let index = size; index < rows.length; index += size) {
    let end = index;
    while (end < rows.length && rows[end].dayKey === rows[end - 1].dayKey && end - starts[starts.length - 1] < 2 * size) end += 1;
    if (end < rows.length && rows[end].dayKey === rows[end - 1].dayKey) end = index;
    index = end;
    if (index < rows.length) starts.push(index);
  }
  return starts;
}

/**
 * One day's rows with paybacks folded the same way the mobile app does:
 * 1. A lump-sum payback covering 2+ distinct bills on the day folds into one
 *    settlement: a settlement batch, whoever's bills it went along, then what
 *    is left by scope + person.
 * 2. Remaining paybacks (2+) for the same bill fold into one per-bill group.
 * 3. Reimbursements of 2+ claims into one account fold into one entry.
 * 4. Everything else stays a plain row in its original order.
 */
export function foldPaybackDay<
  T extends { id: string; type?: string; paybackMeta?: PaybackMeta; accountId?: string | null; refundMemberId?: string | null; reimbursementOfId?: string },
>(
  txs: readonly T[],
): PaybackDayEntry<T>[] {
  const batchBills = new Map<string, Set<string>>();
  const batchIds = new Map<string, string[]>();
  for (const tx of txs) {
    const meta = tx.paybackMeta;
    if (!meta?.settlementBatch) continue;
    const key = `batch:${meta.settlementBatch}`;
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
  const refundKeyById = foldableRefunds(txs);
  const refundGroups = new Map<string, T[]>();
  const entries: PaybackDayEntry<T>[] = [];
  for (const tx of txs) {
    const refundKey = refundKeyById.get(tx.id);
    if (refundKey) {
      const group = refundGroups.get(refundKey);
      if (group) group.push(tx);
      else {
        const first = [tx];
        refundGroups.set(refundKey, first);
        entries.push({ kind: "reimbursements", groupKey: refundKey, txs: first });
      }
      continue;
    }
    const meta = tx.paybackMeta;
    const settlementKey = settlementKeyByTxId.get(tx.id);
    if (meta && settlementKey) {
      let settlement = settlements.get(settlementKey);
      if (!settlement) {
        settlement = {
          kind: "settlement",
          groupKey: settlementKey,
          personNames: meta.personName ? [meta.personName] : [],
          albumGroupId: meta.albumGroupId,
          albumName: meta.albumName,
          billCount: settlementBillCount.get(settlementKey) ?? 1,
          txs: [],
        };
        settlements.set(settlementKey, settlement);
        entries.push(settlement);
      } else {
        if (meta.personName && !settlement.personNames.includes(meta.personName)) settlement.personNames.push(meta.personName);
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
