import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';

import { CATALOG } from '../src/catalog.generated';
import worker, { MarketData } from '../src/index';
import { judge, withoutSpikes } from '../src/quality';
import { readDaily, readLatest } from '../src/store';
import { syncHistory, syncLatest } from '../src/sync';
import type { CatalogAsset, Env } from '../src/types';
import { testD1 } from './d1';

const HOUR = 3_600_000;
const NOW = Date.UTC(2026, 11, 22, 6, 7);
const iso = (ms: number) => new Date(ms).toISOString();
const asset = (id: string, ref: string, more: Partial<CatalogAsset> = {}): CatalogAsset => ({
  id,
  kind: id.split('/')[0]!,
  name: id,
  symbol: null,
  unit: 'share',
  sources: [['onchain', ref]],
  ...more,
});
const catalog = (version: string, ...assets: CatalogAsset[]) => ({ version, assets });
const SMALL = catalog(
  'v1',
  asset('crypto/bitcoin', 'coin:1', { unit: 'coin' }),
  asset('stock/apple', 'rwa:3'),
);

type TestToken = [id: number, price: number, volume: number, issuer?: string, name?: string];
const rwa = (id: number, tokens: TestToken[], at: string) => ({
  rwa_id: id,
  last_updated: at,
  tokens: tokens.map(
    ([crypto_id, price, volume_24h, issuer_name = 'Backed Assets', name = 'A token']) => ({
      ...{ crypto_id, price, volume_24h, issuer_name, name },
    }),
  ),
});

/** The on-chain price API, as far as this Worker knows it: a number is a coin's price. */
function priceApi(
  prices: Record<string, number | TestToken[]>,
  { asOf = NOW - 60_000, status = 200 }: { asOf?: number; status?: number } = {},
) {
  const calls: { path: string; key: string | null }[] = [];
  const fetcher = (async (input: string, init?: RequestInit) => {
    const url = new URL(input);
    const key = new Headers(init?.headers).get('X-CMC_PRO_API_KEY');
    calls.push({ path: url.pathname, key });
    if (status !== 200) return new Response('{}', { status });
    const at = iso(asOf);
    const tokenized = url.pathname.includes('real-world-assets');
    const ids = (url.searchParams.get(tokenized ? 'rwa_id' : 'id') ?? '').split(',');
    const found = ids.flatMap((id) => {
      const price = prices[id];
      if (price === undefined) return [];
      const tokens = typeof price === 'number' ? [[9, price, 5000] as TestToken] : price;
      return tokenized
        ? [rwa(Number(id), tokens, at)]
        : [{ id: Number(id), quote: [{ symbol: 'USD', price, last_updated: at }] }];
    });
    return Response.json({
      status: { credit_count: 1 },
      data: tokenized ? { rwa_assets: found } : found,
    });
  }) as typeof fetch;
  return { fetcher, calls };
}
const envWith = (more: Partial<Env> = {}) => {
  const { d1, db } = testD1();
  return {
    env: {
      DB: d1,
      ONCHAIN_API_URL: 'https://prices.test',
      ONCHAIN_API_KEY: 'key-test',
      ...more,
    } as Env,
    db,
  };
};

test('two requests price everything, stored as the current price and the day’s', async () => {
  const { env, db } = envWith();
  const { fetcher, calls } = priceApi({ 1: 87000, 3: 343.98 });
  const report = await syncLatest(env, { now: NOW, fetch: fetcher, catalog: SMALL });
  assert.deepEqual([report.asked, report.stored, report.missing, report.error], [2, 2, 0, null]);
  assert.equal(calls.length, 2);
  assert.deepEqual(
    db
      .prepare('SELECT id, price, priced_at, provider, ref, days FROM tracked_assets')
      .all()
      .map((row) => Object.values(row as object)),
    [
      ['crypto/bitcoin', 87000, '2026-12-22 06:06:00', 'onchain', 'coin:1', 1],
      ['stock/apple', 343.98, '2026-12-22 06:06:00', 'onchain', 'rwa:3', 1],
    ],
  );
  assert.deepEqual(
    db
      .prepare('SELECT asset_id, day, price, origin FROM daily_prices ORDER BY asset_id')
      .all()
      .map((row) => ({ ...row })),
    [
      { asset_id: 'crypto/bitcoin', day: '2026-12-22', price: 87000, origin: 'live' },
      { asset_id: 'stock/apple', day: '2026-12-22', price: 343.98, origin: 'live' },
    ],
  );
  // Later that day the row is the later price; the next day has one of its own.
  const later = priceApi({ 1: 88000, 3: 344 }, { asOf: NOW + HOUR });
  await syncLatest(env, { now: NOW + HOUR, fetch: later.fetcher, catalog: SMALL });
  const next = priceApi({ 1: 90000 }, { asOf: NOW + 24 * HOUR });
  await syncLatest(env, { now: NOW + 24 * HOUR, fetch: next.fetcher, catalog: SMALL });
  const days = db
    .prepare(`SELECT day, price FROM daily_prices WHERE asset_id = 'crypto/bitcoin' ORDER BY day`)
    .all();
  assert.deepEqual(
    days.map(({ day, price }) => [day, price]),
    [
      ['2026-12-22', 88000],
      ['2026-12-23', 90000],
    ],
  );
});

