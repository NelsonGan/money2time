import { I18n } from '~/lib/i18n';
import type { UserSettings } from '~/types';
import { MASKED_AMOUNT } from '~/utils/amountMask';
import { dateFormat } from '~/utils/dateFormat';
import {
  amountToHoursByRate,
  dateFromDayKeyLocal,
  formatCompactCurrency,
  formatCompactNumber,
  formatCurrency,
  formatHours,
  normalizeMoneyAmount,
} from '~/utils/formatters';
import { addDaysToDayKey } from '~/utils/recurringRules';

/** Past this a figure no longer fits a small widget, and is shortened. */
const LONGEST_EXACT_AMOUNT = 1_000_000;

/** How the widgets write the user's money: in a currency, or as dots when it is hidden. */
export interface MoneyStyle {
  symbol: string;
  isHidden: boolean;
}

/**
 * A widget's own figure: "RM1,284", not "RM1.3K", since it is the one number
 * the widget is for. Cents show on small amounts, or everywhere with `cents`
 * (a bill's exact price).
 */
export function figureMoney(
  amount: number,
  { symbol, isHidden }: MoneyStyle,
  cents = false,
): string {
  if (isHidden) return MASKED_AMOUNT;
  const value = normalizeMoneyAmount(Math.abs(amount));
  const shown = cents || value < 100 ? value : Math.round(value);
  if (shown >= LONGEST_EXACT_AMOUNT) return formatCompactCurrency(shown, symbol);
  const exact = formatCurrency(shown, symbol);
  return Number.isInteger(shown) ? exact.slice(0, -3) : exact;
}

/** The same with a minus for what was spent beyond an income. */
export function signedMoney(amount: number, money: MoneyStyle): string {
  return `${amount < 0 && !money.isHidden ? '−' : ''}${figureMoney(amount, money)}`;
}

/** Over a bar or in a day's cell: "42", "1.2K", or nothing. */
export function shortAmount(amount: number, { isHidden }: MoneyStyle): string {
  return amount > 0 && !isHidden ? formatCompactNumber(amount) : '';
}

const decimalFormats = new Map<string, Intl.NumberFormat>();

/** "10.7", or "10,7". Its formatter is kept: making one takes about 3 ms on Android. */
export function oneDecimal(value: number, locale: string): string {
  let format = decimalFormats.get(locale);
  if (!format) {
    format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
    decimalFormats.set(locale, format);
  }
  return format.format(value);
}

/** "85h 36m", or '' without an hourly value to count with. */
export function hoursOf(amount: number, hourlyRate: number, settings: UserSettings): string {
  return hourlyRate > 0 ? formatHours(amountToHoursByRate(amount, hourlyRate), settings) : '';
}

/** A month or weekday name at the start of its own line: some languages write them small. */
function capitalized(text: string, locale: string): string {
  const [first = ''] = Array.from(text);
  return first.toLocaleUpperCase(locale) + text.slice(first.length);
}

/** The month a financial month starts in, inside a phrase ("RM66 less than Nov"). */
export function monthInPhrase(
  monthKey: string,
  locale: string,
  width: 'long' | 'short' = 'long',
): string {
  return dateFormat({ month: width }, locale).format(dateFromDayKeyLocal(`${monthKey}-01`));
}

/** The same on a line of its own: "December". */
export function monthName(
  monthKey: string,
  locale: string,
  width: 'long' | 'short' = 'long',
): string {
  return capitalized(monthInPhrase(monthKey, locale, width), locale);
}

/** A letter or two over a day. Filipino has no shorter form than "Lun", so its first is taken. */
export function weekdayLetter(dayKey: string, locale: string): string {
  const name = dateFormat({ weekday: 'narrow' }, locale).format(dateFromDayKeyLocal(dayKey));
  const letters = Array.from(name);
  return letters.length > 2 ? letters[0]! : name;
}

/** When a coming day is: "Today", "Tomorrow", "Sat 26" within the week, then "6 Jan". */
export function dayAhead(dayKey: string, todayKey: string, locale: string): string {
  if (dayKey <= todayKey) return I18n.t('common.today');
  if (dayKey === addDaysToDayKey(todayKey, 1)) return I18n.t('recurring.due_tomorrow');
  const date = dateFromDayKeyLocal(dayKey);
  const options: Intl.DateTimeFormatOptions =
    dayKey <= addDaysToDayKey(todayKey, 6)
      ? { weekday: 'short', day: 'numeric' }
      : { day: 'numeric', month: 'short' };
  return capitalized(dateFormat(options, locale).format(date), locale);
}

/** French and Portuguese say one until two: "1,5 jour". */
const SINGULAR_BELOW_TWO = new Set(['fr', 'pt']);

/** The `_one` or `_other` form of a counted phrase. */
export function counted(
  key: string,
  count: number,
  locale: string,
  params: Record<string, unknown> = {},
): string {
  const isOne = SINGULAR_BELOW_TWO.has(locale.slice(0, 2)) ? count < 2 : count === 1;
  return I18n.t(`${key}_${isOne ? 'one' : 'other'}`, { count, ...params });
}
