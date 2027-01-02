import type { CustomerInfo } from 'react-native-purchases';

jest.mock('expo-constants', () => ({ executionEnvironment: 'standalone' }));
jest.mock('expo-application', () => ({
  nativeApplicationVersion: '1.9.9',
  nativeBuildVersion: '199',
  applicationId: 'com.money2time.app',
}));
const mockStorage = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStorage.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockStorage.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => {
      mockStorage.delete(key);
    }),
  },
}));
jest.mock('react-native', () => ({
  Platform: {
    OS: 'android',
    select: (values: Record<string, unknown>) => values.android,
  },
}));
jest.mock('react-native-purchases', () => ({
  __esModule: true,
  default: {
    configure: jest.fn(),
    logIn: jest.fn(),
    getCustomerInfo: jest.fn(),
    getOfferings: jest.fn(),
    purchasePackage: jest.fn(),
    restorePurchases: jest.fn(),
    trackCustomPaywallImpression: jest.fn(async () => {}),
    syncPurchasesForResult: jest.fn(),
    checkTrialOrIntroductoryPriceEligibility: jest.fn(),
    setFirebaseAppInstanceID: jest.fn(),
    setFBAnonymousID: jest.fn(async () => {}),
    collectDeviceIdentifiers: jest.fn(async () => {}),
    syncAttributesAndOfferingsIfNeeded: jest.fn(),
    invalidateCustomerInfoCache: jest.fn(),
    addCustomerInfoUpdateListener: jest.fn(),
    removeCustomerInfoUpdateListener: jest.fn(),
  },
  PURCHASES_ERROR_CODE: {
    PURCHASE_CANCELLED_ERROR: '1',
    PURCHASE_NOT_ALLOWED_ERROR: '3',
    PRODUCT_ALREADY_PURCHASED_ERROR: '6',
    NETWORK_ERROR: '10',
    PAYMENT_PENDING_ERROR: '20',
    OFFLINE_CONNECTION_ERROR: '35',
  },
  INTRO_ELIGIBILITY_STATUS: {
    INTRO_ELIGIBILITY_STATUS_UNKNOWN: 0,
    INTRO_ELIGIBILITY_STATUS_INELIGIBLE: 1,
    INTRO_ELIGIBILITY_STATUS_ELIGIBLE: 2,
    INTRO_ELIGIBILITY_STATUS_NO_INTRO_OFFER_EXISTS: 3,
  },
  RECURRENCE_MODE: {
    INFINITE_RECURRING: 1,
    FINITE_RECURRING: 2,
    NON_RECURRING: 3,
  },
}));
jest.mock('~/services/errorReporting', () => ({ reportError: jest.fn() }));
jest.mock('~/services/metaAppEvents', () => ({ getMetaAttribution: jest.fn(async () => null) }));
jest.mock('~/services/tiktokAppEvents', () => ({
  getTikTokAttribution: jest.fn(async () => null),
  reportTikTokPurchase: jest.fn(async () => []),
}));
jest.mock('~/services/analytics', () => ({
  getFirebaseAppInstanceId: jest.fn(async () => null),
  markRevenueCatRevenueSource: jest.fn(async () => true),
}));

function customerInfo(
  options: { active?: boolean; expirationDate?: string | null; periodType?: string } = {},
) {
  const entitlement = {
    productIdentifier: options.expirationDate ? 'pro_monthly' : 'pro_lifetime',
    originalPurchaseDate: '2026-01-01T00:00:00Z',
    latestPurchaseDate: '2026-01-01T00:00:00Z',
    expirationDate: options.expirationDate ?? null,
    isActive: options.active ?? true,
    periodType: options.periodType ?? 'NORMAL',
  };
  return {
    entitlements: {
      active: entitlement.isActive ? { pro: entitlement } : {},
      all: { pro: entitlement },
    },
    activeSubscriptions: [],
  } as unknown as CustomerInfo;
}

function emptyCustomerInfo() {
  return {
    entitlements: { active: {}, all: {} },
    activeSubscriptions: [],
  } as unknown as CustomerInfo;
}

function setup(platform = 'android') {
  jest.resetModules();
  const { Platform } = jest.requireMock('react-native');
  Platform.OS = platform;
  Platform.select = (values: Record<string, unknown>) => values[platform];
  const sdk = jest.requireMock('react-native-purchases').default;
  const reportError = jest.requireMock('~/services/errorReporting').reportError;
  const service = jest.requireActual<typeof import('~/services/revenueCat.native')>(
    '~/services/revenueCat.native',
  );
  sdk.restorePurchases.mockResolvedValue(customerInfo());
  sdk.syncPurchasesForResult.mockResolvedValue({ customerInfo: emptyCustomerInfo() });
  sdk.getCustomerInfo.mockResolvedValue(emptyCustomerInfo());
  sdk.syncAttributesAndOfferingsIfNeeded.mockResolvedValue({ all: {}, current: null });
  service.setRevenueCatAppUserId('m2t_second_device');
  return { sdk, service, reportError };
}

const originalEnv = { ...process.env };
const originalFetch = global.fetch;
const mockAttributeUpload = jest.fn();
/** The `$posthogUserId` value of each attributes upload, in order. */
const postHogIdUploads = () =>
  mockAttributeUpload.mock.calls
    .map(([, request]) => JSON.parse(request.body).attributes.$posthogUserId?.value)
    .filter(Boolean);
const originalDevDescriptor = Object.getOwnPropertyDescriptor(global, '__DEV__');
beforeEach(() => {
  mockStorage.clear();
  jest
    .requireMock('~/services/metaAppEvents')
    .getMetaAttribution.mockReset()
    .mockResolvedValue(null);
  jest
    .requireMock('~/services/tiktokAppEvents')
    .getTikTokAttribution.mockReset()
    .mockResolvedValue(null);
  mockAttributeUpload.mockReset().mockResolvedValue({ ok: true, status: 200 });
  global.fetch = mockAttributeUpload;
  process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY = 'goog_unit_test';
  process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY = 'appl_unit_test';
  process.env.EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID = 'pro';
  delete process.env.EXPO_PUBLIC_REVENUECAT_OFFERING_ID;
  Object.assign(global, { __DEV__: false });
});
afterAll(() => {
  global.fetch = originalFetch;
  process.env = originalEnv;
  if (originalDevDescriptor) {
    Object.defineProperty(global, '__DEV__', originalDevDescriptor);
  } else {
    Reflect.deleteProperty(global, '__DEV__');
  }
});

describe('attribute uploads across launches', () => {
  // Each `setup()` is a fresh launch, with fresh module mocks.
  let firebaseInstanceId = 'firebase-real-install';
  const launch = async () => {
    const { service } = setup();
    const analytics = jest.requireMock('~/services/analytics');
    analytics.getFirebaseAppInstanceId.mockResolvedValue(firebaseInstanceId);
    // The saved record is read as soon as the App User ID is set, long before
    // the first sync in the app.
    await new Promise((resolve) => setImmediate(resolve));
    await service.syncRevenueCatAnalyticsIdentifiers();
    // Let the fire-and-forget save land.
    await new Promise((resolve) => setImmediate(resolve));
    return mockAttributeUpload.mock.calls.length;
  };

  it('sends nothing on a later launch when the acknowledged attributes are unchanged', async () => {
    firebaseInstanceId = 'firebase-real-install';
    expect(await launch()).toBe(1);
    expect(await launch()).toBe(0);
    // Still marked as the revenue source, from the saved acknowledgement.
    expect(
      jest.requireMock('~/services/analytics').markRevenueCatRevenueSource,
    ).toHaveBeenLastCalledWith('m2t_second_device');
  });

  it('uploads again when an attribute changed or the last upload is a week old', async () => {
    firebaseInstanceId = 'firebase-real-install';
    expect(await launch()).toBe(1);
    firebaseInstanceId = 'firebase-new-install';
    expect(await launch()).toBe(1);
    expect(await launch()).toBe(0);

    const [key, raw] = [...mockStorage.entries()][0]!;
    mockStorage.set(
      key,
      JSON.stringify({ ...JSON.parse(raw), syncedAt: Date.now() - 8 * 24 * 60 * 60 * 1000 }),
    );
    expect(await launch()).toBe(1);
  });

  it('never trusts a record saved for another customer', async () => {
    firebaseInstanceId = 'firebase-real-install';
    expect(await launch()).toBe(1);
    const [key, raw] = [...mockStorage.entries()][0]!;
    mockStorage.set(key, JSON.stringify({ ...JSON.parse(raw), appUserId: 'm2t_someone_else' }));
    expect(await launch()).toBe(1);
  });
});

