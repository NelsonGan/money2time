import type { TransactionWithRelations } from '~/types';

import { billPayer } from './splitPayer';

export interface ExpenseShareSplit {
  /** Sum of displayed values for the rows (cash-basis total). */
  total: number;
  /** The user's own share of those rows (`total - owed`). */
  ownShare: number;
  /** Unpaid friend shares on bills the user paid, still included in `total`. */
  owed: number;
  /** True when `owed` is meaningful enough to display alongside `total`. */
  hasOwed: boolean;
}

type ShareSplitRow = Pick<TransactionWithRelations, 'type' | 'amount' | 'splits' | 'splitsSummary'>;

/**
 * Unpaid friend shares (in the transaction's native currency) sitting inside a
 * user-paid expense. Friend-paid bills already store only the user's own share
 * as their expense amount, so they contribute 0 here.
 */
export function unpaidFriendShareNative(tx: ShareSplitRow): number {
  if (tx.type !== 'expense' || !(tx.amount > 0)) return 0;
  if (tx.splitsSummary) {
    if (tx.splitsSummary.youOwe) return 0;
    return Math.max(0, Math.min(tx.amount, tx.splitsSummary.unpaidAmount));
  }
  const splits = tx.splits;
  if (!splits || splits.length === 0 || billPayer(splits)) return 0;
  let unpaid = 0;
  for (const split of splits) {
    if (!split.isSelf && !split.paidAt && split.amount > 0) {
      unpaid += split.amount;
    }
  }
  return Math.max(0, Math.min(tx.amount, unpaid));
}

/**
 * Splits a cash-basis expense total into the user's own share and what friends
 * still owe them on those bills, so `ownShare + owed === total`.
 */
export function splitExpenseShareAndOwed<T extends ShareSplitRow>(
  rows: Iterable<T> | undefined,
  valueOf: (tx: T) => number,
  options?: { isTimeMode?: boolean },
): ExpenseShareSplit {
  let total = 0;
  let owed = 0;
  if (rows) {
    for (const tx of rows) {
      const value = valueOf(tx);
      if (!Number.isFinite(value) || value <= 0) continue;
      total += value;
      const unpaidNative = unpaidFriendShareNative(tx);
      if (unpaidNative > 0 && tx.amount > 0) {
        owed += value * Math.min(1, unpaidNative / tx.amount);
      }
    }
  }
  const epsilon = options?.isTimeMode ? 0.0005 : 0.005;
  const hasOwed = owed >= epsilon;
  const clampedOwed = hasOwed ? Math.min(total, owed) : 0;
  const ownShare = Math.max(0, total - clampedOwed);
  return {
    total,
    ownShare,
    owed: clampedOwed,
    hasOwed,
  };
}
