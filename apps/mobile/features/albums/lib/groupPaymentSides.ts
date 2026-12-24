/**
 * A shared album's Payment rows ("Ming Hui → You") and where each one's money
 * reached or left the user's own accounts: the account its parts went
 * through, and what that came to in the account's currency when it holds
 * another one than the payment's. The album screen provides the lookup; every
 * other list leaves it null.
 */

import { createContext, useContext } from 'react';

import type { AlbumSettlement, TransactionSplit, TransactionWithRelations } from '~/types';

import { cents } from './albumGroup';
import type { GroupRecording } from './groupRecordings';

export interface GroupPaymentSide {
  /** `in`: paid to the user; `out`: paid by them. */
  direction: 'in' | 'out';
  /**
   * The one account every part of it went through, else null: on none yet
   * (someone else recorded what the user paid), or through more than one.
   */
  accountId: string | null;
  /** The user's accounts its parts went through. */
  accountIds: string[];
  /** Whether a part of it is on no account of the user's yet. */
  unplaced: boolean;
  /**
   * What reached or left `accountId`, in that account's currency, when it
   * holds another one than the payment's. Null otherwise.
   */
  converted: { amount: number; currency: string } | null;
}

type Entry = Pick<
  TransactionWithRelations,
  'id' | 'type' | 'amount' | 'accountId' | 'accountAmount' | 'toAmount' | 'deletedAt'
> & {
  splits?: readonly Pick<
    TransactionSplit,
    'settlementId' | 'paybackAccountId' | 'paidTransactionId'
  >[];
};

/** One part of a payment on one of the user's bills, as their entries hold it. */
interface Leg {
  accountId: string | null;
  /** In the account's currency; null when not known. */
  amount: number | null;
}

function legOf(
  settlement: AlbumSettlement,
  direction: 'in' | 'out',
  entryOf: (id: string) => Entry | undefined,
): Leg | null {
  if (!settlement.expenseId) return null;
  const bill = entryOf(settlement.expenseId);
  if (!bill || bill.deletedAt) return null;
  const split = bill.splits?.find((row) => row.settlementId === settlement.id);
  if (!split) return null;
  // Money paid back for a bill on no account moved through none of the
  // user's accounts (no transfer is made), whatever its share's row names.
  if (direction === 'in' && !bill.accountId) return null;
  // Money that came in on another account, or a part of the user's share
  // sent from one: its own entry, in that account's money. An expense with
  // no account amount is in the bill's money (no rate): not known there.
  const linked = split.paidTransactionId ? entryOf(split.paidTransactionId) : undefined;
  if (linked && !linked.deletedAt) {
    return direction === 'in'
      ? { accountId: split.paybackAccountId, amount: linked.toAmount ?? linked.amount }
      : {
          accountId: linked.accountId ?? split.paybackAccountId,
          amount: linked.accountAmount ?? null,
        };
  }
  // On the bill's own entry: at the bill's own rate into its account, known
  // only when the entry holds what it came to there.
  const accountId = split.paybackAccountId ?? (direction === 'in' ? bill.accountId : null);
  const rate =
    accountId === bill.accountId && bill.accountAmount != null && bill.amount > 0
      ? bill.accountAmount / bill.amount
      : null;
  return { accountId, amount: rate === null ? null : settlement.amount * rate };
}

/**
 * Each payment the user is part of, by its row's settlement id
 * (`GroupRecording.settlementId`). A payment made on no bill of the user's is
 * left out: none of their accounts holds it.
 */
export function groupPaymentSides(
  recordings: readonly GroupRecording[],
  settlements: readonly AlbumSettlement[],
  selfId: string | null,
  entryOf: (id: string) => Entry | undefined,
  currencyOf: (accountId: string) => string | null | undefined,
): Map<string, GroupPaymentSide> {
  const sides = new Map<string, GroupPaymentSide>();
  if (!selfId) return sides;
  const byId = new Map(settlements.map((item) => [item.id, item]));
  for (const recording of recordings) {
    const direction: GroupPaymentSide['direction'] | null =
      recording.to === selfId ? 'in' : recording.from === selfId ? 'out' : null;
    if (!direction) continue;
    // The user's parts both ways: in an act that both paid them and had them
    // pay, only the difference reached the account or left it.
    const legs: (Leg & { sign: 1 | -1 })[] = [];
    for (const id of recording.settlementIds) {
      const settlement = byId.get(id);
      if (!settlement || settlement.deletedAt) continue;
      const way =
        settlement.toMember === selfId ? 'in' : settlement.fromMember === selfId ? 'out' : null;
      if (!way) continue;
      const leg = legOf(settlement, way, entryOf);
      if (leg) legs.push({ ...leg, sign: way === direction ? 1 : -1 });
    }
    if (!legs.length) continue;
    const accounts = new Set(legs.flatMap((leg) => (leg.accountId ? [leg.accountId] : [])));
    const unplaced = legs.some((leg) => !leg.accountId);
    const accountId = accounts.size === 1 && !unplaced ? [...accounts][0] : null;
    const accountCurrency = accountId ? currencyOf(accountId) : null;
    const reached = legs.reduce((sum, leg) => sum + leg.sign * cents(leg.amount ?? 0), 0);
    // None when a part is not known there, or the parts that reached the
    // account come to nothing that way (the rest of it went on no bill).
    const converted =
      accountId &&
      accountCurrency &&
      accountCurrency !== recording.currency &&
      legs.every((leg) => leg.amount !== null) &&
      reached > 0
        ? { amount: reached / 100, currency: accountCurrency }
        : null;
    sides.set(recording.settlementId, {
      direction,
      accountId,
      accountIds: [...accounts],
      unplaced,
      converted,
    });
  }
  return sides;
}

export type GroupPaymentSides = (rowId: string) => GroupPaymentSide | null;

export const GroupPaymentSidesContext = createContext<GroupPaymentSides | null>(null);

/** The row's payment as the user's accounts hold it, or null outside a shared album's tab. */
export function useGroupPaymentSide(rowId: string): GroupPaymentSide | null {
  const sideOf = useContext(GroupPaymentSidesContext);
  return sideOf ? sideOf(rowId) : null;
}
