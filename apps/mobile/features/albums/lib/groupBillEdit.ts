import type { SplitDraft } from '~/features/transactions/components/editor';
import { splitShareKey } from '~/features/transactions/lib/splitPayments';
import type { TransactionSplit } from '~/types';
import { normalizeMoneyAmount } from '~/utils/formatters';

/**
 * Reconstructs the whole-bill initial split drafts for a user-paid live shared
 * album group bill. Partial payback rows (`partOfSplitId`) are folded back into
 * their member's primary row, and `paid` locks are omitted because group bills
 * are edited whole (settlements stay intact with a confirmation prompt).
 */
export function buildUserPaidGroupBillSplits(persisted: readonly TransactionSplit[]): SplitDraft[] {
  const partsByParent = new Map<string, number>();
  for (const split of persisted) {
    if (split.partOfSplitId) {
      partsByParent.set(
        split.partOfSplitId,
        (partsByParent.get(split.partOfSplitId) ?? 0) + split.amount,
      );
    }
  }
  return persisted
    .filter((split) => !split.partOfSplitId)
    .map((split) => ({
      id: split.id,
      personName: split.personName ?? '',
      amount: normalizeMoneyAmount(split.amount + (partsByParent.get(split.id) ?? 0)).toFixed(2),
      isSelf: split.isSelf,
      paybackAccountId: split.paybackAccountId,
      shareKey: split.isSelf ? undefined : splitShareKey(split),
      memberId: split.memberId,
      albumMemberId: split.albumMemberId,
    }));
}

/**
 * Full bill total for a user-paid live shared album group bill: the sum of all
 * persisted split shares (unpaid remainder plus any already-paid shares/parts),
 * instead of the shrunk local `transaction.amount`.
 */
export function userPaidGroupBillTotal(
  persisted: readonly Pick<TransactionSplit, 'amount'>[],
  fallbackAmount: number,
): number {
  if (persisted.length === 0) return fallbackAmount;
  const total = persisted.reduce((sum, split) => sum + split.amount, 0);
  return normalizeMoneyAmount(total);
}
