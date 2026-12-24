// The background update flow (services/otaUpdates.native.ts): launch never
// waits on it, checks are spaced out, a download runs at the next launch, and
// only a forced update reloads sooner, when the user comes back to the app.

type AppStateListener = (state: string) => void;

const mockAppState = {
  currentState: 'active',
  listeners: [] as AppStateListener[],
  addEventListener: jest.fn((_event: string, listener: AppStateListener) => {
    mockAppState.listeners.push(listener);
    return { remove: jest.fn() };
  }),
};

const mockInstance = {
  checkForUpdate: jest.fn(),
  reload: jest.fn(() => Promise.resolve()),
  getBundleId: jest.fn(() => '0192aaaa-0000-7000-8000-000000000001'),
  getReleaseLabel: jest.fn((): number | null => 12),
  getChannel: jest.fn(() => 'production'),
  getDefaultChannel: jest.fn(() => 'production'),
  isChannelSwitched: jest.fn(() => false),
  resetChannel: jest.fn(() => Promise.resolve(true)),
  addListener: jest.fn((_event: string, _listener: (event: { progress: number }) => void) =>
    jest.fn(),
  ),
};
let mockInitOptions: {
  requestHeaders: Record<string, string>;
  requestTimeout: number;
  onNotifyAppReady: (result: unknown) => void;
} | null = null;

const mockReportError = jest.fn();
let mockInstallSource: { isTestFlight: () => boolean } | null = null;
jest.mock('~/modules/install-source', () => ({
  getInstallSourceModule: () => mockInstallSource,
}));
const mockTrackEvent = jest.fn(() => Promise.resolve());

let mockNativeModule: object | null = {};
jest.mock('react-native', () => ({
  AppState: mockAppState,
  TurboModuleRegistry: { get: jest.fn(() => mockNativeModule) },
}));
jest.mock('@hot-updater/react-native', () => ({
  HotUpdater: {
    init: jest.fn((options) => {
      mockInitOptions = options;
      return mockInstance;
    }),
  },
  insights: jest.fn(() => ({ id: 'insights' })),
}));
jest.mock('~/services/errorReporting', () => ({ reportError: mockReportError }));
jest.mock('~/services/analytics', () => ({
  AnalyticsEvents: {
    OTA_UPDATE_APPLIED: 'OTA Update Applied',
    OTA_UPDATE_RECOVERED: 'OTA Update Recovered',
  },
  trackEvent: mockTrackEvent,
}));

type OtaModule = typeof import('~/services/otaUpdates.native');

const originalKey = process.env.EXPO_PUBLIC_HOT_UPDATER_API_KEY;
const globals = globalThis as { __DEV__?: boolean };

function load({ apiKey = 'client-key', dev = false, native = true } = {}): OtaModule {
  jest.resetModules();
  mockNativeModule = native ? {} : null;
  mockInitOptions = null;
  mockAppState.listeners = [];
  mockAppState.currentState = 'active';
  if (apiKey) process.env.EXPO_PUBLIC_HOT_UPDATER_API_KEY = apiKey;
  else delete process.env.EXPO_PUBLIC_HOT_UPDATER_API_KEY;
  globals.__DEV__ = dev;
  return require('~/services/otaUpdates.native');
}

function setAppState(state: string) {
  mockAppState.currentState = state;
  for (const listener of mockAppState.listeners) listener(state);
}

const flush = () => new Promise((resolve) => jest.requireActual('timers').setImmediate(resolve));

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  mockInstance.checkForUpdate.mockReset();
  mockInstance.checkForUpdate.mockResolvedValue(null);
  mockInstance.getDefaultChannel.mockReturnValue('production');
  mockInstance.getChannel.mockReturnValue('production');
  mockInstance.isChannelSwitched.mockReturnValue(false);
  mockInstallSource = null;
});

