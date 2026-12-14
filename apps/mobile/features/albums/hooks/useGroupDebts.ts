import { useMemo, useSyncExternalStore } from 'react';

import { type GroupSpending, groupTotals } from '../lib/albumGroup';
import { type GroupDebt, openShares, pairwiseDebts, simplifyDebts } from '../lib/groupDebts';
import {
  groupSimplifiesDebts,
  listGroupBills,
  listGroupSettlements,
  subscribeAlbumGroups,
} from '../services/albumGroupStore';

interface GroupDebts {
  /** Who owes whom in the group now, simplified when the group has that on. */
  debts: GroupDebt[];
  /** Open shares before netting, for Record a payment. */
  open: ReturnType<typeof openShares>;
  /** Whether "Simplify group debts" is on. */
  simplified: boolean;
  /** What the group spent, and `selfId`'s part in it, per currency. */
  spending: Map<string, GroupSpending>;
  /**
   * The pairs owing each other on payments made on no bill (Record a
   * payment), as `offBillPairKey`: their debt is not their bills' alone.
   */
  offBill: Set<string>;
}

/** Two members in one currency, whichever owes: a key of `GroupDebts.offBill`. */
export const offBillPairKey = (currency: string, a: string, b: string) =>
  a < b ? `${currency}|${a}|${b}` : `${currency}|${b}|${a}`;

/** A shared album's debts and spending, kept current as its group changes; null when not shared. */
export function useGroupDebts(groupId: string | null, selfId: string | null): GroupDebts | null {
  // Deleted bills too: payments made on one stand, owed back (`openShares`).
  const expenses = useSyncExternalStore(subscribeAlbumGroups, () => listGroupBills(groupId));
  const settlements = useSyncExternalStore(subscribeAlbumGroups, () =>
    listGroupSettlements(groupId),
  );
  const simplified = useSyncExternalStore(subscribeAlbumGroups, () =>
    groupId ? groupSimplifiesDebts(groupId) : false,
  );
  return useMemo(() => {
    if (!groupId) return null;
    const open = openShares(expenses, settlements);
    const pairwise = pairwiseDebts(open);
    const liveBills = new Map(
      expenses.filter((bill) => !bill.deletedAt).map((bill) => [bill.id, bill]),
    );
    return {
      debts: simplified ? simplifyDebts(open) : pairwise,
      open,
      simplified,
      spending: groupTotals(expenses, selfId),
      // Pairs whose group debt cannot be settled solely from live local split
      // rows: off-bill payments (`expenseId === null`), payments owed back on
      // deleted bills, or overpayments owed back by a live bill's payer.
      offBill: new Set(
        open
          .filter((share) => {
            if (share.expenseId === null) return true;
            const live = liveBills.get(share.expenseId);
            if (!live) return true;
            return share.from === live.paidBy;
          })
          .map((share) => offBillPairKey(share.currency, share.from, share.to)),
      ),
    };
  }, [expenses, groupId, selfId, settlements, simplified]);
}
