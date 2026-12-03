// RevenueCat events → TikTok Events API 2.0 app events (README: Ad-conversions
// Worker). The app's TikTok SDK reports installs, launches, trial starts and
// purchases; this sends the one thing the app cannot see, a free trial
// converting to paid, for the customers the SDK identified. It matters only
// once TikTok enables Events API app events for the ad account (allowlist).

import { CONSENT_REGIONS } from './consentRegions';
import type { RevenueCatEvent } from './revenuecat';

export const TIKTOK_EVENTS_URL = 'https://business-api.tiktok.com/open_api/v1.3/event/track/';

/** Set by the app (services/tiktokAppEvents.ts) where the TikTok SDK started. */
export const TIKTOK_ATTRIBUTE = 'tiktok_app_id';

/** How TikTok knows each store app: App Store ID and Play package name. */
const STORE_APPS = {
  ios: '6760418898',
  android: 'com.nelsongan.money2time',
} as const;

export interface TikTokEnv {
  // The Events API access token (secret), from TikTok Events Manager. If
  // TikTok issues one per app data source, the per-platform secrets win.
  TIKTOK_ACCESS_TOKEN?: string;
  TIKTOK_IOS_ACCESS_TOKEN?: string;
  TIKTOK_ANDROID_ACCESS_TOKEN?: string;
  // Each store app's TikTok App ID, the Events API's event_source_id.
  TIKTOK_IOS_APP_ID?: string;
  TIKTOK_ANDROID_APP_ID?: string;
  // Only while testing: sends sandbox purchases as TikTok test events.
  TIKTOK_TEST_EVENT_CODE?: string;
}

export type TikTokEventName = 'Subscribe' | 'Purchase';

export type TikTokEvent = {
  event: TikTokEventName;
  event_time: number;
  event_id: string;
  user: {
    external_id: string;
    ip?: string;
    idfv?: string;
    att_status?: 'NOT_DETERMINED';
  };
  app: { app_id: string; app_name: string };
  properties: {
    currency: string;
    value: number;
    content_type: 'product';
    contents?: { content_id: string; price: number; quantity: number }[];
    order_id?: string;
  };
};

export type SkipReason =
  | 'event_type'
  | 'store'
  | 'sandbox'
  | 'no_tiktok_identity'
  | 'consent_region'
  | 'family_share'
  | 'no_charge'
  | 'not_configured';

export type TikTokPlan =
  | { kind: 'skip'; reason: SkipReason }
  | {
      kind: 'send';
      platform: 'ios' | 'android';
      eventSourceId: string;
      testEventCode: string | null;
      events: TikTokEvent[];
    };

/**
 * Which TikTok events a RevenueCat event becomes. Only what the app cannot
 * see: a free trial converting to paid (`RENEWAL` with `is_trial_conversion`),
 * days after the trial started and usually with the app closed, becomes
 * `Subscribe` and `Purchase` with what the customer paid.
 *
 * Trial starts, first paid subscriptions and lifetime purchases are not sent:
 * the app reports them through the TikTok SDK the moment they succeed
 * (services/tiktokAppEvents.ts), and sending them here too would count each
 * twice. Neither is anything else: renewals (TikTok optimizes on the first
 * charge, and a renewal months later is not an ad's doing), cancellations,
 * refunds, expirations, billing issues, product changes, transfers and
 * RevenueCat's test events.
 */
