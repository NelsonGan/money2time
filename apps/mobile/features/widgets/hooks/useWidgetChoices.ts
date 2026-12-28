import { useMemo } from 'react';

import { useApp } from '~/context/AppContext';
import { useIsPro } from '~/context/ProContext';
import { budgetPeriodsOn, runningBudget, shownGoals } from '~/services/widgets/planning';
import { widgetPrefsOf } from '~/services/widgets/prefs';
import { monthCycleOf } from '~/utils/financialMonth';
import { dayKeyFromDateLocal } from '~/utils/formatters';

/** What the user has for the widgets to show: with one or none of it there is nothing to choose. */
export function useWidgetChoices() {
  const { settings, accounts, periodBudgets, getTrueHourlyRateForDate } = useApp();
  const isPro = useIsPro();
  return useMemo(() => {
    const now = new Date();
    const day = { dayKey: dayKeyFromDateLocal(now), monthCycle: monthCycleOf(settings) };
    const hourlyRate = getTrueHourlyRateForDate(now.toISOString());
    // The price, goal and budget widgets are Pro.
    const budgets = isPro ? periodBudgets : [];
    return {
      /** 0 without one. */
      hourlyRate,
      hasPrices: isPro && hourlyRate > 0,
      goals: isPro ? shownGoals(accounts) : [],
      budgetPeriods: budgetPeriodsOn(budgets, day),
      /** The one of them on show. */
      budgetPeriod:
        runningBudget(budgets, { ...day, prefs: widgetPrefsOf(settings) })?.period ?? null,
    };
  }, [accounts, getTrueHourlyRateForDate, isPro, periodBudgets, settings]);
}
