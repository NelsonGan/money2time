import { I18n } from '~/lib/i18n';
import type { AlbumLocation } from '~/types';
import { type LocalFormatter, localFormatter } from '~/utils/dateFormat';
import { dayKeyFromIsoLocal } from '~/utils/formatters';

const rangeFormatterByLocale = new Map<string, LocalFormatter>();
const rangeFormatterWithYearByLocale = new Map<string, LocalFormatter>();
const monthYearFormatterByLocale = new Map<string, LocalFormatter>();

function dayLabel(dayKey: string, withYear: boolean, locale: string): string {
  const [yearRaw, monthRaw, dayRaw] = dayKey.split('-');
  const date = new Date(Number(yearRaw), Number(monthRaw) - 1, Number(dayRaw));
  if (Number.isNaN(date.getTime())) return dayKey;
  const cache = withYear ? rangeFormatterWithYearByLocale : rangeFormatterByLocale;
  let formatter = cache.get(locale);
  if (!formatter) {
    formatter = localFormatter(locale, {
      month: 'short',
      day: 'numeric',
      ...(withYear ? { year: 'numeric' } : null),
    });
    cache.set(locale, formatter);
  }
  return formatter.format(date);
}

/** "Mar 3" for a `YYYY-MM-DD` day, in the app's language. */
export function formatAlbumDay(dayKey: string, locale: string = I18n.locale ?? 'en'): string {
  return dayLabel(dayKey, false, locale);
}

/** Human-friendly "Mar 3 – Mar 9" range from two transaction date strings. */
export function formatAlbumDateRange(
  startDate: string | null,
  endDate: string | null,
  options: { locale?: string; alwaysShowYear?: boolean } = {},
): string | null {
  if (!startDate || !endDate) return null;
  const { locale = I18n.locale ?? 'en', alwaysShowYear = false } = options;
  const startKey = dayKeyFromIsoLocal(startDate);
  const endKey = dayKeyFromIsoLocal(endDate);
  const currentYear = String(new Date().getFullYear());
  const spansOtherYear = !startKey.startsWith(currentYear) || !endKey.startsWith(currentYear);
  const withYear = alwaysShowYear || spansOtherYear;
  const startLabel = dayLabel(startKey, withYear, locale);
  if (startKey === endKey) return startLabel;
  const endLabel = dayLabel(endKey, withYear, locale);
  return `${startLabel} – ${endLabel}`;
}

/**
 * Compact "Jun 2026" month + year label from a transaction date / day-key
 * string. Used for the badge on map album pins (defaults to the album's start).
 */
export function formatAlbumMonthYear(
  date: string | null,
  options: { locale?: string } = {},
): string | null {
  if (!date) return null;
  const { locale = I18n.locale ?? 'en' } = options;
  const [yearRaw, monthRaw, dayRaw] = dayKeyFromIsoLocal(date).split('-');
  const parsed = new Date(Number(yearRaw), Number(monthRaw) - 1, Number(dayRaw));
  if (Number.isNaN(parsed.getTime())) return null;
  let formatter = monthYearFormatterByLocale.get(locale);
  if (!formatter) {
    formatter = localFormatter(locale, { month: 'short', year: 'numeric' });
    monthYearFormatterByLocale.set(locale, formatter);
  }
  return formatter.format(parsed);
}

/** A located album reduced to what the map marker needs to draw it. */
export interface AlbumPin {
  albumId: string;
  name: string;
  latitude: number;
  longitude: number;
  /** Resolved cover image uri, or null to fall back to the album initial. */
  coverUri: string | null;
  /** Pre-formatted total spend (respects money/time display mode). */
  spendLabel: string;
  /** "Jun 2026" badge label (album start month/year), or null when undated. */
  monthLabel: string | null;
}

/** "Dali, Yunnan, CN": the place line an album's location reads as. */
export function placeLabel(location: AlbumLocation): string {
  return [location.placeName, location.placeAdmin, location.countryCode].filter(Boolean).join(', ');
}
