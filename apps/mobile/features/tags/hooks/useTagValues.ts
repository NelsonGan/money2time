import { useCallback, useMemo } from 'react';

import { useApp } from '~/context/AppContext';
import type { MapPeriod } from '~/features/places/lib/mapPeriod';
import { countsTowardSpending } from '~/features/reimbursements/lib/reimbursementMath';
import type { TransactionWithRelations } from '~/types';
import { formatAmount, formatHours, formatHoursCompact } from '~/utils/formatters';

import type { TagValueReaders } from '../lib/tagStats';

/**
 * How the tag pages read and show money, as the Spending map does: money in
 * the main currency (frozen at save for a foreign entry) or hours in time
 * mode, reimbursements counted only when the user counts them.
 */
export function useTagValues() {
  const { settings, getDisplayValueForTransaction, getTrueHourlyRateForDate } = useApp();
  const isTime = settings.displayMode === 'time';

  const valueOf = useCallback(
    (tx: TransactionWithRelations) =>
      isTime ? getDisplayValueForTransaction(tx) : (tx.reportingAmount ?? tx.amount),
    [isTime, getDisplayValueForTransaction],
  );
  const counts = useCallback(
    (tx: TransactionWithRelations) =>
      countsTowardSpending(tx, settings.reimbursementsCountAsExpense),
    [settings.reimbursementsCountAsExpense],
  );
  const hoursOf = useCallback(
    (tx: TransactionWithRelations) => {
      const rate = getTrueHourlyRateForDate(tx.date);
      return rate > 0 ? Math.abs(tx.reportingAmount ?? tx.amount) / rate : 0;
    },
    [getTrueHourlyRateForDate],
  );
  const readers = useMemo<TagValueReaders>(
    () => ({ valueOf, counts, hoursOf }),
    [counts, hoursOf, valueOf],
  );
  const formatValue = useCallback(
    (value: number) =>
      isTime ? formatHours(value, settings) : formatAmount(value, settings, { showSign: false }),
    [isTime, settings],
  );
  const formatWork = useCallback(
    (hours: number) => formatHoursCompact(hours, settings),
    [settings],
  );
  return { settings, isTime, readers, formatValue, formatWork };
}

export type TagPeriodKind = MapPeriod['kind'];
