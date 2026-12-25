import { I18n } from '~/lib/i18n';
import { currencySymbolForCode } from '~/utils/currency';
import { dateFromDayKeyLocal, dayKeyFromIsoLocal, formatCurrency } from '~/utils/formatters';
import { parseTypedAmount } from '~/utils/typedAmount';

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

/** A typed amount to the cent, or `saved` while its text is untouched; 0 for anything that is not a positive one. */
export function parseTaxAmount(text: string, currency: string, saved?: number): number {
  const value = parseTypedAmount(text, currency, saved) ?? 0;
  return value > 0 ? (value === saved ? value : Math.round(value * 100) / 100) : 0;
}