describe('native Pro restore', () => {
  it('links both analytics identities before a restore without logging another purchase', async () => {
    const { sdk, service } = setup();
    const analytics = jest.requireMock('~/services/analytics');
    analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-real-install');
    await service.restoreRevenueCatPurchases();
    expect(postHogIdUploads()).toEqual(['m2t_second_device']);
    expect(sdk.setFirebaseAppInstanceID).toHaveBeenCalledWith('firebase-real-install');
    expect(sdk.setFirebaseAppInstanceID.mock.invocationCallOrder[0]).toBeLessThan(
      sdk.restorePurchases.mock.invocationCallOrder[0],
    );
    expect(analytics.markRevenueCatRevenueSource).toHaveBeenCalledWith('m2t_second_device');
    expect(sdk.setFirebaseAppInstanceID.mock.invocationCallOrder[0]).toBeLessThan(
      mockAttributeUpload.mock.invocationCallOrder[0],
    );
    expect(mockAttributeUpload.mock.invocationCallOrder[0]).toBeLessThan(
      analytics.markRevenueCatRevenueSource.mock.invocationCallOrder[0],
    );
    expect(sdk.purchasePackage).not.toHaveBeenCalled();
  });

  it('keeps SDK revenue enabled until the pending server attribute sync finishes', async () => {
    const { sdk, service } = setup();
    const analytics = jest.requireMock('~/services/analytics');
    analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-real-install');
    let finishSync!: (response: { ok: boolean; status: number }) => void;
    let startSync!: () => void;
    const started = new Promise<void>((resolve) => {
      startSync = resolve;
    });
    mockAttributeUpload.mockImplementationOnce(() => {
      startSync();
      return new Promise<{ ok: boolean; status: number }>((resolve) => {
        finishSync = resolve;
      });
    });
    const refresh = service.fetchRevenueCatCustomerState();
    // Finish even if the assertion fails, so no background work leaks to another test.
    await started;
    // Status must resolve while the attributes-only upload is still pending.
    const statusWhilePending = await Promise.race([
      refresh.then(() => 'loaded'),
      new Promise<string>((resolve) => setImmediate(() => resolve('blocked'))),
    ]);
    const markedWhilePending = analytics.markRevenueCatRevenueSource.mock.calls.length;
    finishSync({ ok: true, status: 200 });
    await refresh;
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(statusWhilePending).toBe('loaded');
    expect(sdk.getCustomerInfo).toHaveBeenCalledTimes(1);
    expect(mockAttributeUpload).toHaveBeenCalledTimes(1);
    expect(sdk.syncAttributesAndOfferingsIfNeeded).not.toHaveBeenCalled();
    expect(sdk.getOfferings).not.toHaveBeenCalled();
    expect(markedWhilePending).toBe(0);
    expect(analytics.markRevenueCatRevenueSource).toHaveBeenCalled();
  });

  it('retries a failed server attribute sync without denying restored Pro access', async () => {
    const { sdk, service } = setup();
    const analytics = jest.requireMock('~/services/analytics');
    analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-real-install');
    mockAttributeUpload.mockRejectedValueOnce(new Error('temporary network failure'));
    expect((await service.restoreRevenueCatPurchases()).status).toBe('success');
    expect(analytics.markRevenueCatRevenueSource).not.toHaveBeenCalled();
    await service.syncRevenueCatAnalyticsIdentifiers();
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(mockAttributeUpload).toHaveBeenCalledTimes(2);
    expect(sdk.setFirebaseAppInstanceID).toHaveBeenCalledTimes(1);
    expect(analytics.markRevenueCatRevenueSource).toHaveBeenCalledWith('m2t_second_device');
  });

  it('does not suppress SDK revenue on an HTTP upload failure, even with cached offerings', async () => {
    const { sdk, service } = setup();
    const analytics = jest.requireMock('~/services/analytics');
    analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-real-install');
    mockAttributeUpload.mockResolvedValueOnce({ ok: false, status: 429 });
    expect((await service.restoreRevenueCatPurchases()).status).toBe('success');
    expect(analytics.markRevenueCatRevenueSource).not.toHaveBeenCalled();
    expect(sdk.syncAttributesAndOfferingsIfNeeded).not.toHaveBeenCalled();
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(mockAttributeUpload).toHaveBeenCalledTimes(2);
    expect(analytics.markRevenueCatRevenueSource).toHaveBeenCalled();
  });

  it("links Meta's anonymous ID for the Meta Ads integration once per customer", async () => {
    const { sdk, service } = setup('ios');
    const meta = jest.requireMock('~/services/metaAppEvents');
    meta.getMetaAttribution.mockResolvedValue({ kind: 'set', id: 'XZ-anon' });
    sdk.collectDeviceIdentifiers.mockClear();
    await service.syncRevenueCatAnalyticsIdentifiers();
    // Only the explicit upload carries it: the SDK's own batch would fail on
    // the write-once attribute.
    expect(sdk.setFBAnonymousID).not.toHaveBeenCalled();
    expect(sdk.collectDeviceIdentifiers).toHaveBeenCalledTimes(1);
    expect(JSON.parse(mockAttributeUpload.mock.calls[0][1].body).attributes.$fbAnonId).toEqual({
      value: 'XZ-anon',
      updated_at_ms: expect.any(Number),
    });
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(sdk.collectDeviceIdentifiers).toHaveBeenCalledTimes(1);
    expect(mockAttributeUpload).toHaveBeenCalledTimes(1);
  });

  it('counts the write-once refusal of an existing Meta ID as acknowledged', async () => {
    const { service } = setup('ios');
    const analytics = jest.requireMock('~/services/analytics');
    analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-real-install');
    analytics.markRevenueCatRevenueSource.mockClear();
    jest
      .requireMock('~/services/metaAppEvents')
      .getMetaAttribution.mockResolvedValue({ kind: 'set', id: 'XZ-anon' });
    // RevenueCat's answer when $fbAnonId already exists; the rest saves.
    mockAttributeUpload.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({
        attribute_errors: [
          {
            code: 8215,
            key_name: '$fbAnonId',
            message: 'Facebook Anonymous ID cannot be modified.',
          },
        ],
        code: 7263,
      }),
    });
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(analytics.markRevenueCatRevenueSource).toHaveBeenCalled();
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(mockAttributeUpload).toHaveBeenCalledTimes(1);
  });

  it('retries when any other attribute is refused', async () => {
    const { service } = setup('ios');
    jest
      .requireMock('~/services/metaAppEvents')
      .getMetaAttribution.mockResolvedValue({ kind: 'set', id: 'XZ-anon' });
    mockAttributeUpload.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({
        attribute_errors: [
          { code: 8215, key_name: '$fbAnonId' },
          { code: 7000, key_name: '$posthogUserId' },
        ],
      }),
    });
    await service.syncRevenueCatAnalyticsIdentifiers();
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(mockAttributeUpload).toHaveBeenCalledTimes(2);
  });

  it('never collects device identifiers on Android, where they include the Android ID', async () => {
    const { sdk, service } = setup('android');
    jest
      .requireMock('~/services/metaAppEvents')
      .getMetaAttribution.mockResolvedValue({ kind: 'set', id: 'XZ-anon' });
    sdk.collectDeviceIdentifiers.mockClear();
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(sdk.collectDeviceIdentifiers).not.toHaveBeenCalled();
    expect(JSON.parse(mockAttributeUpload.mock.calls[0][1].body).attributes.$fbAnonId.value).toBe(
      'XZ-anon',
    );
  });

  it('deletes the Meta ID in a consent region, so RevenueCat stops reporting to Meta', async () => {
    const { sdk, service } = setup('ios');
    jest.requireMock('~/services/metaAppEvents').getMetaAttribution.mockResolvedValue({
      kind: 'clear',
    });
    sdk.collectDeviceIdentifiers.mockClear();
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(sdk.collectDeviceIdentifiers).not.toHaveBeenCalled();
    expect(JSON.parse(mockAttributeUpload.mock.calls[0][1].body).attributes.$fbAnonId).toEqual({
      value: null,
      updated_at_ms: expect.any(Number),
    });
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(mockAttributeUpload).toHaveBeenCalledTimes(1);
  });

  it('keeps syncing the revenue identifiers when collecting device identifiers fails', async () => {
    const { sdk, service } = setup('ios');
    const analytics = jest.requireMock('~/services/analytics');
    analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-real-install');
    jest
      .requireMock('~/services/metaAppEvents')
      .getMetaAttribution.mockResolvedValue({ kind: 'set', id: 'XZ-anon' });
    sdk.collectDeviceIdentifiers.mockRejectedValueOnce(new Error('bridge'));
    analytics.markRevenueCatRevenueSource.mockClear();
    await service.syncRevenueCatAnalyticsIdentifiers();
    const body = JSON.parse(mockAttributeUpload.mock.calls[0][1].body);
    expect(body.attributes.$firebaseAppInstanceId.value).toBe('firebase-real-install');
    expect(body.attributes.$fbAnonId.value).toBe('XZ-anon');
    expect(analytics.markRevenueCatRevenueSource).toHaveBeenCalled();
  });

  it('sends no Meta identifiers when Meta app events did not start', async () => {
    const { sdk, service } = setup('android');
    sdk.collectDeviceIdentifiers.mockClear();
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(sdk.collectDeviceIdentifiers).not.toHaveBeenCalled();
    for (const [, request] of mockAttributeUpload.mock.calls) {
      expect(JSON.parse(request.body).attributes.$fbAnonId).toBeUndefined();
    }
  });

  it('marks a customer TikTok identified for the ad-conversions Worker, once', async () => {
    const { sdk, service } = setup('ios');
    const tiktok = jest.requireMock('~/services/tiktokAppEvents');
    tiktok.getTikTokAttribution.mockResolvedValue({
      kind: 'set',
      tiktokAppId: '7715053784212258837',
    });
    jest
      .requireMock('~/services/metaAppEvents')
      .getMetaAttribution.mockResolvedValue({ kind: 'set', id: 'XZ-anon' });
    sdk.collectDeviceIdentifiers.mockClear();
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(tiktok.getTikTokAttribution).toHaveBeenCalledWith(expect.stringMatching(/^m2t_/));
    // Meta's link already collected the IDFV and IP on this pass.
    expect(sdk.collectDeviceIdentifiers).toHaveBeenCalledTimes(1);
    const body = JSON.parse(mockAttributeUpload.mock.calls[0][1].body);
    expect(body.attributes.tiktok_app_id).toEqual({
      value: '7715053784212258837',
      updated_at_ms: expect.any(Number),
    });
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(mockAttributeUpload).toHaveBeenCalledTimes(1);
  });

  it('collects the IDFV and IP for TikTok alone, on iOS only', async () => {
    for (const platform of ['ios', 'android'] as const) {
      const { sdk, service } = setup(platform);
      jest
        .requireMock('~/services/tiktokAppEvents')
        .getTikTokAttribution.mockResolvedValue({ kind: 'set', tiktokAppId: '771' });
      sdk.collectDeviceIdentifiers.mockClear();
      await service.syncRevenueCatAnalyticsIdentifiers();
      expect(sdk.collectDeviceIdentifiers).toHaveBeenCalledTimes(platform === 'ios' ? 1 : 0);
    }
  });

  it('deletes the TikTok marker in a consent region, so the Worker stops relaying', async () => {
    const { service } = setup('android');
    jest
      .requireMock('~/services/tiktokAppEvents')
      .getTikTokAttribution.mockResolvedValue({ kind: 'clear' });
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(JSON.parse(mockAttributeUpload.mock.calls[0][1].body).attributes.tiktok_app_id).toEqual({
      value: null,
      updated_at_ms: expect.any(Number),
    });
  });

  it('sends no TikTok marker when TikTok app events did not start', async () => {
    const { service } = setup('android');
    await service.syncRevenueCatAnalyticsIdentifiers();
    for (const [, request] of mockAttributeUpload.mock.calls) {
      expect(JSON.parse(request.body).attributes.tiktok_app_id).toBeUndefined();
    }
  });

  it('posts both identifiers for the explicit customer using only the platform public SDK key', async () => {
    const { service } = setup('ios');
    service.setRevenueCatAppUserId('m2t/customer + id');
    const analytics = jest.requireMock('~/services/analytics');
    analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-real-install');
    await service.syncRevenueCatAnalyticsIdentifiers();
    const [url, request] = mockAttributeUpload.mock.calls[0];
    expect(url).toBe(
      'https://api.revenuecat.com/v1/subscribers/m2t%2Fcustomer%20%2B%20id/attributes',
    );
    expect(request.method).toBe('POST');
    expect(request.headers.Authorization).toBe('Bearer appl_unit_test');
    expect(JSON.parse(request.body)).toEqual({
      attributes: {
        $posthogUserId: { value: 'm2t/customer + id', updated_at_ms: expect.any(Number) },
        $firebaseAppInstanceId: {
          value: 'firebase-real-install',
          updated_at_ms: expect.any(Number),
        },
      },
    });
  });

  it('retries an unacknowledged Firebase attribute after a temporary ID lookup gap', async () => {
    const { service } = setup();
    const analytics = jest.requireMock('~/services/analytics');
    analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-real-install');
    mockAttributeUpload.mockResolvedValueOnce({ status: 500 });
    await service.syncRevenueCatAnalyticsIdentifiers();
    analytics.getFirebaseAppInstanceId.mockResolvedValueOnce(null);
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(analytics.markRevenueCatRevenueSource).not.toHaveBeenCalled();
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(mockAttributeUpload).toHaveBeenCalledTimes(3);
    expect(
      JSON.parse(mockAttributeUpload.mock.calls[2][1].body).attributes.$firebaseAppInstanceId.value,
    ).toBe('firebase-real-install');
    expect(analytics.markRevenueCatRevenueSource).toHaveBeenCalledWith('m2t_second_device');
  });

  it('bounds an unresponsive attributes upload so it cannot deny restored Pro access', async () => {
    jest.useFakeTimers();
    try {
      const { service } = setup();
      const analytics = jest.requireMock('~/services/analytics');
      analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-real-install');
      mockAttributeUpload.mockImplementationOnce(() => new Promise(() => {}));
      const restore = service.restoreRevenueCatPurchases();
      await jest.advanceTimersByTimeAsync(5_000);
      expect((await restore).status).toBe('success');
      expect(mockAttributeUpload.mock.calls[0][1].signal.aborted).toBe(true);
      expect(analytics.markRevenueCatRevenueSource).not.toHaveBeenCalled();
    } finally {
      jest.useRealTimers();
    }
  });

  it('shares startup attribute writes and retries missing Firebase identity after analytics is ready', async () => {
    const { sdk, service } = setup();
    const analytics = jest.requireMock('~/services/analytics');
    await Promise.all([
      service.fetchRevenueCatCustomerState(),
      service.fetchRevenueCatCustomerState(),
    ]);
    expect(postHogIdUploads()).toEqual(['m2t_second_device']);
    expect(sdk.setFirebaseAppInstanceID).not.toHaveBeenCalled();
    analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-late-install');
    await service.syncRevenueCatAnalyticsIdentifiers();
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(sdk.setFirebaseAppInstanceID).toHaveBeenCalledTimes(1);
    expect(sdk.setFirebaseAppInstanceID).toHaveBeenCalledWith('firebase-late-install');
  });

  it('does not block access when an analytics attribute fails and retries on the next refresh', async () => {
    const { sdk, service } = setup();
    const analytics = jest.requireMock('~/services/analytics');
    analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-real-install');
    sdk.setFirebaseAppInstanceID.mockRejectedValueOnce(new Error('temporary native error'));
    expect((await service.restoreRevenueCatPurchases()).status).toBe('success');
    await service.fetchRevenueCatCustomerState();
    expect(sdk.setFirebaseAppInstanceID).toHaveBeenCalledTimes(2);
  });

  it('writes attributes again after switching the RevenueCat customer', async () => {
    const { sdk, service } = setup();
    const analytics = jest.requireMock('~/services/analytics');
    analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-real-install');
    await service.fetchRevenueCatCustomerState();
    service.setRevenueCatAppUserId('m2t_new_customer');
    await service.fetchRevenueCatCustomerState();
    // A status read starts the attribute writes in the background.
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(postHogIdUploads()).toEqual(['m2t_second_device', 'm2t_new_customer']);
    expect(sdk.setFirebaseAppInstanceID).toHaveBeenCalledTimes(2);
  });

  it('waits for old-customer attribute writes before switching SDK identity', async () => {
    const { sdk, service } = setup();
    const analytics = jest.requireMock('~/services/analytics');
    analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-real-install');
    let finishWrite!: () => void;
    let startedWrite!: () => void;
    const started = new Promise<void>((resolve) => {
      startedWrite = resolve;
    });
    sdk.setFirebaseAppInstanceID.mockImplementationOnce(() => {
      startedWrite();
      return new Promise<void>((resolve) => {
        finishWrite = resolve;
      });
    });
    const initial = service.fetchRevenueCatCustomerState();
    await started;
    service.setRevenueCatAppUserId('m2t_new_customer');
    const changed = service.fetchRevenueCatCustomerState();
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(sdk.logIn).not.toHaveBeenCalled();
    finishWrite();
    await Promise.all([initial, changed]);
    expect(sdk.logIn).toHaveBeenCalledWith('m2t_new_customer');
    expect(postHogIdUploads()).toEqual(['m2t_second_device', 'm2t_new_customer']);
  });

  it('does not attach anonymous or Test Store customers to production analytics', async () => {
    const { sdk, service } = setup();
    service.setRevenueCatAppUserId(null);
    await service.fetchRevenueCatCustomerState();
    expect(mockAttributeUpload).not.toHaveBeenCalled();
    process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY = 'test_unit_test';
    service.setRevenueCatAppUserId('m2t_test_store');
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(mockAttributeUpload).not.toHaveBeenCalled();
    expect(sdk.setFirebaseAppInstanceID).not.toHaveBeenCalled();
  });

  it('retries a failed SDK revenue marker without repeating successful attribute writes', async () => {
    const { sdk, service } = setup();
    const analytics = jest.requireMock('~/services/analytics');
    analytics.getFirebaseAppInstanceId.mockResolvedValue('firebase-real-install');
    analytics.markRevenueCatRevenueSource.mockResolvedValueOnce(false);
    await service.syncRevenueCatAnalyticsIdentifiers();
    await service.syncRevenueCatAnalyticsIdentifiers();
    expect(sdk.setFirebaseAppInstanceID).toHaveBeenCalledTimes(1);
    expect(analytics.markRevenueCatRevenueSource).toHaveBeenCalledTimes(2);
  });

  it('retries configuration after a synchronous SDK failure', async () => {
    const { sdk, service } = setup();
    sdk.configure.mockImplementationOnce(() => {
      throw new Error('Configuration failed');
    });
    expect((await service.restoreRevenueCatPurchases()).status).toBe('error');
    expect(sdk.restorePurchases).not.toHaveBeenCalled();
    expect((await service.restoreRevenueCatPurchases()).status).toBe('success');
    expect(sdk.configure).toHaveBeenCalledTimes(2);
  });

  it('configures once when startup and restore run concurrently', async () => {
    const { sdk, service } = setup();
    await Promise.all([
      service.fetchRevenueCatCustomerState(),
      service.restoreRevenueCatPurchases(),
    ]);
    expect(sdk.configure).toHaveBeenCalledTimes(1);
    expect(sdk.logIn).not.toHaveBeenCalled();
  });

  it('finishes switching identity before restoring if settings change during login', async () => {
    const { sdk, service } = setup();
    await service.fetchRevenueCatCustomerState();
    service.setRevenueCatAppUserId('m2t_intermediate');
    let finishLogin!: () => void;
    let startedLogin!: () => void;
    const loginStarted = new Promise<void>((resolve) => {
      startedLogin = resolve;
    });
    sdk.logIn.mockImplementationOnce(() => {
      startedLogin();
      return new Promise<void>((resolve) => {
        finishLogin = resolve;
      });
    });
    const restore = service.restoreRevenueCatPurchases();
    await loginStarted;
    service.setRevenueCatAppUserId('m2t_final');
    finishLogin();
    await restore;
    expect(sdk.logIn.mock.calls).toEqual([['m2t_intermediate'], ['m2t_final']]);
    expect(sdk.logIn.mock.invocationCallOrder[1]).toBeLessThan(
      sdk.restorePurchases.mock.invocationCallOrder[0],
    );
  });

  it('does not start duplicate logins when a refresh overlaps a restore', async () => {
    const { sdk, service } = setup();
    await service.fetchRevenueCatCustomerState();
    service.setRevenueCatAppUserId('m2t_changed');
    await Promise.all([
      service.fetchRevenueCatCustomerState(),
      service.restoreRevenueCatPurchases(),
    ]);
    expect(sdk.logIn).toHaveBeenCalledTimes(1);
  });

  it('waits for an in-flight login even when settings switch back to the original ID', async () => {
    const { sdk, service } = setup();
    await service.fetchRevenueCatCustomerState();
    service.setRevenueCatAppUserId('m2t_intermediate');
    let finishLogin!: () => void;
    let startedLogin!: () => void;
    const loginStarted = new Promise<void>((resolve) => {
      startedLogin = resolve;
    });
    sdk.logIn.mockImplementationOnce(() => {
      startedLogin();
      return new Promise<void>((resolve) => {
        finishLogin = resolve;
      });
    });
    const refresh = service.fetchRevenueCatCustomerState();
    await loginStarted;
    service.setRevenueCatAppUserId('m2t_second_device');
    const restore = service.restoreRevenueCatPurchases();
    // Let the configured SDK path run up to its login wait.
    await Promise.resolve();
    await Promise.resolve();
    expect(sdk.restorePurchases).not.toHaveBeenCalled();
    finishLogin();
    await Promise.all([refresh, restore]);
    expect(sdk.logIn.mock.calls).toEqual([['m2t_intermediate'], ['m2t_second_device']]);
  });

  it('can retry a failed identity switch', async () => {
    const { sdk, service } = setup();
    await service.fetchRevenueCatCustomerState();
    service.setRevenueCatAppUserId('m2t_changed');
    sdk.logIn.mockRejectedValueOnce(new Error('Login offline'));
    expect((await service.restoreRevenueCatPurchases()).status).toBe('error');
    expect(sdk.restorePurchases).not.toHaveBeenCalled();
    expect((await service.restoreRevenueCatPurchases()).status).toBe('success');
    expect(sdk.logIn).toHaveBeenCalledTimes(2);
  });

  it('does not contact the SDK when the Android build is missing its API key', async () => {
    const { sdk, service } = setup();
    delete process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY;
    expect((await service.restoreRevenueCatPurchases()).status).toBe('not_available');
    expect(sdk.configure).not.toHaveBeenCalled();
    expect(sdk.restorePurchases).not.toHaveBeenCalled();
  });

  it.each(['android', 'ios'])('restores lifetime on a new %s installation', async (platform) => {
    const { sdk, service } = setup(platform);
    const result = await service.restoreRevenueCatPurchases();
    expect(sdk.configure).toHaveBeenCalledWith({
      apiKey: platform === 'android' ? 'goog_unit_test' : 'appl_unit_test',
      appUserID: 'm2t_second_device',
    });
    expect(result.status).toBe('success');
    expect(service.isRevenueCatCustomerStateActive(result.customerState)).toBe(true);
    expect(sdk.restorePurchases).toHaveBeenCalledTimes(1);
    // Background sync uses a different isRestore policy for identified users.
    // The button must always perform the explicit store restore.
    expect(sdk.syncPurchasesForResult).not.toHaveBeenCalled();
  });

  it('does not skip explicit restore when sync would return cached Pro', async () => {
    const { sdk, service } = setup();
    sdk.syncPurchasesForResult.mockResolvedValue({ customerInfo: customerInfo() });
    sdk.restorePurchases.mockResolvedValue(emptyCustomerInfo());
    const result = await service.restoreRevenueCatPurchases();
    expect(service.isRevenueCatCustomerStateActive(result.customerState)).toBe(false);
    expect(sdk.restorePurchases).toHaveBeenCalledTimes(1);
  });

  it('restores an active subscription', async () => {
    const { sdk, service } = setup();
    sdk.restorePurchases.mockResolvedValue(
      customerInfo({ expirationDate: '2099-01-01T00:00:00Z' }),
    );
    const result = await service.restoreRevenueCatPurchases();
    expect(service.isRevenueCatCustomerStateSubscriber(result.customerState)).toBe(true);
    expect(result.customerState?.periodType).toBe('normal');
  });

  it('reports a free trial that has not charged yet as such', async () => {
    const { sdk, service } = setup();
    sdk.restorePurchases.mockResolvedValue(
      customerInfo({ expirationDate: '2099-01-01T00:00:00Z', periodType: 'TRIAL' }),
    );
    const result = await service.restoreRevenueCatPurchases();
    expect(result.customerState?.periodType).toBe('trial');
  });

  it('keeps no period type for an entitlement that is no longer active', async () => {
    const { sdk, service } = setup();
    sdk.restorePurchases.mockResolvedValue(
      customerInfo({ active: false, expirationDate: '2020-01-01T00:00:00Z', periodType: 'TRIAL' }),
    );
    const result = await service.restoreRevenueCatPurchases();
    expect(result.customerState?.periodType).toBeNull();
  });

  it.each([null, '2099-01-01T00:00:00Z', '2020-01-01T00:00:00Z'])(
    'does not unlock an inactive historical entitlement with expiry %s',
    async (expirationDate) => {
      const { sdk, service } = setup();
      sdk.restorePurchases.mockResolvedValue(customerInfo({ active: false, expirationDate }));
      const result = await service.restoreRevenueCatPurchases();
      expect(service.isRevenueCatCustomerStateActive(result.customerState)).toBe(false);
    },
  );

  it('leaves Pro locked when Play returns no recoverable purchase', async () => {
    const { sdk, service } = setup();
    sdk.restorePurchases.mockResolvedValue(emptyCustomerInfo());
    const result = await service.restoreRevenueCatPurchases();
    expect(result.status).toBe('success');
    expect(service.isRevenueCatCustomerStateActive(result.customerState)).toBe(false);
  });

  it.each(['Network unavailable', 'Purchase belongs to another app user'])(
    'returns and reports restore failures: %s',
    async (message) => {
      const { sdk, service, reportError } = setup();
      const error = Object.assign(new Error(message), { code: '7' });
      sdk.restorePurchases.mockRejectedValue(error);
      expect(await service.restoreRevenueCatPurchases()).toEqual({
        status: 'error',
        message,
        customerState: null,
        // No readable name on this error, so the numeric code stands in.
        errorCode: '7',
      });
      expect(reportError).toHaveBeenCalledWith(
        error,
        expect.objectContaining({
          context: 'revenueCat.restore',
          platform: 'android',
        }),
      );
    },
  );

  it('preserves a cancellation without reporting a failure', async () => {
    const { sdk, service, reportError } = setup('ios');
    sdk.restorePurchases.mockRejectedValue({ code: '1', userCancelled: true });
    expect((await service.restoreRevenueCatPurchases()).status).toBe('cancelled');
    expect(reportError).not.toHaveBeenCalled();
  });

  it.each([
    [
      'android',
      "Google Play purchases aren't available for this device or account. Update the Play Store, make sure you're signed in to Google Play, and try again.",
    ],
    [
      'ios',
      "App Store purchases aren't allowed for this device or account. Check your purchase restrictions and App Store payment settings, then try again.",
    ],
  ])(
    'explains an %s store restriction without reporting it as an app failure',
    async (platform, message) => {
      const { sdk, service, reportError } = setup(platform);
      sdk.restorePurchases.mockRejectedValue(
        Object.assign(new Error('The device or user is not allowed to make the purchase.'), {
          code: '3',
          userInfo: { readableErrorCode: 'PurchaseNotAllowedError' },
        }),
      );

      expect(await service.restoreRevenueCatPurchases()).toEqual({
        status: 'not_available',
        message,
        customerState: null,
        errorCode: 'PurchaseNotAllowedError',
      });
      expect(reportError).not.toHaveBeenCalled();
    },
  );

  it('reports a completed purchase to TikTok once, and never a restore', async () => {
    const { sdk, service } = setup();
    const tiktok = jest.requireMock('~/services/tiktokAppEvents');
    tiktok.reportTikTokPurchase.mockClear();
    const product = {
      identifier: 'pro_yearly:yearly',
      price: 99.9,
      currencyCode: 'MYR',
      productCategory: 'SUBSCRIPTION',
    };
    sdk.getOfferings.mockResolvedValue({
      current: { availablePackages: [{ identifier: 'annual', packageType: 'ANNUAL', product }] },
    });
    sdk.purchasePackage.mockResolvedValue({
      customerInfo: {
        ...customerInfo({ expirationDate: '2099-01-01T00:00:00Z', periodType: 'TRIAL' }),
        subscriptionsByProductIdentifier: {
          pro_yearly: {
            purchaseDate: '2026-12-03T00:00:00Z',
            periodType: 'TRIAL',
            isSandbox: false,
          },
        },
      },
      transaction: { transactionIdentifier: '2000000999' },
    });
    expect((await service.purchaseRevenueCatPackage('annual')).status).toBe('success');
    expect(tiktok.reportTikTokPurchase).toHaveBeenCalledTimes(1);
    expect(tiktok.reportTikTokPurchase).toHaveBeenCalledWith({
      kind: 'trial',
      productId: 'pro_yearly:yearly',
      price: 99.9,
      currency: 'MYR',
      transactionId: '2000000999',
      sandbox: false,
    });

    tiktok.reportTikTokPurchase.mockClear();
    sdk.purchasePackage.mockRejectedValue({ code: '6', message: 'Already owned' });
    await service.purchaseRevenueCatPackage('annual');
    expect(tiktok.reportTikTokPurchase).not.toHaveBeenCalled();
  });

  describe('toTikTokPurchase', () => {
    const monthlyProduct = {
      identifier: 'pro_monthly',
      price: 12.9,
      currencyCode: 'MYR',
      productCategory: 'SUBSCRIPTION',
      introPrice: { price: 3.9 },
    };
    const yearlyProduct = { ...monthlyProduct, identifier: 'pro_yearly', price: 99.9 };
    const pkg = (product: object, packageType = 'MONTHLY') => ({ packageType, product }) as never;
    const subscription = (
      periodType: string,
      isSandbox = false,
      purchaseDate = '2026-12-01T00:00:00Z',
    ) => ({
      purchaseDate,
      periodType,
      isSandbox,
    });
    const info = (subscriptions: object, entitlements: object = {}) =>
      ({
        subscriptionsByProductIdentifier: subscriptions,
        entitlements: { all: entitlements },
      }) as never;

    it('reads trial or paid from the bought product, not the active entitlement', () => {
      const { service } = setup();
      // Mid-trial on monthly, then buys yearly at full price.
      const customer = info({
        pro_monthly: subscription('TRIAL'),
        pro_yearly: subscription('NORMAL', false, '2026-12-03T00:00:00Z'),
      });
      expect(service.toTikTokPurchase(pkg(yearlyProduct, 'ANNUAL'), customer, 't1')).toEqual({
        kind: 'subscription',
        productId: 'pro_yearly',
        price: 99.9,
        currency: 'MYR',
        transactionId: 't1',
        sandbox: false,
      });
      expect(service.toTikTokPurchase(pkg(monthlyProduct), customer, 't0')?.kind).toBe('trial');
    });

    it('matches Play base plans, takes the latest record and the intro price', () => {
      const { service } = setup();
      const customer = info({
        'pro_monthly:monthly': subscription('INTRO', false, '2026-12-03T00:00:00Z'),
        pro_monthly: subscription('NORMAL', false, '2026-01-01T00:00:00Z'),
      });
      const purchase = service.toTikTokPurchase(
        pkg({ ...monthlyProduct, identifier: 'pro_monthly:monthly' }),
        customer,
        null,
      );
      expect(purchase?.kind).toBe('subscription');
      expect(purchase?.price).toBe(3.9);
      expect(purchase?.transactionId).toBeNull();
    });

    it('marks sandbox purchases, and lifetime ones from the entitlement record', () => {
      const { service } = setup();
      expect(
        service.toTikTokPurchase(
          pkg(monthlyProduct),
          info({ pro_monthly: subscription('NORMAL', true) }),
          't',
        )?.sandbox,
      ).toBe(true);
      const lifetime = pkg(
        {
          identifier: 'pro_lifetime',
          price: 299.9,
          currencyCode: 'MYR',
          productCategory: 'NON_SUBSCRIPTION',
        },
        'LIFETIME',
      );
      expect(
        service.toTikTokPurchase(
          lifetime,
          info({}, { pro: { productIdentifier: 'pro_lifetime', isSandbox: true } }),
          't2',
        ),
      ).toEqual({
        kind: 'lifetime',
        productId: 'pro_lifetime',
        price: 299.9,
        currency: 'MYR',
        transactionId: 't2',
        sandbox: true,
      });
    });

    it('reports nothing when RevenueCat has no record of the bought product', () => {
      const { service } = setup();
      expect(
        service.toTikTokPurchase(
          pkg(yearlyProduct),
          info({ pro_monthly: subscription('NORMAL') }),
          't',
        ),
      ).toBeNull();
    });
  });

  it('recovers an already-owned purchase through the same restore path', async () => {
    const { sdk, service } = setup();
    sdk.getOfferings.mockResolvedValue({
      current: {
        availablePackages: [{ identifier: 'lifetime' }],
      },
    });
    sdk.purchasePackage.mockRejectedValue({ code: '6', message: 'Already owned' });
    const result = await service.purchaseRevenueCatPackage('lifetime');
    expect(result.status).toBe('success');
    expect(service.isRevenueCatCustomerStateActive(result.customerState)).toBe(true);
    expect(sdk.restorePurchases).toHaveBeenCalledTimes(1);
  });

  it('surfaces the restore error after an already-owned purchase', async () => {
    const { sdk, service } = setup();
    sdk.getOfferings.mockResolvedValue({
      current: {
        availablePackages: [{ identifier: 'lifetime' }],
      },
    });
    sdk.purchasePackage.mockRejectedValue({ code: '6', message: 'Already owned' });
    sdk.restorePurchases.mockRejectedValue(new Error('Transfer blocked'));
    expect((await service.purchaseRevenueCatPackage('lifetime')).message).toBe('Transfer blocked');
  });

  it('reports a restored already-owned purchase as a restore, not a sale', async () => {
    const { sdk, service } = setup();
    sdk.getOfferings.mockResolvedValue({
      current: { availablePackages: [{ identifier: 'lifetime' }] },
    });
    sdk.purchasePackage.mockRejectedValue({ code: '6', message: 'Already owned' });
    const result = await service.purchaseRevenueCatPackage('lifetime');
    expect(result.reason).toBe('restored_owned_product');
    expect(result.status).toBe('success');
  });

  it.each([
    ['App Store', 'ios', 'pro_monthly', 'pro_monthly'],
    ['Play, whose active list adds the base plan', 'android', 'pro:monthly', 'pro'],
  ])('sees a subscription that still renews on %s', async (_store, platform, active, record) => {
    const { sdk, service } = setup(platform);
    const read = async (willRenew: boolean) => {
      sdk.getCustomerInfo.mockResolvedValue({
        ...customerInfo(),
        activeSubscriptions: [active],
        subscriptionsByProductIdentifier: { [record]: { willRenew, unsubscribeDetectedAt: null } },
      });
      return (await service.fetchRevenueCatCustomerState())?.hasRenewingSubscription;
    };
    expect(await read(true)).toBe(true);
    expect(await read(false)).toBe(false);
  });

  it('needs Lifetime itself, not a subscription, to call a Lifetime purchase done', async () => {
    const { sdk, service } = setup();
    const lifetime = { identifier: 'lifetime', packageType: 'LIFETIME', product: {} };
    sdk.getOfferings.mockResolvedValue({ current: { availablePackages: [lifetime] } });
    const subscribed = customerInfo({ expirationDate: '2099-01-01T00:00:00Z' });

    sdk.purchasePackage.mockResolvedValue({ customerInfo: subscribed });
    expect((await service.purchaseRevenueCatPackage('lifetime')).status).toBe('pending');

    sdk.purchasePackage.mockRejectedValue({ code: '6', message: 'Already owned' });
    sdk.restorePurchases.mockResolvedValue(subscribed);
    expect(await service.purchaseRevenueCatPackage('lifetime')).toMatchObject({
      status: 'error',
      reason: 'owned_product_not_restored',
    });
  });

  it('explains an already-owned purchase the restore could not apply', async () => {
    const { sdk, service } = setup();
    sdk.getOfferings.mockResolvedValue({
      current: { availablePackages: [{ identifier: 'lifetime' }] },
    });
    sdk.purchasePackage.mockRejectedValue({ code: '6', message: 'Already owned' });
    sdk.restorePurchases.mockResolvedValue(emptyCustomerInfo());
    const result = await service.purchaseRevenueCatPackage('lifetime');
    expect(result).toMatchObject({
      status: 'error',
      reason: 'owned_product_not_restored',
      message: null,
      errorCode: '6',
    });
  });

  it('treats a payment awaiting approval as pending, not failed', async () => {
    const { sdk, service, reportError } = setup();
    sdk.getOfferings.mockResolvedValue({
      current: { availablePackages: [{ identifier: 'annual' }] },
    });
    sdk.purchasePackage.mockRejectedValue({
      code: '20',
      message: 'The payment is pending.',
      userInfo: { readableErrorCode: 'PaymentPendingError' },
    });
    expect(await service.purchaseRevenueCatPackage('annual')).toEqual({
      customerState: null,
      message: null,
      status: 'pending',
      reason: 'payment_pending',
      errorCode: 'PaymentPendingError',
    });
    expect(sdk.restorePurchases).not.toHaveBeenCalled();
    expect(reportError).not.toHaveBeenCalled();
  });

  it.each(['10', '35'])('does not report connectivity restore failures (code %s)', async (code) => {
    const { sdk, service, reportError } = setup();
    sdk.restorePurchases.mockRejectedValue(Object.assign(new Error('Offline'), { code }));
    expect((await service.restoreRevenueCatPurchases()).status).toBe('error');
    expect(reportError).not.toHaveBeenCalled();
  });

  it('does not configure an anonymous customer before the App User ID is known', async () => {
    const { sdk, service } = setup();
    service.setRevenueCatAppUserId(null);
    expect(await service.fetchRevenueCatCustomerState()).toBeNull();
    expect(sdk.configure).not.toHaveBeenCalled();
    service.setRevenueCatAppUserId('m2t_second_device');
    await service.fetchRevenueCatCustomerState();
    expect(sdk.configure).toHaveBeenCalledWith(
      expect.objectContaining({ appUserID: 'm2t_second_device' }),
    );
  });

  it('ignores customer updates while the SDK is switching to another user', async () => {
    const { sdk, service } = setup();
    const listener = jest.fn();
    service.subscribeToRevenueCatCustomerStateUpdates(listener);
    const sdkListener = sdk.addCustomerInfoUpdateListener.mock.calls[0][0];
    await service.fetchRevenueCatCustomerState();
    sdkListener(customerInfo());
    expect(listener).toHaveBeenCalledTimes(1);

    service.setRevenueCatAppUserId('m2t_changed');
    let finishLogin!: () => void;
    sdk.logIn.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finishLogin = resolve;
        }),
    );
    const refresh = service.fetchRevenueCatCustomerState();
    sdkListener(emptyCustomerInfo());
    expect(listener).toHaveBeenCalledTimes(1);
    await new Promise<void>((resolve) => setImmediate(resolve));
    finishLogin();
    await refresh;
    sdkListener(customerInfo());
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('only invalidates the customer cache once the SDK is configured', async () => {
    const { sdk, service } = setup();
    await service.invalidateRevenueCatCustomerInfoCache();
    expect(sdk.invalidateCustomerInfoCache).not.toHaveBeenCalled();
    await service.fetchRevenueCatCustomerState();
    await service.invalidateRevenueCatCustomerInfoCache();
    expect(sdk.invalidateCustomerInfoCache).toHaveBeenCalledTimes(1);
  });
});

