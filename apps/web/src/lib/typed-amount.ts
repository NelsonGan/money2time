/** Currencies whose amounts have three decimals (the app's `THREE_DECIMAL_CURRENCIES`). */
const THREE_DECIMALS = new Set(["BHD", "IQD", "JOD", "KWD", "LYD", "OMR", "TND"]);

/** This browser's decimal mark: "." in English, "," in German. */
export function decimalMark(locale: string): string {
  return new Intl.NumberFormat(locale).formatToParts(1.1).find((part) => part.type === "decimal")?.value ?? ".";
}

/**
 * A typed amount with its grouping gone and a point as its decimal mark, by
 * the app's rule (`apps/mobile/utils/moneyText.ts`): with both marks the last
 * one is the decimal mark; one mark with exactly three digits after it groups
 * thousands ("1,200", "1.200"), as money has two decimals; any other lone mark
 * is a decimal mark ("12,50"). In a three-decimal currency, three digits after
 * the reader's own mark (`mark`) are decimals, and the other mark groups; a
 * `mark` that is neither, as in Arabic, leaves both as decimals.
 */
export function pointAmount(text: string, currency: string, mark: string): string {
  return pointNumber(text, THREE_DECIMALS.has(currency), mark);
}

function pointNumber(text: string, hasThreeDecimals: boolean, mark: string): string {
  const comma = text.lastIndexOf(",");
  const dot = text.lastIndexOf(".");
  if (comma >= 0 && dot >= 0) return comma > dot ? text.replace(/\./g, "").replace(",", ".") : text.replace(/,/g, "");
  const typed = comma >= 0 ? "," : ".";
  const threeDecimals = hasThreeDecimals && text.split(typed).length === 2 && (mark === typed || !/^[.,]$/.test(mark));
  if (!threeDecimals && /^-?[1-9]\d{0,2}(?:(?:,\d{2,3})*,\d{3}|(?:\.\d{3})+)$/.test(text)) return text.replace(/[.,]/g, "");
  return text.replace(",", ".");
}

/** One number: plain, or grouped in thousands (or lakhs) with one mark and a decimal part after the other. */
const ONE_AMOUNT = /^(?:\d+(?:[.,]\d+)?|[.,]\d+|\d{1,3}(?:,\d{2,3})*,\d{3}(?:\.\d+)?|\d{1,3}(?:\.\d{3})+(?:,\d+)?)$/;
const SUM = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[+\-*/](?:\d+(?:\.\d+)?|\.\d+))*$/;

/** As `ONE_AMOUNT`, also while its decimals are still to be typed: "12.", "1,234.". */
const TYPING_AMOUNT = /^(?:\d+[.,]?\d*|[.,]\d+|\d{1,3}(?:,\d{2,3})*,\d{3}(?:\.\d*)?|\d{1,3}(?:\.\d{3})+(?:,\d*)?)$/;

/** One amount of money as typed, unrounded; null when it is not one. */
export function parseAmount(text: string, currency: string, mark: string): number | null {
  const clean = text.replace(/\s/g, "");
  return TYPING_AMOUNT.test(clean) ? Number(pointAmount(clean, currency, mark)) : null;
}

/**
 * A plain number as typed, unrounded; null when it is not one. Three digits
 * after `mark` are decimals, and after the other mark thousands: "16,500" in
 * English is a rate of 16500. Without a mark, as for a percentage, which is
 * never in the thousands, a mark on its own is a decimal mark.
 */
export function parseDecimal(text: string, mark = ""): number | null {
  const clean = text.replace(/\s/g, "");
  return ONE_AMOUNT.test(clean) ? Number(pointNumber(clean, true, mark)) : null;
}

/**
 * An amount as typed, in this browser's decimal mark, with the app's
 * calculator: `12+3.5`, `30/3`, `4x2.5`. Null when it does not read as one.
 */
export function evaluateAmount(text: string, locale: string): number | null {
  const decimal = decimalMark(locale);
  const group = decimal === "," ? "." : ",";
  let clean = text.replace(/\s/g, "").replace(/×|x|X|\*/g, "*").replace(/÷|\//g, "/").replace(/−/g, "-");
  if (!clean) return null;
  // The decimal mark becomes a point. A number with the other mark reads as in
  // the app: "1,500" in English is fifteen hundred, "12,50" twelve and a half.
  const numbers = clean.match(/[\d.,]+/g) ?? [];
  if (!numbers.every((number) => ONE_AMOUNT.test(number))) return null;
  clean = clean.replace(/[\d.,]+/g, (number) => (number.includes(group) ? pointAmount(number, "", decimal) : number.replaceAll(decimal, ".")));
  // One number, or numbers with one sign between each two.
  if (!SUM.test(clean)) return null;
  const tokens = clean.match(/\d*\.?\d+|[+\-*/]/g);
  if (!tokens) return null;
  // Multiplication and division first, as the app's calculator does.
  const terms: number[] = [];
  let sign = 1;
  let current: number | null = null;
  let op: string | null = null;
  for (const token of tokens) {
    if (/^[\d.]/.test(token)) {
      const value = Number(token);
      if (!Number.isFinite(value)) return null;
      current = current === null ? value : op === "*" ? current * value : op === "/" ? (value === 0 ? NaN : current / value) : value;
      op = null;
    } else if (token === "*" || token === "/") {
      op = token;
    } else {
      if (current !== null) terms.push(sign * current);
      sign = token === "-" ? -1 : 1;
      current = null;
    }
  }
  if (current !== null) terms.push(sign * current);
  const total = terms.reduce((sum, value) => sum + value, 0);
  return Number.isFinite(total) ? Math.round(total * 100) / 100 : null;
}
