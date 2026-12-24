import type { TransactionWithRelations } from '~/types';

/**
 * An amount the user typed into search, reduced to the digits the list would
 * show: `whole` is the integer part without grouping, `fraction` is whatever
 * followed the decimal point (possibly empty, as in "12."), or null when no
 * decimal point was typed.
 */
export type AmountQuery = { whole: string; fraction: string | null };

// What a user might type around a number: a currency sign or a short code
// ("RM", "USD", "S$"), spaces (including the narrow no-break space some
// locales group with) and a leading sign. A run of more than three letters is
// a word, so "7-eleven" or "12 apples" stay text.
const NON_NUMERIC_EDGES =
  /^[^A-Za-z\d.,]*[A-Za-z]{0,3}[^A-Za-z\d.,]*|[^A-Za-z\d.,]*[A-Za-z]{0,3}[^A-Za-z\d.,]*$/g;

/**
 * Reads a search query as an amount, or returns null when it is not one (so
 * "coffee" or "7-eleven" keep searching text only).
 *
 * The list always renders money as `1,234.50`, but a user in a comma-decimal
 * locale will type `12,50`, so a comma is read as the decimal point when it is
 * the only separator and is followed by one or two digits. A comma followed by
 * three digits is grouping, as it is in the rendered amount.
 */
export function parseAmountQuery(query: string): AmountQuery | null {
  const trimmed = query.trim().replace(NON_NUMERIC_EDGES, '');
  if (!/^[\d.,]+$/.test(trimmed) || !/\d/.test(trimmed)) return null;

  let normalized = trimmed;
  const lastDot = normalized.lastIndexOf('.');
  const lastComma = normalized.lastIndexOf(',');
  if (lastDot === -1 && lastComma !== -1 && /,\d{0,2}$/.test(normalized)) {
    // "12,5" / "12,50" / "12," typed as a decimal comma.
    const commaCount = normalized.split(',').length - 1;
    if (commaCount !== 1) return null;
    normalized = normalized.replace(',', '.');
  } else if (lastComma > lastDot && lastDot !== -1) {
    // "1.234,50": dots group, the trailing comma is the decimal point.
    normalized = normalized.replace(/\./g, '').replace(',', '.');
  } else if (lastComma === -1 && /^[1-9]\d{0,2}(\.\d{3})+$/.test(normalized)) {
    // "1.234" / "1.234.567": dot grouping. Three decimals is never an amount.
    normalized = normalized.replace(/\./g, '');
  } else {
    normalized = normalized.replace(/,/g, '');
  }

  const parts = normalized.split('.');
  if (parts.length > 2) return null;
  const whole = parts[0].replace(/^0+(?=\d)/, '');
  const fraction = parts.length === 2 ? parts[1] : null;
  if (whole === '' && (fraction === null || fraction === '')) return null;
  if (fraction !== null && fraction.length > 2) return null;
  return { whole: whole === '' ? '0' : whole, fraction };
}

/**
 * Match the integer part and any cents typed so far. Only format candidates
 * near that integer: a value just below it can round up, e.g. 11.999 to 12.00.
 * Keeping toFixed as the final check matches the list even at half cents.
 */
export function amountMatcher(query: AmountQuery) {
  const whole = Number(query.whole);
  const prefix = `${query.whole}.${query.fraction ?? ''}`;
  const matches = (value: number) => {
    const magnitude = Math.abs(value);
    return Math.abs(magnitude - whole) <= 1 && magnitude.toFixed(2).startsWith(prefix);
  };
  return (tx: TransactionWithRelations) =>
    matches(tx.amount) ||
    // Only foreign expenses and income show a second amount beneath the first.
    ((tx.type === 'expense' || tx.type === 'income') &&
      tx.reportingAmount != null &&
      tx.reportingCurrency != null &&
      tx.reportingCurrency !== tx.currency &&
      matches(tx.reportingAmount));
}
