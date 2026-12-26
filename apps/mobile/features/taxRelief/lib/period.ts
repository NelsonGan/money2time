import type { TaxCountryRules } from './country';

/** A tax year's first and last day (`YYYY-MM-DD`). */
export interface TaxPeriod {
  start: string;
  end: string;
}

/** The days a profile's year covers: the calendar year, unless its country says otherwise. Pure. */
export function taxPeriod(
  country: Pick<TaxCountryRules, 'period'> | null | undefined,
  year: number,
): TaxPeriod {
  return country?.period?.(year) ?? { start: `${year}-01-01`, end: `${year}-12-31` };
}

/** Whether a tax year is a calendar year, so naming the year says it all. Pure. */
export function isCalendarYear(period: TaxPeriod): boolean {
  return period.start.endsWith('-01-01') && period.end.endsWith('-12-31');
}

/** `day` moved by a number of days (`YYYY-MM-DD`). Pure. */
export function shiftDay(day: string, days: number): string {
  const [year, month, date] = day.split('-').map(Number);
  const shifted = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, (date ?? 1) + days));
  return shifted.toISOString().slice(0, 10);
}
