import { I18n } from '~/lib/i18n';
import type { UserSettings } from '~/types';
import { dateFormat } from '~/utils/dateFormat';
import { formatCompactCurrency, formatHours } from '~/utils/formatters';
import { pluralityOf } from '~/utils/plurality';

import type { WrappedUnit } from './wrappedStats';

type Money = Pick<UserSettings, 'currencySymbol'>;

/** `12,345`, grouped the way the app writes every amount. */
export function wholeNumber(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** A whole amount of money: "RM29,289". A poster has no room for cents. */
function wholeMoney(value: number, { currencySymbol }: Money): string {
  return `${currencySymbol}${wholeNumber(value)}`;
}

/** A value in full, as the poster's figure: "RM29,289", "1,537h", "6h 24m". */
export function wholeValue(value: number, unit: WrappedUnit, settings: Money): string {
  if (unit === 'money') return wholeMoney(value, settings);
  return value >= 10
    ? `${wholeNumber(value)}${String(I18n.t('common.hour_unit'))}`
    : formatHours(value);
}

/** The same, short enough for a label: "RM850", "RM11.5K", "764h". */
export function shortValue(value: number, unit: WrappedUnit, settings: Money): string {
  return unit === 'money' && value >= 10_000
    ? formatCompactCurrency(value, settings.currencySymbol)
    : wholeValue(value, unit, settings);
}

/** Copy that counts something ("214 times"), in the plural form the number takes. */
export function counted(
  key: 'hours_of_work' | 'times' | 'days_logged' | 'days_beside' | 'streak',
  value: number,
  locale: string,
): string {
  const whole = Math.round(value);
  return I18n.t(`wrapped.${key}_${pluralityOf(whole, locale)}`, { number: wholeNumber(whole) });
}

/** "août" for "août.", but "ม.ค." as it is: its stops are part of the abbreviation. */
function withoutStop(name: string): string {
  return /\.\S+\.$/.test(name) ? name : name.replace(/\.$/, '');
}

/** A month's name by its place in the year: "August", "AUG" or "A". */
export function monthName(
  index: number,
  locale: string,
  month: 'long' | 'short' | 'narrow' = 'long',
): string {
  const name = dateFormat({ month }, locale).format(new Date(2026, index, 15));
  // Many languages write months in lower case.
  if (month !== 'long') return withoutStop(name).toLocaleUpperCase(locale);
  return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
}

/** Twelve marks under a chart: "J", "F", "M"…, or 1 to 12 where names run longer. */
export function monthMarks(locale: string): string[] {
  const names = Array.from({ length: 12 }, (_, index) => monthName(index, locale, 'narrow'));
  return names.every((name) => name.length <= 2) ? names : names.map((_, index) => `${index + 1}`);
}

/** "15 Sep" in the language's own order. */
export function dayAndMonth(date: Date, locale: string): string {
  return withoutStop(dateFormat({ day: 'numeric', month: 'short' }, locale).format(date));
}

/** The value in the unit not being told, for the small print: "1,537 hours of work", "RM29,289". */
export function otherWords(
  value: number,
  unit: WrappedUnit,
  settings: Money & Pick<UserSettings, 'locale'>,
): string {
  if (unit === 'money') return wholeMoney(value, settings);
  // Under an hour it is told in minutes, and never as none.
  return Math.round(value * 60) < 60
    ? wholeValue(Math.max(value, 1 / 60), unit, settings)
    : counted('hours_of_work', value, settings.locale);
}
