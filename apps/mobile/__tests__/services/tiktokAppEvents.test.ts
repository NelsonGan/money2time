jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
jest.mock('~/services/posthog', () => ({ getAppVariant: () => 'production' }));
jest.mock('~/modules/tiktok-app-events', () => ({ getTikTokAppEventsModule: jest.fn() }));
jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ regionCode: 'MY' }]) }));

import { getTikTokAppConfig, TIKTOK_APPS } from '~/constants/tiktok';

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
