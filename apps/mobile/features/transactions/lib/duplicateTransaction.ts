import { isBillPaymentEntry } from '~/features/albums/lib/albumBillSides';
import type { CreateTransactionInput } from '~/lib/repositories/transactionsRepository';
import type { Transaction, TransactionWithRelations } from '~/types';

import { type TransferFeeDraft, transferFeeDraftOf, type TransferFeeIndex } from './transferFee';

/**
 * A balance adjustment is a reconciliation of one account at one moment, and a
 * shared-album group bill or its part-payment entry belongs to its group (so a
 * copy on another date would create an orphaned unsplit expense with a residual
 * or share amount). Everything else duplicates cleanly.
 */
export function canDuplicateTransaction(
  transaction: Pick<Transaction, 'type'> & Partial<Pick<Transaction, 'id' | 'albumGroupId'>>,
): boolean {
  if (transaction.type === 'balance_adjustment') return false;
  if (transaction.albumGroupId) return false;
  if (transaction.id && isBillPaymentEntry(transaction.id)) return false;
  return true;
}

/** The selected rows that are worth duplicating, in their listed order. */
export function selectDuplicableTransactions<T extends TransactionWithRelations>(
  transactions: T[],
  selectedIds: string[],
): T[] {
  if (selectedIds.length === 0) return [];
  const selected = new Set(selectedIds);
  return transactions.filter((tx) => selected.has(tx.id) && canDuplicateTransaction(tx));
}

/**
 * The input for a copy of `transaction` on the day `dayKey`.
 *
 * Three groups of fields are deliberately dropped rather than copied:
 * - the frozen FX snapshot (`reportingCurrency`/`reportingAmount`/`fxRate`) and
 *   `accountAmount`, so `createTransaction` takes a fresh one at write time,
 *   exactly as it would for the same amount typed in by hand today;
 * - the reimbursement settlement links, which point at one specific refund;
 * - `receiptUri`, since a receipt is proof of a single purchase.
 */
export function buildDuplicateInput(
  transaction: Transaction,
  dayKey: string,
): CreateTransactionInput {
  return {
    type: transaction.type,
    amount: transaction.amount,
    currency: transaction.currency,
    toAmount: transaction.toAmount ?? null,
    // The picked day, with no time, as for any past day picked in the editor.
    date: dayKey,
    accountId: transaction.accountId ?? null,
    fromAccountId: transaction.fromAccountId ?? null,
    toAccountId: transaction.toAccountId ?? null,
    categoryId: transaction.categoryId ?? null,
    note: transaction.note ?? null,
    details: transaction.details ?? null,
    sentiment: transaction.sentiment,
    reimbursable: transaction.reimbursable ?? false,
    countsAsExpense: transaction.countsAsExpense ?? false,
    // Shared ledgers: the copy is still that person's entry; whoever made the
    // copy is stamped as having added it.
    memberId: transaction.memberId ?? null,
    // The same purchase again is usually at the same place; the
    // repository drops a half location.
    ...(typeof transaction.latitude === 'number' && typeof transaction.longitude === 'number'
      ? {
          latitude: transaction.latitude,
          longitude: transaction.longitude,
          placeName: transaction.placeName,
          placeAddress: transaction.placeAddress,
          placeId: transaction.placeId,
          placeCategory: transaction.placeCategory,
        }
      : {}),
  };
}

/**
 * The copies to write for `transactions`, each with the fee its copy carries.
 * A transfer's copy carries a copy of its fee. A fee picked with its own
 * transfer comes with that copy, so it is not copied a second time; one picked
 * alone is copied as the plain expense it is (`buildDuplicateInput` drops the
 * link).
 */
export function planDuplicates<T extends Transaction>(
  transactions: readonly T[],
  transferFees: TransferFeeIndex,
): { transaction: T; transferFee: TransferFeeDraft | null }[] {
  const copiedIds = new Set(transactions.map((transaction) => transaction.id));
  return transactions
    .filter((transaction) => {
      const transferId = transferFees.byFeeId.get(transaction.id)?.transferId;
      return !transferId || !copiedIds.has(transferId);
    })
    .map((transaction) => {
      const fee =
        transaction.type === 'transfer' ? transferFees.byTransferId.get(transaction.id) : null;
      return { transaction, transferFee: fee ? transferFeeDraftOf(transaction, fee) : null };
    });
}
