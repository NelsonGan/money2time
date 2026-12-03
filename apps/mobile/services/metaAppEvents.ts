/**
 * Meta app events: lets Meta Ads Manager count the installs and app launches
 * its ads bring in, so a campaign shows a real cost per install and an App
 * promotion campaign can optimize for installs. Design and privacy rules:
 * "Meta app events" in the README's Analytics section.
 *
 * The SDK sends only its automatic install and app-launch events. It never
 * gets the app user ID, an advertising ID, financial data or anything a user
 * types, and the app never asks for App Tracking Transparency. Its anonymous
 * install ID goes to RevenueCat (`getMetaAttribution`), whose Meta Ads
 * integration sends Meta trials and purchases server-side. It starts only
 * where `decideAdMeasurementForLaunch` (services/adMeasurement.ts) allows,
 * with `EXPO_PUBLIC_META_APP_EVENTS_DEV=1` to send from a development bundle.
 *
 * Neither SDK loads without `start()`; a launch that does not start calls
 * `disable()`, which on iOS turns off the automatic logging an earlier start
 * remembered.
 */

import { getMetaAppEventsModule } from '~/modules/meta-app-events';

import { type AdMeasurementDecision, decideAdMeasurementForLaunch } from './adMeasurement';

let started = false;
/** Resolves true once the SDK started on this launch; null when it was not asked to. */
let startResult: Promise<boolean> | null = null;
/** This launch did not start because the device region needs consent. */
let consentRegionLaunch = false;

/** Called once at launch (App.tsx). Never throws; measurement is best effort. */
export function startMetaAppEvents(): void {
  if (started) return;
  started = true;
  const native = getMetaAppEventsModule();
  if (!native) return;
  let decision: AdMeasurementDecision;
  try {
    decision = decideAdMeasurementForLaunch(process.env.EXPO_PUBLIC_META_APP_EVENTS_DEV === '1');
  } catch {
    return;
  }
  if (decision.start) {
    startResult = Promise.resolve(native.start(decision.debug)).then(
      (ok) => ok === true,
      () => false,
    );
  } else {
    consentRegionLaunch = decision.reason === 'consent_region';
    void Promise.resolve(native.disable()).catch(() => {});
  }
}

/** Bounds the native calls so a stalled SDK never holds up a purchase or restore. */
const META_ID_TIMEOUT_MS = 3_000;

function withTimeout<T>(promise: Promise<T>, fallback: T): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise,
    new Promise<T>((resolve) => {
      timeout = setTimeout(() => resolve(fallback), META_ID_TIMEOUT_MS);
    }),
  ]).finally(() => clearTimeout(timeout));
}

/**
 * What RevenueCat's `$fbAnonId` should be on this launch, for its Meta Ads
 * integration: `set` the ID where Meta app events started, `clear` it where
 * the region needs consent (a customer who moved there, or restored a backup
 * there, must stop reaching Meta), or null to leave it alone (development,
 * preview, Play pre-launch, no native module). Never throws.
 */
export type MetaAttribution = { kind: 'set'; id: string } | { kind: 'clear' } | null;

export async function getMetaAttribution(): Promise<MetaAttribution> {
  if (consentRegionLaunch) return { kind: 'clear' };
  const id = await getMetaAnonymousId();
  return id ? { kind: 'set', id } : null;
}

/**
 * Meta's anonymous install ID, for RevenueCat's Meta Ads integration
 * (`$fbAnonId`), or null when Meta app events did not start on this launch, so
 * RevenueCat never sends Meta a purchase the rules above would keep from it.
 * Never throws.
 */
export async function getMetaAnonymousId(): Promise<string | null> {
  if (!startResult || !(await withTimeout(startResult, false))) return null;
  const native = getMetaAppEventsModule();
  if (typeof native?.getAnonymousId !== 'function') return null;
  try {
    const id = await withTimeout(Promise.resolve(native.getAnonymousId()), null);
    return typeof id === 'string' && id.length > 0 ? id : null;
  } catch {
    return null;
  }
}
