import { useCallback } from 'react';

import { useApp } from '~/context/AppContext';
import { resolveRate } from '~/utils/currency';
import { formatAmount } from '~/utils/formatters';

/**
 * Writes an amount in any currency. The wage is in the user's own, so shown as
 * hours it is brought to that first, and one with no rate stays money.
 */
export function useInvestmentMoney(): {
  /** `compact` is short, for a chart: RM64.6K. */
  money: (amount: number, currency: string, showSign?: boolean, compact?: boolean) => string;
  /** Amounts read as hours, where the same worth in two currencies is the same. */
  inHours: boolean;
} {
  const { settings, currentMonthWage, rateTable } = useApp();
  const trueHourlyRate = currentMonthWage?.trueHourlyRate ?? 0;
  const inHours = settings.displayMode === 'time' && trueHourlyRate > 0;
  const money = useCallback(
    (amount: number, currency: string, showSign = false, compact = false) => {
      const rate = inHours ? resolveRate(currency, settings.currencyCode, rateTable) : null;
      return rate === null
        ? formatAmount(
            amount,
            { ...settings, displayMode: 'money' },
            { showSign, compact, currencyCode: currency },
          )
        : formatAmount(amount * rate, settings, { showSign, compact, trueHourlyRate });
    },
    [inHours, rateTable, settings, trueHourlyRate],
  );
  return { money, inHours };
}
