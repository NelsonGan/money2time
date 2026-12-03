/**
 * TikTok app events: lets TikTok Ads Manager count the installs and app
 * launches its ads bring in, so a campaign shows a real cost per install and
 * an App promotion campaign can optimize for installs. Design and privacy
 * rules: "TikTok app events" in the README's Analytics section.
 *
 * The SDK sends only its automatic install and app-launch events, plus one
 * `Identify` event per launch with the RevenueCat app user ID, which the SDK
 * hashes (SHA-256) before it leaves the device. It never gets an advertising
 * ID, financial data or anything a user types, and the app never asks for App
 * Tracking Transparency. Trials and purchases reach TikTok from the
 * ad-conversions Worker, which relays RevenueCat's webhook for customers with
 * the `tiktok_app_id` attribute (`getTikTokAttribution`) and hashes the same
 * app user ID, so TikTok can match them to this device.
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
