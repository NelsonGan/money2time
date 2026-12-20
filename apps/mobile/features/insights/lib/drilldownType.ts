import { type CountedSpendingRow, countsAsExpenseRow, countsAsIncomeRow } from '~/utils/spending';

/**
 * Whether a row belongs on a drilldown's Income or Expense tab. A transfer
 * counted as income or as spending is listed there too, as the month's totals
 * already count it.
 */
export function matchesDrilldownType(
  transaction: CountedSpendingRow,
  type: 'income' | 'expense',
): boolean {
  return type === 'income' ? countsAsIncomeRow(transaction) : countsAsExpenseRow(transaction);
}
