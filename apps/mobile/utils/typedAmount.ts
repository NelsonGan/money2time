import { getLocales } from 'expo-localization';

import { formatFxRate } from './currency';
import { minorUnitDigits, parseNumber, type ParseNumberOptions } from './moneyText';

/** How numbers are written where the text comes from, for what the text alone cannot tell. */
export interface NumberFormat {
  decimalMark?: string;
  /** "1 200" with an ordinary space, as in French or Polish. */
  groupsWithSpaces?: boolean;
}

function formatOf(decimalMark?: string | null, groupMark?: string | null): NumberFormat {
  return {
    // An Arabic mark (٫) says nothing about a typed dot or comma.
    decimalMark: decimalMark === '.' || decimalMark === ',' ? decimalMark : undefined,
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

/**
 * Arabic-Indic and Persian digits and marks as Latin ones, one character for
 * one. The decimal mark ٫ stays, as it never groups; ٬ only groups, like an
 * apostrophe; the Arabic comma ، is typed for a comma.
 */
export function latinNumbers(text: string): string {
  return text
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 0xf))
    .replace(/٬/g, "'")
    .replace(/،/g, ',');
}

/** {@link parseNumber}, also for Arabic digits and marks. */
export function readAmount(text: string, options: ParseNumberOptions): number | null {
  const latin = latinNumbers(text);
  if (!latin.includes('٫')) return parseNumber(latin, options);
  const value = Number(latin.replace(/[,\s'’]/g, '').replace('٫', '.'));
  return Number.isFinite(value) ? Math.abs(value) : null;
}

const ONE_AMOUNT =
  /^-?(?:\d+[.,]?\d*|[.,]\d+|\d{1,3}(?:,\d{2,3})*,\d{3}(?:\.\d*)?|\d{1,3}(?:\.\d{3})+(?:,\d*)?)$/;

/** A stored number a field was filled with, and the text it was filled with. */
export interface Filled {
  text: string;
  value: number;
}

/** Text of digits with a point, with the phone's own decimal mark instead, which its keypad types. */
export function phoneMark(text: string): string {
  return deviceNumberFormat().decimalMark === ',' ? text.replace('.', ',') : text;
}

/** A price, a number of units or a percentage as a field shows it, without float noise or an exponent. */
export function numberInputText(value: number): string {
  return value === 0
    ? '0'
    : phoneMark(
        value.toLocaleString('en-US', { useGrouping: false, maximumSignificantDigits: 12 }),
      );
}

/**
 * Money as a field shows it: no more decimals than its currency has, or
 * changing a digit of "12.345" dollars would make thousands of it.
 */
export function moneyInputText(value: number, currency: string): string {
  const scale = 10 ** minorUnitDigits(currency);
  const rounded = Math.round(value * scale) / scale;
  return rounded === 0 ? numberInputText(value) : phoneMark(String(rounded));
}

export function filledMoney(value: number | null | undefined, currency: string): Filled | null {
  return value == null ? null : { text: moneyInputText(value, currency), value };
}

export function filledNumber(value: number | null | undefined): Filled | null {
  return value == null ? null : { text: numberInputText(value), value };
}

function readTyped(text: string, options: ParseNumberOptions, filled?: Filled | null) {
  if (filled && text === filled.text) return filled.value;
  const clean = latinNumbers(text).replace(/[\s'’]/g, '');
  const latin = clean.replace(/٫/g, '.');
  if (!ONE_AMOUNT.test(latin)) return null;
  // ".500" typed here is half: no currency sign is in the field.
  if (/^-?[.,]/.test(latin)) return Number(latin.replace(',', '.'));
  const value = readAmount(clean, options);
  return value !== null && clean.startsWith('-') ? -value : value;
}

/**
 * The money typed into an amount field, by the rule of {@link readAmount}, or
 * null when the text is not one amount. The text a field was `filled` with
 * reads as exactly that value.
 */
export function parseTypedAmount(
  text: string,
  currency: string,
  filled?: Filled | null,
): number | null {
  return readTyped(text, { currency, decimalMark: deviceNumberFormat().decimalMark }, filled);
}

/**
 * A price or a number of units, which can have three decimals or more: three
 * digits after the phone's own decimal mark are decimals, and after the other
 * mark thousands. "1,200" is twelve hundred on an English phone.
 */
export function parseTypedDecimal(text: string, filled?: Filled | null): number | null {
  return readTyped(
    text,
    { threeDecimals: true, decimalMark: deviceNumberFormat().decimalMark },
    filled,
  );
}

/** A percentage: never in the thousands, so a mark on its own is a decimal mark. */
export function parseTypedPercent(text: string, filled?: Filled | null): number | null {
  return readTyped(text, { threeDecimals: true }, filled);
}

/** An exchange rate, read as {@link parseTypedDecimal} reads a price, or null when it is not above zero. */
export function parseTypedRate(text: string, filled?: Filled | null): number | null {
  const rate = parseTypedDecimal(text, filled);
  return rate !== null && rate > 0 ? rate : null;
}

/** An exchange rate as its field shows it, with the phone's own decimal mark. */
export function filledRate(rate: number | null | undefined): Filled | null {
  return rate == null ? null : { text: phoneMark(formatFxRate(rate)), value: rate };
}

/** What was typed or pasted without anything an amount never has, such as a currency sign. */
export function amountCharacters(text: string): string {
  return text.replace(/[^\d٠-٩۰-۹.,٫٬،'’\s]/g, '');
}
