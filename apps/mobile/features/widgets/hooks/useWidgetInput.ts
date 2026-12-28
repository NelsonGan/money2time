import { useCallback } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';
import { useIsPro } from '~/context/ProContext';
import { parseSavingsExclusions, type WidgetSnapshotInput } from '~/services/widgetSnapshot.shared';

/** Gathers what the widgets show from the open ledger. A new function whenever any of it changes. */
export function useWidgetInput(): () => WidgetSnapshotInput {
  const {
    settings,
    accounts,
    albums,
    budgetTemplates,
    categories,
    currentMonthWage,
    instalmentPlans,
    periodBudgets,
    rateTable,
    recurringRules,
    insightsPreferencesJson,
    getTrueHourlyRateForDate,
    getAlbumIdByTransaction,
  } = useApp();
  const { transactions, accountBalances } = useTransactions();
  const isPro = useIsPro();
  return useCallback(() => {
    const savingsExclusions = parseSavingsExclusions(insightsPreferencesJson);
    return {
      transactions,
      settings,
      isPro,
      getTrueHourlyRateForDate,
      wage: currentMonthWage,
      accounts,
      accountBalances,
      albums,
      categories,
      periodBudgets,
      budgetTemplates,
      recurringRules,
      instalmentPlans,
      rateTable,
      albumIdByTransaction: getAlbumIdByTransaction(),
      excludedSavingsIncomeCategoryIds: savingsExclusions.income,
      excludedSavingsExpenseCategoryIds: savingsExclusions.expense,
      savingsIncomeMode: savingsExclusions.incomeMode,
      savingsExpenseMode: savingsExclusions.expenseMode,
    };
  }, [
    accountBalances,
    accounts,
    albums,
    budgetTemplates,
    categories,
    currentMonthWage,
    getAlbumIdByTransaction,
    getTrueHourlyRateForDate,
    insightsPreferencesJson,
    instalmentPlans,
    isPro,
    periodBudgets,
    rateTable,
    recurringRules,
    settings,
    transactions,
  ]);
}
