import type { RateTable } from '~/types';
import { resolveRate } from '~/utils/currency';

/**
 * A price typed in one currency, in the one the holding is priced in, at
 * today's rate. Finer than cents, or a coin worth a fraction of one would
 * round to nothing. Null without a rate.
 */
export function priceInCurrency(
  price: number,
  from: string,
  to: string,
  rateTable: RateTable,
): number | null {
  if (from === to) return price;
  const rate = resolveRate(from, to, rateTable);
  return rate === null ? null : Number((price * rate).toPrecision(10));
}

/**
 * What a price can be typed in, or a holding priced in: any currency there is a
 * rate to bring home with. Not only the ones added in Settings, which are for
 * accounts and entries; `own` is offered with or without a rate.
 */
export function priceCurrencies(own: string, rateTable: RateTable): string[] {
  return [...new Set([own, rateTable.base, ...Object.keys(rateTable.rates)])].filter(
    (code) => resolveRate(code, own, rateTable) !== null,
  );
}
