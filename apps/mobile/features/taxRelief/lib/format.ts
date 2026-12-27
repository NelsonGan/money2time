import { I18n } from '~/lib/i18n';
import { currencySymbolForCode } from '~/utils/currency';
import { dateFromDayKeyLocal, dayKeyFromIsoLocal, formatCurrency } from '~/utils/formatters';
import { type Filled, parseTypedAmount, parseTypedPercent } from '~/utils/typedAmount';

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

/** A share as a percentage ("19%", "13.15%"), to two decimals at most. */
export function formatTaxPercent(share: number): string {
  return `${(Math.round(share * 10_000) / 100).toLocaleString(I18n.locale)}%`;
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

/** A typed percentage, by the same rule as {@link parseTaxAmount}; "1,025" is a little over one. */
export function parseTaxPercent(text: string, filled?: Filled | null): number {
  const typed = text.trim() ? parseTypedPercent(text, filled) : 0;
  return Math.max(0, typed ?? filled?.value ?? 0);
}

/**
 * A typed amount to the cent, 0 when it is empty or not above zero. What is
 * not one amount changes nothing: it is what the field was filled with.
 */
export function parseTaxAmount(text: string, currency: string, filled?: Filled | null): number {
  const typed = text.trim() ? parseTypedAmount(text, currency, filled) : 0;
  if (typed === null) return filled?.value ?? 0;
  return typed > 0 ? (typed === filled?.value ? typed : Math.round(typed * 100) / 100) : 0;
}

/**
 * Whether an answer needs a row to itself: too long for half of one, or with a
 * word that would break there. Thai, Chinese and Japanese break without spaces. Pure.
 */
export function needsRow(label: string): boolean {
  const width = [...label].reduce(
    (total, char) => total + ((char.codePointAt(0) ?? 0) >= 0x2e80 ? 2 : 1),
    0,
  );
  const words = label.split(/[\s/-]+/).filter((word) => !/[\u0e00-\u0e7f\u2e80-\u9fff]/.test(word));
  return width > 32 || words.some((word) => word.length > 12);
}