test('what requests cost is counted, and nothing is asked for past the allowance', async () => {
  const { env, db } = envWith({ MONTHLY_CREDITS: '2' });
  const first = priceApi({ 1: 1, 3: 1 });
  await syncLatest(env, { now: NOW, fetch: first.fetcher, catalog: SMALL });
  assert.ok(first.calls.every(({ key }) => key === 'key-test'));
  assert.deepEqual(
    { ...db.prepare('SELECT month, credits FROM provider_usage').get() },
    { month: '2026-12', credits: 2 },
  );
  const over = priceApi({ 1: 1.2, 3: 1.2 }, { asOf: NOW + HOUR });
  const report = await syncLatest(env, { now: NOW + HOUR, fetch: over.fetcher, catalog: SMALL });
  assert.equal(over.calls.length, 0);
  assert.equal(report.stored, 0);
  assert.match(report.error ?? '', /used up/);
  // What it knew stays, and a new month starts again.
  assert.equal(
    db.prepare(`SELECT price FROM latest_prices WHERE asset_id = 'stock/apple'`).get()!.price,
    1,
  );
  const january = Date.UTC(2027, 0, 1, 1);
  const next = priceApi({ 1: 1.3, 3: 1.3 }, { asOf: january });
  assert.equal(
    (await syncLatest(env, { now: january, fetch: next.fetcher, catalog: SMALL })).stored,
    2,
  );
});

test('a share is priced by the tokens that are traded, whatever the others say', async () => {
  const priced = async (tokens: TestToken[]) => {
    const { env, db } = envWith();
    await syncLatest(env, { now: NOW, fetch: priceApi({ 3: tokens }).fetcher, catalog: SMALL });
    return db.prepare(`SELECT price FROM latest_prices WHERE asset_id = 'stock/apple'`).get()
      ?.price;
  };
  // One missed a stock split, one is hardly traded, one is not traded at all.
  assert.equal(
    await priced([
      [1, 251, 970_000],
      [2, 98, 43_000],
      [3, 1005, 13],
      [4, 400, 0],
    ]),
    251,
  );
  // An issuer that adds dividends is left out while there is another.
  const withDividends: TestToken = [1, 84.7, 1_600_000, 'Ondo Assets'];
  assert.equal(await priced([withDividends, [2, 80.8, 400]]), 80.8);
  assert.equal(await priced([withDividends]), 84.7);
  // Little trade is better than none; none says nothing.
  assert.equal(await priced([[1, 10, 5]]), 10);
  assert.equal(await priced([[1, 10, 0]]), undefined);
  // One sold by the gram is no ounce.
  assert.equal(
    await priced([
      [1, 41.8, 500],
      [2, 1.3, 90_000, 'Token', 'Silver (Grams)'],
    ]),
    41.8,
  );
  // The traded one alone is far off: it counts a stock split the others do not yet.
  assert.equal(
    await priced([
      [1, 203, 30_000_000],
      [2, 1631, 900],
      [3, 1630, 0],
      [4, 1629, 0],
    ]),
    1630,
  );
});