afterEach(() => {
  jest.useRealTimers();
  if (originalKey === undefined) delete process.env.EXPO_PUBLIC_HOT_UPDATER_API_KEY;
  else process.env.EXPO_PUBLIC_HOT_UPDATER_API_KEY = originalKey;
  delete globals.__DEV__;
});

it('sends the client key and checks only after the app has been up a while', async () => {
  const ota = load();
  expect(mockInitOptions?.requestHeaders).toEqual({ 'x-api-key': 'client-key' });
  expect(mockInitOptions?.requestTimeout).toBe(15_000);
  ota.startOtaUpdates();
  expect(mockInstance.checkForUpdate).not.toHaveBeenCalled();
  jest.advanceTimersByTime(ota.FIRST_CHECK_DELAY_MS - 1);
  expect(mockInstance.checkForUpdate).not.toHaveBeenCalled();
  jest.advanceTimersByTime(1);
  expect(mockInstance.checkForUpdate).toHaveBeenCalledWith({
    updateStrategy: 'fingerprint',
    channel: 'production',
    onError: expect.any(Function),
  });
});

it('waits through a background launch and inactive transition before checking', async () => {
  const ota = load();
  ota.startOtaUpdates();
  setAppState('background');
  jest.advanceTimersByTime(ota.FIRST_CHECK_DELAY_MS);
  setAppState('inactive');
  expect(mockInstance.checkForUpdate).not.toHaveBeenCalled();
  setAppState('active');
  expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(1);
});

it('refreshes the selection on return if the app left during the check', async () => {
  const ota = load();
  ota.startOtaUpdates();
  const stale = jest.fn();
  const fresh = jest.fn().mockResolvedValue(true);
  mockInstance.checkForUpdate
    .mockResolvedValueOnce({ updateBundle: stale })
    .mockResolvedValueOnce({ updateBundle: fresh });
  const check = ota.checkForOtaUpdate();
  setAppState('background');
  await check;
  expect(stale).not.toHaveBeenCalled();
  setAppState('inactive');
  setAppState('active');
  await flush();
  expect(fresh).toHaveBeenCalledTimes(1);
});

const interrupted = Object.assign(new Error('Failed to download bundle from server'), {
  code: 'DOWNLOAD_FAILED',
  userInfo: { stage: 'download', reason: 'network', transport: 'cancelled' },
});

it('gives a manual check its own retry instead of using up the pending one', async () => {
  const ota = load();
  ota.startOtaUpdates();
  const download = jest.fn().mockRejectedValue(interrupted);
  mockInstance.checkForUpdate.mockResolvedValue({ id: 'b2', updateBundle: download });
  await ota.checkForOtaUpdate();
  // Try again while still offline, before the automatic retry is due.
  jest.advanceTimersByTime(5_000);
  await ota.checkForOtaUpdate({ manual: true });
  expect(download).toHaveBeenCalledTimes(2);
  // The early retry is still coming, 30 seconds after the tap.
  jest.advanceTimersByTime(30_000);
  await flush();
  expect(download).toHaveBeenCalledTimes(3);
});

it('retries an interrupted download once while active, then respects the normal interval', async () => {
  const ota = load();
  ota.startOtaUpdates();
  const download = jest.fn().mockRejectedValue(interrupted);
  mockInstance.checkForUpdate.mockResolvedValue({ id: 'b2', updateBundle: download });
  await ota.checkForOtaUpdate();
  jest.advanceTimersByTime(29_999);
  expect(download).toHaveBeenCalledTimes(1);
  jest.advanceTimersByTime(1);
  await flush();
  expect(download).toHaveBeenCalledTimes(2);
  jest.advanceTimersByTime(60_000);
  setAppState('background');
  setAppState('active');
  await flush();
  expect(download).toHaveBeenCalledTimes(2);
  expect(mockReportError).toHaveBeenCalledWith(interrupted, {
    scope: 'ota_updates',
    stage: 'download',
    bundle_id: 'b2',
  });
});

