jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
jest.mock('~/services/posthog', () => ({ getAppVariant: () => 'production' }));
jest.mock('~/modules/meta-app-events', () => ({ getMetaAppEventsModule: jest.fn() }));
jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ regionCode: 'MY' }]) }));

import { decideMetaAppEvents, META_CONSENT_REGIONS } from '~/services/metaAppEvents';

const base = {
  platform: 'ios',
  isDevelopment: false,
  devOverride: false,
  appVariant: 'production',
  regionCode: 'MY',
};

describe('decideMetaAppEvents', () => {
  it('starts a store build in the campaign markets, without debug logging', () => {
    expect(decideMetaAppEvents(base)).toEqual({ start: true, debug: false });
    expect(decideMetaAppEvents({ ...base, platform: 'android', regionCode: 'SG' })).toEqual({
      start: true,
      debug: false,
    });
  });

  it('starts when the region is unknown', () => {
    expect(decideMetaAppEvents({ ...base, regionCode: null })).toEqual({
      start: true,
      debug: false,
    });
  });

  it('never starts on web', () => {
    expect(decideMetaAppEvents({ ...base, platform: 'web' })).toEqual({
      start: false,
      reason: 'platform',
    });
  });

  it('keeps development bundles quiet unless asked, then logs', () => {
    expect(decideMetaAppEvents({ ...base, isDevelopment: true })).toEqual({
      start: false,
      reason: 'development',
    });
    expect(decideMetaAppEvents({ ...base, isDevelopment: true, devOverride: true })).toEqual({
      start: true,
      debug: true,
    });
  });

  it('skips preview builds, which only testers install', () => {
    expect(decideMetaAppEvents({ ...base, appVariant: 'preview' })).toEqual({
      start: false,
      reason: 'preview',
    });
  });

  it("skips Google Play's pre-launch test devices", () => {
    expect(decideMetaAppEvents({ ...base, platform: 'android', appVariant: 'test_lab' })).toEqual({
      start: false,
      reason: 'test_lab',
    });
  });

  it('skips regions where ad measurement needs consent, in any case', () => {
    for (const region of ['DE', 'fr', 'GB', 'CH', 'NO', 'IE', 'RE', 'AX', 'IC', 'JE', 'GI']) {
      expect(decideMetaAppEvents({ ...base, regionCode: region })).toEqual({
        start: false,
        reason: 'consent_region',
      });
    }
  });

  it('covers the EEA, the UK and Switzerland, and the territories with their own codes', () => {
    // 27 EU members, 3 other EEA states, the UK, Switzerland, 9 EU outermost
    // region and Åland codes, the 3 Crown Dependencies and Gibraltar.
    expect(META_CONSENT_REGIONS.size).toBe(45);
    for (const market of ['MY', 'SG', 'US', 'ID', 'TW', 'HK', 'CN']) {
      expect(META_CONSENT_REGIONS.has(market)).toBe(false);
    }
  });
});

describe('startMetaAppEvents', () => {
  // A fresh module per test: the service starts at most once per launch.
  function load(native: unknown) {
    let api!: typeof import('~/services/metaAppEvents');
    jest.isolateModules(() => {
      (require('~/modules/meta-app-events').getMetaAppEventsModule as jest.Mock).mockReturnValue(
        native,
      );
      api = require('~/services/metaAppEvents');
    });
    return api;
  }

  it('does nothing without the native module', () => {
    expect(() => load(null).startMetaAppEvents()).not.toThrow();
  });

  it('switches the SDK off when this launch may not measure, once per launch', () => {
    const native = { start: jest.fn(async () => true), disable: jest.fn(async () => {}) };
    const { startMetaAppEvents } = load(native);
    (globalThis as { __DEV__?: boolean }).__DEV__ = true;
    try {
      startMetaAppEvents();
      startMetaAppEvents();
    } finally {
      delete (globalThis as { __DEV__?: boolean }).__DEV__;
    }
    expect(native.start).not.toHaveBeenCalled();
    expect(native.disable).toHaveBeenCalledTimes(1);
  });

  it('starts a store build once per launch', () => {
    const native = { start: jest.fn(async () => true), disable: jest.fn(async () => {}) };
    const { startMetaAppEvents } = load(native);
    startMetaAppEvents();
    startMetaAppEvents();
    expect(native.start).toHaveBeenCalledTimes(1);
    expect(native.start).toHaveBeenCalledWith(false);
    expect(native.disable).not.toHaveBeenCalled();
  });

  it('swallows a native failure', async () => {
    const native = { start: jest.fn(() => Promise.reject(new Error('x'))), disable: jest.fn() };
    load(native).startMetaAppEvents();
    await Promise.resolve();
    expect(native.start).toHaveBeenCalled();
  });
});

