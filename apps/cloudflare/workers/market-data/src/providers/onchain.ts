// On-chain prices: coins, and the stocks, funds and metals that trade as tokens
// ("real world assets"). Several issuers sell a token of the same share, and a
// price is made from theirs (`worthOf`). It follows the exchange's within a
// percent or so.
//
// The API's address and key are secrets of the Worker (wrangler.toml).
//
// References are "coin:<id>" and "rwa:<id>". A credit is 250 current prices, or
// 100 days of history.

import {
  type PriceProvider,
  type ProviderContext,
  type ProviderDay,
  ProviderError,
  type ProviderQuote,
} from './types';

const PER_REQUEST = 250;
const TIMEOUT_MS = 20_000;
const DAY = 86_400_000;
/** The history the free plan reaches. */
const HISTORY_DAYS = 365;
/** Dollars a day a token has to trade for its price to say much. */
const TRADED = 100;

type Kind = 'coin' | 'rwa';
const LATEST: Record<Kind, [path: string, parameter: string]> = {
  coin: ['/v3/cryptocurrency/quotes/latest', 'id'],
  rwa: ['/v5/real-world-assets/quotes/latest', 'rwa_id'],
};

interface Token {
  id: number;
  price: number;
  /** Traded in the last day, in dollars. */
  volume: number;
  /** Its issuer adds the dividends to the price, which drifts above the share's. */
  withDividends: boolean;
}

/** The tokens to go by: ones that are traded, and that are worth a share and no more. */
function telling(tokens: readonly Token[]): Token[] {
  for (const least of [TRADED, Number.MIN_VALUE]) {
    const traded = tokens.filter(({ volume }) => volume >= least);
    const plain = traded.filter(({ withDividends }) => !withDividends);
    if (traded.length > 0) return plain.length > 0 ? plain : traded;
  }
  return [];
}

/** How far from most of the tokens the traded price can be and still be right. */
const WRONG_BY = 1.5;
/** How close tokens that say the same are. */
const AGREES = 1.1;

/**
 * What a share is worth by its tokens: the price in the middle of the day's trade.
 * Far from what most of them say, that is a token that counts a stock split
 * differently, or a mistake, and most of them are right.
 */
function worthOf(tokens: readonly Token[]): number | null {
  const byPrice = telling(tokens).sort((a, b) => a.price - b.price);
  const half = byPrice.reduce((sum, { volume }) => sum + volume, 0) / 2;
  let sum = 0;
  const traded = byPrice.find(({ volume }) => (sum += volume) >= half)?.price;
  if (traded === undefined) return null;
  const near = (a: number, b: number, by: number) => a < b * by && b < a * by;
  const most = tokens.map(({ price }) => price).sort((a, b) => a - b)[tokens.length >> 1]!;
  const agree = tokens.filter(({ price }) => near(price, most, AGREES)).length;
  return near(traded, most, WRONG_BY) || agree * 2 <= tokens.length ? traded : most;
}

type Json = Record<string, unknown>;
const record = (value: unknown): Json =>
  value !== null && typeof value === 'object' ? (value as Json) : {};
const list = (value: unknown): Json[] => (Array.isArray(value) ? value.map(record) : []);
const amount = (value: unknown) => (typeof value === 'number' && value > 0 ? value : 0);
/** Its dollar figures, which come as a list or by currency. */
const dollars = ({ quote }: Json) =>
  Array.isArray(quote) ? record(quote[0]) : record(record(quote).USD);

function parseRef(ref: string): { kind: Kind; id: string } | null {
  const [kind, id] = ref.split(':');
  return (kind === 'coin' || kind === 'rwa') && id ? { kind, id } : null;
}

const tokensOf = (asset: Json): Token[] =>
  // Some metal is sold by the gram; a price here is of an ounce.
  list(asset.tokens).flatMap((token) => {
    const { crypto_id: id, name, price, volume_24h: volume, issuer_name: issuer } = token;
    return typeof id === 'number' && amount(price) > 0 && !/\bgrams?\b/i.test(String(name))
      ? [
          {
            id,
            price: amount(price),
            volume: amount(volume),
            withDividends: String(issuer).startsWith('Ondo'),
          },
        ]
      : [];
  });