it('keeps the retry due in the background and starts only once on return', async () => {
  const ota = load();
  ota.startOtaUpdates();
  const download = jest.fn().mockRejectedValueOnce(interrupted).mockResolvedValue(true);
  mockInstance.checkForUpdate.mockResolvedValue({ updateBundle: download });
  await ota.checkForOtaUpdate();
  setAppState('background');
  jest.advanceTimersByTime(60_000);
  expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(1);
  setAppState('active');
  setAppState('active');
  await flush();
  expect(download).toHaveBeenCalledTimes(2);
  expect(mockInstance.reload).not.toHaveBeenCalled();
});

it('checks again when a catalog request returns null while the app is suspended', async () => {
  const ota = load();
  ota.startOtaUpdates();
  const check = ota.checkForOtaUpdate();
  setAppState('background');
  await check;
  setAppState('active');
  await flush();
  expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(2);
});

it('keeps one retry across a second trip to the background during the catalog check', async () => {
  const ota = load();
  ota.startOtaUpdates();
  const download = jest.fn().mockRejectedValue(interrupted);
  mockInstance.checkForUpdate.mockResolvedValue({ updateBundle: download });
  await ota.checkForOtaUpdate();
  jest.advanceTimersByTime(30_000);
  setAppState('background');
  await ota.checkForOtaUpdate();
  expect(download).toHaveBeenCalledTimes(1);
  setAppState('active');
  await flush();
  expect(download).toHaveBeenCalledTimes(2);
  await jest.advanceTimersByTimeAsync(60_000);
  expect(download).toHaveBeenCalledTimes(2);
});

it('does not lose the retry when the wall clock moves back before the timer fires', async () => {
  const ota = load();
  ota.startOtaUpdates();
  const download = jest.fn().mockRejectedValue(interrupted);
  mockInstance.checkForUpdate.mockResolvedValue({ updateBundle: download });
  await ota.checkForOtaUpdate();
  jest.setSystemTime(Date.now() - 1000);
  await jest.advanceTimersByTimeAsync(30_000);
  expect(download).toHaveBeenCalledTimes(2);
});

it.each(['signature', 'storage', 'http'])('does not fast retry a %s failure', async (reason) => {
  const ota = load();
  const download = jest
    .fn()
    .mockRejectedValue({ code: 'DOWNLOAD_FAILED', userInfo: { stage: 'download', reason } });
  mockInstance.checkForUpdate.mockResolvedValue({ updateBundle: download });
  await ota.checkForOtaUpdate();
  jest.advanceTimersByTime(60_000);
  expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(1);
});

