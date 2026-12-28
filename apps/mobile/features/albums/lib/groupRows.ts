// The rows a change to a shared album's group asks for (features/albums/
// services/albumGroupWrites.ts writes them). Pure: the album's planner
// (groupPlan.ts) checks each row, works out a bill's total and stamps who
// made it and when.

import type { AlbumSettlement, AlbumShare } from '~/types';
import { dayKeyFromIsoLocal, normalizeMoneyAmount } from '~/utils/formatters';
import { newId } from '~/utils/id';

import {
  type AlbumCategoryDef,
  type AlbumCategoryKey,
  categoryRowId,
  isDefaultAlbumCategoryKey,
} from './groupPlan';

/** One row of a change: the table and the row as the app stores it. */
export interface GroupRowWrite {
  table:
    | 'album_members'
    | 'album_expenses'
    | 'album_settlements'
    | 'album_groups'
    | 'album_categories';
  row: Record<string, unknown>;
}

/** A bill as a change writes it: the planner works out its total and stamps the rest. */
export function billRow(bill: {
  id: string;
  date: string;
  note: string | null;
  currency: string;
  category: AlbumCategoryKey;
  paidBy: string;
  shares: readonly AlbumShare[];
  /** The album's categories: an added one's name and icon go with the bill. */
  categories?: readonly AlbumCategoryDef[];
}): GroupRowWrite {
  const added = isDefaultAlbumCategoryKey(bill.category)
    ? null
    : bill.categories?.find((category) => category.key === bill.category);
  return {
    table: 'album_expenses',
    row: {
      id: bill.id,
      // The day, never an instant's UTC date (see `utils/transactionDate`).
      date: dayKeyFromIsoLocal(bill.date),
      note: bill.note,
      currency: bill.currency,
      category_key: bill.category,
      ...(added ? { category_name: added.name, category_icon: added.icon } : null),
      paid_by: bill.paidBy,
      shares_json: JSON.stringify(
        bill.shares.map((share) => ({
          memberId: share.memberId,
          amount: normalizeMoneyAmount(share.amount),
        })),
      ),
    },
  };
}

/** A bill deleted for everyone. Its payments stay. */
export function deletedBillRow(id: string): GroupRowWrite {
  return { table: 'album_expenses', row: { id, deleted_at: 'deleted' } };
}

/** A payment from one member to another on a bill, or on none (null: Record a payment). */
export function paymentRow(payment: {
  id: string;
  expenseId: string | null;
  from: string;
  to: string;
  amount: number;
  currency: string;
  date: string;
}): GroupRowWrite {
  return {
    table: 'album_settlements',
    row: {
      id: payment.id,
      expense_id: payment.expenseId,
      from_member: payment.from,
      to_member: payment.to,
      amount: normalizeMoneyAmount(payment.amount),
      currency: payment.currency,
      date: dayKeyFromIsoLocal(payment.date),
    },
  };
}

/**
 * Ids for payments recorded as one act (a debt paid along a chain of bills):
 * `<batch>.<n>`, so undoing one undoes them all. `prefix` marks what made the
 * act (`RECORDING_BATCH_PREFIX`).
 */
export function batchPaymentIds(count: number, prefix = ''): string[] {
  const batch = `${prefix}${newId()}`;
  return Array.from({ length: count }, (_, index) => `${batch}.${index}`);
}

/**
 * The rows that undo a payment: it, and every other payment recorded in the
 * same act. The batch is matched as an exact prefix, never as a pattern.
 */
export function undonePaymentRows(
  settlementId: string,
  settlements: readonly AlbumSettlement[],
): GroupRowWrite[] {
  const dot = settlementId.indexOf('.');
  const prefix = dot >= 0 ? settlementId.slice(0, dot + 1) : null;
  return settlements
    .filter(
      (item) =>
        !item.deletedAt &&
        (prefix ? item.id.slice(0, prefix.length) === prefix : item.id === settlementId),
    )
    .map((item) => ({ table: 'album_settlements', row: { id: item.id, deleted_at: 'undone' } }));
}

/**
 * The rows that undo the payments of one row of the Transactions tab
 * (`groupRecordings`): those of `settlementIds` still live. A payment
 * deleted meanwhile on another phone is not deleted again.
 */
export function undonePaymentsRows(
  settlementIds: readonly string[],
  settlements: readonly AlbumSettlement[],
): GroupRowWrite[] {
  const ids = new Set(settlementIds);
  return settlements
    .filter((item) => !item.deletedAt && ids.has(item.id))
    .map((item) => ({ table: 'album_settlements', row: { id: item.id, deleted_at: 'undone' } }));
}

/** The user's own name in the album. */
export function renameRow(memberId: string, name: string): GroupRowWrite {
  return { table: 'album_members', row: { id: memberId, name } };
}

/** Whether the user keeps their own spending in the album to themselves. */
export function hideOwnSpendingRow(memberId: string, hide: boolean): GroupRowWrite {
  return { table: 'album_members', row: { id: memberId, hide_own_spending: hide ? 1 : 0 } };
}

/** The group's settings: Simplify, the cover (null: removed). */
export function settingsRow(
  groupId: string,
  settings: { simplifyDebts?: boolean; coverPhotoUri?: string | null },
): GroupRowWrite {
  const row: Record<string, unknown> = { id: groupId };
  if (settings.simplifyDebts !== undefined) row.simplify_debts = settings.simplifyDebts ? 1 : 0;
  if (settings.coverPhotoUri !== undefined) row.cover_photo_uri = settings.coverPhotoUri ?? '';
  return { table: 'album_groups', row };
}

/**
 * One of the album's categories as it should be: a default's new name or icon
 * (null keeps the default's own), an added one, or (`removed`) gone, its
 * bills then read as Other. A field left out (undefined) keeps what the
 * category has: a move in the list sends only its place.
 */
export function categoryRow(
  groupId: string,
  category: {
    key: AlbumCategoryKey;
    name?: string | null;
    icon?: string | null;
    sortOrder?: number;
    removed?: boolean;
  },
): GroupRowWrite {
  return {
    table: 'album_categories',
    row: {
      id: categoryRowId(groupId, category.key),
      key: category.key,
      ...(category.name !== undefined ? { name: category.name } : null),
      ...(category.icon !== undefined ? { icon: category.icon } : null),
      ...(category.sortOrder !== undefined ? { sort_order: category.sortOrder } : null),
      ...(category.removed ? { deleted_at: 'removed' } : null),
    },
  };
}
