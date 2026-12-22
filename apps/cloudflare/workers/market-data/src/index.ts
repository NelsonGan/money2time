// What stocks, funds, coins and metals are worth, for the app's automatic
// investment prices (README: Market-data Worker). An hourly run asks the price
// providers (providers/) and keeps the answers in D1; the app and the
// assistant's tools read them from here, never from a provider.
//
//   GET /v1/latest                      every tracked asset's current price
//   GET /v1/daily?asset=&from=&to=      one asset's price per day
//
// The app asks for all the current prices at once, so the request does not say
// what anyone owns. Requests are signed with the app's shared key over their
// path, and carry no user id.

import { WorkerEntrypoint } from 'cloudflare:workers';

import { PROVIDER_CREDITS } from './providers/index';
import { readDaily, readLatest } from './store';
import { syncHistory, syncLatest } from './sync';
import type { DailyPrice, Env, LatestPrice } from './types';

const SIGNATURE_MAX_SKEW_MS = 5 * 60_000;
/** The prices change once an hour; this only spares the database. */
const LATEST_CACHE_S = 300;
const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const ASSET = /^[a-z]+\/[a-z0-9-]{1,80}$/;

function log(event: string, data: object): void {
  console.log(JSON.stringify({ event, ...data }));
}

/** For other Workers on this account, over a service binding (cloud-sync's MARKET). */
export class MarketData extends WorkerEntrypoint<Env> {
  async latest(): Promise<Record<string, LatestPrice>> {
    return readLatest(this.env.DB);
  }

  async daily(assetIds: string[], from: string, to: string): Promise<DailyPrice[]> {
    if (!DAY.test(from) || !DAY.test(to)) return [];
    const ids = assetIds.filter((id) => ASSET.test(id)).slice(0, 200);
    const days = ids.length > 0 ? await readDaily(this.env.DB, ids, from, to) : [];
    // By name: they are to be credited wherever the prices are shown.
    return days.map((day) => ({
      ...day,
      provider: PROVIDER_CREDITS[day.provider]?.name ?? day.provider,
    }));
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (request.method !== 'GET' || !['/v1/latest', '/v1/daily'].includes(url.pathname)) {
      return json({ error: 'not_found' }, 404);
    }
    const address = request.headers.get('cf-connecting-ip') ?? 'unknown';
    if (env.LIMITER && !(await env.LIMITER.limit({ key: address })).success) {
      return json({ error: 'rate_limited' }, 429);
    }
    if (!(await verifySignature(request, url.pathname, env))) {
      return json({ error: 'unauthorized' }, 401);
    }
    return url.pathname === '/v1/latest' ? latest(env, ctx) : daily(url, env);
  },

  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    const report = await syncLatest(env);
    log('latest_synced', report);
    const history = await syncHistory(env);
    if (history) log('history_synced', history);
    // Failing the run puts it in the Worker's errors, where it is noticed.
    if (report.stored === 0) throw new Error(report.error ?? 'no price was stored');
  },
} satisfies ExportedHandler<Env>;

async function latest(env: Env, ctx: ExecutionContext): Promise<Response> {
  // Kept under a name of its own: the signature is checked before this is read.
  const key = new Request('https://market-data.internal/v1/latest');
  const cache = typeof caches === 'undefined' ? null : caches.default;
  const cached = await cache?.match(key);
  if (cached) return new Response(cached.body, { headers: { 'Content-Type': 'application/json' } });
  const prices = await readLatest(env.DB);
  const providers = [...new Set(Object.values(prices).map(({ provider }) => provider))];
  const body = JSON.stringify({
    providers: Object.fromEntries(
      providers.flatMap((id) => (PROVIDER_CREDITS[id] ? [[id, PROVIDER_CREDITS[id]]] : [])),
    ),
    prices,
  });
  if (cache && Object.keys(prices).length > 0) {
    ctx.waitUntil(
      cache.put(
        key,
        new Response(body, { headers: { 'Cache-Control': `max-age=${LATEST_CACHE_S}` } }),
      ),
    );
  }
  return new Response(body, { headers: { 'Content-Type': 'application/json' } });
}

async function daily(url: URL, env: Env): Promise<Response> {
  const asset = url.searchParams.get('asset') ?? '';
  const from = url.searchParams.get('from') ?? '';
  const to = url.searchParams.get('to') ?? '';
  if (!ASSET.test(asset) || !DAY.test(from) || !DAY.test(to) || from > to) {
    return json({ error: 'invalid' }, 400);
  }
  const days = await readDaily(env.DB, [asset], from, to);
  return json(
    {
      asset,
      currency: days[0]?.currency ?? 'USD',
      days: Object.fromEntries(days.map(({ day, price }) => [day, price])),
    },
    200,
  );
}

// HMAC-SHA256(`<timestamp>.<path>`) in X-Signature, as the app's other Workers
// check it, but over the path: there is no user in these requests to sign for.
async function verifySignature(request: Request, path: string, env: Env): Promise<boolean> {
  const secret = env.MONEY2TIME_REQUEST_SIGNING_KEY?.trim();
  if (!secret) return true;
  const signature = request.headers.get('X-Signature') ?? '';
  const timestamp = request.headers.get('X-Timestamp') ?? '';
  const at = Number(timestamp);
  if (!timestamp || !Number.isFinite(at) || Math.abs(Date.now() - at) > SIGNATURE_MAX_SKEW_MS) {
    return false;
  }
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  const bytes = /^[0-9a-f]{64}$/.test(signature)
    ? Uint8Array.from(signature.match(/../g)!, (hex) => Number.parseInt(hex, 16))
    : null;
  return (
    bytes !== null &&
    crypto.subtle.verify('HMAC', key, bytes, encoder.encode(`${timestamp}.${path}`))
  );
}

function json(data: unknown, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