describe('native Pro offering trials', () => {
  function storePackage(options: {
    introPrice?: Record<string, unknown> | null;
    defaultOption?: Record<string, unknown> | null;
  }) {
    return {
      identifier: 'annual',
      packageType: 'ANNUAL',
      product: {
        identifier: 'money2time_pro_annual',
        priceString: '$24.99',
        pricePerMonthString: '$2.08',
        price: 24.99,
        currencyCode: 'USD',
        subscriptionPeriod: 'P1Y',
        introPrice: options.introPrice ?? null,
        defaultOption: options.defaultOption ?? null,
      },
    };
  }

  it('exposes an eligible zero-price iOS introductory period as a free trial', async () => {
    const { sdk, service } = setup('ios');
    sdk.getOfferings.mockResolvedValue({
      current: {
        identifier: 'default',
        availablePackages: [
          storePackage({
            introPrice: {
              price: 0,
              period: 'P1W',
              periodUnit: 'WEEK',
              periodNumberOfUnits: 1,
              cycles: 1,
            },
          }),
        ],
      },
      all: {},
    });
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({
      money2time_pro_annual: { status: 2, description: 'eligible' },
    });

    const offering = await service.fetchRevenueCatOfferings();

    expect(sdk.checkTrialOrIntroductoryPriceEligibility).toHaveBeenCalledWith([
      'money2time_pro_annual',
    ]);
    expect(offering?.packages[0]?.freeTrial).toEqual({
      durationIso8601: 'P1W',
      durationCount: 1,
      durationUnit: 'week',
    });
  });

  it.each([0, 1, 3])(
    'does not advertise an iOS introductory period with eligibility status %s',
    async (status) => {
      const { sdk, service } = setup('ios');
      sdk.getOfferings.mockResolvedValue({
        current: {
          identifier: 'default',
          availablePackages: [
            storePackage({
              introPrice: {
                price: 0,
                period: 'P1M',
                periodUnit: 'MONTH',
                periodNumberOfUnits: 1,
                cycles: 1,
              },
            }),
          ],
        },
        all: {},
      });
      sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({
        money2time_pro_annual: { status, description: 'not eligible' },
      });

      expect((await service.fetchRevenueCatOfferings())?.packages[0]?.freeTrial).toBeNull();
    },
  );

  it('keeps the offering but suppresses iOS trial copy when eligibility lookup fails', async () => {
    const { sdk, service } = setup('ios');
    sdk.getOfferings.mockResolvedValue({
      current: {
        identifier: 'default',
        availablePackages: [
          storePackage({
            introPrice: {
              price: 0,
              period: 'P3D',
              periodUnit: 'DAY',
              periodNumberOfUnits: 3,
              cycles: 1,
            },
          }),
        ],
      },
      all: {},
    });
    sdk.checkTrialOrIntroductoryPriceEligibility.mockRejectedValue(new Error('offline'));

    const offering = await service.fetchRevenueCatOfferings();

    expect(offering?.packages).toHaveLength(1);
    expect(offering?.packages[0]?.freeTrial).toBeNull();
  });

  it('uses the eligible Android default option free phase and includes every billing cycle', async () => {
    const { sdk, service } = setup('android');
    sdk.getOfferings.mockResolvedValue({
      current: {
        identifier: 'default',
        availablePackages: [
          storePackage({
            defaultOption: {
              freePhase: {
                billingPeriod: { iso8601: 'P1W', unit: 'WEEK', value: 1 },
                billingCycleCount: 2,
                price: { amountMicros: 0 },
                offerPaymentMode: 'FREE_TRIAL',
              },
            },
          }),
        ],
      },
      all: {},
    });

    const offering = await service.fetchRevenueCatOfferings();

    expect(sdk.checkTrialOrIntroductoryPriceEligibility).not.toHaveBeenCalled();
    expect(offering?.packages[0]?.freeTrial).toEqual({
      durationIso8601: 'P2W',
      durationCount: 2,
      durationUnit: 'week',
    });
  });

  it('accepts the Android bridge representation of a weekly free trial', async () => {
    const { sdk, service } = setup('android');
    sdk.getOfferings.mockResolvedValue({
      current: {
        identifier: 'default',
        availablePackages: [
          storePackage({
            defaultOption: {
              freePhase: {
                billingPeriod: { iso8601: 'P1W', unit: 'DAY', value: 7 },
                billingCycleCount: 1,
                price: { amountMicros: 0 },
                offerPaymentMode: 'FREE_TRIAL',
              },
            },
          }),
        ],
      },
      all: {},
    });

    expect((await service.fetchRevenueCatOfferings())?.packages[0]?.freeTrial).toEqual({
      durationIso8601: 'P1W',
      durationCount: 1,
      durationUnit: 'week',
    });
  });

  it.each([
    [1, null],
    [3, 'P1W'],
  ] as const)(
    'handles a null Android cycle count with recurrence mode %s',
    async (recurrenceMode, expectedIso) => {
      const { sdk, service } = setup('android');
      sdk.getOfferings.mockResolvedValue({
        current: {
          identifier: 'default',
          availablePackages: [
            storePackage({
              defaultOption: {
                freePhase: {
                  billingPeriod: { iso8601: 'P1W', unit: 'WEEK', value: 1 },
                  billingCycleCount: null,
                  recurrenceMode,
                  price: { amountMicros: 0 },
                },
              },
            }),
          ],
        },
        all: {},
      });

      expect(
        (await service.fetchRevenueCatOfferings())?.packages[0]?.freeTrial?.durationIso8601 ?? null,
      ).toBe(expectedIso);
    },
  );

  it('does not advertise simple renewal terms for a mixed Android free-and-paid intro offer', async () => {
    const { sdk, service } = setup('android');
    sdk.getOfferings.mockResolvedValue({
      current: {
        identifier: 'default',
        availablePackages: [
          storePackage({
            defaultOption: {
              freePhase: {
                billingPeriod: { iso8601: 'P1W', unit: 'WEEK', value: 1 },
                billingCycleCount: 1,
                price: { amountMicros: 0 },
              },
              introPhase: {
                billingPeriod: { iso8601: 'P1M', unit: 'MONTH', value: 1 },
                billingCycleCount: 1,
                price: { amountMicros: 1000000 },
              },
            },
          }),
        ],
      },
      all: {},
    });

    expect((await service.fetchRevenueCatOfferings())?.packages[0]?.freeTrial).toBeNull();
  });

  it('suppresses a trial when the store period disagrees with its unit/count metadata', async () => {
    const { sdk, service } = setup('ios');
    sdk.getOfferings.mockResolvedValue({
      current: {
        identifier: 'default',
        availablePackages: [
          storePackage({
            introPrice: {
              price: 0,
              period: 'P1W',
              periodUnit: 'MONTH',
              periodNumberOfUnits: 1,
              cycles: 1,
            },
          }),
        ],
      },
      all: {},
    });
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({
      money2time_pro_annual: { status: 2, description: 'eligible' },
    });

    expect((await service.fetchRevenueCatOfferings())?.packages[0]?.freeTrial).toBeNull();
  });

  it('does not describe a paid introductory phase or unknown unit as a free trial', async () => {
    const { sdk, service } = setup('android');
    sdk.getOfferings.mockResolvedValue({
      current: {
        identifier: 'default',
        availablePackages: [
          storePackage({
            defaultOption: {
              freePhase: {
                billingPeriod: { iso8601: 'PT12H', unit: 'UNKNOWN', value: 12 },
                billingCycleCount: 1,
                price: { amountMicros: 1000 },
                offerPaymentMode: 'SINGLE_PAYMENT',
              },
            },
          }),
        ],
      },
      all: {},
    });

    expect((await service.fetchRevenueCatOfferings())?.packages[0]?.freeTrial).toBeNull();
  });
});

