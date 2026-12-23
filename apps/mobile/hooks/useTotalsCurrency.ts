import { useMemo } from 'react';

import { useApp } from '~/context/AppContext';
import { resolveTotalsCurrency, totalsCurrencies } from '~/utils/currency';

/** The currency the totals on Accounts and Investments show in. */
export function useTotalsCurrency(): {
  /** What to add totals up in. Hours are worked out from the main currency, so that one then. */
  currency: string;
  /** The user's choice, for its setting, and what they can choose. */
  picked: string;
  options: string[];
} {
  const { settings, accounts, fxCurrencies, rateTable, currentMonthWage } = useApp();
  const { currencyCode, displayMode, totalsCurrency } = settings;
  const inHours = displayMode === 'time' && (currentMonthWage?.trueHourlyRate ?? 0) > 0;
  return useMemo(() => {
    const options = totalsCurrencies(currencyCode, fxCurrencies, accounts, rateTable);
    const picked = resolveTotalsCurrency(totalsCurrency, currencyCode, options);
    return { currency: inHours ? currencyCode : picked, picked, options };
  }, [accounts, currencyCode, fxCurrencies, inHours, rateTable, totalsCurrency]);
}
