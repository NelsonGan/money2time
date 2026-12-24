import type { InvestmentHolding, RateTable } from '~/types';
import { resolveRate } from '~/utils/currency';
import { normalizeMoneyAmount } from '~/utils/formatters';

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
 * A typed figure as its holding keeps it: a price to all its digits, but the
 * worth of something with no unit is money, so to the cent. Finer, and what
 * shows as all of it could not be taken out, or would leave a speck behind.
 */
export function figureInHolding(
  figure: number,
  from: string,
  holding: Pick<InvestmentHolding, 'unit' | 'currency'>,
  rateTable: RateTable,
): number | null {
  const converted = priceInCurrency(figure, from, holding.currency, rateTable);
  return converted !== null && holding.unit === 'value'
    ? normalizeMoneyAmount(converted)
    : converted;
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
