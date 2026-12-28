import { useMemo, useSyncExternalStore } from 'react';

import { type GroupSpending, groupTotals } from '../lib/albumGroup';
import { ownBillIds } from '../lib/billEffect';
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
  /** The currency of every live bill, the ones left out of `spending` too. */
  billCurrencies: string[];
}

/**
 * A shared album's debts and spending, kept current as its group changes; null
 * when not shared. `hideOwn` leaves the user's own bills out of the spending;
 * they hold no debt.
 */
export function useGroupDebts(
  groupId: string | null,
  selfId: string | null,
  hideOwn: boolean,
): GroupDebts | null {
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
    const hidden = hideOwn ? ownBillIds(expenses, selfId) : null;
    return {
      debts: simplified ? simplifyDebts(open) : pairwiseDebts(open),
      open,
      simplified,
      spending: groupTotals(
        hidden ? expenses.filter((bill) => !hidden.has(bill.id)) : expenses,
        selfId,
      ),
      billCurrencies: [
        ...new Set(expenses.filter((bill) => !bill.deletedAt).map((bill) => bill.currency)),
      ],
    };
  }, [expenses, groupId, hideOwn, selfId, settlements, simplified]);
}
