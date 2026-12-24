import type { MonthCycleInput } from '~/types';
import { financialMonthKeyForDate, financialMonthRange } from '~/utils/financialMonth';
import { dayKeyFromDateLocal, dayKeyFromIsoLocal } from '~/utils/formatters';
import { timeOfStoredDate } from '~/utils/transactionDate';
import { transactionDayRange } from '~/utils/transactionRange';

/** The profile needs the first instant tracked and the current cycle's count. */
export function profileTransactions(
  newestFirst: readonly { date: string }[],
  monthCycle: MonthCycleInput,
  today: Date,
) {
  const month = financialMonthRange(financialMonthKeyForDate(today, monthCycle), monthCycle);
  const { start, end } = transactionDayRange(
    newestFirst,
    dayKeyFromDateLocal(month.start),
    dayKeyFromDateLocal(month.endInclusive),
  );

  // A drag can put any time at the bottom. Check the entire oldest day,
  // continuing past malformed dates until there is a usable timestamp.
  let earliestMs = Number.POSITIVE_INFINITY;
  let oldestDay: string | undefined;
  for (let i = newestFirst.length - 1; i >= 0; i -= 1) {
    const date = newestFirst[i].date;
    const day = dayKeyFromIsoLocal(date);
    if (oldestDay !== undefined && day !== oldestDay) break;
    const ms = timeOfStoredDate(date);
    if (!Number.isFinite(ms)) continue;
    oldestDay = day;
    earliestMs = Math.min(earliestMs, ms);
  }
  return { earliestMs, thisMonthCount: end - start };
}
