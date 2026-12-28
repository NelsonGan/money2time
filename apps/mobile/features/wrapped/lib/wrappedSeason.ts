import type { ReviewPeriod } from '~/features/review/lib/reviewPeriods';
import { dayKeyFromDateLocal } from '~/utils/formatters';

/**
 * Wrapped is a seasonal event: it opens on 15 December, when the year
 * is nearly told, and closes after 31 January, so everyone who opens the app
 * over the holidays still finds it.
 */
const OPENS_ON_DECEMBER = 15;

/** The year whose Wrapped is on at `today`, or null outside the season. */
export function wrappedYearOn(today: Date): number | null {
  if (today.getMonth() === 11 && today.getDate() >= OPENS_ON_DECEMBER) return today.getFullYear();
  if (today.getMonth() === 0) return today.getFullYear() - 1;
  return null;
}

/**
 * The days Wrapped covers: the calendar year, as in Review's Year zoom, cut
 * at today while it is still running, so an entry dated ahead is not told as
 * if it had happened.
 */
export function wrappedPeriod(year: number, today: Date): ReviewPeriod {
  const lastDay = `${year}-12-31`;
  const todayKey = dayKeyFromDateLocal(today);
  return {
    zoom: 'year',
    key: `year:${year}`,
    start: `${year}-01-01`,
    end: todayKey < lastDay ? todayKey : lastDay,
  };
}
