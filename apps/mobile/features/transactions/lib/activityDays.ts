import { countsTowardSpending } from '~/features/reimbursements/lib/reimbursementMath';
import type { TransactionWithRelations } from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';
import { countsAsExpenseRow, countsAsIncomeRow } from '~/utils/spending';

export interface ActivityDay {
  kind: 'day';
  id: string;
  dayKey: string;
  transactions: TransactionWithRelations[];
}

/** Keep the first occurrence of each day, even in lists with a custom order. */
export function groupActivityDays(
  transactions: readonly TransactionWithRelations[],
): ActivityDay[] {
  const days = new Map<string, ActivityDay>();
  for (const transaction of transactions) {
    const dayKey = dayKeyFromIsoLocal(transaction.date);
    let day = days.get(dayKey);
    if (!day) {
      day = { kind: 'day', id: `day-${dayKey}`, dayKey, transactions: [] };
      days.set(dayKey, day);
    }
    day.transactions.push(transaction);
  }
  return [...days.values()];
}

export interface DaySubtotalOptions {
  isTimeMode: boolean;
  getDisplayValueForTransaction: (transaction: TransactionWithRelations) => number;
  reimbursementsCountAsExpense: boolean;
  subtotalCurrencyCode?: string | null;
  subtotalAccountId?: string | null;
  subtotalShareOf?: (transaction: TransactionWithRelations) => number;
  subtotalNet?: {
    of: (transaction: TransactionWithRelations) => number;
    positiveLabel: string;
    negativeLabel: string;
  };
}

/** A virtualized list only needs totals for days with a mounted header. */
export function daySubtotals(
  transactions: readonly TransactionWithRelations[],
  options: DaySubtotalOptions,
) {
  const { subtotalNet, subtotalAccountId, subtotalShareOf } = options;
  let incomeSubtotal = 0;
  let expenseSubtotal = 0;
  let netSubtotal = 0;
  for (const tx of transactions) {
    if (subtotalNet) {
      netSubtotal += subtotalNet.of(tx);
      continue;
    }
    const income = countsAsIncomeRow(tx);
    if (!income && !countsAsExpenseRow(tx)) continue;
    if (
      tx.type === 'transfer' &&
      subtotalAccountId != null &&
      (income ? tx.toAccountId : tx.fromAccountId) !== subtotalAccountId
    )
      continue;
    if (!countsTowardSpending(tx, options.reimbursementsCountAsExpense)) continue;
    const value =
      (options.isTimeMode
        ? options.getDisplayValueForTransaction(tx)
        : options.subtotalCurrencyCode
          ? income && tx.type === 'transfer'
            ? (tx.toAmount ?? tx.amount)
            : (tx.accountAmount ?? tx.amount)
          : (tx.reportingAmount ?? tx.amount)) * (subtotalShareOf ? subtotalShareOf(tx) : 1);
    if (income) incomeSubtotal += value;
    else expenseSubtotal += value;
  }
  return { incomeSubtotal, expenseSubtotal, netSubtotal: subtotalNet ? netSubtotal : undefined };
}
