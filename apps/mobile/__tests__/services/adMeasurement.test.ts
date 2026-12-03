jest.mock('react-native', () => ({ Platform: { OS: 'android' } }));
jest.mock('~/services/posthog', () => ({ getAppVariant: jest.fn(() => 'production') }));
jest.mock('~/modules/meta-app-events', () => ({ getMetaAppEventsModule: jest.fn(() => null) }));
jest.mock('expo-localization', () => ({
  getLocales: jest.fn(() => [{ regionCode: 'GB' }]),
  getCalendars: jest.fn(() => [{ timeZone: 'Asia/Kuala_Lumpur' }]),
}));

import {
  AD_CONSENT_REGIONS,
  decideAdMeasurement,
  decideAdMeasurementForLaunch,
  isConsentTimeZone,
} from '~/services/adMeasurement';
// The relay's copy, which refuses purchases from these store countries.
const {
  CONSENT_REGIONS: WORKER_CONSENT_REGIONS,
} = require('../../../cloudflare/workers/ad-conversions/src/consentRegions');

const base = {
  platform: 'ios',
  isDevelopment: false,
  devOverride: false,
  appVariant: 'production',
  regionCodes: ['MY'],
  timeZone: 'Asia/Kuala_Lumpur',
};

describe('decideAdMeasurement', () => {
  it('starts a store build in the campaign markets, without debug logging', () => {
    expect(decideAdMeasurement(base)).toEqual({ start: true, debug: false });
    expect(
      decideAdMeasurement({
        ...base,
        platform: 'android',
        regionCodes: ['SG'],
        timeZone: 'Asia/Singapore',
      }),
    ).toEqual({ start: true, debug: false });
  });

  it('starts when the country and time zone are unknown', () => {
    expect(decideAdMeasurement({ ...base, regionCodes: [null], timeZone: null })).toEqual({
      start: true,
      debug: false,
    });
  });

  it('never starts on web', () => {
    expect(decideAdMeasurement({ ...base, platform: 'web' })).toEqual({
      start: false,
      reason: 'platform',
    });
  });

  it('keeps development bundles quiet unless asked, then logs', () => {
    const dev = { ...base, isDevelopment: true, appVariant: 'development' };
    expect(decideAdMeasurement(dev)).toEqual({ start: false, reason: 'development' });
    expect(decideAdMeasurement({ ...dev, devOverride: true })).toEqual({
      start: true,
      debug: true,
    });
  });

  it('skips every release build that is not the store one', () => {
    for (const appVariant of ['preview', 'development', 'staging', '']) {
      expect(decideAdMeasurement({ ...base, appVariant })).toEqual({
        start: false,
        reason: 'preview',
      });
    }
  });

  it("skips Google Play's pre-launch test devices", () => {
    expect(decideAdMeasurement({ ...base, platform: 'android', appVariant: 'test_lab' })).toEqual({
      start: false,
      reason: 'test_lab',
    });
  });

  it('skips a device that reports any consent-region country, in any case', () => {
    for (const region of ['DE', 'fr', 'GB', 'CH', 'NO', 'IE', 'RE', 'AX', 'IC', 'JE', 'GI']) {
      expect(decideAdMeasurement({ ...base, regionCodes: [region] })).toEqual({
        start: false,
        reason: 'consent_region',
      });
    }
    // A Malaysian SIM roaming on a German network.
    expect(decideAdMeasurement({ ...base, regionCodes: ['MY', 'DE'] })).toEqual({
      start: false,
      reason: 'consent_region',
    });
  });

  it('skips a device whose time zone is in a consent region, whatever its region setting', () => {
    for (const timeZone of [
      'Europe/Berlin',
      'Europe/London',
      'Atlantic/Canary',
      'Indian/Reunion',
      // Cyprus is in the EU, but its zones are Asia/ (QA 2026-12-04).
      'Asia/Nicosia',
      'Asia/Famagusta',
    ]) {
      expect(decideAdMeasurement({ ...base, regionCodes: ['US'], timeZone })).toEqual({
        start: false,
        reason: 'consent_region',
      });
    }
  });

  it('covers the EEA, the UK and Switzerland, and the territories with their own codes', () => {
    // 27 EU members, 3 other EEA states, the UK, Switzerland, 9 EU outermost
    // region and Åland codes, the 3 Crown Dependencies and Gibraltar.
    expect(AD_CONSENT_REGIONS.size).toBe(45);
    for (const market of ['MY', 'SG', 'US', 'ID', 'TW', 'HK', 'CN']) {
      expect(AD_CONSENT_REGIONS.has(market)).toBe(false);
    }
    expect(isConsentTimeZone('Asia/Kuala_Lumpur')).toBe(false);
    expect(isConsentTimeZone('America/New_York')).toBe(false);
    expect(isConsentTimeZone(undefined)).toBe(false);
  });

  it('matches the list the ad-conversions Worker checks store countries against', () => {
    expect([...WORKER_CONSENT_REGIONS].sort()).toEqual([...AD_CONSENT_REGIONS].sort());
  });
});

describe('decideAdMeasurementForLaunch on Android', () => {
  const meta = jest.requireMock('~/modules/meta-app-events');
  const localization = jest.requireMock('expo-localization');

  it("uses the SIM's and network's countries, not the locale's", () => {
    // A Malaysian phone set to English (United Kingdom).
    meta.getMetaAppEventsModule.mockReturnValue({ getCountryHints: () => ['MY', 'MY'] });
    expect(decideAdMeasurementForLaunch(false)).toEqual({ start: true, debug: false });
    // A German phone set to English (United States).
    localization.getLocales.mockReturnValueOnce([{ regionCode: 'US' }]);
    meta.getMetaAppEventsModule.mockReturnValue({ getCountryHints: () => ['DE'] });
    expect(decideAdMeasurementForLaunch(false)).toEqual({
      start: false,
      reason: 'consent_region',
    });
  });

  it('falls back to the locale without hints (no SIM, or an older binary)', () => {
    meta.getMetaAppEventsModule.mockReturnValue({ getCountryHints: () => [] });
    expect(decideAdMeasurementForLaunch(false)).toEqual({
      start: false,
      reason: 'consent_region',
    });
    meta.getMetaAppEventsModule.mockReturnValue({});
    localization.getLocales.mockReturnValueOnce([{ regionCode: 'MY' }]);
    expect(decideAdMeasurementForLaunch(false)).toEqual({ start: true, debug: false });
  });

  it('reads the time zone and the variant', () => {
    meta.getMetaAppEventsModule.mockReturnValue({ getCountryHints: () => ['MY'] });
    localization.getCalendars.mockReturnValueOnce([{ timeZone: 'Europe/Paris' }]);
    expect(decideAdMeasurementForLaunch(false)).toEqual({
      start: false,
      reason: 'consent_region',
    });
    jest.requireMock('~/services/posthog').getAppVariant.mockReturnValueOnce('test_lab');
    expect(decideAdMeasurementForLaunch(false)).toEqual({ start: false, reason: 'test_lab' });
  });
});