test('a price from days ago, or a figure that is none, prices nothing', async () => {
  const { env } = envWith();
  const old = priceApi({ 1: 87000, 3: 343 }, { asOf: NOW - 5 * 24 * HOUR });
  assert.equal(
    (await syncLatest(env, { now: NOW, fetch: old.fetcher, catalog: SMALL })).missing,
    2,
  );
  const about = { kind: 'stock', maxAgeMs: 96 * HOUR, last: undefined, held: undefined, now: NOW };
  const quote = { ref: 'x', price: 10, currency: 'USD', asOf: NOW - 90 * HOUR };
  assert.equal(judge(quote, about), 'use');
  assert.equal(judge({ ...quote, price: 0 }, about), 'reject');
  assert.equal(judge({ ...quote, asOf: NOW + HOUR }, about), 'reject');
});

test('a price far from the last waits until it has lasted', async () => {
  const { env, db } = envWith();
  const run = (price: number, at: number) =>
    syncLatest(env, {
      now: at,
      fetch: priceApi({ 1: 1, 3: price }, { asOf: at }).fetcher,
      catalog: SMALL,
    });
  const current = () =>
    db.prepare(`SELECT price FROM latest_prices WHERE asset_id = 'stock/apple'`).get()!.price;
  await run(340, NOW);
  // A wrong tick, gone an hour later.
  assert.equal((await run(34, NOW + HOUR)).held, 1);
  assert.equal(current(), 340);
  await run(341, NOW + 2 * HOUR);
  assert.equal(current(), 341);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM held_prices').get()!.n, 0);
  // A ten for one split stays.
  await run(34.1, NOW + 3 * HOUR);
  await run(34.3, NOW + 6 * HOUR);
  assert.equal(current(), 341);
  await run(34.2, NOW + 9 * HOUR);
  assert.equal(current(), 34.2);
});

test('the same quote given again proves nothing', async () => {
  const { env, db } = envWith();
  const run = (price: number, at: number, asOf = at) =>
    syncLatest(env, {
      now: at,
      fetch: priceApi({ 1: 1, 3: price }, { asOf }).fetcher,
      catalog: SMALL,
    });
  const current = () =>
    db.prepare(`SELECT price FROM latest_prices WHERE asset_id = 'stock/apple'`).get()!.price;
  await run(300, NOW);
  await run(30, NOW + HOUR);
  // The market closed on a wrong tick.
  await run(30, NOW + 9 * HOUR, NOW + HOUR);
  assert.equal(current(), 300);
  await run(30, NOW + 10 * HOUR);
  assert.equal(current(), 30);
  // Nor does one from before a price that was believed since.
  await run(90, NOW + 11 * HOUR, NOW + 2 * HOUR);
  await run(90, NOW + 12 * HOUR);
  assert.equal(current(), 30);
});

test('a slow run does not put an older price over a newer one', async () => {
  const { env, db } = envWith();
  const api = (price: number, asOf: number) =>
    priceApi({ 1: price, 3: price }, { asOf }).fetcher as typeof fetch;
  await syncLatest(env, { now: NOW, fetch: api(300, NOW), catalog: SMALL });
  const at = NOW + HOUR;
  // While this one waits for its answer, another starts and finishes.
  await syncLatest(env, {
    now: at,
    fetch: async (...asked) => {
      await syncLatest(env, { now: at, fetch: api(310, at), catalog: SMALL });
      return api(305, at - 10_000)(...asked);
    },
    catalog: SMALL,
  });
  for (const table of ['latest_prices', 'daily_prices'])
    assert.equal(
      db.prepare(`SELECT price FROM ${table} WHERE asset_id = 'stock/apple'`).get()!.price,
      310,
      table,
    );
});

test('the next provider is asked for what the first could not price', async () => {
  const { env, db } = envWith();
  const two = catalog(
    'v2',
    asset('stock/apple', '', {
      sources: [
        ['someone-else', 'AAPL'],
        ['onchain', 'rwa:3'],
      ],
    }),
  );
  const { fetcher } = priceApi({ 3: 343 });
  await syncLatest(env, { now: NOW, fetch: fetcher, catalog: two });
  assert.deepEqual(
    { ...db.prepare('SELECT provider, price FROM latest_prices').get() },
    { provider: 'onchain', price: 343 },
  );
});

