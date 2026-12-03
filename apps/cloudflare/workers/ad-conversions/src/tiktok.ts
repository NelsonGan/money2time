// RevenueCat events → TikTok Events API 2.0 app events (README: Ad-conversions
// Worker). The app's TikTok SDK reports installs and launches; this sends the
// trials and first charges RevenueCat sees, for the customers the SDK
// identified, so TikTok Ads can count what its installs go on to buy.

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

export type TikTokEventName = 'StartTrial' | 'Subscribe' | 'Purchase';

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
  properties?: {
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
 * Which TikTok events a RevenueCat event becomes:
 *
 * - a free trial starting (`INITIAL_PURCHASE`, period `TRIAL`) → `StartTrial`;
 * - a first paid subscription (`INITIAL_PURCHASE`, period `NORMAL`, `INTRO`
 *   or `PREPAID`) and a trial converting (`RENEWAL` with
 *   `is_trial_conversion`) → `Subscribe` and `Purchase`, with what the
 *   customer paid;
 * - a lifetime purchase (`NON_RENEWING_PURCHASE`) → `Purchase`, likewise.
 *
 * Everything else is not sent: renewals (TikTok optimizes on the first
 * charge, and a renewal months later is not an ad's doing), cancellations,
 * refunds, expirations, billing issues, product changes, transfers and
 * RevenueCat's test events.
 */
function eventsFor(e: RevenueCatEvent): { names: TikTokEventName[]; charged: boolean } | null {
  if (e.type === 'INITIAL_PURCHASE') {
    if (e.periodType === 'TRIAL') return { names: ['StartTrial'], charged: false };
    if (e.periodType === 'NORMAL' || e.periodType === 'INTRO' || e.periodType === 'PREPAID') {
      return { names: ['Subscribe', 'Purchase'], charged: true };
    }
    return null; // PROMOTIONAL: granted, not bought.
  }
  if (e.type === 'RENEWAL' && e.isTrialConversion) {
    return { names: ['Subscribe', 'Purchase'], charged: true };
  }
  if (e.type === 'NON_RENEWING_PURCHASE') return { names: ['Purchase'], charged: true };
  return null;
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function buildTikTokEvents(e: RevenueCatEvent, env: TikTokEnv): Promise<TikTokPlan> {
  const mapped = eventsFor(e);
  if (!mapped) return { kind: 'skip', reason: 'event_type' };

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

  let properties: TikTokEvent['properties'];
  if (mapped.charged) {
    const value = e.priceInPurchasedCurrency ?? e.priceUsd;
    const currency = e.priceInPurchasedCurrency !== null ? e.currency : 'USD';
    if (value === null || value <= 0 || !currency) return { kind: 'skip', reason: 'no_charge' };
    properties = {
      currency,
      value,
      content_type: 'product',
      ...(e.productId
        ? { contents: [{ content_id: e.productId, price: value, quantity: 1 }] }
        : {}),
      ...(e.transactionId ? { order_id: e.transactionId } : {}),
    };
  }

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
  const events = mapped.names.map(
    (name): TikTokEvent => ({
      event: name,
      event_time: Math.floor(eventTimeMs / 1000),
      // TikTok drops a second event with the same name and event_id (within
      // 48 hours), so a webhook RevenueCat delivers twice is counted once.
      event_id: e.id,
      user,
      app: { app_id: STORE_APPS[platform], app_name: 'Money2Time' },
      ...(properties ? { properties } : {}),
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

export type SendResult = { ok: true } | { ok: false; status: number; code: number | null };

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
    return { ok: false, status: response.status, code };
  } catch {
    return { ok: false, status: 0, code: null };
  }
}
