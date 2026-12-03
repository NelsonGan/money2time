jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
jest.mock('~/services/posthog', () => ({ getAppVariant: () => 'production' }));
jest.mock('~/modules/tiktok-app-events', () => ({ getTikTokAppEventsModule: jest.fn() }));
jest.mock('~/modules/meta-app-events', () => ({ getMetaAppEventsModule: jest.fn(() => null) }));
jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ regionCode: 'MY' }]) }));

import { getTikTokAppConfig, TIKTOK_APPS } from '~/constants/tiktok';
import { tiktokEventsForPurchase } from '~/services/tiktokAppEvents';

const originalEnv = { ...process.env };
beforeEach(() => {
  process.env.EXPO_PUBLIC_TIKTOK_IOS_APP_SECRET = 'ios-secret';
  process.env.EXPO_PUBLIC_TIKTOK_ANDROID_APP_SECRET = 'android-secret';
  delete process.env.EXPO_PUBLIC_TIKTOK_APP_EVENTS_DEV;
});
afterAll(() => {
  process.env = originalEnv;
});

function native(overrides: Record<string, unknown> = {}) {
  return {
    start: jest.fn(async () => true),
    identify: jest.fn(async () => true),
    trackEvent: jest.fn(async () => true),
    ...overrides,
  };
}

// A fresh module per test: the service starts at most once per launch.
function load(module: unknown) {
  let api!: typeof import('~/services/tiktokAppEvents');
  jest.isolateModules(() => {
    (require('~/modules/tiktok-app-events').getTikTokAppEventsModule as jest.Mock).mockReturnValue(
      module,
    );
    api = require('~/services/tiktokAppEvents');
  });
  return api;
}

function inDevelopment(run: () => void) {
  (globalThis as { __DEV__?: boolean }).__DEV__ = true;
  try {
    run();
  } finally {
    delete (globalThis as { __DEV__?: boolean }).__DEV__;
  }
}

describe('getTikTokAppConfig', () => {
  it('pairs each store app with its TikTok App ID and App Secret', () => {
    expect(getTikTokAppConfig('ios')).toEqual({
      appId: '6760418898',
      tiktokAppId: '7715053784212258837',
      appSecret: 'ios-secret',
    });
    expect(getTikTokAppConfig('android')).toEqual({
      appId: 'com.nelsongan.money2time',
      tiktokAppId: '7715054297922256916',
      appSecret: 'android-secret',
    });
    expect(TIKTOK_APPS.ios.appId).toMatch(/^\d+$/);
  });

  it('is off without the App Secret, and on web', () => {
    process.env.EXPO_PUBLIC_TIKTOK_IOS_APP_SECRET = ' ';
    delete process.env.EXPO_PUBLIC_TIKTOK_ANDROID_APP_SECRET;
    expect(getTikTokAppConfig('ios')).toBeNull();
    expect(getTikTokAppConfig('android')).toBeNull();
    expect(getTikTokAppConfig('web')).toBeNull();
  });
});

describe('startTikTokAppEvents', () => {
  it('does nothing without the native module', () => {
    expect(() => load(null).startTikTokAppEvents()).not.toThrow();
  });

  it('starts a store build once per launch with the configured IDs', () => {
    const module = native();
    const { startTikTokAppEvents } = load(module);
    startTikTokAppEvents();
    startTikTokAppEvents();
    expect(module.start).toHaveBeenCalledTimes(1);
    expect(module.start).toHaveBeenCalledWith({
      appId: '6760418898',
      tiktokAppId: '7715053784212258837',
      appSecret: 'ios-secret',
      debug: false,
    });
  });

  it('never starts without the App Secret', () => {
    delete process.env.EXPO_PUBLIC_TIKTOK_IOS_APP_SECRET;
    const module = native();
    load(module).startTikTokAppEvents();
    expect(module.start).not.toHaveBeenCalled();
  });

  it('keeps development bundles quiet unless asked, then sends test events', () => {
    const quiet = native();
    inDevelopment(() => load(quiet).startTikTokAppEvents());
    expect(quiet.start).not.toHaveBeenCalled();

    process.env.EXPO_PUBLIC_TIKTOK_APP_EVENTS_DEV = '1';
    const debug = native();
    inDevelopment(() => load(debug).startTikTokAppEvents());
    expect(debug.start).toHaveBeenCalledWith(expect.objectContaining({ debug: true }));
  });

  it('never starts where ad measurement needs consent', () => {
    jest.requireMock('expo-localization').getLocales.mockReturnValueOnce([{ regionCode: 'FR' }]);
    const module = native();
    load(module).startTikTokAppEvents();
    expect(module.start).not.toHaveBeenCalled();
  });
});

