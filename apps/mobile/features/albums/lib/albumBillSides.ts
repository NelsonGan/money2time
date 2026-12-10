/**
 * The album's Transactions tab on a shared album: each bill's row says who paid
 * the whole bill under its title, and on the right the user's share of it with
 * what is still owed on it (`billEffect`, less the payments made on the bill)
 * instead of the user's own entry amount. The album screen provides the
 * lookup; every other list leaves it null and rows read as before.
 */

import { createContext, useContext } from 'react';

import { I18n } from '~/lib/i18n';
import type { AlbumExpense, AlbumMember } from '~/types';
import { currencySymbolForCode } from '~/utils/currency';
import { formatCurrency } from '~/utils/formatters';

import { cents, ownSide } from './albumGroup';
import { type BillEffect, billEffect } from './billEffect';

export interface AlbumBillSide {
  /** Who paid the whole bill: "Daniel paid RM132.40", "You paid RM180.00". */
  paid: string;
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

/** The row's side of its shared album's bill, or null outside a shared album's tab. */
export function useAlbumBillSide(transactionId: string): AlbumBillSide | null {
  const sideOf = useContext(AlbumBillSidesContext);
  return sideOf ? sideOf(transactionId) : null;
}

/** A debt left on one bill, as the group's `openShares` lists them. */
export interface BillDebt {
  expenseId: string;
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
    // A payment in another currency than the bill's is owed back apart, in
    // the album's Balances; the row speaks in the bill's currency.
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
 * money moving, not anyone's share of a bill.
 */
export function isBillPaymentEntry(transactionId: string): boolean {
  return /^[^:]+:[tx]:[^:]+$/.test(transactionId);
}

/** The words under a row's share: what is still owed on the bill. */
export function openLine(side: AlbumBillSide, amountText: (amount: number) => string): string {
  if (side.open === null) return '';
  if (side.open > 0) return I18n.t('albums.bill.lent_line', { amount: amountText(side.open) });
  if (side.open < 0) return I18n.t('albums.bill.owe_line', { amount: amountText(-side.open) });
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
      side = {
        paid:
          bill.paidBy === selfId
            ? I18n.t('albums.bill.you_paid_total', { amount: total })
            : I18n.t('albums.bill.paid_total', {
                name: names.get(bill.paidBy)?.trim() || I18n.t('transactions.settleUp.someone'),
                amount: total,
              }),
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
