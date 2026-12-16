import type { Transaction, TransactionWithRelations } from '~/types';
import { collectTagUsage, editTags, sameTags } from '~/utils/tags';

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
  /** Tags put on every selected entry (utils/tags.ts). */
  addTags?: string[];
  /** Tags taken off every selected entry. */
  removeTags?: string[];
}

/** What a bulk edit needs to know about each selected entry. */
export type BulkEditTarget = Pick<
  Transaction,
  'type' | 'feeOfId' | 'albumGroupId' | 'reimbursementOfId' | 'tags'
> &
  Pick<TransactionWithRelations, 'splitsSummary'>;

/**
 * Whether a bulk edit can move an entry to another account: an income or an
 * expense. Not a transfer (two accounts), a balance adjustment (it sets one
 * account's balance), a transfer's fee (it follows its transfer), a shared
 * album's bill (its account is set through the album, for that album), a
 * reimbursement's refund (its expense remembers the account it was paid into)
 * or a bill a friend paid (it has no account until the user pays them back,
 * and then the one it was paid back from, as the editor keeps it).
 */
export function canBulkChangeAccount(transaction: BulkEditTarget | undefined): boolean {
  if (
    !transaction ||
    transaction.feeOfId ||
    transaction.albumGroupId ||
    transaction.reimbursementOfId ||
    transaction.splitsSummary?.youOwe
  ) {
    return false;
  }
  return transaction.type === 'income' || transaction.type === 'expense';
}

/**
 * The account-currency value of an entry a bulk edit moves to another account
 * (null when the entry is in that account's currency). Between two accounts in
 * the same currency the charge is unchanged, so the value it was saved with
 * stays; a move into another currency, or from an unknown one (no account),
 * converts at today's rate.
 */
export function accountAmountAfterMove(
  entry: Pick<Transaction, 'amount' | 'currency' | 'accountAmount'>,
  fromCurrency: string | null,
  toCurrency: string,
  convertTo: (amount: number, from: string, to: string) => number,
): number | null {
  if (entry.currency === toCurrency) return null;
  if (entry.accountAmount != null && fromCurrency === toCurrency) return entry.accountAmount;
  return convertTo(entry.amount, entry.currency, toCurrency);
}

type BulkUpdateInput = {
  accountId?: string;
  date?: string;
  note?: string | null;
  categoryId?: string;
  tags?: string[];
};

/** Every tag on the selected entries, most recently used first, for "Remove tags". */
export function tagsOfSelection(
  selected: readonly (Pick<Transaction, 'tags' | 'date'> | undefined)[],
): string[] {
  return collectTagUsage(
    selected.filter((entry): entry is Pick<Transaction, 'tags' | 'date'> => !!entry),
  ).map((tag) => tag.name);
}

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
    if (transaction && (changes.addTags?.length || changes.removeTags?.length)) {
      const tags = editTags(transaction.tags, changes.addTags, changes.removeTags);
      if (!sameTags(tags, transaction.tags)) input.tags = tags;
    }
    if (Object.keys(input).length > 0) updates.push({ id, input });
  });
  return updates;
}
