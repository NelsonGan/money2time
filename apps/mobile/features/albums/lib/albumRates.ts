/**
 * A shared album's own exchange rates (`Album.fxRates`, migration 106). A trip
 * often pays at a rate of its own (the money changer's, the card's): the user
 * sets it once on the album, and their entries for its bills are converted at
 * it instead of the app's rate (Settings > Exchange rates), which stays the
 * default. Rates are the user's own and never the group's: what is owed in a
 * group is always in each bill's own currency, so a rate only changes how the
 * user's side reads in their main currency. Pure.
 */

import type { AlbumRates, RateTable } from '~/types';

const CODE = /^[A-Z]{3}$/;

function validRate(rate: unknown): rate is number {
  return typeof rate === 'number' && Number.isFinite(rate) && rate > 0 && rate < 1e12;
}

/** `albums.fx_rates_json` as rates, or null when it holds none (or is not what the app writes). */
export function parseAlbumRates(json: string | null | undefined): AlbumRates | null {
  if (!json) return null;
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return null;
  }
  if (!value || typeof value !== 'object') return null;
  const { base, rates } = value as { base?: unknown; rates?: unknown };
  if (typeof base !== 'string' || !CODE.test(base) || !rates || typeof rates !== 'object') {
    return null;
  }
  const kept: Record<string, number> = {};
  for (const [code, rate] of Object.entries(rates as Record<string, unknown>)) {
    if (CODE.test(code) && code !== base && validRate(rate)) kept[code] = rate;
  }
  return Object.keys(kept).length ? { base, rates: kept } : null;
}

/** Rates as `albums.fx_rates_json` keeps them; null for none. */
export function serializeAlbumRates(rates: AlbumRates | null): string | null {
  return rates && Object.keys(rates.rates).length ? JSON.stringify(rates) : null;
}

/** The album's own rates into `base` (1 base = rate), none when they were set in another one. */
export function albumRatesInto(
  rates: AlbumRates | null | undefined,
  base: string,
): Record<string, number> {
  return rates && rates.base === base ? rates.rates : {};
}

/**
 * The album's rates with one currency's set to `rate` (1 base = rate of
 * `currency`), or back on the app's with null. Rates set in another main
 * currency are dropped: they no longer say anything.
 */
export function withAlbumRate(
  current: AlbumRates | null | undefined,
  base: string,
  currency: string,
  rate: number | null,
): AlbumRates | null {
  const rates = { ...albumRatesInto(current, base) };
  if (rate === null || !validRate(rate) || currency === base) delete rates[currency];
  else rates[currency] = rate;
  return Object.keys(rates).length ? { base, rates } : null;
}

/**
 * The app's rate table with the album's rates over it, for converting the
 * album's bills. The table can be in another base than the rates (a ledger in
 * another currency): an album rate then goes through the table's rate for
 * the rates' base, and is left out without one.
 */
export function rateTableWithAlbumRates(
  table: RateTable,
  rates: AlbumRates | null | undefined,
): RateTable {
  if (!rates || !Object.keys(rates.rates).length) return table;
  const toRatesBase = rates.base === table.base ? 1 : table.rates[rates.base];
  if (!validRate(toRatesBase)) return table;
  const overlaid = { ...table.rates };
  for (const [code, rate] of Object.entries(rates.rates)) {
    if (code !== table.base) overlaid[code] = rate * toRatesBase;
  }
  return { ...table, rates: overlaid };
}