describe('RevenueCat paywall impressions', () => {
  const pro = {
    identifier: 'pro_v2',
    availablePackages: [
      {
        identifier: '$rc_annual',
        packageType: 'ANNUAL',
        product: {
          identifier: 'm2t_pro_annual_v2',
          priceString: 'RM99.90',
          pricePerMonthString: 'RM8.33',
          price: 99.9,
          currencyCode: 'MYR',
          subscriptionPeriod: 'P1Y',
          introPrice: null,
          defaultOption: null,
        },
      },
    ],
  };
  const track = (service: ReturnType<typeof setup>['service'], offering = 'pro_v2') =>
    service.trackRevenueCatPaywallImpression('m2t_pro_paywall', offering);

  it('names the offering on screen, experiment context included', async () => {
    const { sdk, service } = setup();
    sdk.trackCustomPaywallImpression.mockClear();
    sdk.getOfferings.mockResolvedValue({ current: pro, all: { pro_v2: pro } });

    await service.fetchRevenueCatOfferings();

    await expect(track(service)).resolves.toBe(true);
    expect(sdk.trackCustomPaywallImpression).toHaveBeenCalledWith({
      paywallId: 'm2t_pro_paywall',
      offering: pro,
    });
  });

  it('sends nothing for an offering that never loaded from the store', async () => {
    const { sdk, service } = setup();
    sdk.trackCustomPaywallImpression.mockClear();

    await expect(track(service)).resolves.toBe(false);

    sdk.getOfferings.mockResolvedValue({ current: pro, all: {} });
    await service.fetchRevenueCatOfferings();

    // The DEV mock (or any other offering) is not what loaded.
    await expect(track(service, 'dev-mock')).resolves.toBe(false);
    expect(sdk.trackCustomPaywallImpression).not.toHaveBeenCalled();
  });

  it('still names the shown offering after a later load fails', async () => {
    const { sdk, service } = setup();
    sdk.trackCustomPaywallImpression.mockClear();
    sdk.getOfferings.mockResolvedValue({ current: pro, all: {} });
    await service.fetchRevenueCatOfferings();
    sdk.getOfferings.mockRejectedValue(new Error('offline'));
    await service.fetchRevenueCatOfferings();

    await expect(track(service)).resolves.toBe(true);
    expect(sdk.trackCustomPaywallImpression).toHaveBeenCalledWith(
      expect.objectContaining({ offering: pro }),
    );
  });

  it('drops an offering loaded for a different customer', async () => {
    const { sdk, service } = setup();
    sdk.trackCustomPaywallImpression.mockClear();
    sdk.getOfferings.mockResolvedValue({ current: pro, all: {} });
    await service.fetchRevenueCatOfferings();

    service.setRevenueCatAppUserId('m2t_other_account');

    await expect(track(service)).resolves.toBe(false);
    expect(sdk.trackCustomPaywallImpression).not.toHaveBeenCalled();
  });

  it('keeps nothing when the customer changes while offerings load', async () => {
    const { sdk, service } = setup();
    sdk.trackCustomPaywallImpression.mockClear();
    sdk.logIn.mockResolvedValue({});
    // Configure as the first customer.
    sdk.getOfferings.mockResolvedValue({ current: null, all: {} });
    await service.fetchRevenueCatOfferings();

    let resolveOfferings: (value: unknown) => void = () => {};
    sdk.getOfferings.mockImplementationOnce(
      () => new Promise((resolve) => (resolveOfferings = resolve)),
    );
    const loading = service.fetchRevenueCatOfferings();
    await new Promise((resolve) => setTimeout(resolve, 0));
    // Another login finishes while the first customer's offerings are in flight.
    sdk.getOfferings.mockResolvedValue({ current: null, all: {} });
    service.setRevenueCatAppUserId('m2t_other_account');
    await service.fetchRevenueCatOfferings();
    resolveOfferings({ current: pro, all: {} });
    await loading;

    await expect(track(service)).resolves.toBe(false);
    expect(sdk.trackCustomPaywallImpression).not.toHaveBeenCalled();
  });

  it('never throws when the native build lacks the method', async () => {
    const { sdk, service } = setup();
    sdk.getOfferings.mockResolvedValue({ current: pro, all: {} });
    await service.fetchRevenueCatOfferings();
    sdk.trackCustomPaywallImpression.mockRejectedValueOnce(new TypeError('not a function'));

    await expect(track(service)).resolves.toBe(false);
  });
});

