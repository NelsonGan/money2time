import type { Transaction } from '~/types';

export interface BulkTransactionChanges {
  /**
   * The account the selected income and expenses move to (`canBulkChangeAccount`).
   * In a shared album, the account the user's own bills go on.
   */
  accountId?: string;
  date?: string;
  note?: string | null;
  /** Applied only to selected income transactions. */
  incomeCategoryId?: string;
  /** Applied only to selected expense transactions. */
  expenseCategoryId?: string;
}

/** What a bulk edit needs to know about each selected entry. */
export type BulkEditTarget = Pick<
  Transaction,
  'type' | 'feeOfId' | 'albumGroupId' | 'reimbursementOfId'
>;

/**
 * Whether a bulk edit can move an entry to another account: an income or an
 * expense. Not a transfer (two accounts), a balance adjustment (it sets one
 * account's balance), a transfer's fee (it follows its transfer), a shared
 * album's bill (its account is set through the album, for that album) or a
 * reimbursement's refund (its expense remembers the account it was paid into).
 */
export function canBulkChangeAccount(transaction: BulkEditTarget | undefined): boolean {
  if (
    !transaction ||
    transaction.feeOfId ||
    transaction.albumGroupId ||
    transaction.reimbursementOfId
  ) {
    return false;
  }
  return transaction.type === 'income' || transaction.type === 'expense';
}

type BulkUpdateInput = {
  accountId?: string;
  date?: string;
  note?: string | null;
  categoryId?: string;
};

/**
 * Translates the sheet's draft changes into per-transaction update inputs.
 * Each category is only applied to transactions whose type matches (income
 * category → income transactions, expense category → expense transactions),
 * and the account only to the entries `canBulkChangeAccount` allows.
 */
export function buildBulkUpdateInputs(
  selectedIds: string[],
  changes: BulkTransactionChanges,
  getTransaction: (id: string) => BulkEditTarget | undefined,
): { id: string; input: BulkUpdateInput }[] {
  const updates: { id: string; input: BulkUpdateInput }[] = [];
  selectedIds.forEach((id) => {
    const input: BulkUpdateInput = {};
    const transaction = getTransaction(id);
    if (changes.accountId !== undefined && canBulkChangeAccount(transaction)) {
      input.accountId = changes.accountId;
    }
    if (changes.date !== undefined) input.date = changes.date;
    if (changes.note !== undefined) input.note = changes.note;
    const type = transaction?.type;
    if (type === 'income' && changes.incomeCategoryId) {
      input.categoryId = changes.incomeCategoryId;
    } else if (type === 'expense' && changes.expenseCategoryId) {
      input.categoryId = changes.expenseCategoryId;
    }
    if (Object.keys(input).length > 0) updates.push({ id, input });
  });
  return updates;
}
