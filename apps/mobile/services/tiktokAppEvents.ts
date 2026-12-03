/**
 * TikTok app events: lets TikTok Ads Manager count the installs and app
 * launches its ads bring in, so a campaign shows a real cost per install and
 * an App promotion campaign can optimize for installs. Design and privacy
 * rules: "TikTok app events" in the README's Analytics section.
 *
 * The SDK sends its automatic install and app-launch events, one `Identify`
 * event per launch with the RevenueCat app user ID (which the SDK hashes with
 * SHA-256 before it leaves the device), and TikTok's standard `StartTrial`,
 * `Subscribe` and `Purchase` events when a purchase succeeds in the app
 * (`reportTikTokPurchase`). It never gets an advertising ID, financial data
 * beyond that purchase's price, or anything a user types, and the app never
 * asks for App Tracking Transparency. A trial converting to paid, which the
 * app does not see, reaches TikTok from the ad-conversions Worker (once TikTok
 * allowlists Events API app events), which relays RevenueCat's webhook for
 * customers with the `tiktok_app_id` attribute (`getTikTokAttribution`).
 *
 * It starts only where `decideAdMeasurementForLaunch` (services/adMeasurement.ts)
 * allows, with `EXPO_PUBLIC_TIKTOK_APP_EVENTS_DEV=1` to send from a
 * development bundle (as TikTok test events), and only when this platform's
 * App Secret is set (constants/tiktok.ts). The SDK does not load without
 * `start()`, so a launch that does not start sends TikTok nothing.
 */

import { Platform } from 'react-native';

import { getTikTokAppConfig } from '~/constants/tiktok';
import { getTikTokAppEventsModule } from '~/modules/tiktok-app-events';

import { decideAdMeasurementForLaunch } from './adMeasurement';

let started = false;
/** Resolves true once the SDK started on this launch; null when it was not asked to. */
let startResult: Promise<boolean> | null = null;
/** The TikTok App ID this launch started with. */
let startedTikTokAppId: string | null = null;
/** This launch did not start because the device region needs consent. */
let consentRegionLaunch = false;

/** Called once at launch (App.tsx). Never throws; measurement is best effort. */
export function startTikTokAppEvents(): void {
  if (started) return;
  started = true;
  const native = getTikTokAppEventsModule();
  if (!native) return;
  try {
    const decision = decideAdMeasurementForLaunch(
      process.env.EXPO_PUBLIC_TIKTOK_APP_EVENTS_DEV === '1',
    );
    if (!decision.start) {
      consentRegionLaunch = decision.reason === 'consent_region';
      return;
    }
    const config = getTikTokAppConfig(Platform.OS);
    if (!config) return;
    startedTikTokAppId = config.tiktokAppId;
    startResult = Promise.resolve(native.start({ ...config, debug: decision.debug })).then(
      (ok) => ok === true,
      () => false,
    );
  } catch {
    // The decision or the native call threw: this launch does not measure.
  }
}

/** Bounds the native calls so a stalled SDK never holds up a purchase or restore. */
const TIKTOK_TIMEOUT_MS = 3_000;

function withTimeout<T>(promise: Promise<T>, fallback: T): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise,
    new Promise<T>((resolve) => {
      timeout = setTimeout(() => resolve(fallback), TIKTOK_TIMEOUT_MS);
    }),
  ]).finally(() => clearTimeout(timeout));
}

/**
 * What RevenueCat's `tiktok_app_id` attribute should be on this launch, for
 * the ad-conversions Worker: `set` it to the TikTok App ID where TikTok app
 * events started and identified this customer, `clear` it where the region
 * needs consent (a customer who moved there, or restored a backup there, must
 * stop reaching TikTok), or null to leave it alone (development, preview, Play
 * pre-launch, no App Secret, no native module, or a start that failed).
 * Never throws.
 */
export type TikTokAttribution = { kind: 'set'; tiktokAppId: string } | { kind: 'clear' } | null;

export async function getTikTokAttribution(appUserId: string): Promise<TikTokAttribution> {
  if (consentRegionLaunch) return { kind: 'clear' };
  if (!startResult || !startedTikTokAppId || !(await withTimeout(startResult, false))) {
    return null;
  }
  const native = getTikTokAppEventsModule();
  if (typeof native?.identify !== 'function') return null;
  try {
    const identified = await withTimeout(Promise.resolve(native.identify(appUserId)), false);
    return identified === true ? { kind: 'set', tiktokAppId: startedTikTokAppId } : null;
  } catch {
    return null;
  }
}

/** A purchase that just succeeded in the app (services/revenueCat.native.ts). */
export type TikTokPurchase = {
  /** A free trial started, a subscription was bought, or lifetime Pro was. */
  kind: 'trial' | 'subscription' | 'lifetime';
  productId: string;
  /** What the customer paid, in `currency`; null when the store did not say. */
  price: number | null;
  currency: string | null;
  /** The store transaction, as the event's ID; null when the store gave none. */
  transactionId: string | null;
};

export type TikTokStandardEventName = 'StartTrial' | 'Subscribe' | 'Purchase';

export type TikTokStandardEvent = {
  name: TikTokStandardEventName;
  properties: Record<string, unknown>;
};

/**
 * TikTok's standard events for a purchase: `StartTrial` for a free trial,
 * `Subscribe` and `Purchase` for a paid subscription, `Purchase` for lifetime
 * Pro. A trial that converts to paid days later is not seen here; the
 * ad-conversions Worker reports it (README "TikTok app events").
 */
export function tiktokEventsForPurchase(purchase: TikTokPurchase): TikTokStandardEvent[] {
  const content = { content_id: purchase.productId, quantity: 1 };
  if (purchase.kind === 'trial') {
    return [
      {
        name: 'StartTrial',
        properties: {
          content_type: 'product',
          content_id: purchase.productId,
          contents: [content],
        },
      },
    ];
  }
  const paid =
    purchase.price !== null &&
    Number.isFinite(purchase.price) &&
    purchase.price > 0 &&
    purchase.currency
      ? { value: purchase.price, currency: purchase.currency.toUpperCase() }
      : null;
  const properties = {
    content_type: 'product',
    content_id: purchase.productId,
    contents: [paid ? { ...content, price: paid.value } : content],
    ...(paid ?? {}),
  };
  const names: TikTokStandardEventName[] =
    purchase.kind === 'subscription' ? ['Subscribe', 'Purchase'] : ['Purchase'];
  return names.map((name) => ({ name, properties }));
}

/**
 * Sends TikTok the standard events for a purchase that just succeeded, when
 * TikTok app events started on this launch. Resolves the names TikTok's SDK
 * accepted (none when it did not start, or on any failure). Never throws, and
 * callers do not wait for it.
 */
export async function reportTikTokPurchase(
  purchase: TikTokPurchase,
): Promise<TikTokStandardEventName[]> {
  try {
    if (!startResult || !(await withTimeout(startResult, false))) return [];
    const native = getTikTokAppEventsModule();
    if (typeof native?.trackEvent !== 'function') return [];
    const sent: TikTokStandardEventName[] = [];
    for (const event of tiktokEventsForPurchase(purchase)) {
      const ok = await withTimeout(
        Promise.resolve(native.trackEvent(event.name, event.properties, purchase.transactionId)),
        false,
      );
      if (ok === true) sent.push(event.name);
    }
    return sent;
  } catch {
    return [];
  }
}