test('the catalogue is taken in when it changes, and what left it is no longer served', async () => {
  const { env, db } = envWith();
  await syncLatest(env, {
    now: NOW,
    fetch: priceApi({ 1: 1, 3: 2 }).fetcher,
    catalog: SMALL,
  });
  const less = catalog('v2', asset('stock/apple', 'rwa:4'));
  await syncLatest(env, {
    now: NOW + HOUR,
    fetch: priceApi({ 4: 2.1 }, { asOf: NOW + HOUR }).fetcher,
    catalog: less,
  });
  assert.deepEqual(
    db
      .prepare('SELECT id, active FROM assets ORDER BY id')
      .all()
      .map((row) => ({ ...row })),
    [
      { id: 'crypto/bitcoin', active: 0 },
      { id: 'stock/apple', active: 1 },
    ],
  );
  const prices = await readLatest(env.DB);
  assert.deepEqual(Object.keys(prices), ['stock/apple']);
  const days = await readDaily(
    env.DB,
    ['crypto/bitcoin', 'stock/apple'],
    '2026-01-01',
    '2026-12-31',
  );
  assert.deepEqual([...new Set(days.map(({ assetId }) => assetId))], ['stock/apple']);
  assert.equal(prices['stock/apple']!.price, 2.1);
});

test('history is queued for all, fetched a little at a time, and never over a live day', async () => {
  const { env, db } = envWith({ HISTORY_PER_RUN: '0' });
  await syncLatest(env, {
    now: NOW,
    fetch: priceApi({ 1: 87000, 3: 343 }).fetcher,
    catalog: SMALL,
  });
  assert.equal(await syncHistory(env, { now: NOW }), null);
  assert.equal(
    db.prepare(`SELECT COUNT(*) AS n FROM history_jobs WHERE status = 'pending'`).get()!.n,
    2,
  );

  const midnight = (date: number) => iso(Date.UTC(2026, 11, date));
  const asked: URLSearchParams[] = [];
  const history = (async (input: string) => {
    const url = new URL(input);
    if (url.pathname.includes('real-world-assets')) {
      const tokens: TestToken[] = [
        [70, 343, 900],
        [71, 360, 9000, 'Ondo Assets'],
      ];
      return Response.json({ data: { rwa_assets: [rwa(3, tokens, iso(NOW))] } });
    }
    asked.push(url.searchParams);
    const quotes = (from: number) =>
      [21, 22].map((date, at) => ({
        timestamp: midnight(date),
        quote: { USD: { price: from + at, volume_24h: 500 } },
      }));
    const ids = url.searchParams.get('id')!.split(',');
    return Response.json({
      status: { credit_count: 4 },
      data: Object.fromEntries(
        ids.map((id) => [id, { id: Number(id), quotes: quotes(id === '70' ? 338 : 86000) }]),
      ),
    });
  }) as typeof fetch;
  // A day seen live is kept as it was.
  db.prepare(
    `INSERT INTO daily_prices VALUES ('stock/apple', '2026-12-21', 339.5, 'USD', 'onchain', 'live', 0)`,
  ).run();
  const first = await syncHistory({ ...env, HISTORY_PER_RUN: '1' }, { now: NOW, fetch: history });
  const second = await syncHistory({ ...env, HISTORY_PER_RUN: '5' }, { now: NOW, fetch: history });
  assert.deepEqual([first!.asked, second!.asked, second!.error], [1, 1, null]);
  // The share by the token that prices it now, from the midnight after its first day.
  assert.deepEqual(asked.map((query) => query.get('id')).sort(), ['1', '70']);
  assert.equal(asked[0]!.get('time_start'), '2025-12-24T00:00:00.000Z');
  assert.deepEqual(
    db
      .prepare(
        `SELECT day, price, origin FROM daily_prices WHERE asset_id = 'stock/apple' ORDER BY day`,
      )
      .all()
      .map((row) => ({ ...row })),
    [
      { day: '2026-12-20', price: 338, origin: 'backfill' },
      { day: '2026-12-21', price: 339.5, origin: 'live' },
      { day: '2026-12-22', price: 343, origin: 'live' },
    ],
  );
  assert.equal(
    await syncHistory({ ...env, HISTORY_PER_RUN: '5' }, { now: NOW, fetch: history }).then(
      (r) => r!.asked,
    ),
    0,
  );
});