export function onchain(
  context: ProviderContext,
  baseUrl: string | undefined,
  apiKey: string | undefined,
): PriceProvider {
  async function get(path: string, query: Record<string, string>): Promise<unknown> {
    if (!baseUrl || !apiKey) {
      throw new ProviderError('ONCHAIN_API_URL or ONCHAIN_API_KEY is not set');
    }
    if (!context.maySpend()) throw new ProviderError('onchain: the month’s credits are used up');
    const response = await context.fetch(`${baseUrl}${path}?${new URLSearchParams(query)}`, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'market-data/1.0',
        'X-CMC_PRO_API_KEY': apiKey,
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // A refusal can cost something too, and says so.
    const { data, status } = record(await response.json().catch(() => null));
    context.spend(amount(record(status).credit_count));
    if (!response.ok) throw new ProviderError(`onchain ${path}: HTTP ${response.status}`);
    return data;
  }

  async function latestOf(kind: Kind, ids: readonly string[]): Promise<Json[]> {
    const [path, parameter] = LATEST[kind];
    const data = await get(path, { [parameter]: ids.join(','), skip_invalid: 'true' });
    return list(kind === 'rwa' ? record(data).rwa_assets : data);
  }

  function quoteOf(kind: Kind, asset: Json): ProviderQuote[] {
    const figures = kind === 'coin' ? dollars(asset) : asset;
    const price = kind === 'coin' ? amount(figures.price) : worthOf(tokensOf(asset));
    const asOf = Date.parse(String(figures.last_updated));
    return price && Number.isFinite(asOf)
      ? [{ ref: `${kind}:${asset.id ?? asset.rwa_id}`, price, currency: 'USD', asOf }]
      : [];
  }

  /** The tokens a share's past is read from, the same ones that price it now. */
  async function pastTokens(rwaId: string): Promise<Token[]> {
    const asset = (await latestOf('rwa', [rwaId])).find(({ rwa_id: id }) => String(id) === rwaId);
    const tokens = tokensOf(asset ?? {});
    const plain = tokens.filter(({ withDividends }) => !withDividends);
    return telling(tokens).some(({ withDividends }) => withDividends) ? tokens : plain;
  }

  return {
    id: 'onchain',

    maxAgeMs: () => DAY,

    async latest(refs) {
      const quotes: ProviderQuote[] = [];
      for (const kind of ['coin', 'rwa'] as const) {
        const ids = refs.flatMap((ref) => {
          const parsed = parseRef(ref);
          return parsed?.kind === kind ? [parsed.id] : [];
        });
        for (let at = 0; at < ids.length; at += PER_REQUEST) {
          // Coins failing is no reason to go without stocks.
          try {
            const assets = await latestOf(kind, ids.slice(at, at + PER_REQUEST));
            quotes.push(...assets.flatMap((asset) => quoteOf(kind, asset)));
          } catch (error) {
            context.failed(error);
          }
        }
      }
      return quotes;
    },

    async daily(ref, from, to) {
      const parsed = parseRef(ref);
      if (!parsed) return [];
      const coin = parsed.kind === 'coin';
      const tokens = coin ? [] : await pastTokens(parsed.id);
      const ids = coin ? [parsed.id] : tokens.map(({ id }) => String(id));
      if (ids.length === 0) return [];
      // The price at midnight closes the day before it.
      const data = await get('/v3/cryptocurrency/quotes/historical', {
        id: ids.join(','),
        interval: 'daily',
        time_start: new Date(Date.parse(from) + DAY).toISOString(),
        time_end: new Date(Date.parse(to) + DAY + 3_600_000).toISOString(),
      });
      const byDay = new Map<string, Token[]>();
      for (const past of Array.isArray(data) ? list(data) : list(Object.values(record(data)))) {
        const token = tokens.find(({ id }) => id === past.id);
        if (coin ? String(past.id) !== parsed.id : !token) continue;
        for (const point of list(past.quotes)) {
          const at = Date.parse(String(point.timestamp));
          if (Number.isNaN(at)) continue;
          const day = new Date(at - 1).toISOString().slice(0, 10);
          const { price, volume_24h: volume } = dollars(point);
          if (day < from || day > to || amount(price) === 0) continue;
          const known = byDay.get(day) ?? [];
          known.push({
            id: Number(past.id),
            price: amount(price),
            // A coin has one price, however little of it was traded.
            volume: coin ? 1 : amount(volume),
            withDividends: token?.withDividends ?? false,
          });
          byDay.set(day, known);
        }
      }
      return [...byDay].flatMap(([day, known]): ProviderDay[] => {
        const price = worthOf(known);
        return price === null ? [] : [{ day, price, currency: 'USD' }];
      });
    },

    earliestDay: (today) =>
      new Date(Date.parse(today) - (HISTORY_DAYS - 1) * DAY).toISOString().slice(0, 10),
  };
}
