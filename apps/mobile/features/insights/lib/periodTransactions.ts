import { countsTowardSpending } from '~/features/reimbursements/lib/reimbursementMath';
import type { DateRange, TransactionWithRelations } from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';
import { asSpendingRow } from '~/utils/spending';
import { transactionDayRange } from '~/utils/transactionRange';

/** Insights periods cover whole local days. Scope spending only inside the page. */
export function periodTransactions(
  newestFirst: readonly TransactionWithRelations[],
  range: DateRange,
  accountIds: ReadonlySet<string>,
  reimbursementsCountAsExpense: boolean,
): TransactionWithRelations[] {
  const { start, end } = transactionDayRange(
    newestFirst,
    dayKeyFromIsoLocal(range.start),
    dayKeyFromIsoLocal(range.end),
  );
  const rows: TransactionWithRelations[] = [];
  for (let index = start; index < end; index += 1) {
    // Counted transfers belong to the funding or receiving account.
    const transaction = asSpendingRow(newestFirst[index]);
    if (transaction.type === 'transfer') continue;
    if (!countsTowardSpending(transaction, reimbursementsCountAsExpense)) continue;
    if (accountIds.size && (!transaction.accountId || !accountIds.has(transaction.accountId))) {
      continue;
    }
    rows.push(transaction);
  }
  return rows;
}
