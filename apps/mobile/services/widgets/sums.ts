import { albumLineId } from '~/features/albums/lib/albumLines';
import type { SavingsIncludePredicate } from '~/features/insights/insightsFilterModes';
import type { Category, MonthCycleInput, TransactionWithRelations } from '~/types';
import { financialMonthKeyForIso } from '~/utils/financialMonth';
import { dayKeyFromIsoLocal, normalizeMoneyAmount } from '~/utils/formatters';

/** The line an expense without a category or album counts under. */
const NO_CATEGORY = '';

/** What every widget reads, added up in one pass over the rows. */
export interface WidgetSums {
  /** Spent on a day (`YYYY-MM-DD`). */
  expenseOn: (dayKey: string) => number;
  incomeOn: (dayKey: string) => number;
  /** Days with anything spent, unordered. */
  expenseDays: () => IterableIterator<[string, number]>;
  expenseIn: (monthKey: string) => number;
  incomeIn: (monthKey: string) => number;
  /** The same through the Savings rate's own category filter. */
  savingsExpenseIn: (monthKey: string) => number;
  savingsIncomeIn: (monthKey: string) => number;
  /** A month's spending by line: a root category, or the album an entry is in. */
  linesIn: (monthKey: string) => ReadonlyMap<string, number>;
  /** How often each root category was spent in lately, for Quick Add. */
  categoryUses: ReadonlyMap<string, number>;
}

/**
 * Widget totals are always stated in the reporting currency, so every sum has to
 * read the frozen `reportingAmount` snapshot rather than the entered `amount`.
 * Summing `amount` mixes currencies (a ¥82,935 hotel counted as RM82,935), which
 * is what made the widget's month total disagree with the app's. Legacy rows and
 * same-currency rows have no snapshot and fall back to `amount`. Mirrors
 * `buildBudgetSummary` and the calendar/insights aggregations.
 */
function reportingValue(transaction: TransactionWithRelations): number {
  return transaction.reportingAmount ?? transaction.amount;
}

export function sumWidgetRows({
  rows,
  monthCycle,
  categories,
  includeInSavings,
  albumIdByTransaction,
  usedSince,
}: {
  /** Live spending rows: reimbursements and counted transfers already settled. */
  rows: readonly TransactionWithRelations[];
  monthCycle: MonthCycleInput;
  categories: readonly Pick<Category, 'id' | 'parentId'>[];
  includeInSavings: SavingsIncludePredicate;
  albumIdByTransaction?: ReadonlyMap<string, string>;
  /** The first day `categoryUses` counts. */
  usedSince: string;
}): WidgetSums {
  const rootOf = new Map(categories.map(({ id, parentId }) => [id, parentId ?? id]));
  // A day's month is worked out once, however many rows it has.
  const monthOfDay = new Map<string, string>();
  const totals = {
    expenseDay: new Map<string, number>(),
    incomeDay: new Map<string, number>(),
    expenseMonth: new Map<string, number>(),
    incomeMonth: new Map<string, number>(),
    savingsExpense: new Map<string, number>(),
    savingsIncome: new Map<string, number>(),
  };
  const lines = new Map<string, Map<string, number>>();
  const categoryUses = new Map<string, number>();
  const add = (map: Map<string, number>, key: string, value: number) =>
    map.set(key, (map.get(key) ?? 0) + value);

  for (const row of rows) {
    if (row.type !== 'income' && row.type !== 'expense') continue;
    const value = reportingValue(row);
    const day = dayKeyFromIsoLocal(row.date);
    let month = monthOfDay.get(day);
    if (month === undefined) {
      month = financialMonthKeyForIso(row.date, monthCycle);
      monthOfDay.set(day, month);
    }
    const isExpense = row.type === 'expense';
    add(isExpense ? totals.expenseDay : totals.incomeDay, day, value);
    add(isExpense ? totals.expenseMonth : totals.incomeMonth, month, value);
    if (includeInSavings(row)) {
      add(isExpense ? totals.savingsExpense : totals.savingsIncome, month, value);
    }
    if (isExpense) {
      const albumId = albumIdByTransaction?.get(row.id);
      const category = (row.categoryId && rootOf.get(row.categoryId)) || NO_CATEGORY;
      const line = albumId ? albumLineId(albumId) : category;
      if (day >= usedSince) add(categoryUses, category, 1);
      let monthLines = lines.get(month);
      if (!monthLines) lines.set(month, (monthLines = new Map()));
      add(monthLines, line, value);
    }
  }

  const reader = (map: Map<string, number>) => (key: string) =>
    normalizeMoneyAmount(map.get(key) ?? 0);
  return {
    expenseOn: reader(totals.expenseDay),
    incomeOn: reader(totals.incomeDay),
    expenseDays: () => totals.expenseDay.entries(),
    expenseIn: reader(totals.expenseMonth),
    incomeIn: reader(totals.incomeMonth),
    savingsExpenseIn: reader(totals.savingsExpense),
    savingsIncomeIn: reader(totals.savingsIncome),
    linesIn: (monthKey) => lines.get(monthKey) ?? new Map(),
    categoryUses,
  };
}