test('history that ends nowhere near today’s price is refused, and tried a few times', async () => {
  const { env, db } = envWith({ HISTORY_PER_RUN: '5' });
  await syncLatest(env, {
    now: NOW,
    fetch: priceApi({ 1: 87000 }).fetcher,
    catalog: catalog('v1', SMALL.assets[0]!),
  });
  const quotes = [{ timestamp: iso(Date.UTC(2026, 11, 22)), quote: { USD: { price: 5 } } }];
  const wrong = (async () =>
    Response.json({ data: { 1: { id: 1, quotes } } })) as unknown as typeof fetch;
  for (let run = 0; run < 6; run += 1) await syncHistory(env, { now: NOW + run, fetch: wrong });
  const job = db.prepare('SELECT status, attempts, last_error FROM history_jobs').get()!;
  assert.deepEqual([job.status, job.attempts], ['failed', 5]);
  assert.match(String(job.last_error), /ends at 5/);
  assert.equal(
    db.prepare(`SELECT COUNT(*) AS n FROM daily_prices WHERE origin = 'backfill'`).get()!.n,
    0,
  );
});

test('the app reads prices with a signed request, and nobody else does', async () => {
  const secret = 'shared';
  const { env } = envWith({ MONEY2TIME_REQUEST_SIGNING_KEY: secret });
  await syncLatest(env, {
    now: NOW,
    fetch: priceApi({ 1: 87000, 3: 343 }).fetcher,
    catalog: SMALL,
  });
  const ask = (path: string, sign = true) => {
    const timestamp = String(Date.now());
    const signature = createHmac('sha256', secret)
      .update(`${timestamp}.${path.split('?')[0]}`)
      .digest('hex');
    return worker.fetch!(
      new Request(`https://x${path}`, {
        headers: sign ? { 'X-Timestamp': timestamp, 'X-Signature': signature } : {},
      }) as never,
      env,
      { waitUntil() {} } as never,
    );
  };
  assert.equal((await ask('/v1/latest', false)).status, 401);
  const latest = (await (await ask('/v1/latest')).json()) as {
    prices: Record<string, { price: number; firstDay: string }>;
  };
  assert.deepEqual(latest.prices['stock/apple'], {
    price: 343,
    currency: 'USD',
    asOf: NOW - 60_000,
    firstDay: '2026-12-22',
  });
  const daily = await ask('/v1/daily?asset=stock/apple&from=2026-12-01&to=2026-12-31');
  assert.deepEqual(await daily.json(), {
    currency: 'USD',
    days: { '2026-12-22': 343 },
  });
  assert.equal((await ask('/v1/daily?asset=stock/apple&from=x&to=2026-12-31')).status, 400);
  assert.equal((await ask('/v1/other')).status, 404);
  const rpc = await new MarketData({} as ExecutionContext, env).daily(
    ['stock/apple', 'no such'],
    '2026-01-01',
    '2026-12-31',
  );
  assert.equal(rpc.length, 1);
});

test('the real catalogue fits two requests', () => {
  const refs = CATALOG.assets.flatMap(({ sources }) => sources.map(([, ref]) => ref));
  assert.ok(refs.every((ref) => /^(coin|rwa):\d+$/.test(ref)));
  assert.equal(new Set(refs).size, refs.length);
  for (const kind of ['coin:', 'rwa:']) {
    assert.ok(refs.filter((ref) => ref.startsWith(kind)).length <= 250);
  }
});

test('credits spent are counted even when the prices cannot be stored', async () => {
  const { env, db } = envWith();
  const { fetcher } = priceApi({ 1: 87000, 3: 340 });
  db.exec('DROP VIEW tracked_assets; DROP TABLE latest_prices');
  db.exec('CREATE TABLE latest_prices (asset_id, price, currency, as_of)');
  await assert.rejects(syncLatest(env, { now: NOW, fetch: fetcher, catalog: SMALL }));
  assert.deepEqual({ ...db.prepare('SELECT credits FROM provider_usage').get() }, { credits: 2 });
});

test('without the address or key of the price API nothing is asked for, and the run says so', async () => {
  const { env } = envWith({ ONCHAIN_API_URL: undefined });
  const { fetcher, calls } = priceApi({ 1: 87000 });
  const report = await syncLatest(env, { now: NOW, fetch: fetcher, catalog: SMALL });
  assert.deepEqual(
    [report.stored, report.error],
    [0, 'ONCHAIN_API_URL or ONCHAIN_API_KEY is not set'],
  );
  assert.equal(calls.length, 0);
});

