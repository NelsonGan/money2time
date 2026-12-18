import type { TransactionType } from '~/types';

/**
 * The minimum a row must expose for the spending readouts to classify it.
 *
 * Deliberately structural rather than `Transaction`: the album stat query and
 * the widget snapshot both aggregate narrower row shapes, and neither should
 * have to widen its SELECT to answer this question.
 */
export interface CountedSpendingRow {
  type: TransactionType | string;
  countsAsExpense?: boolean | null;
  countsAsIncome?: boolean | null;
}

// Only reporting reads these flags. Balances always use the original transfer.
export function countsAsIncomeRow(transaction: CountedSpendingRow): boolean {
  return (
    transaction.type === 'income' ||
    (transaction.type === 'transfer' &&
      !transaction.countsAsExpense &&
      !!transaction.countsAsIncome)
  );
}

export function countsAsExpenseRow(transaction: CountedSpendingRow): boolean {
  if (transaction.type === 'expense') return true;
  return transaction.type === 'transfer' && !!transaction.countsAsExpense;
}

export function isCountedTransfer(transaction: CountedSpendingRow): boolean {
  return (
    transaction.type === 'transfer' && !!(transaction.countsAsExpense || transaction.countsAsIncome)
  );
}

/** The fields `asSpendingRow` rewrites when it reshapes a counted transfer. */
interface ReshapableRow extends CountedSpendingRow {
  accountId?: string | null;
  fromAccountId?: string | null;
  accountName?: string | null;
  fromAccountName?: string | null;
  toAccountName?: string | null;
  toAccountId?: string | null;
  toAmount?: number | null;
}

// Attribute spending to the sending account and income to the receiving account.
// Keep the original amount/currency pair and frozen reporting value together.
export function asSpendingRow<T extends ReshapableRow>(transaction: T): T {
  if (!isCountedTransfer(transaction)) return transaction;
  if (countsAsIncomeRow(transaction)) {
    return {
      ...transaction,
      type: 'income',
      accountId: transaction.toAccountId ?? null,
      accountName: transaction.toAccountName ?? null,
      accountAmount: transaction.toAmount ?? null,
    };
  }
  return {
    ...transaction,
    type: 'expense',
    accountId: transaction.fromAccountId ?? null,
    ...(transaction.fromAccountName !== undefined
      ? { accountName: transaction.fromAccountName ?? null }
      : {}),
  };
}

/**
 * Reshapes every counted transfer in a list. Returns the original array
 * untouched when there is nothing to reshape, which is the overwhelmingly
 * common case, so no counted loans means no copy.
 */
export function toSpendingRows<T extends ReshapableRow>(transactions: T[]): T[] {
  let index = 0;
  while (index < transactions.length) {
    const transaction = transactions[index];
    if (transaction && isCountedTransfer(transaction)) break;
    index += 1;
  }
  if (index === transactions.length) return transactions;
  return transactions.map(asSpendingRow);
}
