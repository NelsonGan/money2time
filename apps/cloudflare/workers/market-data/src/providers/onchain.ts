// On-chain prices: coins, and the stocks, funds and metals that trade as tokens
// ("real world assets"). A token's price is not the exchange's: it follows it within a
// percent or so while the token trades, which is why one that has stopped
// trading is too old to use (maxAgeMs).
//
// The API's address and key are secrets of the Worker (wrangler.toml).
//
// References are "coin:<id>" and "rwa:<id>". Each kind takes up to 250 in one
// request, and a request is one credit whatever it returns, so all of them
// together cost two.

import {
  type PriceProvider,
  type ProviderContext,
  type ProviderDay,
  ProviderError,
  type ProviderQuote,
} from './types';

const PER_REQUEST = 250;
const TIMEOUT_MS = 20_000;
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** The history a Demo key reaches. */
const HISTORY_DAYS = 365;

type Kind = 'coin' | 'rwa';
const LIST_PATH: Record<Kind, string> = { coin: '/coins/markets', rwa: '/rwas/markets' };

function parseRef(ref: string): { kind: Kind; id: string } | null {
  const [kind, id] = ref.split(':');
  return (kind === 'coin' || kind === 'rwa') && id ? { kind, id } : null;
}

const record = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === 'object' ? (value as Record<string, unknown>) : {};

export function onchain(
  context: ProviderContext,
  baseUrl: string | undefined,
  apiKey: string | undefined,
): PriceProvider {
  async function send(path: string, withKey: boolean): Promise<Response> {
    context.count(withKey ? 'credit' : 'free');
    return context.fetch(`${baseUrl}${path}`, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'market-data/1.0',
        ...(withKey && apiKey ? { 'x-cg-demo-api-key': apiKey } : {}),
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  }

  /**
   * Asks without a key first, which costs nothing, and spends a credit only when
   * that is refused: the free allowance is shared by everyone on the same address.
   */
  async function get(path: string): Promise<unknown> {
    if (!baseUrl) throw new ProviderError('ONCHAIN_API_URL is not set');
    let reason = '';
    for (const withKey of apiKey && context.maySpend() ? [false, true] : [false]) {
      try {
        const response = await send(path, withKey);
        if (response.ok) return await response.json();
        reason = `HTTP ${response.status}`;
        await response.body?.cancel();
        // Asking again would not change what it does not know.
        if (response.status === 404) break;
      } catch (error) {
        reason = error instanceof Error ? error.message : String(error);
      }
    }
    throw new ProviderError(`onchain ${path.split('?')[0]}: ${reason}`);
  }

  async function markets(kind: Kind, ids: readonly string[]): Promise<ProviderQuote[]> {
    const query = new URLSearchParams({ ids: ids.join(','), per_page: String(PER_REQUEST) });
    if (kind === 'coin') query.set('vs_currency', 'usd');
    const rows = await get(`${LIST_PATH[kind]}?${query}`);
    if (!Array.isArray(rows)) throw new ProviderError(`onchain ${LIST_PATH[kind]}: not a list`);
    return rows.flatMap((row) => {
      const { id, tokenized_market_data: tokenized, ...own } = record(row);
      const figures = kind === 'rwa' ? record(tokenized) : own;
      const price = figures.current_price;
      const asOf = Date.parse(String(figures.last_updated));
      return typeof id === 'string' && typeof price === 'number' && Number.isFinite(asOf)
        ? [{ ref: `${kind}:${id}`, price, currency: 'USD', asOf }]
        : [];
    });
  }

  /** A token of a stock or a metal: only a coin has a history on this plan. */
  async function tokenOf(rwaId: string): Promise<string> {
    const { tokens } = record(await get(`/rwas/${encodeURIComponent(rwaId)}?tokens=true`));
    const first = record((Array.isArray(tokens) ? tokens : [])[0]);
    if (typeof first.id !== 'string') {
      throw new ProviderError(`onchain ${rwaId}: no token with a history`);
    }
    return first.id;
  }

  return {
    id: 'onchain',

    // Coins trade every minute. Stock tokens can rest over a long weekend.
    maxAgeMs: (ref) => (ref.startsWith('coin:') ? DAY : 4 * DAY),

    async latest(refs) {
      const quotes: ProviderQuote[] = [];
      const failures: unknown[] = [];
      let answered = 0;
      for (const kind of ['coin', 'rwa'] as const) {
        const ids = refs.flatMap((ref) => {
          const parsed = parseRef(ref);
          return parsed?.kind === kind ? [parsed.id] : [];
        });
        for (let at = 0; at < ids.length; at += PER_REQUEST) {
          // Coins failing is no reason to go without stocks.
          try {
            quotes.push(...(await markets(kind, ids.slice(at, at + PER_REQUEST))));
            answered += 1;
          } catch (error) {
            failures.push(error);
          }
        }
      }
      if (answered === 0 && failures.length > 0) throw failures[0];
      return quotes;
    },

    async daily(ref, from, to) {
      const parsed = parseRef(ref);
      if (!parsed) return [];
      const coin = parsed.kind === 'coin' ? parsed.id : await tokenOf(parsed.id);
      const query = new URLSearchParams({
        vs_currency: 'usd',
        days: String(HISTORY_DAYS),
        interval: 'daily',
      });
      const { prices } = record(
        await get(`/coins/${encodeURIComponent(coin)}/market_chart?${query}`),
      );
      const days = new Map<string, ProviderDay>();
      for (const point of Array.isArray(prices) ? prices : []) {
        if (!Array.isArray(point) || typeof point[0] !== 'number' || !(point[1] > 0)) continue;
        // A point at midnight closes the day before it.
        const day = new Date(point[0] - 1).toISOString().slice(0, 10);
        if (day >= from && day <= to) days.set(day, { day, price: point[1], currency: 'USD' });
      }
      return [...days.values()];
    },

    earliestDay: (today) =>
      new Date(Date.parse(today) - (HISTORY_DAYS - 1) * DAY).toISOString().slice(0, 10),
  };
}