test('a day whose price was gone again is left out of history, a split is not', () => {
  const days = (prices: number[]) =>
    prices.map((price, at) => ({ day: `2026-01-${10 + at}`, price, currency: 'USD' }));
  const kept = (prices: number[], kind = 'etf') =>
    withoutSpikes(days(prices), kind).map(({ price }) => price);
  assert.deepEqual(kept([786, 780, 1124, 785, 622, 779, 781]), [786, 780, 785, 779, 781]);
  const split = [760, 761, 762, 190, 191, 192];
  assert.deepEqual(kept(split), split);
  assert.deepEqual(kept([10, 10, 14, 10, 10], 'crypto'), [10, 10, 14, 10, 10]);
  // Also next to the last day.
  assert.deepEqual(kept([100, 100, 100, 1000, 100]), [100, 100, 100, 100]);
  // Even while the price is falling.
  assert.deepEqual(kept([176, 202, 201, 1433, 180, 156, 126]), [176, 202, 201, 180, 156, 126]);
});

test('one request failing leaves the other’s prices, and is told with what it cost', async () => {
  const { env, db } = envWith();
  const good = priceApi({ 3: 343 });
  const fetcher = (async (input: string, init?: RequestInit) =>
    input.includes('/cryptocurrency/')
      ? Response.json({ status: { credit_count: 1 } }, { status: 500 })
      : good.fetcher(input, init)) as typeof fetch;
  const report = await syncLatest(env, { now: NOW, fetch: fetcher, catalog: SMALL });
  assert.deepEqual([report.stored, report.missing], [1, 1]);
  assert.match(report.error ?? '', /HTTP 500/);
  assert.equal(db.prepare('SELECT credits FROM provider_usage').get()!.credits, 2);
});

test('history takes only the asset’s own days, and asks again when they are cut short', async () => {
  const { env, db } = envWith({ HISTORY_PER_RUN: '5' });
  const coin = catalog('v1', SMALL.assets[0]!);
  await syncLatest(env, { now: NOW, fetch: priceApi({ 1: 87000 }).fetcher, catalog: coin });
  const on = (day: number, price: number) => ({
    timestamp: iso(Date.UTC(2026, 11, day)),
    quote: { USD: { price } },
  });
  const run = async (data: object) => {
    const fetcher = (async () => Response.json({ data })) as unknown as typeof fetch;
    return (await syncHistory(env, { now: NOW, fetch: fetcher }))!.error;
  };
  assert.match((await run({ 2: { id: 2, quotes: [on(22, 87000)] } }))!, /no days came back/);
  assert.match((await run({ 1: { id: 1, quotes: [on(3, 87000)] } }))!, /ends on 2026-12-02/);
  const broken = { quote: { USD: { price: 5 } } };
  assert.equal(await run({ 1: { id: 1, quotes: [on(21, 86000), broken, on(22, 87000)] } }), null);
  const kept = db.prepare(`SELECT day FROM daily_prices WHERE origin = 'backfill' ORDER BY day`);
  assert.deepEqual(
    kept.all().map(({ day }) => day),
    ['2026-12-20', '2026-12-21'],
  );
});

test('without a signing key every request is refused, outside local development', async () => {
  const ask = (more: Partial<Env>) =>
    worker.fetch!(
      new Request('https://x/v1/latest') as never,
      envWith(more).env,
      { waitUntil() {} } as never,
    );
  assert.equal((await ask({})).status, 401);
  assert.equal((await ask({ ALLOW_UNSIGNED_REQUESTS: 'true' })).status, 200);
  assert.equal(
    (await ask({ ALLOW_UNSIGNED_REQUESTS: 'true', MONEY2TIME_REQUEST_SIGNING_KEY: 'k' })).status,
    401,
  );
});

test('the per-minute limit counts an IPv6 client by its /64', async () => {
  const keys: string[] = [];
  const LIMITER = {
    limit: async ({ key }: { key: string }) => {
      keys.push(key);
      return { success: false };
    },
  };
  const response = await worker.fetch!(
    new Request('https://x/v1/latest', {
      headers: { 'cf-connecting-ip': '2a01:4f8:c17:1a2b::1' },
    }) as never,
    envWith({ LIMITER }).env,
    { waitUntil() {} } as never,
  );
  assert.equal(response.status, 429);
  assert.deepEqual(keys, ['2a01:4f8:c17:1a2b::/64']);
});
