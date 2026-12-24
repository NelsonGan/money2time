import { dateFormat } from '~/utils/dateFormat';
import { dateOfStoredDate } from '~/utils/transactionDate';

/**
 * A day this close needs no year, even across New Year. Under half a year each
 * way, so that the two ends of a plan never leave out different years.
 */
const YEARLESS_DAYS = 180;
const MS_PER_DAY = 86_400_000;

/**
 * "2 Nov", or "2 Nov 2027" when that could be mistaken for another year's: the
 * short form the plan screens use, where the year is noise for anything close.
 */
export function formatPlanDay(dateIso: string, now: Date = new Date()): string {
  const date = dateOfStoredDate(dateIso);
  const isClose = Math.abs(date.getTime() - now.getTime()) < YEARLESS_DAYS * MS_PER_DAY;
  return dateFormat({
    day: 'numeric',
    month: 'short',
    ...(isClose ? {} : { year: 'numeric' }),
  }).format(date);
}

/** "Jun 2027": when a plan ends, where the day would say more than it helps. */
export function formatPlanMonth(dateIso: string): string {
  return dateFormat({ month: 'short', year: 'numeric' }).format(dateOfStoredDate(dateIso));
}
