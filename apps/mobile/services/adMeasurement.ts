/**
 * When the app may send ad measurement (Meta app events, TikTok app events and
 * the purchases RevenueCat and our relay report for them) on this launch. One
 * rule for every ad network: README "Meta app events" and "TikTok app events".
 *
 * Nothing is sent:
 *
 * - in a development bundle, unless the network's own `EXPO_PUBLIC_…_DEV=1`
 *   (then with the SDK's debug logging on);
 * - in a preview build (`preview`), which only testers install;
 * - on Google Play's pre-launch test devices (`test_lab`), which are not
 *   installs from ads;
 * - when the device's region is in the EEA (with the EU's outermost regions
 *   and Åland), the UK and its Crown Dependencies and Gibraltar, or
 *   Switzerland, where ad measurement needs consent the app does not ask for.
 *
 * The ad-conversions Worker keeps a copy of the region list
 * (apps/cloudflare/workers/ad-conversions/src/consentRegions.ts);
 * `adMeasurement.test.ts` keeps the two equal.
 */

import { getLocales } from 'expo-localization';
import { Platform } from 'react-native';

import { getAppVariant } from './posthog';

/**
 * EEA (EU, Iceland, Liechtenstein, Norway), the UK and Switzerland, plus the
 * places a device reports under their own region code while the GDPR or a
 * GDPR-equivalent law applies: the EU's outermost regions and Åland, and the
 * Crown Dependencies and Gibraltar.
 */
export const AD_CONSENT_REGIONS: ReadonlySet<string> = new Set([
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IE',
  'IT',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE',
  'IS',
  'LI',
  'NO',
  'GB',
  'CH',
  // EU outermost regions and Åland (CLDR's IC and EA: Canary Islands, Ceuta and Melilla).
  'AX',
  'GF',
  'GP',
  'MQ',
  'RE',
  'YT',
  'MF',
  'IC',
  'EA',
  // Crown Dependencies and Gibraltar.
  'GG',
  'JE',
  'IM',
  'GI',
]);

export type AdMeasurementDecision =
  | { start: true; debug: boolean }
  | {
      start: false;
      reason: 'platform' | 'development' | 'preview' | 'test_lab' | 'consent_region';
    };

export function decideAdMeasurement(input: {
  platform: string;
  isDevelopment: boolean;
  devOverride: boolean;
  appVariant: string;
  regionCode: string | null | undefined;
}): AdMeasurementDecision {
  if (input.platform !== 'ios' && input.platform !== 'android') {
    return { start: false, reason: 'platform' };
  }
  if (input.isDevelopment && !input.devOverride) return { start: false, reason: 'development' };
  if (input.appVariant === 'preview') return { start: false, reason: 'preview' };
  if (input.appVariant === 'test_lab') return { start: false, reason: 'test_lab' };
  if (AD_CONSENT_REGIONS.has((input.regionCode ?? '').toUpperCase())) {
    return { start: false, reason: 'consent_region' };
  }
  return { start: true, debug: input.isDevelopment };
}

/** This launch's decision. Throws only if the platform APIs do; callers catch. */
export function decideAdMeasurementForLaunch(devOverride: boolean): AdMeasurementDecision {
  return decideAdMeasurement({
    platform: Platform.OS,
    isDevelopment: typeof __DEV__ !== 'undefined' && __DEV__,
    devOverride,
    appVariant: getAppVariant(),
    regionCode: getLocales()[0]?.regionCode,
  });
}
