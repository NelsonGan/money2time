import assert from 'node:assert/strict';
import { test } from 'node:test';

import { handleRequest } from '../src/index.ts';
import { env, webhook } from './fixtures.ts';

function request(
  body: unknown,
  auth: string | null = 'Bearer webhook-secret',
  path = '/revenuecat',
) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (auth !== null) headers.Authorization = auth;
  return new Request(`https://workers-ad-conversions.money2time.com${path}`, {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function tiktok(answer: unknown = { code: 0, message: 'OK' }, status = 200) {
  const bodies: unknown[] = [];
  const fetcher = (async (_url: string, init: RequestInit) => {
    bodies.push(JSON.parse(String(init.body)));
    return new Response(JSON.stringify(answer), { status });
  }) as unknown as typeof fetch;
  return { bodies, fetcher };
}

test('only POST /revenuecat exists', async () => {
  const { fetcher } = tiktok();
  assert.equal((await handleRequest(request(webhook(), null, '/'), env, fetcher)).status, 404);
  const get = new Request('https://workers-ad-conversions.money2time.com/revenuecat');
  assert.equal((await handleRequest(get, env, fetcher)).status, 405);
});

test('a wrong or missing Authorization header is refused before anything is read', async () => {
  const { bodies, fetcher } = tiktok();
  assert.equal((await handleRequest(request(webhook(), null), env, fetcher)).status, 401);
  assert.equal((await handleRequest(request(webhook(), 'Bearer nope'), env, fetcher)).status, 401);
  assert.equal((await handleRequest(request('not json', 'Bearer nope'), env, fetcher)).status, 401);
  assert.equal(bodies.length, 0);
});

test('without the webhook secret the Worker answers 503, so RevenueCat retries', async () => {
  const { bodies, fetcher } = tiktok();
  const response = await handleRequest(
    request(webhook()),
    { ...env, REVENUECAT_WEBHOOK_AUTH: undefined },
    fetcher,
  );
  assert.equal(response.status, 503);
  assert.equal(bodies.length, 0);
});

test('a bad body is a 400', async () => {
  const { fetcher } = tiktok();
  assert.equal((await handleRequest(request('{'), env, fetcher)).status, 400);
  assert.equal((await handleRequest(request({ event: {} }), env, fetcher)).status, 400);
});

test('a purchase is relayed and acknowledged', async () => {
  const { bodies, fetcher } = tiktok();
  const response = await handleRequest(request(webhook()), env, fetcher);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, sent: 2 });
  assert.equal(bodies.length, 1);
});

test('a skipped event is acknowledged without calling TikTok', async () => {
  const { bodies, fetcher } = tiktok();
  const response = await handleRequest(
    request(webhook({ is_trial_conversion: false })),
    env,
    fetcher,
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, sent: 0, skipped: 'event_type' });
  assert.equal(bodies.length, 0);
});

test('a TikTok failure or a missing token is a 5xx, so RevenueCat retries', async () => {
  const failing = tiktok({ code: 50000, message: 'busy' });
  assert.equal((await handleRequest(request(webhook()), env, failing.fetcher)).status, 502);
  const limited = tiktok({ code: 40100, message: 'Too many requests' });
  assert.equal((await handleRequest(request(webhook()), env, limited.fetcher)).status, 502);
  const { bodies, fetcher } = tiktok();
  const response = await handleRequest(
    request(webhook()),
    { ...env, TIKTOK_ACCESS_TOKEN: '' },
    fetcher,
  );
  assert.equal(response.status, 503);
  assert.equal(bodies.length, 0);
});

test('a body over 64 KB is refused unread', async () => {
  const { fetcher } = tiktok();
  const big = JSON.stringify(webhook({ padding: 'x'.repeat(70_000) }));
  assert.equal((await handleRequest(request(big), env, fetcher)).status, 413);
});

test('a request TikTok refuses as such is acknowledged, not retried five times', async () => {
  const { bodies, fetcher } = tiktok({ code: 40002, message: 'Invalid parameters' });
  const response = await handleRequest(request(webhook()), env, fetcher);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ok: false,
    sent: 0,
    error: 'upstream_rejected',
    code: 40002,
  });
  assert.equal(bodies.length, 1);
});