describe('a check the server never answered', () => {
  // HotUpdater reports a failed check through onError and returns null.
  function failCheck(message: string) {
    return (options: { onError: (error: Error) => void }) => {
      options.onError(new Error(message));
      return Promise.resolve(null);
    };
  }

  it.each([
    'Request timed out',
    'fetch failed: cancelled',
    'fetch failed: 似乎已断开与互联网的连接。',
    'Network request failed',
  ])('is retried after 30 seconds, unreported: %s', async (message) => {
    const updateBundle = jest.fn().mockResolvedValue(true);
    mockInstance.checkForUpdate
      .mockImplementationOnce(failCheck(message))
      .mockResolvedValueOnce({ id: 'b2', updateBundle });
    const ota = load();
    ota.startOtaUpdates();
    await ota.checkForOtaUpdate();
    await jest.advanceTimersByTimeAsync(29_999);
    expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);
    expect(updateBundle).toHaveBeenCalledTimes(1);
    expect(mockReportError).not.toHaveBeenCalled();
  });

  it('is reported once the retry fails too, then waits the normal interval', async () => {
    mockInstance.checkForUpdate.mockImplementation(failCheck('Request timed out'));
    const ota = load();
    ota.startOtaUpdates();
    await ota.checkForOtaUpdate();
    await jest.advanceTimersByTimeAsync(30_000);
    expect(mockReportError).toHaveBeenCalledTimes(1);
    expect(mockReportError).toHaveBeenCalledWith(expect.any(Error), {
      scope: 'ota_updates',
      stage: 'lifecycle',
    });
    await jest.advanceTimersByTimeAsync(60_000);
    setAppState('background');
    setAppState('active');
    expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(2);
  });

  it('checks again on return when the user left before the retry', async () => {
    mockInstance.checkForUpdate.mockImplementationOnce(failCheck('fetch failed: cancelled'));
    const ota = load();
    ota.startOtaUpdates();
    await ota.checkForOtaUpdate();
    setAppState('background');
    await jest.advanceTimersByTimeAsync(60_000);
    expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(1);
    setAppState('active');
    expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(2);
  });

  it('counts a check that failed as the user left, and reports the one on return', async () => {
    mockInstance.checkForUpdate.mockImplementation(failCheck('fetch failed: cancelled'));
    const ota = load();
    ota.startOtaUpdates();
    const check = ota.checkForOtaUpdate();
    setAppState('background');
    await check;
    expect(mockReportError).not.toHaveBeenCalled();
    setAppState('active');
    await jest.advanceTimersByTimeAsync(60_000);
    expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(2);
    expect(mockReportError).toHaveBeenCalledTimes(1);
  });

  it('leaves the download its own single retry', async () => {
    const download = jest.fn().mockRejectedValue(interrupted);
    mockInstance.checkForUpdate
      .mockImplementationOnce(failCheck('Request timed out'))
      .mockResolvedValue({ id: 'b2', updateBundle: download });
    const ota = load();
    ota.startOtaUpdates();
    await ota.checkForOtaUpdate();
    await jest.advanceTimersByTimeAsync(30_000);
    expect(download).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(30_000);
    expect(download).toHaveBeenCalledTimes(2);
    await jest.advanceTimersByTimeAsync(120_000);
    expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(3);
  });

  it('retries once when the request for the download links goes unanswered', async () => {
    const download = jest.fn().mockRejectedValue(new Error('Request timed out'));
    mockInstance.checkForUpdate.mockResolvedValue({ id: 'b2', updateBundle: download });
    const ota = load();
    ota.startOtaUpdates();
    await ota.checkForOtaUpdate();
    await jest.advanceTimersByTimeAsync(120_000);
    expect(download).toHaveBeenCalledTimes(2);
  });

  it('reports an HTTP error at once, without an early retry', async () => {
    mockInstance.checkForUpdate.mockImplementationOnce(failCheck('Request failed with HTTP 504'));
    const ota = load();
    ota.startOtaUpdates();
    await ota.checkForOtaUpdate();
    expect(mockReportError).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(60_000);
    expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(1);
  });
});

