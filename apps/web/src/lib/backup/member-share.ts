/**
 * Whose spending a trip's breakdown shows, as the app's album Breakdown
 * (features/albums/lib/memberShare.ts). "Everyone" is the trip's entries as
 * they stand. A person is their share of each bill: the user's own entries in
 * full and their Me row of a split bill, or for anyone else their row of each
 * split bill, matched by name. Shares are in the bill's own currency, so the
 * page scales offline entries by share and converts group shares directly.
 */

import { reportingRates } from "./reporting-rates.ts";
import type { ExchangeRateRow } from "./types";
import { billPayer, type PayerSplit } from "./split-payer.ts";

/** Who a breakdown is for: the user, or a person by their case-folded name. */
export type TripMember = { kind: "self" } | { kind: "person"; key: string };

/** An empty key explicitly selects Everyone. Until a choice is made, follow
 * the viewer's membership, which can arrive after the album first loads. */
export function breakdownKey(choice: string | undefined, selfId: string | null): string {
  return choice ?? selfId ?? "";
}

/** A person's key: the trimmed, case-folded name with single spaces (the app's `personNameKey`). */
export function personKey(name: string | null | undefined): string {
  return (name ?? "").replace(/\s+/g, " ").trim().toLocaleLowerCase();
}

/** Whether a bill is split with anyone but the user. */
export function isSplitWithOthers(rows: readonly PayerSplit[] | undefined): boolean {
  return !!rows?.some((row) => !row.is_self);
}

/** A member's share of one entry, in its own currency: 0 when it is not theirs. */
export function memberShare(rows: readonly PayerSplit[] | undefined, originalAmount: number, member: TripMember): number {
  const splits = rows ?? [];
  if (member.kind === "self") {
    if (!isSplitWithOthers(splits)) return originalAmount;
    const self = splits.find((row) => !!row.is_self);
    if (self) return self.amount;
    // On a bill a friend paid the expense is the user's share, even with the
    // Me row gone (an older app can remove it).
    return billPayer(splits) !== null ? originalAmount : 0;
  }
  // On a bill a friend paid, the rows under the payer's are the user's own
  // payments to them, not anyone's share.
  const friendPaid = billPayer(splits) !== null;
  let total = 0;
  for (const row of splits) {
    if (row.is_self || personKey(row.person_name) !== member.key) continue;
    if (row.part_of_split_id) {
      if (!friendPaid) total += row.amount;
      continue;
    }
    total += row.share_amount ?? row.amount;
  }
  return total;
}

/**
 * The people a trip's breakdown can be shown for: the names on its split
 * bills, in the order they first appear. Empty while no bill is split.
 */
export function tripPeople(splitsByTx: ReadonlyMap<string, readonly PayerSplit[]>, txIds: readonly string[]): { key: string; name: string }[] {
  const people = new Map<string, string>();
  for (const id of txIds) {
    const rows = splitsByTx.get(id);
    if (!isSplitWithOthers(rows)) continue;
    for (const row of rows!) {
      if (row.is_self || row.part_of_split_id) continue;
      const name = (row.person_name ?? "").trim();
      const key = personKey(name);
      if (key && !people.has(key)) people.set(key, name);
    }
  }
  // A person named "Self" must stay distinct from the viewer's "self" key.
  return [...people].map(([key, name]) => ({ key: `person:${key}`, name }));
}

/** Scale both display modes by the same share, keeping each entry's original rate. */
export function memberTransactions<
  T extends { id: string; originalAmount: number; amount: number; hours: number; reportingRate?: number; currency?: string },
>(
  txs: readonly T[],
  splitsByTx: ReadonlyMap<string, readonly PayerSplit[]>,
  member: TripMember,
  hoursFor?: (amount: number, tx: T) => number,
  /** The main currency: a share in another one with no saved rate is left out, not counted 1:1. */
  mainCurrency?: string,
): T[] {
  return txs.flatMap((tx) => {
    const original = Math.abs(tx.originalAmount);
    const share = memberShare(splitsByTx.get(tx.id), original, member);
    if (share <= 0) return [];
    if (original <= 0) {
      const saved = tx.reportingRate && tx.reportingRate > 0 ? tx.reportingRate : null;
      const rate = saved ?? (!tx.currency || !mainCurrency || tx.currency === mainCurrency ? 1 : null);
      if (rate === null) return [];
      const amount = Math.round(share * rate * 100) / 100;
      return [{ ...tx, amount, hours: hoursFor ? hoursFor(amount, tx) : 0 }];
    }
    const ratio = share / original;
    return [{ ...tx, amount: tx.amount * ratio, hours: tx.hours * ratio }];
  });
}