function eventsFor(e: RevenueCatEvent): TikTokEventName[] | null {
  if (e.type === 'RENEWAL' && e.isTrialConversion) return ['Subscribe', 'Purchase'];
  return null;
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function buildTikTokEvents(e: RevenueCatEvent, env: TikTokEnv): Promise<TikTokPlan> {
  const names = eventsFor(e);
  if (!names) return { kind: 'skip', reason: 'event_type' };

  const platform = e.store === 'APP_STORE' ? 'ios' : e.store === 'PLAY_STORE' ? 'android' : null;
  if (!platform) return { kind: 'skip', reason: 'store' };

  const testEventCode = env.TIKTOK_TEST_EVENT_CODE?.trim() || null;
  const sandbox = e.environment !== 'PRODUCTION';
  // Sandbox purchases go only to TikTok's Test events, and only while a test
  // code is set; production purchases never carry one.
  if (sandbox && !testEventCode) return { kind: 'skip', reason: 'sandbox' };

  // The app sets the attribute only where the TikTok SDK started and
  // identified this customer, and deletes it where ad measurement needs
  // consent; the store country is a second check.
  if (!e.attributes[TIKTOK_ATTRIBUTE]) return { kind: 'skip', reason: 'no_tiktok_identity' };
  if (e.countryCode && CONSENT_REGIONS.has(e.countryCode)) {
    return { kind: 'skip', reason: 'consent_region' };
  }
  // A family member's access is someone else's purchase.
  if (e.isFamilyShare) return { kind: 'skip', reason: 'family_share' };

  const value = e.priceInPurchasedCurrency ?? e.priceUsd;
  const currency = e.priceInPurchasedCurrency !== null ? e.currency : 'USD';
  if (value === null || value <= 0 || !currency) return { kind: 'skip', reason: 'no_charge' };
  const properties: TikTokEvent['properties'] = {
    currency,
    value,
    content_type: 'product',
    ...(e.productId ? { contents: [{ content_id: e.productId, price: value, quantity: 1 }] } : {}),
    ...(e.transactionId ? { order_id: e.transactionId } : {}),
  };

  const eventSourceId = (
    platform === 'ios' ? env.TIKTOK_IOS_APP_ID : env.TIKTOK_ANDROID_APP_ID
  )?.trim();
  if (!eventSourceId) return { kind: 'skip', reason: 'not_configured' };

  // The SDK hashes the same app user ID, as given and SHA-256, when the app
  // identifies the customer, which is how TikTok ties this event to the
  // device that installed from an ad.
  const user: TikTokEvent['user'] = { external_id: await sha256Hex(e.appUserId) };
  const ip = e.attributes.$ip;
  if (ip) user.ip = ip;
  if (platform === 'ios') {
    const idfv = e.attributes.$idfv;
    if (idfv) user.idfv = idfv;
    // The app never asks for App Tracking Transparency.
    user.att_status = 'NOT_DETERMINED';
  }

  const eventTimeMs = e.purchasedAtMs ?? e.eventTimestampMs ?? Date.now();
  const events = names.map(
    (name): TikTokEvent => ({
      event: name,
      event_time: Math.floor(eventTimeMs / 1000),
      // TikTok drops a second event with the same name and event_id (within
      // 48 hours), so a webhook RevenueCat delivers twice is counted once.
      event_id: e.id,
      user,
      app: { app_id: STORE_APPS[platform], app_name: 'Money2Time' },
      properties,
    }),
  );
  return {
    kind: 'send',
    platform,
    eventSourceId,
    testEventCode: sandbox ? testEventCode : null,
    events,
  };
}

/** The access token for a platform's app data source, or null when unset. */
export function accessTokenFor(platform: 'ios' | 'android', env: TikTokEnv): string | null {
  const own = platform === 'ios' ? env.TIKTOK_IOS_ACCESS_TOKEN : env.TIKTOK_ANDROID_ACCESS_TOKEN;
  return own?.trim() || env.TIKTOK_ACCESS_TOKEN?.trim() || null;
}

export type SendResult =
  | { ok: true }
  | { ok: false; status: number; code: number | null; retryable: boolean };

/**
 * TikTok answers worth delivering again later, from its API return codes
 * (business-api.tiktok.com/portal/docs?id=1737172488964097): 20001 partly
 * succeeded (a resend is deduplicated by event_id); 40016, 40100, 40132 and
 * 40133 are rate limits. 5xxxx (service errors) and 60001 (maintenance) are
 * retried by range.
 */
export const TIKTOK_RETRY_CODES: ReadonlySet<number> = new Set([20001, 40016, 40100, 40132, 40133]);

/**
 * Whether RevenueCat should deliver the webhook again: yes for no answer (a
 * network error or timeout), an HTTP 5xx or 429, TikTok's rate limit or a
 * 5xxxx or 6xxxx server code; no for any other 4xxxx code (a bad request,
 * token, permission or a missing allowlist, 40118),
 * which would fail the same way on all five retries.
 */
export function isRetryable(status: number, code: number | null): boolean {
  if (status === 0 || status >= 500 || status === 429) return true;
  // No code: an unreadable 200 is a glitch worth retrying; a bare 4xx is not.
  if (code === null) return status === 200;
  return TIKTOK_RETRY_CODES.has(code) || code >= 50000;
}

const SEND_TIMEOUT_MS = 10_000;

export async function sendTikTokEvents(
  plan: Extract<TikTokPlan, { kind: 'send' }>,
  accessToken: string,
  fetcher: typeof fetch = fetch,
): Promise<SendResult> {
  const body = {
    event_source: 'app',
    event_source_id: plan.eventSourceId,
    ...(plan.testEventCode ? { test_event_code: plan.testEventCode } : {}),
    data: plan.events,
  };
  try {
    const response = await fetcher(TIKTOK_EVENTS_URL, {
      method: 'POST',
      headers: { 'Access-Token': accessToken, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    let code: number | null = null;
    try {
      const answer = (await response.json()) as { code?: unknown };
      code = typeof answer.code === 'number' ? answer.code : null;
    } catch {
      // Not JSON: counted as a failure below.
    }
    // TikTok answers HTTP 200 with a non-zero code for errors.
    if (response.status === 200 && code === 0) return { ok: true };
    return {
      ok: false,
      status: response.status,
      code,
      retryable: isRetryable(response.status, code),
    };
  } catch {
    return { ok: false, status: 0, code: null, retryable: true };
  }
}
