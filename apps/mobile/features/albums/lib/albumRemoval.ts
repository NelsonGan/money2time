// What taking entries out of an album does to each of them. A shared album's
// bill is the group's: taken out of the album, it is deleted for everyone,
// the user's own entry with it, as Delete in the editor does. Kept as the
// user's own entry it would still have the others owing their shares, which
// the group no longer shows anywhere, so the user's books and the group's
// would disagree. A part-payment entry a group bill made undoes that payment
// unless its bill is already being deleted (which removes the local entry
// while leaving the payment in the group). Any other entry only leaves the
// album.

import { billHasPayments } from './groupRules';

interface EntrySplit {
  paidTransactionId?: string | null;
  settlementId?: string | null;
}

interface Entry {
  id: string;
  albumGroupId?: string | null;
  splits?: readonly EntrySplit[] | null;
}

export interface AlbumRemoval {
  /** The group's bills among them: deleted, for everyone. */
  groupBills: string[];
  /** Payment entries of the group's bills whose bill is not also being deleted: undone. */
  groupPayments: string[];
  /** The rest: taken out of the album, and kept. */
  own: string[];
}

/**
 * Splits entries taken out of an album into the group's bills, payment entries
 * on the group's bills, and the rest. `shared` is whether the album is shared
 * on this phone now: once sharing has ended, entries it left behind are the
 * user's own like any other.
 */
export function planAlbumRemoval(
  albumId: string,
  ids: readonly string[],
  entries: readonly Entry[],
  shared: boolean,
): AlbumRemoval {
  const uniqueIds = [...new Set(ids)];
  if (!shared) return { groupBills: [], groupPayments: [], own: uniqueIds };

  const groupIds = new Set<string>();
  const paymentToBill = new Map<string, string>();
  for (const tx of entries) {
    if (tx.albumGroupId !== albumId) continue;
    groupIds.add(tx.id);
    for (const split of tx.splits ?? []) {
      if (split.paidTransactionId && split.settlementId) {
        paymentToBill.set(split.paidTransactionId, tx.id);
      }
    }
  }

  const groupBills = uniqueIds.filter((id) => groupIds.has(id));
  const deletedBills = new Set(groupBills);
  const groupPayments: string[] = [];
  const own: string[] = [];
  for (const id of uniqueIds) {
    if (deletedBills.has(id)) continue;
    const parentBillId = paymentToBill.get(id);
    if (parentBillId) {
      // Deleting the bill already removes its local payment entries while
      // leaving the payment in the group, matching `delete_shared_paid`.
      if (!deletedBills.has(parentBillId)) groupPayments.push(id);
      continue;
    }
    own.push(id);
  }
  return { groupBills, groupPayments, own };
}

export type AlbumRemovalPrompt =
  | 'delete_shared'
  | 'delete_shared_paid'
  | 'delete_payment'
  | 'remove';

/**
 * What to ask before taking entries out of an album, in order: deleting the
 * group's bills (saying so when one has payments, which stay), then undoing
 * the group payment entries of other bills selected with them (each undoes a
 * whole payment, for everyone, so it is asked about too), else removing the
 * user's own entries when the screen asks about those too. Empty: nothing to
 * ask.
 */
export function albumRemovalPrompts(
  removal: AlbumRemoval,
  payments: readonly { expenseId: string | null; deletedAt?: string | null }[],
  confirmOwn: boolean,
): AlbumRemovalPrompt[] {
  const prompts: AlbumRemovalPrompt[] = [];
  if (removal.groupBills.length) {
    prompts.push(
      removal.groupBills.some((id) => billHasPayments(payments, id))
        ? 'delete_shared_paid'
        : 'delete_shared',
    );
  }
  if (removal.groupPayments.length) prompts.push('delete_payment');
  if (!prompts.length && confirmOwn && removal.own.length) prompts.push('remove');
  return prompts;
}