describe('getTikTokAttribution', () => {
  it('identifies the customer and marks them once the SDK started', async () => {
    const module = native();
    const api = load(module);
    api.startTikTokAppEvents();
    await expect(api.getTikTokAttribution('m2t_abc')).resolves.toEqual({
      kind: 'set',
      tiktokAppId: '7715053784212258837',
    });
    expect(module.identify).toHaveBeenCalledWith('m2t_abc');
  });

  it('leaves the marker alone when TikTok did not start, failed or cannot identify', async () => {
    const notStarted = load(native());
    await expect(notStarted.getTikTokAttribution('m2t_abc')).resolves.toBeNull();

    const failed = load(native({ start: jest.fn(() => Promise.reject(new Error('x'))) }));
    failed.startTikTokAppEvents();
    await expect(failed.getTikTokAttribution('m2t_abc')).resolves.toBeNull();

    const refused = load(native({ start: jest.fn(async () => false) }));
    refused.startTikTokAppEvents();
    await expect(refused.getTikTokAttribution('m2t_abc')).resolves.toBeNull();

    const notIdentified = load(native({ identify: jest.fn(async () => false) }));
    notIdentified.startTikTokAppEvents();
    await expect(notIdentified.getTikTokAttribution('m2t_abc')).resolves.toBeNull();

    const dev = load(native());
    inDevelopment(() => dev.startTikTokAppEvents());
    await expect(dev.getTikTokAttribution('m2t_abc')).resolves.toBeNull();
  });

  it('asks to delete the marker in a consent region', async () => {
    jest.requireMock('expo-localization').getLocales.mockReturnValueOnce([{ regionCode: 'DE' }]);
    const api = load(native());
    api.startTikTokAppEvents();
    await expect(api.getTikTokAttribution('m2t_abc')).resolves.toEqual({ kind: 'clear' });
  });

  it('gives up on a stalled SDK instead of holding up a purchase', async () => {
    jest.useFakeTimers();
    try {
      const api = load(native({ start: jest.fn(() => new Promise<boolean>(() => {})) }));
      api.startTikTokAppEvents();
      const pending = api.getTikTokAttribution('m2t_abc');
      await jest.advanceTimersByTimeAsync(3_000);
      await expect(pending).resolves.toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });
});

const purchase = {
  productId: 'pro_yearly',
  price: 99.9,
  currency: 'myr',
  transactionId: '2000000999',
  sandbox: false,
};

describe('tiktokEventsForPurchase', () => {
  it('a free trial is StartTrial, with no value', () => {
    expect(tiktokEventsForPurchase({ ...purchase, kind: 'trial' })).toEqual([
      {
        name: 'StartTrial',
        properties: {
          content_type: 'product',
          content_id: 'pro_yearly',
          contents: [{ content_id: 'pro_yearly', quantity: 1 }],
        },
      },
    ]);
  });

  it('a paid subscription is Subscribe and Purchase, with what was paid', () => {
    const events = tiktokEventsForPurchase({ ...purchase, kind: 'subscription' });
    expect(events.map((e) => e.name)).toEqual(['Subscribe', 'Purchase']);
    for (const event of events) {
      expect(event.properties).toEqual({
        content_type: 'product',
        content_id: 'pro_yearly',
        contents: [{ content_id: 'pro_yearly', quantity: 1, price: 99.9 }],
        value: 99.9,
        currency: 'MYR',
      });
    }
  });

  it('lifetime Pro is Purchase only; an unknown price sends no value', () => {
    expect(tiktokEventsForPurchase({ ...purchase, kind: 'lifetime' }).map((e) => e.name)).toEqual([
      'Purchase',
    ]);
    const [event] = tiktokEventsForPurchase({ ...purchase, kind: 'lifetime', price: null });
    expect(event.properties.value).toBeUndefined();
    expect(event.properties.currency).toBeUndefined();
  });
});

describe('reportTikTokPurchase', () => {
  it('skips sandbox purchases unless the SDK runs in test mode', async () => {
    const module = native();
    const api = load(module);
    api.startTikTokAppEvents();
    const sandbox = { ...purchase, kind: 'trial' as const, sandbox: true };
    // A store build is never in test mode: TestFlight and license testers send nothing.
    await expect(api.reportTikTokPurchase(sandbox)).resolves.toEqual([]);
    await expect(api.reportTikTokPurchase(sandbox, { testMode: false })).resolves.toEqual([]);
    expect(module.trackEvent).not.toHaveBeenCalled();
    // With the debug flag, TikTok files them as test events.
    await expect(api.reportTikTokPurchase(sandbox, { testMode: true })).resolves.toEqual([
      'StartTrial',
    ]);
  });

  it('a development launch with the debug flag sends sandbox purchases as test events', async () => {
    process.env.EXPO_PUBLIC_TIKTOK_APP_EVENTS_DEV = '1';
    const module = native();
    const api = load(module);
    inDevelopment(() => api.startTikTokAppEvents());
    await expect(
      api.reportTikTokPurchase({ ...purchase, kind: 'trial', sandbox: true }),
    ).resolves.toEqual(['StartTrial']);
  });

  it('after one timeout, treats TikTok as not started for the rest of the launch', async () => {
    jest.useFakeTimers();
    try {
      const module = native({ start: jest.fn(() => new Promise<boolean>(() => {})) });
      const api = load(module);
      api.startTikTokAppEvents();
      const first = api.getTikTokAttribution('m2t_abc');
      await jest.advanceTimersByTimeAsync(3_000);
      await expect(first).resolves.toBeNull();
      // No more waiting: both answer at once.
      let settled = false;
      const later = api.reportTikTokPurchase({ ...purchase, kind: 'trial' }).then((r) => {
        settled = true;
        return r;
      });
      const attribution = api.getTikTokAttribution('m2t_abc');
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
      expect(settled).toBe(true);
      await expect(later).resolves.toEqual([]);
      await expect(attribution).resolves.toBeNull();
      expect(module.identify).not.toHaveBeenCalled();
    } finally {
      jest.useRealTimers();
    }
  });

  it('sends the events with the transaction as their ID once TikTok started', async () => {
    const module = native();
    const api = load(module);
    api.startTikTokAppEvents();
    await expect(api.reportTikTokPurchase({ ...purchase, kind: 'subscription' })).resolves.toEqual([
      'Subscribe',
      'Purchase',
    ]);
    expect(module.trackEvent).toHaveBeenNthCalledWith(
      2,
      'Purchase',
      expect.objectContaining({ value: 99.9, currency: 'MYR' }),
      '2000000999',
    );
  });

  it('sends nothing where TikTok did not start, and never throws', async () => {
    const quiet = native();
    const dev = load(quiet);
    inDevelopment(() => dev.startTikTokAppEvents());
    await expect(dev.reportTikTokPurchase({ ...purchase, kind: 'trial' })).resolves.toEqual([]);
    expect(quiet.trackEvent).not.toHaveBeenCalled();

    jest.requireMock('expo-localization').getLocales.mockReturnValueOnce([{ regionCode: 'DE' }]);
    const consent = native();
    const eu = load(consent);
    eu.startTikTokAppEvents();
    await expect(eu.reportTikTokPurchase({ ...purchase, kind: 'trial' })).resolves.toEqual([]);
    expect(consent.trackEvent).not.toHaveBeenCalled();

    const broken = load(native({ trackEvent: jest.fn(() => Promise.reject(new Error('x'))) }));
    broken.startTikTokAppEvents();
    await expect(broken.reportTikTokPurchase({ ...purchase, kind: 'trial' })).resolves.toEqual([]);

    const older = load(native({ trackEvent: undefined }));
    older.startTikTokAppEvents();
    await expect(older.reportTikTokPurchase({ ...purchase, kind: 'trial' })).resolves.toEqual([]);
  });
});
