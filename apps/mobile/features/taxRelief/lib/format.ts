import { I18n } from '~/lib/i18n';
import { currencySymbolForCode } from '~/utils/currency';
import { dateFromDayKeyLocal, dayKeyFromIsoLocal, formatCurrency } from '~/utils/formatters';

/**
 * An amount in the profile's currency: whole when it has no cents ("RM9,000"),
 * else with them; `whole` rounds to whole units for headline figures.
 */
export function formatTaxMoney(amount: number, currency: string, whole = false): string {
  const symbol = currencySymbolForCode(currency);
  const text = formatCurrency(whole ? Math.round(amount) : amount, symbol);
  const sign = amount < 0 ? '-' : '';
  return sign + (text.endsWith('.00') ? text.slice(0, -3) : text);
}

/**
 * A date as a short local date. Takes a day key (`YYYY-MM-DD`, a deadline)
 * or a stored transaction date (an ISO instant, read in the local day it was
 * entered for, never the UTC one).
 */
export function formatTaxDate(value: string): string {
  return dateFromDayKeyLocal(dayKeyFromIsoLocal(value)).toLocaleDateString(I18n.locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * A typed amount, whichever separators the keyboard or the user used: with
 * both, the later one is the decimal point ("84,000.25", "1.234,5"); a lone
 * comma or dot with one or two digits after it is a decimal point
 * ("5000,50"), else a thousands separator ("84,000", "1.000.000"). 0 for
 * anything that is not a positive number.
 */
export function parseTaxAmount(text: string): number {
  const trimmed = text.trim().replace(/\s/g, '');
  if (!trimmed) return 0;
  const lastComma = trimmed.lastIndexOf(',');
  const lastDot = trimmed.lastIndexOf('.');
  let decimal: ',' | '.' | null = null;
  if (lastComma !== -1 && lastDot !== -1) decimal = lastComma > lastDot ? ',' : '.';
  else {
    const mark = lastComma !== -1 ? ',' : lastDot !== -1 ? '.' : null;
    if (
      mark &&
      trimmed.split(mark).length === 2 &&
      /^\d{1,2}$/.test(trimmed.split(mark)[1] ?? '')
    ) {
      decimal = mark;
    }
  }
  const grouping = decimal === ',' ? /\./g : decimal === '.' ? /,/g : /[.,]/g;
  const normalized = trimmed.replace(grouping, '').replace(',', '.');
  const value = Number(normalized);
  return Number.isFinite(value) && value > 0 ? Math.round(value * 100) / 100 : 0;
}
