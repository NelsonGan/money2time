/**
 * Automatic investment prices, from the market-data Worker (README: Market-data
 * Worker). The phone never talks to a price provider.
 *
 * It downloads the current price of every asset there is, so asking does not say
 * what the user owns, and keeps only those of the assets they follow. Days it
 * missed are filled in one asset at a time. Nothing here identifies the user.
 */

import { marketPricesRepository } from '~/lib/repositories/marketPricesRepository';
import { sendSigned, signingHeaders } from '~/services/requestSigning';
import { dayKeyFromDateLocal } from '~/utils/formatters';
import { addDaysToDayKey } from '~/utils/recurringRules';

const DEFAULT_BASE_URL = 'https://workers-market-data.money2time.com';
const TIMEOUT_MS = 15_000;
/** The Worker's prices change every half hour. */
const FRESH_MS = 30 * 60_000;

interface MarketQuote {
  price: number;
  currency: string;
  /** Epoch ms, when the provider saw it. */
  asOf: number;
  /** The earliest day the Worker has a price for. */
  firstDay: string;
}

export interface MarketSnapshot {
  fetchedAt: number;
  prices: Record<string, MarketQuote>;
}

/** An asset the user follows, and the first day its price is wanted for. */
export interface FollowedAsset {
  assetId: string;
  since: string;
}

// `EXPO_PUBLIC_MONEY2TIME_WORKERS_MARKET_DATA` points a dev build at a local Worker.
function baseUrl(): string {
  const own = process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_MARKET_DATA?.trim();
  return (own || DEFAULT_BASE_URL).replace(/\/+$/, '');
}

async function get(path: string, query = ''): Promise<Record<string, unknown>> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await sendSigned(() =>
      fetch(`${baseUrl()}${path}${query}`, {
        headers: { Accept: 'application/json', ...signingHeaders(path) },
        signal: controller.signal,
      }),
    );
    if (!response.ok) throw new Error(`Market prices failed (${response.status})`);
    return (await response.json()) as Record<string, unknown>;
  } finally {
    clearTimeout(timeout);
  }
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const isPrice = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

function readSnapshot(body: Record<string, unknown>): MarketSnapshot {
  const prices: MarketSnapshot['prices'] = {};
  for (const [id, value] of Object.entries((body.prices ?? {}) as Record<string, MarketQuote>)) {
    if (
      isPrice(value?.price) &&
      isPrice(value.asOf) &&
      typeof value.currency === 'string' &&
      DAY.test(value.firstDay)
    ) {
      const { price, currency, asOf, firstDay } = value;
      prices[id] = { price, currency, asOf, firstDay };
    }
  }
  return {
    fetchedAt: Date.now(),
    prices,
  };
}

let snapshot: MarketSnapshot | null = null;
let running: Promise<MarketSnapshot> | null = null;

/** The last download, however old; null before the first. */
export function knownMarketSnapshot(): MarketSnapshot | null {
  return snapshot;
}

/** Every asset's current price: the last download while it is fresh, or a new one. */
export async function loadMarketSnapshot({ force = false } = {}): Promise<MarketSnapshot> {
  if (!force && snapshot && Date.now() - snapshot.fetchedAt < FRESH_MS) return snapshot;
  running ??= get('/v1/latest')
    .then((body) => (snapshot = readSnapshot(body)))
    .finally(() => {
      running = null;
    });
  return running;
}

/** When a day's price is its last: what `/v1/daily` gives, and a live one is only until then. */
const closeOf = (day: string) => `${day}T23:59:59.000Z`;

/**
 * The days to ask for so an asset is known from `since` to yesterday: after the
 * last one kept (`closed`), or all of them when there are earlier ones to have.
 * Each answer runs to yesterday, so what is between two kept days was not there
 * to get. Null when nothing is missing.
 */
export function missingDays(
  closed: readonly string[],
  { since, firstDay, today }: { since: string; firstDay: string; today: string },
): { from: string; to: string } | null {
  const start = since > firstDay ? since : firstDay;
  const to = addDaysToDayKey(today, -1);
  const kept = [...closed].sort();
  const from = kept[0] !== undefined && kept[0] <= start ? addDaysToDayKey(kept.at(-1)!, 1) : start;
  return from <= to ? { from, to } : null;
}

/** Assets whose missing days were asked for, and on which day, so an empty answer is not asked again. */
const filled = new Map<string, string>();

/**
 * Keeps today's price of each followed asset. Resolves to the snapshot it came
 * from; rejects when the Worker could not be reached, with what was already
 * kept untouched.
 */
export async function keepLatestPrices(
  followed: readonly FollowedAsset[],
  options: { force?: boolean } = {},
): Promise<MarketSnapshot> {
  const latest = await loadMarketSnapshot(options);
  marketPricesRepository.save(
    followed.flatMap(({ assetId }) => {
      const quote = latest.prices[assetId];
      if (!quote) return [];
      const { price, currency, asOf } = quote;
      const day = dayKeyFromDateLocal(new Date(asOf));
      return [{ assetId, day, price, currency, asOf: new Date(asOf).toISOString() }];
    }),
  );
  return latest;
}

/** Downloads the days the followed assets are missing. Resolves to whether there were any. */
export async function fillMissingDays(
  followed: readonly FollowedAsset[],
  latest: MarketSnapshot,
): Promise<boolean> {
  // The Worker's days are UTC: one is over when it is over there and here.
  const now = new Date();
  const today = [dayKeyFromDateLocal(now), now.toISOString().slice(0, 10)].sort()[0]!;
  const closed = new Map<string, string[]>();
  for (const { assetId, day, asOf } of marketPricesRepository.list(
    followed.map((it) => it.assetId),
  )) {
    if (asOf < closeOf(day)) continue;
    const days = closed.get(assetId);
    if (days) days.push(day);
    else closed.set(assetId, [day]);
  }
  let found = false;
  for (const { assetId, since } of followed) {
    const quote = latest.prices[assetId];
    if (!quote) continue;
    const { firstDay } = quote;
    const range = missingDays(closed.get(assetId) ?? [], { since, firstDay, today });
    const asked = `${today} ${since} ${firstDay}`;
    if (!range || filled.get(assetId) === asked) continue;
    const query = `?asset=${encodeURIComponent(assetId)}&from=${range.from}&to=${range.to}`;
    // A gap that could not be filled is tried again next time; today's price stands.
    const body = await get('/v1/daily', query).catch(() => null);
    if (!body) continue;
    filled.set(assetId, asked);
    const currency = typeof body.currency === 'string' ? body.currency : quote.currency;
    const days = Object.entries((body.days ?? {}) as Record<string, unknown>).flatMap(
      ([day, price]) =>
        DAY.test(day) && day < today && isPrice(price)
          ? [{ assetId, day, price, currency, asOf: closeOf(day) }]
          : [],
    );
    marketPricesRepository.save(days);
    found ||= days.length > 0;
  }
  return found;
}

/** Test hook: forget what was downloaded. */
export function resetMarketPricesForTests(): void {
  snapshot = null;
  running = null;
  filled.clear();
}
