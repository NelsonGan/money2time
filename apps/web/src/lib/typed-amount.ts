/** Currencies whose amounts have three decimals (the app's `THREE_DECIMAL_CURRENCIES`). */
const THREE_DECIMALS = new Set(["BHD", "IQD", "JOD", "KWD", "LYD", "OMR", "TND"]);

/**
 * A typed amount with its grouping gone and a point as its decimal mark, by
 * the app's rule (`apps/mobile/utils/moneyText.ts`): with both marks the last
 * one is the decimal mark; one mark with exactly three digits after it groups
 * thousands ("1,200", "1.200"), as money has two decimals; any other lone mark
 * is a decimal mark ("12,50"). In a three-decimal currency "1.250" stays one
 * and a quarter, while a comma still groups.
 */
export function pointAmount(text: string, currency?: string): string {
  const comma = text.lastIndexOf(",");
  const dot = text.lastIndexOf(".");
  if (comma >= 0 && dot >= 0) return comma > dot ? text.replace(/\./g, "").replace(",", ".") : text.replace(/,/g, "");
  const threeDecimals = dot >= 0 && THREE_DECIMALS.has(currency ?? "") && text.split(".").length === 2;
  if (!threeDecimals && /^-?[1-9]\d{0,2}(?:(?:,\d{2,3})*,\d{3}|(?:\.\d{3})+)$/.test(text)) return text.replace(/[.,]/g, "");
  return text.replace(",", ".");
}
