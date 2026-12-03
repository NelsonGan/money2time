import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseWebhook, type RevenueCatEvent } from '../src/revenuecat.ts';
import {
  buildTikTokEvents,
  sendTikTokEvents,
  sha256Hex,
  TIKTOK_EVENTS_URL,
} from '../src/tiktok.ts';
import { ANDROID_APP_ID, env, IOS_APP_ID, webhook } from './fixtures.ts';

function event(fields: Record<string, unknown> = {}): RevenueCatEvent {
  const parsed = parseWebhook(webhook(fields));
  assert.ok(parsed);
  return parsed;
}

async function plan(fields: Record<string, unknown> = {}, overrides: Partial<typeof env> = {}) {
  return buildTikTokEvents(event(fields), { ...env, ...overrides });
}

const USER_HASH = await sha256Hex('m2t_3f6c1a2b-9d8e-4f00-8a1b-2c3d4e5f6a7b');

test('sha256Hex matches the SDK: lowercase hex of the string as given', async () => {
  assert.equal(
    await sha256Hex('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  );
});

test('a free trial starting is StartTrial, with no value', async () => {
  const result = await plan({ period_type: 'TRIAL', price: 0, price_in_purchased_currency: 0 });
  assert.equal(result.kind, 'send');
  if (result.kind !== 'send') return;
  assert.equal(result.eventSourceId, IOS_APP_ID);
  assert.equal(result.testEventCode, null);
  assert.deepEqual(result.events, [
    {
      event: 'StartTrial',
      event_time: 1_764_729_600,
      event_id: 'CD489E0E-5D52-4B3D-A6D8-4C8E1A4C5E3F',
      user: {
        external_id: USER_HASH,
        ip: '203.0.113.7',
        idfv: '0F1E2D3C-4B5A-6978-8796-A5B4C3D2E1F0',
        att_status: 'NOT_DETERMINED',
      },
      app: { app_id: '6760418898', app_name: 'Money2Time' },
    },
  ]);
});

test('a first paid subscription is Subscribe and Purchase, in the currency paid', async () => {
  const result = await plan();
  assert.equal(result.kind, 'send');
  if (result.kind !== 'send') return;
  assert.deepEqual(
    result.events.map((e) => e.event),
    ['Subscribe', 'Purchase'],
  );
  for (const e of result.events) {
    // One id for both: TikTok dedupes on event name and event_id together.
    assert.equal(e.event_id, 'CD489E0E-5D52-4B3D-A6D8-4C8E1A4C5E3F');
    assert.deepEqual(e.properties, {
      currency: 'MYR',
      value: 99.9,
      content_type: 'product',
      contents: [{ content_id: 'money2time_pro_yearly', price: 99.9, quantity: 1 }],
      order_id: '2000000999999999',
    });
  }
  // Never the customer's email or other attributes.
  assert.ok(!JSON.stringify(result).includes('someone@example.com'));
});

test('a paid introductory or prepaid period counts as the first charge', async () => {
  for (const period_type of ['INTRO', 'PREPAID']) {
    const result = await plan({ period_type });
    assert.equal(result.kind, 'send');
  }
});

test('a trial converting is Subscribe and Purchase; other renewals are skipped', async () => {
  const conversion = await plan({
    type: 'RENEWAL',
    is_trial_conversion: true,
    purchased_at_ms: 1_765_334_400_000,
  });
  assert.equal(conversion.kind, 'send');
  if (conversion.kind === 'send') {
    assert.deepEqual(
      conversion.events.map((e) => [e.event, e.event_time]),
      [
        ['Subscribe', 1_765_334_400],
        ['Purchase', 1_765_334_400],
      ],
    );
  }
  assert.deepEqual(await plan({ type: 'RENEWAL', is_trial_conversion: false }), {
    kind: 'skip',
    reason: 'event_type',
  });
});

test('a lifetime purchase is Purchase only', async () => {
  const result = await plan({ type: 'NON_RENEWING_PURCHASE', period_type: 'NORMAL' });
  assert.equal(result.kind, 'send');
  if (result.kind === 'send')
    assert.deepEqual(
      result.events.map((e) => e.event),
      ['Purchase'],
    );
});

test('cancellations, refunds, expirations and the like are never sent', async () => {
  for (const type of [
    'CANCELLATION',
    'UNCANCELLATION',
    'EXPIRATION',
    'BILLING_ISSUE',
    'PRODUCT_CHANGE',
    'SUBSCRIPTION_PAUSED',
    'SUBSCRIPTION_EXTENDED',
    'TRANSFER',
    'TEMPORARY_ENTITLEMENT_GRANT',
    'REFUND_REVERSED',
    'TEST',
  ]) {
    assert.deepEqual(await plan({ type }), { kind: 'skip', reason: 'event_type' }, type);
  }
  assert.deepEqual(await plan({ period_type: 'PROMOTIONAL' }), {
    kind: 'skip',
    reason: 'event_type',
  });
});

test('Google Play purchases use the Android app, without iOS identifiers', async () => {
  const result = await plan({
    store: 'PLAY_STORE',
    subscriber_attributes: {
      tiktok_app_id: { value: ANDROID_APP_ID, updated_at_ms: 1 },
    },
  });
  assert.equal(result.kind, 'send');
  if (result.kind !== 'send') return;
  assert.equal(result.eventSourceId, ANDROID_APP_ID);
  assert.deepEqual(result.events[0].app, {
    app_id: 'com.nelsongan.money2time',
    app_name: 'Money2Time',
  });
  assert.deepEqual(result.events[0].user, { external_id: USER_HASH });
});

test('other stores are skipped', async () => {
  for (const store of ['STRIPE', 'PROMOTIONAL', 'AMAZON', 'RC_BILLING', 'TEST_STORE', '']) {
    assert.deepEqual(await plan({ store }), { kind: 'skip', reason: 'store' }, store);
  }
});

test('customers the TikTok SDK did not identify are never sent', async () => {
  assert.deepEqual(await plan({ subscriber_attributes: {} }), {
    kind: 'skip',
    reason: 'no_tiktok_identity',
  });
  // A deleted attribute arrives with an empty value.
  assert.deepEqual(
    await plan({ subscriber_attributes: { tiktok_app_id: { value: '', updated_at_ms: 1 } } }),
    { kind: 'skip', reason: 'no_tiktok_identity' },
  );
});

test('purchases from consent-region stores and family sharing are skipped', async () => {
  for (const country_code of ['DE', 'fr', 'GB', 'CH', 'NO']) {
    assert.deepEqual(await plan({ country_code }), { kind: 'skip', reason: 'consent_region' });
  }
  assert.deepEqual(await plan({ is_family_share: true }), {
    kind: 'skip',
    reason: 'family_share',
  });
});

test('sandbox purchases go only to Test events, and only with a test code', async () => {
  assert.deepEqual(await plan({ environment: 'SANDBOX' }), { kind: 'skip', reason: 'sandbox' });
  assert.deepEqual(await plan({ environment: undefined }), { kind: 'skip', reason: 'sandbox' });
  const testing = await plan({ environment: 'SANDBOX' }, { TIKTOK_TEST_EVENT_CODE: 'TEST123' });
  assert.equal(testing.kind, 'send');
  if (testing.kind === 'send') assert.equal(testing.testEventCode, 'TEST123');
  // Production purchases never carry the code, even while it is set.
  const live = await plan({}, { TIKTOK_TEST_EVENT_CODE: 'TEST123' });
  assert.equal(live.kind, 'send');
  if (live.kind === 'send') assert.equal(live.testEventCode, null);
});

test('a charge without a price is skipped; a missing local price falls back to USD', async () => {
  assert.deepEqual(await plan({ price: 0, price_in_purchased_currency: 0 }), {
    kind: 'skip',
    reason: 'no_charge',
  });
  const usd = await plan({ price_in_purchased_currency: null, currency: null });
  assert.equal(usd.kind, 'send');
  if (usd.kind === 'send') {
    assert.equal(usd.events[0].properties?.currency, 'USD');
    assert.equal(usd.events[0].properties?.value, 21.17);
  }
});

test('a platform without its TikTok App ID is skipped', async () => {
  assert.deepEqual(await plan({}, { TIKTOK_IOS_APP_ID: '' }), {
    kind: 'skip',
    reason: 'not_configured',
  });
});

test('a per-app access token wins over the shared one', async () => {
  const { accessTokenFor } = await import('../src/tiktok.ts');
  assert.equal(accessTokenFor('ios', { TIKTOK_ACCESS_TOKEN: 'shared' }), 'shared');
  assert.equal(
    accessTokenFor('ios', { TIKTOK_ACCESS_TOKEN: 'shared', TIKTOK_IOS_ACCESS_TOKEN: 'ios' }),
    'ios',
  );
  assert.equal(
    accessTokenFor('android', { TIKTOK_ACCESS_TOKEN: '', TIKTOK_IOS_ACCESS_TOKEN: 'ios' }),
    null,
  );
});

test('sendTikTokEvents posts one app request with the access token', async () => {
  const result = await plan({}, { TIKTOK_TEST_EVENT_CODE: 'TEST123' });
  assert.equal(result.kind, 'send');
  if (result.kind !== 'send') return;
  const calls: { url: string; init: RequestInit }[] = [];
  const fetcher = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({ code: 0, message: 'OK', data: {} }));
  }) as unknown as typeof fetch;
  assert.deepEqual(await sendTikTokEvents(result, 'tiktok-token', fetcher), { ok: true });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, TIKTOK_EVENTS_URL);
  const headers = calls[0].init.headers as Record<string, string>;
  assert.equal(headers['Access-Token'], 'tiktok-token');
  const body = JSON.parse(String(calls[0].init.body));
  assert.equal(body.event_source, 'app');
  assert.equal(body.event_source_id, IOS_APP_ID);
  assert.equal(body.test_event_code, undefined);
  assert.equal(body.data.length, 2);
});

test('sendTikTokEvents fails on a non-zero code, an HTTP error or no answer', async () => {
  const result = await plan();
  assert.equal(result.kind, 'send');
  if (result.kind !== 'send') return;
  const answer = (body: unknown, status = 200) =>
    (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
  assert.deepEqual(await sendTikTokEvents(result, 't', answer({ code: 40001, message: 'x' })), {
    ok: false,
    status: 200,
    code: 40001,
  });
  assert.deepEqual(await sendTikTokEvents(result, 't', answer({}, 500)), {
    ok: false,
    status: 500,
    code: null,
  });
  const offline = (async () => {
    throw new Error('network');
  }) as unknown as typeof fetch;
  assert.deepEqual(await sendTikTokEvents(result, 't', offline), {
    ok: false,
    status: 0,
    code: null,
  });
});