/** Use the same quote and rounding as mobile, even for exact half cents.
 * A group bill always has a currency code. Missing quotes must not cause
 * the legacy single-currency fallback to treat foreign amounts as local. */
export function groupBillConverter(
  base: string,
  album: { base: string; rates: Record<string, number> } | null,
  rows?: ExchangeRateRow[],
) {
  const rates = reportingRates(base, rows);
  return (amount: number, currency: string): number | null => {
    if (currency === base) return amount;
    const quote = (album?.base === base ? album.rates[currency] : undefined) ?? rates.get(currency);
    if (!quote || !Number.isFinite(quote) || quote <= 0) return null;
    return Math.round(Math.round(amount * 100) / quote) / 100;
  };
}

/** A shared album's bill, as the group keeps it. */
type GroupShareBill = { amount: number; shares: readonly { memberId: string; amount: number }[]; deleted: boolean };

/** The whole bill (`memberId` null: Everyone) or one member's share of it, in its own currency. */
export function groupBillShare(bill: GroupShareBill, memberId: string | null): number {
  if (memberId === null) return bill.amount;
  const total = bill.shares.reduce((sum, share) => (share.memberId === memberId ? sum + share.amount : sum), 0);
  return Math.round(total * 100) / 100;
}

/** An entry a payment on a group bill made (`<bill>:t|x:<settlement>`): money moving, already in the bill's shares. */
export function isBillPaymentEntry(id: string): boolean {
  return /^[^:]+:[tx]:[^:]+$/.test(id);
}

/**
 * Convert each selected share directly by the trip or app rate, just as
 * mobile does. Omit a foreign bill if neither a current nor a saved rate exists.
 */
export function groupBreakdownTransactions<T extends { id: string; originalAmount: number; amount: number; hours: number; spending: boolean }>(
  entries: readonly T[],
  others: readonly T[],
  bills: ReadonlyMap<string, GroupShareBill>,
  splitsByTx: ReadonlyMap<string, readonly PayerSplit[]>,
  memberId: string | null,
  selfId: string,
  toMain: (amount: number, tx: T) => number | null,
  hoursFor: (amount: number, tx: T) => number,
  /** Optional display name of `memberId`, so non-group local splits can match them too. */
  memberName?: string | null,
): T[] {
  const scaled = (tx: T, share: number, whole: number): T[] => {
    if (!(share > 0)) return [];
    if (whole > 0) {
      return [{ ...tx, amount: (tx.amount * share) / whole, hours: (tx.hours * share) / whole, spending: true }];
    }
    const converted = toMain(share, tx);
    if (converted === null) return [];
    const amount = Math.round(converted * 100) / 100;
    return [{ ...tx, originalAmount: share, amount, hours: hoursFor(amount, tx), spending: true }];
  };
  const billRows = (tx: T, bill: GroupShareBill): T[] => {
    const share = groupBillShare(bill, memberId);
    if (!(share > 0)) return [];
    const converted = toMain(share, tx);
    if (converted === null) return [];
    const amount = Math.round(converted * 100) / 100;
    return [{ ...tx, originalAmount: share, amount, hours: hoursFor(amount, tx), spending: true }];
  };
  return [
    ...entries.flatMap((tx) => {
      const original = Math.abs(tx.originalAmount);
      const bill = bills.get(tx.id);
      if (bill && !bill.deleted) return billRows(tx, bill);
      if (bill || isBillPaymentEntry(tx.id) || !tx.spending) return [];
      if (memberId === null) return [tx];
      if (memberId === selfId) {
        return scaled(tx, memberShare(splitsByTx.get(tx.id), original, { kind: "self" }), original);
      }
      if (!memberName) return [];
      return scaled(tx, memberShare(splitsByTx.get(tx.id), original, { kind: "person", key: personKey(memberName) }), original);
    }),
    ...others.flatMap((tx) => {
      const bill = bills.get(tx.id);
      return bill && !bill.deleted ? billRows(tx, bill) : [];
    }),
  ];
}
