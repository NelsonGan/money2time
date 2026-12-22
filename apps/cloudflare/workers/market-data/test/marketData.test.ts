import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';

import { CATALOG } from '../src/catalog.generated';
import worker, { MarketData } from '../src/index';
import { judge } from '../src/quality';
import { readLatest } from '../src/store';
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
  asset('crypto/bitcoin', 'coin:bitcoin', { unit: 'coin' }),
  asset('stock/apple', 'rwa:apple'),
);

/** The on-chain price API, as far as this Worker knows it. */
function priceApi(
  prices: Record<string, number>,
  options: { asOf?: number; refuse?: (withKey: boolean) => number | null } = {},
) {
  const calls: { path: string; key: boolean }[] = [];
  const fetcher = (async (input: string, init?: RequestInit) => {
    const url = new URL(input);
    const key = new Headers(init?.headers).has('x-cg-demo-api-key');
    calls.push({ path: url.pathname + url.search, key });
    const status = options.refuse?.(key);
    if (status) return new Response('{}', { status });
    const last_updated = iso(options.asOf ?? NOW - 60_000);
    const ids = (url.searchParams.get('ids') ?? '').split(',').filter((id) => id in prices);
    const tokenized = url.pathname.endsWith('/rwas/markets');
    return Response.json(
      ids.map((id) => {
        const figures = { current_price: prices[id], last_updated };
        return tokenized ? { id, tokenized_market_data: figures } : { id, ...figures };
      }),
    );
  }) as typeof fetch;
  return { fetcher, calls };
}
const envWith = (more: Partial<Env> = {}) => {
  const { d1, db } = testD1();
  return { env: { DB: d1, ONCHAIN_API_URL: 'https://prices.test/v1', ...more } as Env, db };
};

