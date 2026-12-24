import { countsTowardSpending } from '~/features/reimbursements/lib/reimbursementMath';
import type {
  BudgetSummary,
  Category,
  PeriodBudget,
  RateTable,
  TransactionWithRelations,
} from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';
import { asSpendingRow } from '~/utils/spending';
import { transactionDayRange } from '~/utils/transactionRange';

import {
  type BudgetMonthPage,
  buildBudgetMonthPage,
  buildBudgetSummary,
  computeBudgetPagerMonths,
} from './budgetMath';
import { type BudgetPeriodClock, type BudgetPeriodRange, budgetPeriodRange } from './budgetPeriods';

/** A pager over the newest-first ledger. Only mounted pages need rings and totals. */
export function createBudgetPager({
  transactions,
  budgets,
  clock,
  categories,
  rateTable,
  albumIdOf,
  reimbursementsCountAsExpense,
}: {
  transactions: TransactionWithRelations[];
  budgets: PeriodBudget[];
  clock: BudgetPeriodClock;
  categories: Category[];
  rateTable: RateTable;
  albumIdOf: (id: string) => string | null;
  reimbursementsCountAsExpense: boolean;
}) {
  const { monthCycle } = clock;
  // The pager only needs the oldest live expense to set its lower bound.
  let index = transactions.length - 1;
  while (index >= 0 && (transactions[index].type !== 'expense' || transactions[index].deletedAt))
    index -= 1;
  const months = computeBudgetPagerMonths({
    budgets,
    clock,
    transactions: index < 0 ? [] : [transactions[index]],
  });

  function expensesInRange(range: BudgetPeriodRange) {
    const { start, end } = transactionDayRange(transactions, range.start, range.end);
    const rows: TransactionWithRelations[] = [];
    // Keep the previous day-bucket order for totals and drilldowns: oldest
    // day first, with manual positions on each day in ledger order.
    let afterDay = end;
    while (afterDay > start) {
      let first = afterDay - 1;
      const day = dayKeyFromIsoLocal(transactions[first].date);
      while (first > start && dayKeyFromIsoLocal(transactions[first - 1].date) === day) first -= 1;
      for (let i = first; i < afterDay; i += 1) {
        const row = asSpendingRow(transactions[i]);
        if (
          !row.deletedAt &&
          row.type === 'expense' &&
          countsTowardSpending(row, reimbursementsCountAsExpense)
        )
          rows.push(row);
      }
      afterDay = first;
    }
    return rows;
  }

  const pages = new Map<string, BudgetMonthPage>();
  function pageForMonth(monthKey: string) {
    let page = pages.get(monthKey);
    if (!page) {
      page = buildBudgetMonthPage({ monthKey, budgets, clock });
      pages.set(monthKey, page);
    }
    return page;
  }

  // A week can appear on two pages and a year on twelve.
  const summaries = new Map<PeriodBudget, { summary: BudgetSummary; range: BudgetPeriodRange }>();
  function summaryFor(budget: PeriodBudget) {
    const cached = summaries.get(budget);
    if (cached) return cached;
    const range = budgetPeriodRange(budget.period, budget.periodKey, monthCycle);
    const summary = buildBudgetSummary({
      budget,
      transactions: expensesInRange(range),
      categories,
      monthCycle,
      rateTable,
      albumIdOf,
    });
    if (!summary) return undefined;
    const result = { summary, range };
    summaries.set(budget, result);
    return result;
  }
  return { months, pageForMonth, summaryFor, expensesInRange };
}
