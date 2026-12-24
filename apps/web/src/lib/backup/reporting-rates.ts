import type { ExchangeRateRow } from "./types";

/** The phone reads quotes for the open ledger's base. After a currency
 * switch, the old base may still have a newer or different rate for the
 * reverse pair. Only use it for backups missing the direct quote. */
export function reportingRates(currency: string, rows: ExchangeRateRow[] = []) {
  const direct = new Map<string, ExchangeRateRow>();
  const reverse = new Map<string, ExchangeRateRow>();
  for (const row of rows) {
    if (!Number.isFinite(row.rate) || row.rate <= 0) continue;
    const forward = row.base_currency === currency;
    if (!forward && row.quote_currency !== currency) continue;
    const pairs = forward ? direct : reverse;
    const code = forward ? row.quote_currency : row.base_currency;
    if ((row.as_of_date ?? "") >= (pairs.get(code)?.as_of_date ?? "")) pairs.set(code, row);
  }
  const rates = new Map<string, number>();
  for (const [code, row] of reverse) rates.set(code, 1 / row.rate);
  for (const [code, row] of direct) rates.set(code, row.rate);
  return rates;
}

/**
 * How the app adds up accounts: in the picked currency while it is still
 * offered and has a rate, else the main one. The app only loads quotes kept
 * against the main currency, so a reverse one does not count here, and money
 * with no rate counts as main currency. The order of the sums is the app's too
 * (`resolveRate`), or half a cent could round the other way.
 */
export function accountTotals(picked: string | null | undefined, main: string, offered: readonly string[], rows: ExchangeRateRow[] = []) {
  const quotes = new Map([[main, 1]]);
  for (const row of rows) {
    if (row.base_currency === main && Number.isFinite(row.rate) && row.rate > 0) quotes.set(row.quote_currency, row.rate);
  }
  const currency = picked && offered.includes(picked) && quotes.has(picked) ? picked : main;
  const convert = (amount: number, from: string) => {
    if (from === currency) return amount;
    return amount * ((1 / (quotes.get(from) ?? 1)) * (quotes.get(currency) ?? 1));
  };
  return { currency, convert };
}