test('two requests price everything, stored as the current price and the day’s', async () => {
  const { env, db } = envWith();
  const { fetcher, calls } = priceApi({ bitcoin: 87000, apple: 343.98 });
  const report = await syncLatest(env, { now: NOW, fetch: fetcher, catalog: SMALL });
  assert.deepEqual([report.asked, report.stored, report.missing, report.error], [2, 2, 0, null]);
  assert.equal(calls.length, 2);
  assert.deepEqual(
    db
      .prepare('SELECT id, price, priced_at, provider, ref, days FROM tracked_assets')
      .all()
      .map((row) => Object.values(row as object)),
    [
      ['crypto/bitcoin', 87000, '2026-12-22 06:06:00', 'onchain', 'coin:bitcoin', 1],
      ['stock/apple', 343.98, '2026-12-22 06:06:00', 'onchain', 'rwa:apple', 1],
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
  const later = priceApi({ bitcoin: 88000, apple: 344 }, { asOf: NOW + HOUR });
  await syncLatest(env, { now: NOW + HOUR, fetch: later.fetcher, catalog: SMALL });
  const next = priceApi({ bitcoin: 90000 }, { asOf: NOW + 24 * HOUR });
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

test('credits are spent only when asking for free is refused, and never past the allowance', async () => {
  const { env, db } = envWith({ ONCHAIN_API_KEY: 'key-test', MONTHLY_CREDITS: '2' });
  const free = priceApi({ bitcoin: 1, apple: 1 });
  await syncLatest(env, { now: NOW, fetch: free.fetcher, catalog: SMALL });
  assert.ok(free.calls.every(({ key }) => !key));

  const refuse = (withKey: boolean) => (withKey ? null : 429);
  const paid = priceApi({ bitcoin: 1.1, apple: 1.1 }, { asOf: NOW + HOUR, refuse });
  const report = await syncLatest(env, { now: NOW + HOUR, fetch: paid.fetcher, catalog: SMALL });
  assert.equal(report.stored, 2);
  assert.deepEqual(
    paid.calls.map(({ key }) => key),
    [false, true, false, true],
  );
  assert.deepEqual(
    { ...db.prepare('SELECT month, free, credits FROM provider_usage').get() },
    { month: '2026-12', free: 4, credits: 2 },
  );

  const over = priceApi({ bitcoin: 1.2, apple: 1.2 }, { asOf: NOW + 2 * HOUR, refuse });
  const spent = await syncLatest(env, { now: NOW + 2 * HOUR, fetch: over.fetcher, catalog: SMALL });
  assert.ok(over.calls.every(({ key }) => !key));
  assert.equal(spent.stored, 0);
  assert.match(spent.error ?? '', /HTTP 429/);
  // What it knew stays.
  assert.equal(
    db.prepare(`SELECT price FROM latest_prices WHERE asset_id = 'stock/apple'`).get()!.price,
    1.1,
  );
});

test('a token nobody has traded for days, or a figure that is none, prices nothing', async () => {
  const { env } = envWith();
  const old = priceApi({ bitcoin: 87000, apple: 343 }, { asOf: NOW - 5 * 24 * HOUR });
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
      fetch: priceApi({ bitcoin: 1, apple: price }, { asOf: at }).fetcher,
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

test('the next provider is asked for what the first could not price', async () => {
  const { env, db } = envWith();
  const two = catalog(
    'v2',
    asset('stock/apple', '', {
      sources: [
        ['someone-else', 'AAPL'],
        ['onchain', 'rwa:apple'],
      ],
    }),
  );
  const { fetcher } = priceApi({ apple: 343 });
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
    fetch: priceApi({ bitcoin: 1, apple: 2 }).fetcher,
    catalog: SMALL,
  });
  const less = catalog('v2', asset('stock/apple', 'rwa:apple-inc'));
  await syncLatest(env, {
    now: NOW + HOUR,
    fetch: priceApi({ 'apple-inc': 2.1 }, { asOf: NOW + HOUR }).fetcher,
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
  assert.equal(prices['stock/apple']!.price, 2.1);
});

test('history is queued for all, fetched a little at a time, and never over a live day', async () => {
  const { env, db } = envWith({ HISTORY_PER_RUN: '0' });
  await syncLatest(env, {
    now: NOW,
    fetch: priceApi({ bitcoin: 87000, apple: 343 }).fetcher,
    catalog: SMALL,
  });
  assert.equal(await syncHistory(env, { now: NOW }), null);
  assert.equal(
    db.prepare(`SELECT COUNT(*) AS n FROM history_jobs WHERE status = 'pending'`).get()!.n,
    2,
  );

  const day = 24 * HOUR;
  const midnight = Date.UTC(2026, 11, 22);
  const asked: string[] = [];
  const history = (async (input: string) => {
    const url = new URL(input);
    asked.push(url.pathname);
    if (url.pathname.endsWith('/rwas/apple'))
      return Response.json({ id: 'apple', tokens: [{ id: 'apple-xstock' }] });
    const base = url.pathname.includes('apple-xstock') ? 340 : 86000;
    return Response.json({
      prices: [
        [midnight - day, base - 2],
        [midnight, base - 1],
        [NOW, base],
      ],
    });
  }) as typeof fetch;
  // A day seen live is kept as it was.
  db.prepare(
    `INSERT INTO daily_prices VALUES ('stock/apple', '2026-12-21', 339.5, 'USD', 'onchain', 'live', 0)`,
  ).run();
  const first = await syncHistory({ ...env, HISTORY_PER_RUN: '1' }, { now: NOW, fetch: history });
  const second = await syncHistory({ ...env, HISTORY_PER_RUN: '5' }, { now: NOW, fetch: history });
  assert.deepEqual([first!.asked, second!.asked, second!.error], [1, 1, null]);
  assert.ok(asked.some((path) => path.includes('/coins/apple-xstock/market_chart')));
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
    fetch: priceApi({ bitcoin: 87000 }).fetcher,
    catalog: catalog('v1', SMALL.assets[0]!),
  });
  const wrong = (async () =>
    Response.json({ prices: [[NOW - 24 * HOUR, 5]] })) as unknown as typeof fetch;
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
    fetch: priceApi({ bitcoin: 87000, apple: 343 }).fetcher,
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
  assert.ok(refs.every((ref) => /^(coin|rwa):[a-z0-9-]+$/.test(ref)));
  assert.equal(new Set(refs).size, refs.length);
  for (const kind of ['coin:', 'rwa:']) {
    assert.ok(refs.filter((ref) => ref.startsWith(kind)).length <= 250);
  }
});

test('credits spent are counted even when the prices cannot be stored', async () => {
  const { env, db } = envWith({ ONCHAIN_API_KEY: 'key-test' });
  const { fetcher } = priceApi(
    { bitcoin: 87000, apple: 340 },
    { refuse: (withKey) => (withKey ? null : 429) },
  );
  db.exec('DROP VIEW tracked_assets; DROP TABLE latest_prices');
  db.exec('CREATE TABLE latest_prices (asset_id, price, currency, as_of)');
  await assert.rejects(syncLatest(env, { now: NOW, fetch: fetcher, catalog: SMALL }));
  assert.deepEqual(
    { ...db.prepare('SELECT free, credits FROM provider_usage').get() },
    {
      free: 2,
      credits: 2,
    },
  );
});

test('without the address of the price API nothing is asked for, and the run says so', async () => {
  const { env } = envWith({ ONCHAIN_API_URL: undefined });
  const { fetcher, calls } = priceApi({ bitcoin: 87000 });
  const report = await syncLatest(env, { now: NOW, fetch: fetcher, catalog: SMALL });
  assert.deepEqual([report.stored, report.error], [0, 'ONCHAIN_API_URL is not set']);
  assert.equal(calls.length, 0);
});
