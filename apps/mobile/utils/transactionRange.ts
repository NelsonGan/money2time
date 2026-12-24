import type { TransactionWithRelations } from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';

/**
 * The ledger is sorted by local day, newest first. Times within a day can
 * be out of order after a drag, so find the two day boundaries, never an
 * individual timestamp. The returned end index is exclusive.
 */
export function transactionDayRange(
  rows: readonly Pick<TransactionWithRelations, 'date'>[],
  firstDay: string,
  lastDay: string,
) {
  function boundary(day: string, includeDay: boolean, low: number) {
    let high = rows.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      const key = dayKeyFromIsoLocal(rows[middle].date);
      if (key > day || (includeDay && key === day)) low = middle + 1;
      else high = middle;
    }
    return low;
  }

  const start = boundary(lastDay, false, 0);
  return { start, end: boundary(firstDay, true, start) };
}

/** Rows of an inclusive week, month or year from a newest-first ledger. */
export function transactionsForDays<T extends { date: string }>(
  rows: readonly T[],
  period: { start: string; end: string },
): T[] {
  const { start, end } = transactionDayRange(rows, period.start, period.end);
  return rows.slice(start, end);
}