describe('update channel', () => {
  it('follows beta in a TestFlight install', () => {
    mockInstallSource = { isTestFlight: () => true };
    const ota = load();
    expect(ota.updateChannel(mockInstance as never)).toBe('beta');
  });

  it('names production in an App Store install, undoing a switch a TestFlight install saved', () => {
    mockInstallSource = { isTestFlight: () => false };
    const ota = load();
    expect(ota.updateChannel(mockInstance as never)).toBe('production');
  });

  it('checks production where there is no TestFlight check (Android, older builds)', () => {
    const ota = load();
    expect(ota.updateChannel(mockInstance as never)).toBe('production');
  });

  it('leaves a build made on a test channel on that channel', () => {
    mockInstallSource = { isTestFlight: () => true };
    mockInstance.getDefaultChannel.mockReturnValue('ota-test');
    const ota = load();
    expect(ota.updateChannel(mockInstance as never)).toBeUndefined();
  });

  it('falls back to production and reports a failing TestFlight check', () => {
    mockInstallSource = {
      isTestFlight: () => {
        throw new Error('no receipt');
      },
    };
    const ota = load();
    expect(ota.updateChannel(mockInstance as never)).toBe('production');
    expect(mockReportError).toHaveBeenCalledWith(expect.any(Error), {
      scope: 'ota_updates',
      stage: 'channel',
    });
  });

  it('undoes a beta switch an App Store install kept, then checks production', async () => {
    mockInstallSource = { isTestFlight: () => false };
    mockInstance.isChannelSwitched.mockReturnValue(true);
    mockInstance.getChannel.mockReturnValue('beta');
    const ota = load();
    await ota.checkForOtaUpdate();
    expect(mockInstance.resetChannel).toHaveBeenCalled();
    expect(mockInstance.checkForUpdate).toHaveBeenCalledWith({
      updateStrategy: 'fingerprint',
      channel: 'production',
      onError: expect.any(Function),
    });
  });

  it('keeps a TestFlight install on the beta it switched to', async () => {
    mockInstallSource = { isTestFlight: () => true };
    mockInstance.isChannelSwitched.mockReturnValue(true);
    mockInstance.getChannel.mockReturnValue('beta');
    const ota = load();
    await ota.checkForOtaUpdate();
    expect(mockInstance.resetChannel).not.toHaveBeenCalled();
  });

  it('asks beta for updates on TestFlight', () => {
    mockInstallSource = { isTestFlight: () => true };
    const ota = load();
    ota.startOtaUpdates();
    jest.advanceTimersByTime(ota.FIRST_CHECK_DELAY_MS);
    expect(mockInstance.checkForUpdate).toHaveBeenCalledWith({
      updateStrategy: 'fingerprint',
      channel: 'beta',
      onError: expect.any(Function),
    });
  });
});

it('stages a found update for the next launch without reloading', async () => {
  const updateBundle = jest.fn(() => Promise.resolve(true));
  mockInstance.checkForUpdate.mockResolvedValue({
    id: 'b2',
    shouldForceUpdate: false,
    updateBundle,
  });
  const ota = load();
  await ota.checkForOtaUpdate();
  expect(updateBundle).toHaveBeenCalled();
  ota.startOtaUpdates();
  setAppState('background');
  setAppState('active');
  expect(mockInstance.reload).not.toHaveBeenCalled();
});

it('reloads a forced update only when the user comes back to the app', async () => {
  mockInstance.checkForUpdate.mockResolvedValue({
    id: 'b3',
    status: 'UPDATE',
    shouldForceUpdate: true,
    updateBundle: () => Promise.resolve(true),
  });
  const ota = load();
  ota.startOtaUpdates();
  await ota.checkForOtaUpdate();
  expect(mockInstance.reload).not.toHaveBeenCalled();
  setAppState('inactive');
  setAppState('active');
  expect(mockInstance.reload).not.toHaveBeenCalled();
  setAppState('background');
  setAppState('inactive');
  setAppState('active');
  expect(mockInstance.reload).toHaveBeenCalledTimes(1);
});

it('applies a rollback at the next launch, even though HotUpdater marks it forced', async () => {
  mockInstance.checkForUpdate.mockResolvedValue({
    id: 'b1',
    status: 'ROLLBACK',
    shouldForceUpdate: true,
    updateBundle: () => Promise.resolve(true),
  });
  const ota = load();
  ota.startOtaUpdates();
  await ota.checkForOtaUpdate();
  setAppState('background');
  setAppState('active');
  expect(mockInstance.reload).not.toHaveBeenCalled();
});

it('never checks before the first delay, even when the user comes back sooner', async () => {
  const ota = load();
  ota.startOtaUpdates();
  jest.advanceTimersByTime(5_000);
  setAppState('background');
  setAppState('active');
  expect(mockInstance.checkForUpdate).not.toHaveBeenCalled();
  jest.advanceTimersByTime(ota.FIRST_CHECK_DELAY_MS);
  expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(1);
});

