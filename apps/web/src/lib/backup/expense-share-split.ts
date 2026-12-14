import { billPayer, type PayerSplit } from "./split-payer.ts";

export type ShareOwedAmount = { money: number; hours: number };

export type ExpenseShareOwed = {
  total: ShareOwedAmount;
  ownShare: ShareOwedAmount;
  owed: ShareOwedAmount;
  hasOwed: boolean;
};

type ShareOwedTx = {
  id: string;
  amount: number;
  hours: number;
  originalAmount: number;
  spending?: boolean;
};

/** Groups split rows by their transaction id for O(1) lookup across breakdown views. */
export function groupSplitsByTx<T extends { transaction_id: string }>(
  splits: readonly T[],
): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const split of splits) {
    const list = map.get(split.transaction_id);
    if (list) list.push(split);
    else map.set(split.transaction_id, [split]);
  }
  return map;
}

/**
 * Unpaid friend shares (in the bill's native currency) sitting inside a
 * user-paid expense. Friend-paid bills already store only the user's own share
 * as their expense amount, so they contribute 0 here.
 */
export function unpaidFriendShareNative(
  tx: Pick<ShareOwedTx, "originalAmount">,
  splits: readonly PayerSplit[] | undefined,
): number {
  const original = Math.abs(tx.originalAmount);
  if (!(original > 0) || !splits || splits.length === 0 || billPayer(splits)) return 0;
  let unpaid = 0;
  for (const split of splits) {
    if (!split.is_self && !split.paid_at && split.amount > 0) {
      unpaid += split.amount;
    }
  }
  return Math.max(0, Math.min(original, unpaid));
}

/**
 * Splits a cash-basis expense total into the user's own share and what friends
 * still owe them on those bills, in both money and hours.
 */
export function expenseShareAndOwed<T extends ShareOwedTx>(
  txs: Iterable<T>,
  splitsByTx: ReadonlyMap<string, readonly PayerSplit[]>,
): ExpenseShareOwed {
  let totalMoney = 0;
  let totalHours = 0;
  let owedMoney = 0;
  let owedHours = 0;

  for (const tx of txs) {
    if (tx.spending === false) continue;
    const money = tx.amount;
    const hours = tx.hours;
    if (!Number.isFinite(money) || money <= 0) continue;
    totalMoney += money;
    totalHours += Number.isFinite(hours) && hours > 0 ? hours : 0;
    const original = Math.abs(tx.originalAmount);
    const unpaidNative = unpaidFriendShareNative(tx, splitsByTx.get(tx.id));
    if (unpaidNative > 0 && original > 0) {
      const frac = Math.min(1, unpaidNative / original);
      owedMoney += money * frac;
      owedHours += (Number.isFinite(hours) && hours > 0 ? hours : 0) * frac;
    }
  }

  const hasOwed = owedMoney >= 0.005;
  const clampedOwedMoney = hasOwed ? Math.min(totalMoney, owedMoney) : 0;
  const clampedOwedHours = hasOwed ? Math.min(totalHours, owedHours) : 0;

  return {
    total: { money: totalMoney, hours: totalHours },
    ownShare: {
      money: Math.max(0, totalMoney - clampedOwedMoney),
      hours: Math.max(0, totalHours - clampedOwedHours),
    },
    owed: { money: clampedOwedMoney, hours: clampedOwedHours },
    hasOwed,
  };
}