describe('getMetaAnonymousId', () => {
  function load(native: unknown) {
    let api!: typeof import('~/services/metaAppEvents');
    jest.isolateModules(() => {
      (require('~/modules/meta-app-events').getMetaAppEventsModule as jest.Mock).mockReturnValue(
        native,
      );
      api = require('~/services/metaAppEvents');
    });
    return api;
  }

  it('returns the ID once the SDK started on this launch', async () => {
    const native = {
      start: jest.fn(async () => true),
      disable: jest.fn(async () => {}),
      getAnonymousId: jest.fn(async () => 'XZ-anon'),
    };
    const api = load(native);
    api.startMetaAppEvents();
    await expect(api.getMetaAnonymousId()).resolves.toBe('XZ-anon');
  });

  it('returns null when Meta app events did not start, so RevenueCat sends Meta nothing', async () => {
    const native = {
      start: jest.fn(async () => true),
      disable: jest.fn(async () => {}),
      getAnonymousId: jest.fn(async () => 'XZ-anon'),
    };
    const api = load(native);
    await expect(api.getMetaAnonymousId()).resolves.toBeNull();
    (globalThis as { __DEV__?: boolean }).__DEV__ = true;
    try {
      api.startMetaAppEvents();
    } finally {
      delete (globalThis as { __DEV__?: boolean }).__DEV__;
    }
    await expect(api.getMetaAnonymousId()).resolves.toBeNull();
    expect(native.getAnonymousId).not.toHaveBeenCalled();
  });

  it('returns null when the start failed, the build lacks the call or it throws', async () => {
    const failed = load({
      start: jest.fn(() => Promise.reject(new Error('x'))),
      disable: jest.fn(),
      getAnonymousId: jest.fn(async () => 'XZ-anon'),
    });
    failed.startMetaAppEvents();
    await expect(failed.getMetaAnonymousId()).resolves.toBeNull();

    const older = load({ start: jest.fn(async () => true), disable: jest.fn() });
    older.startMetaAppEvents();
    await expect(older.getMetaAnonymousId()).resolves.toBeNull();

    const throwing = load({
      start: jest.fn(async () => true),
      disable: jest.fn(),
      getAnonymousId: jest.fn(() => Promise.reject(new Error('x'))),
    });
    throwing.startMetaAppEvents();
    await expect(throwing.getMetaAnonymousId()).resolves.toBeNull();
  });

  it('asks to delete the ID in a consent region and leaves it alone elsewhere', async () => {
    const native = {
      start: jest.fn(async () => true),
      disable: jest.fn(async () => {}),
      getAnonymousId: jest.fn(async () => 'XZ-anon'),
    };
    const localization = jest.requireMock('expo-localization');
    localization.getLocales.mockReturnValueOnce([{ regionCode: 'DE' }]);
    const consent = load(native);
    consent.startMetaAppEvents();
    await expect(consent.getMetaAttribution()).resolves.toEqual({ kind: 'clear' });

    const dev = load(native);
    (globalThis as { __DEV__?: boolean }).__DEV__ = true;
    try {
      dev.startMetaAppEvents();
    } finally {
      delete (globalThis as { __DEV__?: boolean }).__DEV__;
    }
    await expect(dev.getMetaAttribution()).resolves.toBeNull();

    const started = load(native);
    started.startMetaAppEvents();
    await expect(started.getMetaAttribution()).resolves.toEqual({ kind: 'set', id: 'XZ-anon' });
  });

  it('gives up on a stalled SDK instead of holding up a purchase', async () => {
    jest.useFakeTimers();
    try {
      const api = load({
        start: jest.fn(() => new Promise<boolean>(() => {})),
        disable: jest.fn(),
        getAnonymousId: jest.fn(async () => 'XZ-anon'),
      });
      api.startMetaAppEvents();
      const pending = api.getMetaAnonymousId();
      await jest.advanceTimersByTimeAsync(3_000);
      await expect(pending).resolves.toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });
});
