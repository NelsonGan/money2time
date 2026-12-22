import { I18n } from '~/lib/i18n';
import type { UserSettings } from '~/types';
import { formatCompactCurrency, formatHours } from '~/utils/formatters';
import { pluralityOf } from '~/utils/plurality';

import type { RecapStats } from './recapStats';

/** `12,345`, grouped the way the app writes every amount. */
export function wholeNumber(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** A whole amount of money: "RM29,289". The recap has no room for cents. */
export function wholeMoney(value: number, settings: Pick<UserSettings, 'currencySymbol'>): string {
  return `${settings.currencySymbol}${wholeNumber(value)}`;
}

/**
 * A value in the recap's unit, short enough for a ball or a pill: "764h",
 * "6h 24m", "RM850", "RM11.5K".
 */
export function recapValue(
  value: number,
  unit: RecapStats['unit'],
  settings: Pick<UserSettings, 'currencySymbol'>,
): string {
  if (unit === 'hours') {
    return value >= 10
      ? `${wholeNumber(value)}${String(I18n.t('common.hour_unit'))}`
      : formatHours(value);
  }
  return value >= 10_000
    ? formatCompactCurrency(value, settings.currencySymbol)
    : wholeMoney(value, settings);
}

/** The words under a number ("hours of work", "days logged"), in the form it takes. */
export function countedLabel(
  key: 'total_unit' | 'card_entries' | 'card_days' | 'card_streak',
  value: number,
  locale: string,
): string {
  return I18n.t(`recap.${key}_${pluralityOf(Math.round(value), locale)}`);
}

const formatters = new Map<string, Intl.DateTimeFormat>();

function dateFormatter(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options);
    formatters.set(key, formatter);
  }
  return formatter;
}

/** A month's name by its place in the year: "August", "Aug" or "A". */
export function monthName(
  index: number,
  locale: string,
  month: 'long' | 'short' | 'narrow' = 'long',
): string {
  const name = dateFormatter(locale, { month }).format(new Date(2026, index, 15));
  // Many languages write months in lower case; here the name starts a line.
  return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
}

/**
 * Twelve marks for a dial: "J", "F", "M"… A language without names that short
 * gets 1 to 12, which are also the hours the months sit at.
 */
export function monthMarks(locale: string): string[] {
  const names = Array.from({ length: 12 }, (_, index) => monthName(index, locale, 'narrow'));
  return names.every((name) => name.length <= 2) ? names : names.map((_, index) => `${index + 1}`);
}

/** "25 October" in the language's own order. */
export function dayAndMonth(date: Date, locale: string): string {
  return dateFormatter(locale, { day: 'numeric', month: 'long' }).format(date);
}
