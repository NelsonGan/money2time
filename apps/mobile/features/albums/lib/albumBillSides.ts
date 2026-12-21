/**
 * The album's Transactions tab on a shared album: under each bill's title who
 * paid it, and on the right what is still owed on it between the user and the
 * others (`billEffect`, less the payments made on the bill) instead of the
 * user's own entry amount, or their share of it in the "Your share" view
 * (`AlbumBillView`). The album screen provides the lookup; every
 * other list leaves it null and rows read as before.
 */

import { createContext, useContext } from 'react';

import { I18n } from '~/lib/i18n';
import type { AlbumExpense, AlbumMember, TransactionWithRelations } from '~/types';
import { currencySymbolForCode } from '~/utils/currency';
import { formatCurrency } from '~/utils/formatters';

import { cents, ownSide } from './albumGroup';
import { type BillEffect, billEffect } from './billEffect';

export interface AlbumBillSide {
  /** Who paid the whole bill, beside their avatar: "Daniel paid RM132.40". */
  paid: string;
  /** Who paid it, for their avatar; `self` when the user did. */
  payer: { name: string; self: boolean };
  /** What the bill is to the user. */
  kind: BillEffect['kind'];
  /** The user's share of the bill, in its currency; null on a bill they are not on. */
  share: number | null;
  /**
   * What is still owed on the bill between the user and the others, in its
   * currency: owed to the user above zero, by them below, 0 once paid back.
   * Null on a bill nobody else is on (or the user is not on).
   */
  open: number | null;
  /** How many people the bill is split between. */
  people: number;
}

export type AlbumBillSides = (transactionId: string) => AlbumBillSide | null;

export const AlbumBillSidesContext = createContext<AlbumBillSides | null>(null);

/**
 * What the bill rows and day totals show: what is still owed on each bill
 * ("You lend" / "You owe", the default) or the user's own share of it.
 */
export type AlbumBillView = 'owed' | 'share';

export const AlbumBillViewContext = createContext<AlbumBillView | 'breakdown'>('owed');

export function useAlbumBillView(): AlbumBillView | 'breakdown' {
  return useContext(AlbumBillViewContext);
}

/**
 * How a bill's amounts (in its own currency) read in the entry's main
 * currency: by the entry's frozen rate. An entry saved with no rate for its
 * currency keeps its own currency.
 */
export function billToMain(
  transaction: Pick<
    TransactionWithRelations,
    'amount' | 'currency' | 'reportingAmount' | 'reportingCurrency' | 'fxRate'
  >,
): { rate: number; currency: string } {
  const converted =
    transaction.reportingCurrency == null ||
    transaction.reportingCurrency === transaction.currency ||
    transaction.fxRate != null;
  if (!converted) return { rate: 1, currency: transaction.currency };
  return {
    rate: transaction.fxRate ?? 1,
    currency: transaction.reportingCurrency ?? transaction.currency,
  };
}

/** A saved or projected share already includes rounding and any paid parts.
 * Use the rate only when showing a different amount from the entry's. */
export function billShareValue(
  entry: Pick<TransactionWithRelations, 'amount' | 'reportingAmount'>,
  share: number | null,
  rate: number,
): number {
  if (share === null) return entry.reportingAmount ?? entry.amount;
  if (share === entry.amount && entry.reportingAmount != null) return entry.reportingAmount;
  return share * rate;
}

// An unpriced foreign bill stays visible in its own currency. Its amount
// must never be added to a day total labelled in the main currency.
export function billShareFraction(
  entry: Pick<TransactionWithRelations, 'amount' | 'currency' | 'reportingCurrency' | 'fxRate'>,
  share: number | null,
  base: string,
): number {
  if (!share || !entry.amount) return 0;
  if (
    entry.currency !== base &&
    (entry.reportingCurrency !== base || !(entry.fxRate && entry.fxRate > 0))
  )
    return 0;
  return share / entry.amount;
}

/** The row's side of its shared album's bill, or null outside a shared album's tab. */
export function useAlbumBillSide(transactionId: string): AlbumBillSide | null {
  const sideOf = useContext(AlbumBillSidesContext);
  return sideOf ? sideOf(transactionId) : null;
}