it('runs without OTA, and without loading the SDK, on a binary lacking the native module', async () => {
  const ota = load({ native: false });
  expect(ota.hotUpdater).toBeNull();
  expect(mockInitOptions).toBeNull();
  ota.startOtaUpdates();
  await ota.checkForOtaUpdate();
  jest.runOnlyPendingTimers();
  expect(mockInstance.checkForUpdate).not.toHaveBeenCalled();
  expect(ota.getOtaContext()).toEqual({});
});

it('checks again on foreground at most every half hour, one check at a time', async () => {
  const ota = load();
  ota.startOtaUpdates();
  await ota.checkForOtaUpdate();
  expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(1);
  setAppState('background');
  setAppState('active');
  expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(1);
  jest.setSystemTime(Date.now() + ota.FOREGROUND_CHECK_INTERVAL_MS);
  setAppState('background');
  setAppState('active');
  expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(2);
  await ota.checkForOtaUpdate(); // joins the check coming back started
  expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(2);
  // A second call while the first is running joins it.
  let finish: (value: null) => void = () => {};
  mockInstance.checkForUpdate.mockReturnValueOnce(new Promise((resolve) => (finish = resolve)));
  const first = ota.checkForOtaUpdate();
  const second = ota.checkForOtaUpdate();
  expect(mockInstance.checkForUpdate).toHaveBeenCalledTimes(3);
  finish(null);
  await Promise.all([first, second]);
});

it('never throws when a check or a download fails', async () => {
  mockInstance.checkForUpdate.mockRejectedValueOnce(new Error('offline'));
  const ota = load();
  await expect(ota.checkForOtaUpdate()).resolves.toBeUndefined();
  expect(mockReportError).toHaveBeenCalledWith(
    expect.any(Error),
    expect.objectContaining({ stage: 'check' }),
  );
  mockInstance.checkForUpdate.mockResolvedValueOnce({
    id: 'b4',
    shouldForceUpdate: true,
    updateBundle: () => Promise.resolve(false),
  });
  await ota.checkForOtaUpdate();
  expect(mockReportError).toHaveBeenCalledWith(
    expect.any(Error),
    expect.objectContaining({ stage: 'download' }),
  );
});

it('does nothing in development or without a client key', async () => {
  const dev = load({ dev: true });
  dev.startOtaUpdates();
  await dev.checkForOtaUpdate();
  jest.runOnlyPendingTimers();
  expect(mockInstance.checkForUpdate).not.toHaveBeenCalled();

  const keyless = load({ apiKey: '' });
  expect(mockInitOptions?.requestHeaders).toEqual({});
  keyless.startOtaUpdates();
  jest.runOnlyPendingTimers();
  expect(mockInstance.checkForUpdate).not.toHaveBeenCalled();
  expect(mockReportError).toHaveBeenCalledWith(
    expect.any(Error),
    expect.objectContaining({ stage: 'config' }),
  );
});

it('names the running bundle for PostHog', () => {
  expect(load().getOtaContext()).toEqual({
    ota_bundle_id: '0192aaaa-0000-7000-8000-000000000001',
    ota_release: 'v12',
    ota_channel: 'production',
  });
  mockInstance.getReleaseLabel.mockReturnValueOnce(null);
  expect(load().getOtaContext().ota_release).toBe('builtin');
});

