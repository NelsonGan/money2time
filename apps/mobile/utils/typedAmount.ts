import { getLocales } from 'expo-localization';

import { parseNumber } from './moneyText';

/** How numbers are written where the text comes from, for what the text alone cannot tell. */
export interface NumberFormat {
  decimalMark?: string;
  /** "1 200" with an ordinary space, as in French or Polish. */
  groupsWithSpaces?: boolean;
}

function formatOf(decimalMark?: string | null, groupMark?: string | null): NumberFormat {
  return {
    decimalMark: decimalMark ?? undefined,
    groupsWithSpaces: !!groupMark && /^\s$/.test(groupMark),
  };
}

/** The phone's own format, which its keyboards type in. */
export function deviceNumberFormat(): NumberFormat {
  const locale = getLocales()[0];
  return formatOf(locale?.decimalSeparator, locale?.digitGroupingSeparator);
}

/** A language's format, which speech recognition in that language writes. */
export function languageNumberFormat(locale: string): NumberFormat {
  const sample = new Intl.NumberFormat(locale).format(12345.5);
  const [, groupMark, decimalMark] = sample.match(/^12(\D?)345(\D)5$/) ?? [];
  return formatOf(decimalMark, groupMark);
}

const ONE_AMOUNT =
  /^-?(?:\d+[.,]?\d*|[.,]\d+|\d{1,3}(?:,\d{2,3})*,\d{3}(?:\.\d*)?|\d{1,3}(?:\.\d{3})+(?:,\d*)?)$/;

/**
 * The money typed into an amount field, by the rule of {@link parseNumber}, or
 * null when the text is not one amount. Text the field itself put there for
 * `saved` reads as that value, whatever its decimals.
 */
export function parseTypedAmount(
  text: string,
  currency: string,
  saved?: number | null,
): number | null {
  if (saved != null && text === String(saved)) return saved;
  const clean = text.replace(/[\s'’]/g, '');
  if (!ONE_AMOUNT.test(clean)) return null;
  const value = parseNumber(clean, { currency, decimalMark: deviceNumberFormat().decimalMark });
  return value !== null && clean.startsWith('-') ? -value : value;
}
