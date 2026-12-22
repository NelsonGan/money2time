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