/** A debt left on one bill (null: on payments made on no bill), as the group's `openShares` lists them. */
export interface BillDebt {
  expenseId: string | null;
  from: string;
  to: string;
  currency: string;
  amount: number;
}

/** The user's net on each bill, in the bill's currency, from its open debts. */
export function openByBill(
  debts: readonly BillDebt[],
  bills: readonly Pick<AlbumExpense, 'id' | 'currency'>[],
  selfId: string | null,
): Map<string, number> {
  const currencyOf = new Map(bills.map((bill) => [bill.id, bill.currency]));
  const net = new Map<string, number>();
  for (const debt of debts) {
    // What is owed back on payments made on no bill is no bill's.
    if (debt.expenseId === null) continue;
    // A payment in another currency than the bill's is owed back apart, in
    // the album's Balances; `open` is in the bill's currency (the row shows
    // it in the entry's main currency, by the entry's own rate, as the share).
    if (currencyOf.get(debt.expenseId) !== debt.currency) continue;
    const sign = debt.to === selfId ? 1 : debt.from === selfId ? -1 : 0;
    if (!sign) continue;
    net.set(debt.expenseId, (net.get(debt.expenseId) ?? 0) + sign * cents(debt.amount));
  }
  return new Map([...net].map(([id, amount]) => [id, amount / 100]));
}

/**
 * Whether an entry is one a payment on a group bill made (the part of a share
 * sent to its payer, or money received; see `linkedIdFor` in albumGroupSync):
 * money moving, not anyone's share of a bill. Its id is
 * `<bill>:t|x:<settlement>`, and a bill's id may itself hold colons (a
 * recurring run's, `rr:<rule>:<day>`); a settlement's never does.
 */
export function isBillPaymentEntry(transactionId: string): boolean {
  return /^.+:[tx]:[A-Za-z0-9_-]+(\.\d+)?$/.test(transactionId);
}

/** The word over what is still owed on a bill: "You lend", "You owe" or "Settled". */
export function openLabel(side: Pick<AlbumBillSide, 'open'>): string {
  if (side.open === null) return '';
  if (side.open > 0) return I18n.t('albums.bill.lent_line');
  if (side.open < 0) return I18n.t('albums.bill.owe_line');
  return I18n.t('albums.bill.settled_line');
}

/** A lookup from an entry's id (its bill's id) to the side its row shows. */
export function albumBillSides(
  bills: readonly AlbumExpense[],
  members: readonly AlbumMember[],
  selfId: string | null,
  open: ReadonlyMap<string, number> = new Map(),
): AlbumBillSides {
  const byId = new Map(bills.map((bill) => [bill.id, bill]));
  const names = new Map(members.map((member) => [member.id, member.name]));
  const cache = new Map<string, AlbumBillSide | null>();
  return (transactionId) => {
    if (cache.has(transactionId)) return cache.get(transactionId)!;
    const bill = byId.get(transactionId);
    let side: AlbumBillSide | null = null;
    if (bill) {
      const total = formatCurrency(bill.amount, currencySymbolForCode(bill.currency));
      const effect = billEffect(bill, selfId);
      const own = ownSide(bill, selfId);
      const split = effect.kind === 'lent' || effect.kind === 'borrowed';
      // A bill the user is no longer in (or paid alone) can still have money
      // on it: a payment made before its shares were edited is owed back.
      const owed = open.get(bill.id) ?? 0;
      const self = bill.paidBy === selfId;
      const payerName =
        names.get(bill.paidBy)?.trim() || String(I18n.t('transactions.settleUp.someone'));
      side = {
        paid: self
          ? I18n.t('albums.bill.you_paid_total', { amount: total })
          : I18n.t('albums.bill.paid_total', { name: payerName, amount: total }),
        payer: { name: payerName, self },
        kind: effect.kind,
        share: own.kind === 'none' ? null : own.selfShare,
        open: split || owed !== 0 ? owed : null,
        people: new Set(bill.shares.filter((s) => s.amount > 0).map((s) => s.memberId)).size,
      };
    }
    cache.set(transactionId, side);
    return side;
  };
}
