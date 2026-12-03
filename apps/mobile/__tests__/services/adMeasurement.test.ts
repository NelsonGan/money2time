jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
jest.mock('~/services/posthog', () => ({ getAppVariant: () => 'production' }));

import { AD_CONSENT_REGIONS, decideAdMeasurement } from '~/services/adMeasurement';
// The relay's copy, which refuses purchases from these store countries.
const {
  CONSENT_REGIONS: WORKER_CONSENT_REGIONS,
} = require('../../../cloudflare/workers/ad-conversions/src/consentRegions');

const base = {
  platform: 'ios',
  isDevelopment: false,
  devOverride: false,
  appVariant: 'production',
  regionCode: 'MY',
};

describe('decideAdMeasurement', () => {
  it('starts a store build in the campaign markets, without debug logging', () => {
    expect(decideAdMeasurement(base)).toEqual({ start: true, debug: false });
    expect(decideAdMeasurement({ ...base, platform: 'android', regionCode: 'SG' })).toEqual({
      start: true,
      debug: false,
    });
  });

  it('starts when the region is unknown', () => {
    expect(decideAdMeasurement({ ...base, regionCode: null })).toEqual({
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
    expect(decideAdMeasurement({ ...base, isDevelopment: true })).toEqual({
      start: false,
      reason: 'development',
    });
    expect(decideAdMeasurement({ ...base, isDevelopment: true, devOverride: true })).toEqual({
      start: true,
      debug: true,
    });
  });

  it('skips preview builds, which only testers install', () => {
    expect(decideAdMeasurement({ ...base, appVariant: 'preview' })).toEqual({
      start: false,
      reason: 'preview',
    });
  });

  it("skips Google Play's pre-launch test devices", () => {
    expect(decideAdMeasurement({ ...base, platform: 'android', appVariant: 'test_lab' })).toEqual({
      start: false,
      reason: 'test_lab',
    });
  });

  it('skips regions where ad measurement needs consent, in any case', () => {
    for (const region of ['DE', 'fr', 'GB', 'CH', 'NO', 'IE', 'RE', 'AX', 'IC', 'JE', 'GI']) {
      expect(decideAdMeasurement({ ...base, regionCode: region })).toEqual({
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
  });

  it('matches the list the ad-conversions Worker checks store countries against', () => {
    expect([...WORKER_CONSENT_REGIONS].sort()).toEqual([...AD_CONSENT_REGIONS].sort());
  });
});