describe('the offering RevenueCat serves this customer', () => {
  // The SDK's `current` comes from a static backup host when RevenueCat's main
  // API is slow; that host names the default offering for every customer.
  function storeOffering(identifier: string, annualProduct: string, price: number) {
    return {
      identifier,
      availablePackages: [
        {
          identifier: '$rc_annual',
          packageType: 'ANNUAL',
          product: {
            identifier: annualProduct,
            priceString: `RM${price}`,
            pricePerMonthString: 'RM8.33',
            price,
            currencyCode: 'MYR',
            subscriptionPeriod: 'P1Y',
            introPrice: null,
            defaultOption: null,
          },
        },
      ],
    };
  }
  const v1 = storeOffering('pro', 'm2t_pro_annual', 74.9);
  const v2 = storeOffering('pro_v2', 'm2t_pro_annual_v2', 99.9);
  /** The backup host's answer: `current` is the default offering. */
  const backupOfferings = { current: v1, all: { pro: v1, pro_v2: v2 } };

  /** Routes the served-offering lookup; attribute uploads still succeed. */
  function serveOffering(...answers: (string | null | 'fail' | 429)[]) {
    const lookups: string[] = [];
    mockAttributeUpload.mockImplementation(async (url: string) => {
      if (!url.endsWith('/offerings')) return { ok: true, status: 200 };
      lookups.push(url);
      const answer = answers.length > 1 ? answers.shift()! : answers[0];
      if (answer === 'fail') throw new Error('timed out');
      if (answer === 429) return { ok: false, status: 429, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => ({ current_offering_id: answer }) };
    });
    return lookups;
  }

  it("shows the customer's variant when the SDK only knows the default", async () => {
    const { sdk, service } = setup('ios');
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({});
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    jest.requireMock('react-native').Platform.Version = '26.1';
    const lookups = serveOffering('pro_v2');

    const offering = await service.fetchRevenueCatOfferings();

    expect(offering?.identifier).toBe('pro_v2');
    expect(offering?.packages[0]?.price).toBe(99.9);
    expect(lookups).toEqual([
      'https://api.revenuecat.com/v1/subscribers/m2t_second_device/offerings',
    ]);
    const [, request] = mockAttributeUpload.mock.calls.find(([url]) => url === lookups[0])!;
    // The headers the SDK sends, so targeting by platform or app version agrees.
    expect(request.headers).toEqual({
      Authorization: 'Bearer appl_unit_test',
      'X-Platform': 'iOS',
      'X-Platform-Flavor': 'react-native',
      'X-Platform-Version': '26.1',
      'X-Client-Version': '1.9.9',
      'X-Client-Build-Version': '199',
      'X-Client-Bundle-ID': 'com.money2time.app',
    });
  });

  it('loads all unarchived offerings with their RevenueCat metadata', async () => {
    const { sdk, service } = setup('ios');
    const sale = {
      ...storeOffering('sale_offer', 'm2t_sale_lifetime', 80),
      metadata: {
        lifetime_sale: { id: 'spring_sale', firstDay: '2027-04-01', lastDay: '2027-04-07' },
      },
    };
    sdk.getOfferings.mockResolvedValue({ current: v1, all: { pro: v1, [sale.identifier]: sale } });

    const loaded = await service.fetchRevenueCatAllOfferings();

    expect(loaded).toHaveLength(2);
    expect(loaded?.find((o) => o.identifier === sale.identifier)).toMatchObject({
      identifier: 'sale_offer',
      metadata: sale.metadata,
      packages: [expect.objectContaining({ price: 80 })],
    });
  });

  it('tells an empty offering list from one that failed to load', async () => {
    const { sdk, service } = setup('ios');
    sdk.getOfferings.mockResolvedValueOnce({ current: v1, all: {} });
    expect(await service.fetchRevenueCatAllOfferings()).toEqual([]);
    sdk.getOfferings.mockRejectedValueOnce(new Error('offline'));
    expect(await service.fetchRevenueCatAllOfferings()).toBeUndefined();
  });

  it('never sells the regular price when the sale is gone', async () => {
    const { sdk, service } = setup('ios');
    sdk.getOfferings.mockResolvedValue({ current: v1, all: { pro: v1 } });

    const result = await service.purchaseRevenueCatPackage('$rc_annual', 'sale_offer', {
      exactOffering: true,
    });

    expect(result.status).toBe('not_found');
    expect(sdk.purchasePackage).not.toHaveBeenCalled();
  });

  it('refuses a sale purchase when the live product, price, currency, or metadata changed', async () => {
    const { sdk, service } = setup('ios');
    const swapped = {
      ...storeOffering('sale_offer', 'm2t_lifetime_expensive', 160),
      metadata: {
        lifetime_sale: { id: 'spring_sale', firstDay: '2027-04-01', lastDay: '2027-04-07' },
      },
    };
    sdk.getOfferings.mockResolvedValue({ current: v1, all: { pro: v1, sale_offer: swapped } });

    // Product identifier changed under the same offering & package identifier.
    expect(
      await service.purchaseRevenueCatPackage('$rc_annual', 'sale_offer', {
        exactOffering: true,
        expectedPackage: {
          productIdentifier: 'm2t_lifetime_sale',
          price: 80,
          currencyCode: 'MYR',
        },
      }),
    ).toMatchObject({ status: 'not_found' });

    // Same product identifier, but price changed.
    expect(
      await service.purchaseRevenueCatPackage('$rc_annual', 'sale_offer', {
        exactOffering: true,
        expectedPackage: {
          productIdentifier: 'm2t_lifetime_expensive',
          price: 80,
          currencyCode: 'MYR',
        },
      }),
    ).toMatchObject({ status: 'not_found' });

    // Same product & price, but offering metadata validator rejects (e.g. sale retired/changed).
    expect(
      await service.purchaseRevenueCatPackage('$rc_annual', 'sale_offer', {
        exactOffering: true,
        expectedPackage: {
          productIdentifier: 'm2t_lifetime_expensive',
          price: 160,
          currencyCode: 'MYR',
          validateOffering: () => false,
        },
      }),
    ).toMatchObject({ status: 'not_found' });

    expect(sdk.purchasePackage).not.toHaveBeenCalled();
  });

  it('does not hold the paywall for a slow answer, and uses it on the next load', async () => {
    const { sdk, service } = setup('ios');
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({});
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    let answer!: () => void;
    mockAttributeUpload.mockImplementation((url: string) =>
      url.endsWith('/offerings')
        ? new Promise((resolve) => {
            answer = () =>
              resolve({
                ok: true,
                status: 200,
                json: async () => ({ current_offering_id: 'pro_v2' }),
              });
          })
        : Promise.resolve({ ok: true, status: 200 }),
    );
    jest.useFakeTimers();
    try {
      const load = service.fetchRevenueCatOfferings();
      await jest.advanceTimersByTimeAsync(2_000);
      expect((await load)?.identifier).toBe('pro');
      answer();
      await jest.advanceTimersByTimeAsync(0);
    } finally {
      jest.useRealTimers();
    }

    serveOffering('fail');
    expect((await service.fetchRevenueCatOfferings())?.identifier).toBe('pro_v2');
  });

  it('forgets a remembered variant no answer has confirmed for 14 days', async () => {
    let { sdk, service } = setup('ios');
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({});
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    serveOffering('pro_v2');
    await service.fetchRevenueCatOfferings();

    const now = Date.now();
    const clock = jest.spyOn(Date, 'now');
    try {
      ({ sdk, service } = setup('ios'));
      sdk.getOfferings.mockResolvedValue(backupOfferings);
      serveOffering('fail');
      clock.mockReturnValue(now + 13 * 24 * 60 * 60 * 1000);
      expect((await service.fetchRevenueCatOfferings())?.identifier).toBe('pro_v2');
      clock.mockReturnValue(now + 15 * 24 * 60 * 60 * 1000);
      expect((await service.fetchRevenueCatOfferings())?.identifier).toBe('pro');
    } finally {
      clock.mockRestore();
    }
  });

  it('forgets the variant when RevenueCat names no offering', async () => {
    const { sdk, service } = setup('ios');
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({});
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    serveOffering('pro_v2');
    await service.fetchRevenueCatOfferings();

    serveOffering(null);
    expect((await service.fetchRevenueCatOfferings())?.identifier).toBe('pro');
    serveOffering('fail');
    expect((await service.fetchRevenueCatOfferings())?.identifier).toBe('pro');
  });

  it('remembers the variant for a later launch that cannot reach RevenueCat', async () => {
    let { sdk, service } = setup('ios');
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({});
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    serveOffering('pro_v2');
    expect((await service.fetchRevenueCatOfferings())?.identifier).toBe('pro_v2');

    ({ sdk, service } = setup('ios'));
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    serveOffering('fail');
    expect((await service.fetchRevenueCatOfferings())?.identifier).toBe('pro_v2');
  });

  it('never uses a variant remembered for another customer', async () => {
    let { sdk, service } = setup('ios');
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({});
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    serveOffering('pro_v2');
    await service.fetchRevenueCatOfferings();

    ({ sdk, service } = setup('ios'));
    service.setRevenueCatAppUserId('m2t_new_customer');
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    serveOffering('fail');
    expect((await service.fetchRevenueCatOfferings())?.identifier).toBe('pro');
  });

  it("keeps the SDK's offering when the variant is unknown or cannot be sold", async () => {
    const { sdk, service } = setup('ios');
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({});
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    serveOffering('fail');
    expect((await service.fetchRevenueCatOfferings())?.identifier).toBe('pro');

    serveOffering('pro_v3');
    expect((await service.fetchRevenueCatOfferings())?.identifier).toBe('pro');
  });

  it('follows RevenueCat when the test ends and the customer is moved back', async () => {
    let { sdk, service } = setup('ios');
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({});
    sdk.getOfferings.mockResolvedValue({ ...backupOfferings, current: v2 });
    serveOffering('pro_v2');
    await service.fetchRevenueCatOfferings();

    ({ sdk, service } = setup('ios'));
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    serveOffering('pro');
    expect((await service.fetchRevenueCatOfferings())?.identifier).toBe('pro');
  });

  it("asks again once while the SDK's first request is still creating the customer", async () => {
    const { sdk, service } = setup('ios');
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({});
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    const lookups = serveOffering(429, 'pro_v2');

    expect((await service.fetchRevenueCatOfferings())?.identifier).toBe('pro_v2');
    expect(lookups).toHaveLength(2);
  });

  it('leaves a build that names its offering alone', async () => {
    process.env.EXPO_PUBLIC_REVENUECAT_OFFERING_ID = 'pro';
    const { sdk, service } = setup('ios');
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({});
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    const lookups = serveOffering('pro_v2');

    expect((await service.fetchRevenueCatOfferings())?.identifier).toBe('pro');
    expect(lookups).toEqual([]);
  });

  it('buys from the offering on screen, not the default', async () => {
    const { sdk, service } = setup('ios');
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    serveOffering('fail');
    sdk.purchasePackage.mockResolvedValue({
      customerInfo: customerInfo({ expirationDate: '2099-01-01T00:00:00Z', periodType: 'TRIAL' }),
      transaction: { transactionIdentifier: '2000000999' },
    });

    expect((await service.purchaseRevenueCatPackage('$rc_annual', 'pro_v2')).status).toBe(
      'success',
    );
    expect(sdk.purchasePackage).toHaveBeenCalledWith(v2.availablePackages[0]);
  });

  it('buys from the remembered variant when the paywall named no offering', async () => {
    const { sdk, service } = setup('ios');
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({});
    sdk.getOfferings.mockResolvedValue(backupOfferings);
    serveOffering('pro_v2');
    await service.fetchRevenueCatOfferings();
    sdk.purchasePackage.mockResolvedValue({
      customerInfo: customerInfo({ expirationDate: '2099-01-01T00:00:00Z', periodType: 'TRIAL' }),
      transaction: { transactionIdentifier: '2000000999' },
    });

    await service.purchaseRevenueCatPackage('$rc_annual');
    expect(sdk.purchasePackage).toHaveBeenCalledWith(v2.availablePackages[0]);
  });
});