it('reports an applied update to GA4 and a rollback to PostHog and error tracking', async () => {
  load();
  mockInitOptions?.onNotifyAppReady({ status: 'UNCHANGED' });
  expect(mockTrackEvent).not.toHaveBeenCalled();
  mockInitOptions?.onNotifyAppReady({
    status: 'UPDATE_APPLIED',
    fromBundleId: 'a',
    toBundleId: 'b',
  });
  expect(mockTrackEvent).toHaveBeenCalledWith('OTA Update Applied', {
    from_bundle_id: 'a',
    to_bundle_id: 'b',
  });
  // Release ids where HotUpdater gives them (they match `ota_bundle_id` and
  // `bundle list`), else the artifact id, as for the built-in bundle.
  mockInitOptions?.onNotifyAppReady({
    status: 'RECOVERED',
    fromBundleId: 'artifact-b',
    fromReleaseId: 'release-b',
    toBundleId: 'artifact-builtin',
  });
  expect(mockTrackEvent).toHaveBeenCalledWith('OTA Update Recovered', {
    from_bundle_id: 'release-b',
    to_bundle_id: 'artifact-builtin',
  });
  expect(mockReportError).toHaveBeenCalledWith(
    expect.any(Error),
    expect.objectContaining({ stage: 'recovered', from_bundle_id: 'release-b' }),
  );
  await flush();
});

describe('status for the Version page', () => {
  type StatusModule = typeof import('~/services/otaStatus');
  const status = (): ReturnType<StatusModule['getOtaStatus']> =>
    (require('~/services/otaStatus') as StatusModule).getOtaStatus();

  function update(overrides: Record<string, unknown> = {}) {
    return {
      id: 'b13',
      status: 'UPDATE',
      shouldForceUpdate: false,
      label: 13,
      updateBundle: () => Promise.resolve(true),
      ...overrides,
    };
  }

  it('says updates are off where checks never run', () => {
    load({ dev: true });
    expect(status()).toEqual({ phase: 'unavailable' });
    load({ native: false });
    expect(status()).toEqual({ phase: 'unavailable' });
    load({ apiKey: '' });
    expect(status()).toEqual({ phase: 'unavailable' });
    load();
    expect(status()).toEqual({ phase: 'idle' });
  });

  it('goes from checking to up to date, or to failed when the check errors', async () => {
    const ota = load();
    let finish: (value: null) => void = () => {};
    mockInstance.checkForUpdate.mockReturnValueOnce(new Promise((resolve) => (finish = resolve)));
    const check = ota.checkForOtaUpdate();
    expect(status()).toEqual({ phase: 'checking' });
    finish(null);
    await check;
    expect(status()).toEqual({ phase: 'up_to_date' });

    // HotUpdater reports a failed check through onError and returns null.
    mockInstance.checkForUpdate.mockImplementationOnce(
      (options: { onError: (error: Error) => void }) => {
        options.onError(new Error('offline'));
        return Promise.resolve(null);
      },
    );
    await ota.checkForOtaUpdate();
    expect(status()).toEqual({ phase: 'failed' });
    expect(mockReportError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ stage: 'lifecycle' }),
    );
  });

  it('shows download progress in whole percents, then ready with the release', async () => {
    let finish: (value: boolean) => void = () => {};
    const unsubscribe = jest.fn();
    mockInstance.addListener.mockReturnValueOnce(unsubscribe);
    mockInstance.checkForUpdate.mockResolvedValueOnce(
      update({ updateBundle: () => new Promise((resolve) => (finish = resolve)) }),
    );
    const ota = load();
    const check = ota.checkForOtaUpdate();
    await flush();
    expect(status()).toEqual({ phase: 'downloading', progress: 0 });
    const onProgress = mockInstance.addListener.mock.calls[0]?.[1];
    onProgress?.({ progress: 0.426 });
    expect(status()).toEqual({ phase: 'downloading', progress: 0.42 });
    finish(true);
    await check;
    expect(status()).toEqual({ phase: 'ready' });
    expect(unsubscribe).toHaveBeenCalledTimes(1);

    // A later check finds nothing newer than the staged bundle; it stays ready.
    await ota.checkForOtaUpdate();
    expect(status()).toEqual({ phase: 'ready' });
  });

  it('fails a download that throws or cannot be prepared', async () => {
    mockInstance.checkForUpdate.mockResolvedValueOnce(
      update({ updateBundle: () => Promise.reject(new Error('disk full')) }),
    );
    const ota = load();
    await ota.checkForOtaUpdate();
    expect(status()).toEqual({ phase: 'failed' });
    mockInstance.checkForUpdate.mockResolvedValueOnce(
      update({ updateBundle: () => Promise.resolve(false) }),
    );
    await ota.checkForOtaUpdate();
    expect(status()).toEqual({ phase: 'failed' });
  });

  it('stages a rollback quietly: no download shown, nothing to restart into', async () => {
    const ota = load();
    mockInstance.checkForUpdate.mockResolvedValueOnce(update());
    await ota.checkForOtaUpdate();
    expect(status()).toEqual({ phase: 'ready' });
    mockInstance.addListener.mockClear();
    // v13 disabled: back to the running v12 at the next launch.
    mockInstance.checkForUpdate.mockResolvedValueOnce(
      update({ id: 'b12', status: 'ROLLBACK', shouldForceUpdate: true, label: 12 }),
    );
    await ota.checkForOtaUpdate();
    expect(mockInstance.addListener).not.toHaveBeenCalled();
    expect(status()).toEqual({ phase: 'up_to_date' });
    ota.restartToApplyOtaUpdate();
    setAppState('background');
    setAppState('active');
    expect(mockInstance.reload).not.toHaveBeenCalled();
  });

  it('shows a newer Release of the running bundle as up to date', async () => {
    const ota = load();
    mockInstance.checkForUpdate.mockResolvedValueOnce(
      update({ id: 'r12b', transitionKind: 'ADOPT_RELEASE', label: 12 }),
    );
    await ota.checkForOtaUpdate();
    expect(mockInstance.addListener).not.toHaveBeenCalled();
    expect(status()).toEqual({ phase: 'up_to_date' });
    ota.restartToApplyOtaUpdate();
    expect(mockInstance.reload).not.toHaveBeenCalled();
  });

  it('keeps an earlier staged update when a newer download fails', async () => {
    const ota = load();
    mockInstance.checkForUpdate.mockResolvedValueOnce(update());
    await ota.checkForOtaUpdate();
    mockInstance.checkForUpdate.mockResolvedValueOnce(
      update({ id: 'b14', label: 14, updateBundle: () => Promise.reject(new Error('offline')) }),
    );
    await ota.checkForOtaUpdate();
    expect(status()).toEqual({ phase: 'ready' });
    ota.restartToApplyOtaUpdate();
    expect(mockInstance.reload).toHaveBeenCalledTimes(1);
  });

  it('drops a staged update when the channel is reset', async () => {
    mockInstallSource = { isTestFlight: () => false };
    const ota = load();
    mockInstance.checkForUpdate.mockResolvedValueOnce(update({ shouldForceUpdate: true }));
    await ota.checkForOtaUpdate();
    expect(status()).toEqual({ phase: 'ready' });
    // An App Store install that kept TestFlight's beta: the reset unstages it.
    mockInstance.isChannelSwitched.mockReturnValue(true);
    mockInstance.getChannel.mockReturnValue('beta');
    await ota.checkForOtaUpdate();
    expect(mockInstance.resetChannel).toHaveBeenCalled();
    expect(status()).toEqual({ phase: 'up_to_date' });
    setAppState('background');
    setAppState('active');
    expect(mockInstance.reload).not.toHaveBeenCalled();
  });

  it('restarts into a staged update only when the user asks and it is ready', async () => {
    const ota = load();
    ota.restartToApplyOtaUpdate();
    expect(mockInstance.reload).not.toHaveBeenCalled();
    mockInstance.checkForUpdate.mockResolvedValueOnce(update());
    await ota.checkForOtaUpdate();
    expect(mockInstance.reload).not.toHaveBeenCalled();
    ota.restartToApplyOtaUpdate();
    expect(mockInstance.reload).toHaveBeenCalledTimes(1);
  });
});
