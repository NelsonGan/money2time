import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import Purchases, {
  type CustomerInfo,
  type CustomerInfoUpdateListener,
  INTRO_ELIGIBILITY_STATUS,
  type IntroEligibility,
  PURCHASES_ERROR_CODE,
  type PurchasesError,
  type PurchasesIntroPrice,
  type PurchasesOffering,
  type PurchasesOfferings,
  type PurchasesPackage,
  RECURRENCE_MODE,
  type SubscriptionOption,
} from 'react-native-purchases';

import { getFirebaseAppInstanceId, markRevenueCatRevenueSource } from './analytics';
import { reportError } from './errorReporting';
import { getMetaAttribution } from './metaAppEvents';
import type {
  RevenueCatActionResult,
  RevenueCatCustomerState,
  RevenueCatCustomerStateUpdateListener,
  RevenueCatEnvironment,
  RevenueCatFreeTrial,
  RevenueCatOffering,
  RevenueCatPackage,
  RevenueCatPeriodType,
  RevenueCatPurchaseExpectation,
  RevenueCatTrialDurationUnit,
} from './revenueCat.shared';
import {
  DEV_MOCK_OFFERING,
  isRevenueCatCustomerStateActive,
  isRevenueCatCustomerStateLifetime,
} from './revenueCat.shared';
import { getTikTokAttribution, reportTikTokPurchase, type TikTokPurchase } from './tiktokAppEvents';

export * from './revenueCat.shared';

function normalizeEnvValue(value: string | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

function isExpoGo() {
  return Constants.executionEnvironment === 'storeClient';
}

function getRevenueCatApiKey() {
  return normalizeEnvValue(
    Platform.select({
      android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY,
      ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY,
      default: undefined,
    }),
  );
}

function isTestStoreApiKey(apiKey: string | null) {
  return !!apiKey?.startsWith('test_');
}

function getRevenueCatEnvironment(): RevenueCatEnvironment {
  const apiKey = getRevenueCatApiKey();
  const entitlementIdentifier = normalizeEnvValue(
    process.env.EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID,
  );
  const offeringIdentifier = normalizeEnvValue(process.env.EXPO_PUBLIC_REVENUECAT_OFFERING_ID);

  let reason: RevenueCatEnvironment['reason'] = null;

  if (!apiKey) {
    reason = 'missing_api_key';
  } else if (!entitlementIdentifier) {
    reason = 'missing_entitlement';
  } else if (isExpoGo()) {
    reason = 'expo_go';
  }

  return {
    canMakePurchases: reason === null,
    entitlementIdentifier,
    isConfigured: !!apiKey && !!entitlementIdentifier,
    isTestStore: isTestStoreApiKey(apiKey),
    offeringIdentifier,
    reason,
  };
}

let configured = false;
let loginPromise: Promise<void> | null = null;
let desiredRevenueCatAppUserId: string | null = null;
let activeRevenueCatAppUserId: string | null = null;
/**
 * The store offerings loaded for one App User ID, by identifier, so a paywall
 * impression names exactly the offering (and experiment variant) on screen.
 * Only real products are kept, never the DEV mock, and a later failed load
 * leaves them alone: the screen still shows what last loaded.
 */
let loadedOfferings: { appUserId: string; byIdentifier: Map<string, PurchasesOffering> } | null =
  null;

/**
 * The offering RevenueCat serves this customer (their price-test variant),
 * read from its main API rather than taken from the SDK's `current`. The SDK
 * gives the main API 5 s for offerings (2 s for ten minutes after a timeout)
 * and then reads a static backup host whose answer names the project's default
 * offering for every customer, so on a slow network a customer in a price
 * test's other arm saw, and bought, the default prices. Remembered per customer
 * across launches: a customer keeps their variant while a test runs.
 */
const SERVED_OFFERING_KEY = '@m2t/revenuecat_served_offering/v1';
const SERVED_OFFERING_TIMEOUT_MS = 10_000;
/** A first launch's own SDK requests can still be creating the customer. */
const SERVED_OFFERING_IN_FLIGHT_RETRY_MS = 1_500;
/**
 * How long the paywall waits for the answer once the SDK has answered. A
 * slower answer keeps going and is remembered for the next load.
 */
const SERVED_OFFERING_GRACE_MS = 2_000;
/**
 * A remembered answer no fresh one has confirmed for this long is dropped, so
 * a customer whose lookups keep failing goes back to the SDK's choice.
 */
const SERVED_OFFERING_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;
/** The last answer for one customer; `identifier: null` means RevenueCat named none. */
let rememberedServedOffering: {
  appUserId: string;
  identifier: string | null;
  savedAt: number;
} | null = null;
/** One lookup at a time per customer, so an older answer never lands after a newer one. */
let servedOfferingLookup: {
  appUserId: string;
  promise: Promise<string | null | undefined>;
} | null = null;
let analyticsIdentityPromise: Promise<void> | null = null;
let postHogAttributeUserId: string | null = null;
let firebaseAttributeSignature: string | null = null;
let firebaseSyncedSignature: string | null = null;
let metaAttributeSignature: string | null = null;
let metaSyncedSignature: string | null = null;
let tiktokAttributeSignature: string | null = null;
let tiktokSyncedSignature: string | null = null;
let analyticsAttributesPendingSync = false;

/**
 * What the attributes endpoint last acknowledged, kept across launches so a
 * launch with nothing new sends nothing: without it every cold start re-sent
 * the same attributes (one extra HTTPS connection to RevenueCat per launch).
 * Re-confirmed after {@link ATTRIBUTES_RECONFIRM_MS} regardless, so a customer
 * RevenueCat lost or reset gets them back within a week.
 */
const SYNCED_ATTRIBUTES_KEY = '@m2t/revenuecat_synced_attributes/v1';
const ATTRIBUTES_RECONFIRM_MS = 7 * 24 * 60 * 60 * 1000;

interface SyncedAttributes {
  appUserId: string;
  syncedAt: number;
  firebase: string | null;
  meta: string | null;
  tiktok: string | null;
}

/** The saved record, once read; read when the App User ID is first set. */
let savedAttributes: SyncedAttributes | null = null;
let savedAttributesRead: Promise<void> | null = null;
/**
 * Set once this launch has applied the saved record or saved a newer one, so
 * a read that lands after that cannot put older signatures back.
 */
let savedAttributesSettled = false;

function readSyncedAttributes(): void {
  savedAttributesRead ??= AsyncStorage.getItem(SYNCED_ATTRIBUTES_KEY)
    .then((raw) => {
      const saved = raw ? (JSON.parse(raw) as Partial<SyncedAttributes> | null) : null;
      if (savedAttributesSettled) return;
      if (saved && typeof saved.appUserId === 'string' && typeof saved.syncedAt === 'number') {
        savedAttributes = saved as SyncedAttributes;
      }
    })
    .catch(() => {
      // Unreadable: this launch uploads, as before.
    });
}

/**
 * Seeds the "already synced" state from the last acknowledged upload, once,
 * if the record has been read by now. It never waits for the read: a sync
 * that starts first simply uploads, as every launch did before.
 */
function applySyncedAttributes(appUserId: string): void {
  const saved = savedAttributes;
  if (!saved) return;
  savedAttributes = null;
  savedAttributesSettled = true;
  if (saved.appUserId !== appUserId) return;
  if (Date.now() - saved.syncedAt > ATTRIBUTES_RECONFIRM_MS) return;
  postHogAttributeUserId = appUserId;
  // The SDK keeps the setter's value on disk too, so the matching
  // `*AttributeSignature` means "already handed to the SDK" as well.
  if (typeof saved.firebase === 'string') {
    firebaseAttributeSignature = firebaseSyncedSignature = saved.firebase;
  }
  if (typeof saved.meta === 'string') metaAttributeSignature = metaSyncedSignature = saved.meta;
  if (typeof saved.tiktok === 'string') {
    tiktokAttributeSignature = tiktokSyncedSignature = saved.tiktok;
  }
}

function saveSyncedAttributes(appUserId: string): void {
  savedAttributesSettled = true;
  savedAttributes = null;
  const saved: SyncedAttributes = {
    appUserId,
    syncedAt: Date.now(),
    firebase: firebaseSyncedSignature,
    meta: metaSyncedSignature,
    tiktok: tiktokSyncedSignature,
  };
  void AsyncStorage.setItem(SYNCED_ATTRIBUTES_KEY, JSON.stringify(saved)).catch(() => {});
}

export function setRevenueCatAppUserId(appUserId: string | null) {
  const normalized = normalizeEnvValue(appUserId ?? undefined);
  desiredRevenueCatAppUserId = normalized;
  if (normalized) readSyncedAttributes();
}

/**
 * RevenueCat answers 200 when every attribute saved. `$fbAnonId` is
 * write-once: re-sending it while it exists, as each launch does (the synced
 * state is kept in memory only), returns 400 with error 8215 for that key
 * alone, and the other attributes still save. That answer counts as
 * acknowledged too; any other error does not.
 */
async function isAttributeUploadAcknowledged(response: Response): Promise<boolean> {
  if (response.status === 200) return true;
  if (response.status !== 400) return false;
  try {
    const body = (await response.json()) as {
      attribute_errors?: { code?: number; key_name?: string }[];
    };
    const errors = body.attribute_errors ?? [];
    return (
      errors.length > 0 &&
      errors.every((error) => error.key_name === '$fbAnonId' && error.code === 8215)
    );
  } catch {
    return false;
  }
}

async function uploadAnalyticsAttributes(
  appUserId: string,
  attributes: Record<string, { value: string | null; updated_at_ms: number }>,
): Promise<boolean> {
  const controller = new AbortController();
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      fetch(
        `https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}/attributes`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${getRevenueCatApiKey()!}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ attributes }),
          signal: controller.signal,
        },
      ).then(isAttributeUploadAcknowledged),
      new Promise<boolean>((resolve) => {
        timeout = setTimeout(() => {
          resolve(false);
          controller.abort();
        }, 5_000);
      }),
    ]);
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * On iOS, adds the IP and IDFV (and a zeroed `$idfa`, which RevenueCat treats
 * as missing) to the customer, for the ad networks' purchase matching. Android
 * skips it: there it also collects the Android ID, and no advertising ID
 * exists to collect. Best effort: never blocks the revenue identifiers.
 */
async function collectIosDeviceIdentifiers(): Promise<void> {
  if (Platform.OS !== 'ios') return;
  await Promise.resolve()
    .then(() => Purchases.collectDeviceIdentifiers())
    .catch(() => {});
}

async function syncConfiguredAnalyticsIdentifiers(): Promise<void> {
  // Do not let a login change the SDK customer midway through attribute writes.
  while (analyticsIdentityPromise) await analyticsIdentityPromise;
  const appUserId = activeRevenueCatAppUserId;
  if (!appUserId || appUserId !== desiredRevenueCatAppUserId) return;

  analyticsIdentityPromise = (async () => {
    let deviceIdentifiersCollected = false;
    try {
      // RevenueCat's Meta Ads integration sends trials and purchases to Meta's
      // Conversions API only for customers with `$fbAnonId`, which is set only
      // where Meta app events started and deleted where the region needs
      // consent. It goes only through the explicit upload below, never the SDK
      // setter: the attribute is write-once, and the SDK's own batch would fail
      // on it. On iOS, IP and IDFV from collectDeviceIdentifiers improve Meta's
      // match.
      // Both ad networks' answers at once: each may wait up to 3 s for its SDK.
      const [meta, tiktok] = await Promise.all([
        getMetaAttribution(),
        getTikTokAttribution(appUserId),
      ]);
      // Read by now: the saved record is loaded when the App User ID is set,
      // and the two lookups above wait on native SDKs.
      applySyncedAttributes(appUserId);
      if (postHogAttributeUserId !== appUserId) {
        // The app identifies PostHog with this same stable pseudonymous ID. The
        // SDK has no PostHog setter, so the reserved attribute rides on the
        // explicit upload below (RevenueCat would also fall back to this ID).
        postHogAttributeUserId = appUserId;
        analyticsAttributesPendingSync = true;
      }
      // undefined: leave the attribute alone; null: delete it.
      const fbAnonId = meta === null ? undefined : meta.kind === 'set' ? meta.id : null;
      const metaSignature = fbAnonId === undefined ? null : `${appUserId}:${fbAnonId ?? ''}`;
      if (
        metaSignature &&
        metaSignature !== metaAttributeSignature &&
        appUserId === desiredRevenueCatAppUserId
      ) {
        if (fbAnonId) {
          await collectIosDeviceIdentifiers();
          deviceIdentifiersCollected = true;
        }
        metaAttributeSignature = metaSignature;
        analyticsAttributesPendingSync = true;
      }
      if (
        metaSignature &&
        metaSignature === metaAttributeSignature &&
        metaSignature !== metaSyncedSignature
      ) {
        analyticsAttributesPendingSync = true;
      }
      // The ad-conversions Worker relays RevenueCat's trials and purchases to
      // TikTok's Events API only for customers with `tiktok_app_id`, set
      // where TikTok app events started and identified this customer, and
      // deleted where the region needs consent (README "TikTok app events").
      // undefined: leave the attribute alone; null: delete it.
      const tiktokAppId =
        tiktok === null ? undefined : tiktok.kind === 'set' ? tiktok.tiktokAppId : null;
      const tiktokSignature =
        tiktokAppId === undefined ? null : `${appUserId}:${tiktokAppId ?? ''}`;
      if (
        tiktokSignature &&
        tiktokSignature !== tiktokAttributeSignature &&
        appUserId === desiredRevenueCatAppUserId
      ) {
        // The IDFV and IP help TikTok match the relayed purchase on iOS.
        if (tiktokAppId && !deviceIdentifiersCollected) await collectIosDeviceIdentifiers();
        tiktokAttributeSignature = tiktokSignature;
        analyticsAttributesPendingSync = true;
      }
      if (
        tiktokSignature &&
        tiktokSignature === tiktokAttributeSignature &&
        tiktokSignature !== tiktokSyncedSignature
      ) {
        analyticsAttributesPendingSync = true;
      }
      const instanceId = await getFirebaseAppInstanceId(appUserId);
      const signature = instanceId ? `${appUserId}:${instanceId}` : null;
      if (
        signature &&
        signature !== firebaseAttributeSignature &&
        appUserId === desiredRevenueCatAppUserId
      ) {
        await Purchases.setFirebaseAppInstanceID(instanceId);
        firebaseAttributeSignature = signature;
        analyticsAttributesPendingSync = true;
      }
      if (
        signature &&
        signature === firebaseAttributeSignature &&
        signature !== firebaseSyncedSignature
      ) {
        analyticsAttributesPendingSync = true;
      }
      if (analyticsAttributesPendingSync) {
        // SDK setters only update local state. The SDK's offerings sync can
        // skip uploads when rate limited and hides attribute errors. Use the
        // official attributes endpoint with the public SDK key for an explicit
        // acknowledgement, without bringing store product loading into startup.
        const attributes: Record<string, { value: string | null; updated_at_ms: number }> = {};
        const updated_at_ms = Date.now();
        if (postHogAttributeUserId === appUserId) {
          attributes.$posthogUserId = { value: appUserId, updated_at_ms };
        }
        if (instanceId && signature === firebaseAttributeSignature) {
          attributes.$firebaseAppInstanceId = { value: instanceId, updated_at_ms };
        }
        const metaReady = metaSignature !== null && metaSignature === metaAttributeSignature;
        if (metaReady) attributes.$fbAnonId = { value: fbAnonId ?? null, updated_at_ms };
        const tiktokReady =
          tiktokSignature !== null && tiktokSignature === tiktokAttributeSignature;
        if (tiktokReady) attributes.tiktok_app_id = { value: tiktokAppId ?? null, updated_at_ms };
        if (await uploadAnalyticsAttributes(appUserId, attributes)) {
          analyticsAttributesPendingSync = false;
          firebaseSyncedSignature =
            instanceId && signature === firebaseAttributeSignature ? signature : null;
          metaSyncedSignature = metaReady ? metaSignature : null;
          tiktokSyncedSignature = tiktokReady ? tiktokSignature : null;
          saveSyncedAttributes(appUserId);
        }
      }
      if (
        signature &&
        signature === firebaseSyncedSignature &&
        appUserId === desiredRevenueCatAppUserId
      ) {
        await markRevenueCatRevenueSource(appUserId);
      }
    } catch {
      // A missing or failed ID is never cached as synced; later calls retry it.
    }
  })();
  try {
    await analyticsIdentityPromise;
  } finally {
    analyticsIdentityPromise = null;
  }
}

/** Also called after product analytics is ready, covering early startup races. */
export async function syncRevenueCatAnalyticsIdentifiers(): Promise<void> {
  try {
    await ensureRevenueCatConfigured();
  } catch {
    // Configuration/login failures must not escape this background sync.
  }
}

function toRevenueCatCustomerState(customerInfo: CustomerInfo): RevenueCatCustomerState {
  const entitlementIdentifier = getRevenueCatEnvironment().entitlementIdentifier;
  const activeEntitlement = entitlementIdentifier
    ? (customerInfo.entitlements.active[entitlementIdentifier] ?? null)
    : null;
  const knownEntitlement = entitlementIdentifier
    ? (customerInfo.entitlements.all[entitlementIdentifier] ?? null)
    : null;
  const source = activeEntitlement ?? knownEntitlement;

  // Only count subscriptions still set to auto-renew. A subscription the user
  // has already cancelled stays in `activeSubscriptions` until it expires, but
  // it will stop billing on its own — so it must not read as "renewing".
  //
  // This mirrors RevenueCat's recommended `willRenew && unsubscribeDetectedAt
  // == nil` check: `willRenew` alone can lag behind an Apple-side cancellation
  // when App Store Server Notifications aren't configured, so we also treat a
  // detected unsubscribe as "not renewing" to avoid nagging a user who already
  // cancelled.
  const hasRenewingSubscription = customerInfo.activeSubscriptions.some((productIdentifier) => {
    // On Play the active list names the base plan (`pro:yearly`), this record does not.
    const subscriptions = customerInfo.subscriptionsByProductIdentifier;
    const subscription =
      subscriptions?.[productIdentifier] ?? subscriptions?.[baseProductId(productIdentifier)];
    return !!subscription?.willRenew && !subscription.unsubscribeDetectedAt;
  });

  return {
    activatedAt: source?.originalPurchaseDate ?? null,
    // History includes refunded/revoked lifetime purchases with no expiry.
    // Only the active entitlement can authorize access.
    activeProductIdentifier: activeEntitlement?.productIdentifier ?? null,
    expirationDate: source?.expirationDate ?? null,
    latestPurchaseDate: source?.latestPurchaseDate ?? null,
    hasRenewingSubscription,
    // Only the active entitlement: a lapsed trial's last period is history.
    periodType: toRevenueCatPeriodType(activeEntitlement?.periodType),
  };
}

function toRevenueCatPeriodType(value: string | null | undefined): RevenueCatPeriodType | null {
  switch (value?.trim().toUpperCase()) {
    case 'NORMAL':
      return 'normal';
    case 'INTRO':
      return 'intro';
    case 'TRIAL':
      return 'trial';
    case 'PREPAID':
      return 'prepaid';
    default:
      return null;
  }
}

function getRevenueCatNotAvailableMessage(environment: RevenueCatEnvironment) {
  switch (environment.reason) {
    case 'expo_go':
      return 'Purchases are unavailable in Expo Go. Use a development build or TestFlight.';
    case 'missing_api_key':
    case 'missing_entitlement':
      return 'Purchases are not configured in this build.';
    case 'unsupported':
      return 'Purchases are not supported on this device.';
    default:
      return 'Purchases are not available right now.';
  }
}

async function ensureRevenueCatConfigured(waitForAnalytics = true) {
  const environment = getRevenueCatEnvironment();

  if (!environment.isConfigured || !environment.canMakePurchases) {
    return environment;
  }

  if (!configured) {
    // Settings can still be loading. Configuring anonymously would create a
    // throwaway customer whose late listener update could settle Pro status
    // for the real user, so wait until the App User ID is known.
    if (!desiredRevenueCatAppUserId) {
      throw new Error('RevenueCat App User ID is not ready yet.');
    }
    Purchases.configure({
      apiKey: getRevenueCatApiKey()!,
      appUserID: desiredRevenueCatAppUserId,
    });
    activeRevenueCatAppUserId = desiredRevenueCatAppUserId;
    configured = true;
  }

  // Refresh, offerings and restore can arrive together during startup. Share
  // the login and record the ID actually passed to the SDK, then recheck in
  // case settings changed while it was in flight.
  while (
    loginPromise ||
    (desiredRevenueCatAppUserId && activeRevenueCatAppUserId !== desiredRevenueCatAppUserId)
  ) {
    if (!loginPromise) {
      await analyticsIdentityPromise;
      if (
        loginPromise ||
        !desiredRevenueCatAppUserId ||
        activeRevenueCatAppUserId === desiredRevenueCatAppUserId
      )
        continue;
      const appUserId = desiredRevenueCatAppUserId!;
      loginPromise = (async () => {
        await Purchases.logIn(appUserId);
        activeRevenueCatAppUserId = appUserId;
      })().finally(() => {
        loginPromise = null;
      });
    }
    await loginPromise;
  }

  if (!environment.isTestStore) {
    const sync = syncConfiguredAnalyticsIdentifiers();
    if (waitForAnalytics) await sync;
  }

  return environment;
}

/**
 * The SDK's readable error name (`StoreProblemError`), which says far more in
 * a report than the numeric `code` it stands for. Null for a non-SDK error.
 */
function getRevenueCatErrorCode(purchasesError: Partial<PurchasesError> | null): string | null {
  return (
    purchasesError?.userInfo?.readableErrorCode ||
    purchasesError?.readableErrorCode ||
    purchasesError?.code ||
    null
  );
}

function toRevenueCatErrorResult(error: unknown): RevenueCatActionResult {
  const purchasesError = error as Partial<PurchasesError> | null;
  const errorCode = getRevenueCatErrorCode(purchasesError);

  if (
    purchasesError?.userCancelled ||
    purchasesError?.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR
  ) {
    return {
      customerState: null,
      message: null,
      status: 'cancelled',
    };
  }

  if (purchasesError?.code === PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) {
    // Google Play slow payment methods and Ask to Buy: the payment is awaiting
    // approval, not failed. Pro unlocks through the customer-info listener when
    // it completes, so the user must not be told to try again.
    return {
      customerState: null,
      message: null,
      status: 'pending',
      reason: 'payment_pending',
      errorCode,
    };
  }

  if (purchasesError?.code === PURCHASES_ERROR_CODE.PURCHASE_NOT_ALLOWED_ERROR) {
    // The store uses this for device/account restrictions such as unavailable
    // billing, an outdated Play Store, or purchase controls. Retrying in-app
    // cannot fix it, and treating it as an app failure only creates error-tracking noise.
    return {
      customerState: null,
      message:
        Platform.OS === 'android'
          ? "Google Play purchases aren't available for this device or account. Update the Play Store, make sure you're signed in to Google Play, and try again."
          : "App Store purchases aren't allowed for this device or account. Check your purchase restrictions and App Store payment settings, then try again.",
      status: 'not_available',
      errorCode,
    };
  }

  return {
    customerState: null,
    message:
      purchasesError?.message ||
      (error instanceof Error ? error.message : 'RevenueCat purchase request failed.'),
    status: 'error',
    errorCode,
  };
}

/**
 * Drop the SDK's cached CustomerInfo so the next read goes to the network.
 * Used when a subscription passes its expiry: the cache can still list the
 * entitlement as active for a grace period after it ends.
 */
export async function invalidateRevenueCatCustomerInfoCache(): Promise<void> {
  if (!configured) return;
  try {
    await Purchases.invalidateCustomerInfoCache();
  } catch {
    // The read that follows still returns usable (cached) state.
  }
}

export async function fetchRevenueCatCustomerState(): Promise<RevenueCatCustomerState | null> {
  const environment = getRevenueCatEnvironment();

  if (!environment.isConfigured || !environment.canMakePurchases) {
    return null;
  }

  try {
    await ensureRevenueCatConfigured(false);
    const customerInfo = await Purchases.getCustomerInfo();
    return toRevenueCatCustomerState(customerInfo);
  } catch {
    return null;
  }
}

// In development, fall back to the mock offering (with a warning) so the paywall
// shows realistic prices. Never returns the mock in production.
function mockOfferingFallback(reason: string): RevenueCatOffering | null {
  if (!__DEV__) return null;
  console.warn(`[RevenueCat] Using DEV mock offering (${reason}).`);
  return DEV_MOCK_OFFERING;
}

function normalizeTrialDurationUnit(value: string): RevenueCatTrialDurationUnit | null {
  switch (value.trim().toUpperCase()) {
    case 'DAY':
      return 'day';
    case 'WEEK':
      return 'week';
    case 'MONTH':
      return 'month';
    case 'YEAR':
      return 'year';
    default:
      return null;
  }
}

function buildFreeTrial(
  durationIso8601: string,
  durationUnit: string,
  periodCount: number,
  cycles: number,
): RevenueCatFreeTrial | null {
  const unit = normalizeTrialDurationUnit(durationUnit);
  const normalizedIso8601 = durationIso8601.trim().toUpperCase();
  const durationMatch = /^P(\d+)([DWMY])$/.exec(normalizedIso8601);
  const isoLetter = durationMatch?.[2] as 'D' | 'W' | 'M' | 'Y' | undefined;
  const isoUnit = isoLetter
    ? ({ D: 'day', W: 'week', M: 'month', Y: 'year' } as const)[isoLetter]
    : null;
  const isoPeriodCount = durationMatch ? Number(durationMatch[1]) : 0;
  // RevenueCat's Android bridge preserves P1W but reports it as DAY/7 for
  // backwards compatibility, so compare day and week periods by duration.
  const reportedDays = unit === 'day' ? periodCount : unit === 'week' ? periodCount * 7 : null;
  const isoDays =
    isoUnit === 'day' ? isoPeriodCount : isoUnit === 'week' ? isoPeriodCount * 7 : null;
  const periodsMatch =
    (unit === isoUnit && periodCount === isoPeriodCount) ||
    (reportedDays !== null &&
      isoDays !== null &&
      Number.isSafeInteger(reportedDays) &&
      Number.isSafeInteger(isoDays) &&
      reportedDays === isoDays);
  const durationCount = isoPeriodCount * cycles;
  if (
    !unit ||
    !isoUnit ||
    !isoLetter ||
    !Number.isSafeInteger(periodCount) ||
    periodCount <= 0 ||
    !Number.isSafeInteger(isoPeriodCount) ||
    isoPeriodCount <= 0 ||
    !Number.isSafeInteger(cycles) ||
    cycles <= 0 ||
    !Number.isSafeInteger(durationCount) ||
    !periodsMatch
  ) {
    return null;
  }

  return {
    durationIso8601: `P${durationCount}${isoLetter}`,
    durationCount,
    durationUnit: isoUnit,
  };
}

function getIosFreeTrial(
  introPrice: PurchasesIntroPrice | null,
  eligibility: IntroEligibility | undefined,
): RevenueCatFreeTrial | null {
  if (
    !introPrice ||
    introPrice.price !== 0 ||
    eligibility?.status !== INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE
  ) {
    return null;
  }

  return buildFreeTrial(
    introPrice.period,
    introPrice.periodUnit,
    introPrice.periodNumberOfUnits,
    introPrice.cycles,
  );
}

function getAndroidFreeTrial(option: SubscriptionOption | null | undefined) {
  const freePhase = option?.freePhase;
  if (
    !freePhase ||
    freePhase.price.amountMicros !== 0 ||
    // Google Play may combine a free phase with a discounted paid intro phase.
    // Our paywall describes a direct transition to the ordinary renewal price.
    !!option?.introPhase ||
    (!!option?.pricingPhases?.length && option.pricingPhases[0]?.price.amountMicros !== 0)
  ) {
    return null;
  }

  // Null cycle count is only safe to read as one period for a non-recurring
  // phase. Otherwise the free duration cannot be stated accurately.
  const cycles =
    freePhase.billingCycleCount ??
    (freePhase.recurrenceMode === RECURRENCE_MODE.NON_RECURRING ? 1 : null);
  if (cycles === null) return null;

  return buildFreeTrial(
    freePhase.billingPeriod.iso8601,
    freePhase.billingPeriod.unit,
    freePhase.billingPeriod.value,
    cycles,
  );
}

async function getIosIntroEligibility(packages: PurchasesPackage[]) {
  if (Platform.OS !== 'ios') {
    return {} as Record<string, IntroEligibility>;
  }

  const productIdentifiers = packages
    .filter((pkg) => pkg.product.introPrice?.price === 0)
    .map((pkg) => pkg.product.identifier);
  if (productIdentifiers.length === 0) {
    return {} as Record<string, IntroEligibility>;
  }

  try {
    return await Purchases.checkTrialOrIntroductoryPriceEligibility(productIdentifiers);
  } catch {
    // Eligibility is part of the copy contract. If it cannot be confirmed, keep
    // the purchasable plan but show its ordinary billing terms.
    return {} as Record<string, IntroEligibility>;
  }
}

/**
 * `current_offering_id` from RevenueCat's main API for this customer: the
 * identifier, `null` when RevenueCat names none, or `undefined` when the
 * answer could not be read (offline, slow, refused). Sends the identifying
 * headers the SDK sends, so targeting by platform or app version answers the
 * same way (country comes from the IP address, as for the SDK).
 */
async function fetchServedOfferingIdentifier(
  appUserId: string,
): Promise<string | null | undefined> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${getRevenueCatApiKey()!}`,
    'X-Platform': Platform.OS === 'ios' ? 'iOS' : 'android',
    'X-Platform-Flavor': 'react-native',
    'X-Platform-Version': String(Platform.Version ?? ''),
  };
  if (Application.nativeApplicationVersion) {
    headers['X-Client-Version'] = Application.nativeApplicationVersion;
  }
  if (Application.nativeBuildVersion) {
    headers['X-Client-Build-Version'] = Application.nativeBuildVersion;
  }
  if (Application.applicationId) headers['X-Client-Bundle-ID'] = Application.applicationId;
  const request = async (): Promise<Response | undefined> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), SERVED_OFFERING_TIMEOUT_MS);
    try {
      return await fetch(
        `https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}/offerings`,
        { headers, signal: controller.signal },
      );
    } catch {
      return undefined;
    } finally {
      clearTimeout(timeout);
    }
  };
  try {
    let response = await request();
    // 429: the SDK's own first request for this new customer is in flight.
    if (response?.status === 429) {
      await new Promise((resolve) => setTimeout(resolve, SERVED_OFFERING_IN_FLIGHT_RETRY_MS));
      response = await request();
    }
    if (!response || response.status !== 200) return undefined;
    const body = (await response.json()) as { current_offering_id?: unknown };
    return typeof body.current_offering_id === 'string' ? body.current_offering_id : null;
  } catch {
    return undefined;
  }
}

const isFreshlyConfirmed = (savedAt: number) => Date.now() - savedAt < SERVED_OFFERING_MAX_AGE_MS;

/** The remembered answer for this customer, unless it is too old to trust. */
async function readRememberedServedOffering(appUserId: string): Promise<string | null> {
  if (rememberedServedOffering?.appUserId === appUserId) {
    return isFreshlyConfirmed(rememberedServedOffering.savedAt)
      ? rememberedServedOffering.identifier
      : null;
  }
  try {
    const saved = JSON.parse((await AsyncStorage.getItem(SERVED_OFFERING_KEY)) ?? 'null') as {
      appUserId?: unknown;
      identifier?: unknown;
      savedAt?: unknown;
    } | null;
    if (
      saved?.appUserId === appUserId &&
      typeof saved.identifier === 'string' &&
      typeof saved.savedAt === 'number'
    ) {
      rememberedServedOffering = {
        appUserId,
        identifier: saved.identifier,
        savedAt: saved.savedAt,
      };
      return isFreshlyConfirmed(saved.savedAt) ? saved.identifier : null;
    }
  } catch {
    // An unreadable record is the same as none.
  }
  return null;
}

async function rememberServedOffering(appUserId: string, identifier: string | null) {
  // Kept in memory first (a `null` too), so a failed write below cannot bring
  // back an older saved answer during this launch.
  rememberedServedOffering = { appUserId, identifier, savedAt: Date.now() };
  try {
    if (identifier === null) await AsyncStorage.removeItem(SERVED_OFFERING_KEY);
    else {
      await AsyncStorage.setItem(
        SERVED_OFFERING_KEY,
        JSON.stringify({ appUserId, identifier, savedAt: rememberedServedOffering.savedAt }),
      );
    }
  } catch {
    // Kept in memory for this launch; the next answer tries to save it again.
  }
}

/** The customer's served offering, read once at a time and remembered. */
function lookUpServedOffering(appUserId: string): Promise<string | null | undefined> {
  if (servedOfferingLookup?.appUserId === appUserId) return servedOfferingLookup.promise;
  const promise = fetchServedOfferingIdentifier(appUserId)
    .then(async (identifier) => {
      if (identifier !== undefined && appUserId === activeRevenueCatAppUserId) {
        await rememberServedOffering(appUserId, identifier);
      }
      return identifier;
    })
    .finally(() => {
      if (servedOfferingLookup?.promise === promise) servedOfferingLookup = null;
    });
  servedOfferingLookup = { appUserId, promise };
  return promise;
}

/** `promise`'s value if it settles within `ms`, else `undefined`. */
async function withinGrace<T>(promise: Promise<T>, ms: number): Promise<T | undefined> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<undefined>((resolve) => {
        timer = setTimeout(() => resolve(undefined), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * The offering to show and sell. An explicit build override wins; then the
 * offering RevenueCat serves this customer (fresh, else remembered); the SDK's
 * `current` only when neither is known or that offering cannot be sold.
 */
function pickOffering(
  offerings: PurchasesOfferings,
  overrideIdentifier: string | null,
  servedIdentifier: string | null,
): PurchasesOffering | null | undefined {
  if (overrideIdentifier) return offerings.all?.[overrideIdentifier];
  const served = servedIdentifier ? offerings.all?.[servedIdentifier] : undefined;
  return served?.availablePackages.length ? served : offerings.current;
}

function toRevenueCatPackage(
  pkg: PurchasesOffering['availablePackages'][number],
  freeTrial: RevenueCatFreeTrial | null,
): RevenueCatPackage {
  return {
    identifier: pkg.identifier,
    productIdentifier: pkg.product.identifier,
    localizedPriceString: pkg.product.priceString,
    localizedPricePerMonthString: pkg.product.pricePerMonthString,
    price: pkg.product.price,
    currencyCode: pkg.product.currencyCode,
    packageType: pkg.packageType,
    subscriptionPeriod: pkg.product.subscriptionPeriod,
    freeTrial,
  };
}

/**
 * Every unarchived offering the store currently sells, with its RevenueCat
 * metadata, so remote Lifetime sales can be discovered without hardcoded IDs.
 * Empty when RevenueCat is unavailable or sells no offerings; `undefined` when
 * the load failed, which says neither. One-time products only: it reads no
 * free trials.
 */
export async function fetchRevenueCatAllOfferings(): Promise<RevenueCatOffering[] | undefined> {
  const environment = getRevenueCatEnvironment();
  if (!environment.isConfigured || !environment.canMakePurchases) return [];
  try {
    await ensureRevenueCatConfigured();
    const all = (await Purchases.getOfferings()).all ?? {};
    return Object.values(all)
      .filter((offering) => offering.availablePackages.length > 0)
      .map((offering) => ({
        identifier: offering.identifier,
        packages: offering.availablePackages.map((pkg) => toRevenueCatPackage(pkg, null)),
        metadata: offering.metadata ?? undefined,
      }));
  } catch {
    return undefined;
  }
}

export async function fetchRevenueCatOfferings(): Promise<RevenueCatOffering | null> {
  const environment = getRevenueCatEnvironment();

  // When purchases aren't configured (Expo Go) or products can't load (simulator
  // without a StoreKit config, or App Store products not ready), fall back to the
  // mock offering so the paywall still shows realistic prices in development.
  if (!environment.isConfigured || !environment.canMakePurchases) {
    return mockOfferingFallback(environment.reason ?? 'purchases unavailable');
  }

  try {
    await ensureRevenueCatConfigured();
    // The customer these offerings (and their experiment variant) belong to.
    const appUserId = activeRevenueCatAppUserId;
    const lookup =
      appUserId && !environment.offeringIdentifier ? lookUpServedOffering(appUserId) : null;
    const offerings = await Purchases.getOfferings();

    // The fresh answer if it is in by now or soon after; else the one
    // remembered from an earlier load; else the SDK's own choice.
    let servedIdentifier: string | null = null;
    if (lookup && appUserId) {
      const fresh = await withinGrace(lookup, SERVED_OFFERING_GRACE_MS);
      servedIdentifier =
        fresh !== undefined ? fresh : await readRememberedServedOffering(appUserId);
    }
    const offering = pickOffering(offerings, environment.offeringIdentifier, servedIdentifier);

    if (!offering || offering.availablePackages.length === 0) {
      return mockOfferingFallback('no available packages');
    }
    // A login that finished meanwhile switched customers: keep nothing.
    if (appUserId && appUserId === activeRevenueCatAppUserId) {
      if (loadedOfferings?.appUserId !== appUserId) {
        loadedOfferings = { appUserId, byIdentifier: new Map() };
      }
      loadedOfferings.byIdentifier.set(offering.identifier, offering);
    }

    const iosIntroEligibility = await getIosIntroEligibility(offering.availablePackages);

    const packages = offering.availablePackages.map((pkg) =>
      toRevenueCatPackage(
        pkg,
        Platform.OS === 'ios'
          ? getIosFreeTrial(pkg.product.introPrice, iosIntroEligibility[pkg.product.identifier])
          : Platform.OS === 'android'
            ? getAndroidFreeTrial(pkg.product.defaultOption)
            : null,
      ),
    );

    return {
      identifier: offering.identifier,
      packages,
      metadata: offering.metadata ?? undefined,
    };
  } catch (error) {
    return mockOfferingFallback(error instanceof Error ? error.message : 'getOfferings failed');
  }
}

/**
 * Tells RevenueCat the customer is looking at our own (non-RevenueCat)
 * paywall showing `offeringIdentifier`. Experiments count only customers with
 * an impression as paywall viewers, so without it every enrolled customer
 * reads as "not exposed". Sends nothing unless that offering loaded from the
 * store for the current customer (so the impression carries it and its
 * experiment context; the DEV mock never qualifies), and never throws:
 * analytics must not break the paywall.
 */
export async function trackRevenueCatPaywallImpression(
  paywallId: string,
  offeringIdentifier: string,
): Promise<boolean> {
  const appUserId = desiredRevenueCatAppUserId;
  if (!configured || !appUserId || loadedOfferings?.appUserId !== appUserId) return false;
  const offering = loadedOfferings.byIdentifier.get(offeringIdentifier);
  if (!offering) return false;
  try {
    await Purchases.trackCustomPaywallImpression({ paywallId, offering });
    return true;
  } catch {
    // Older native builds lack the method; the impression is best effort.
    return false;
  }
}

export function subscribeToRevenueCatCustomerStateUpdates(
  listener: RevenueCatCustomerStateUpdateListener,
) {
  const environment = getRevenueCatEnvironment();

  if (!environment.isConfigured || !environment.canMakePurchases) {
    return () => {};
  }

  const customerInfoListener: CustomerInfoUpdateListener = (customerInfo) => {
    // Drop updates while the SDK's customer is not (yet) the app's user, e.g.
    // during a pending logIn. The refresh that follows the login reads the
    // right customer.
    if (
      !desiredRevenueCatAppUserId ||
      loginPromise ||
      activeRevenueCatAppUserId !== desiredRevenueCatAppUserId
    ) {
      return;
    }
    listener(toRevenueCatCustomerState(customerInfo));
  };

  Purchases.addCustomerInfoUpdateListener(customerInfoListener);

  return () => {
    Purchases.removeCustomerInfoUpdateListener(customerInfoListener);
  };
}

/** A store product ID without its Play base plan (`pro_yearly:yearly` → `pro_yearly`). */
function baseProductId(id: string): string {
  return id.split(':')[0];
}

/**
 * What TikTok's purchase events need from a package the customer just bought,
 * or null when RevenueCat's answer does not describe that product (then
 * nothing is reported). Trial or paid, and sandbox or not, come from the
 * bought product's own record, never from the entitlement as a whole: a
 * customer mid-trial on monthly who buys yearly bought yearly, not a trial.
 */
export function toTikTokPurchase(
  pkg: Pick<PurchasesPackage, 'packageType' | 'product'>,
  customerInfo: Pick<CustomerInfo, 'entitlements' | 'subscriptionsByProductIdentifier'>,
  transactionId: string | null | undefined,
): TikTokPurchase | null {
  const { product } = pkg;
  const productId = baseProductId(product.identifier);
  const lifetime =
    String(pkg.packageType) === 'LIFETIME' ||
    String(product.productCategory) === 'NON_SUBSCRIPTION';
  let periodType: string;
  let sandbox: boolean;
  if (lifetime) {
    const entitlement = Object.values(customerInfo.entitlements?.all ?? {}).find(
      (entry) => baseProductId(entry.productIdentifier) === productId,
    );
    if (!entitlement) return null;
    periodType = 'NORMAL';
    sandbox = entitlement.isSandbox;
  } else {
    // The latest record for this product (Play keys may carry the base plan).
    const subscription = Object.entries(customerInfo.subscriptionsByProductIdentifier ?? {})
      .filter(([key]) => baseProductId(key) === productId)
      .map(([, info]) => info)
      .sort((a, b) => Date.parse(b.purchaseDate) - Date.parse(a.purchaseDate))[0];
    if (!subscription) return null;
    periodType = String(subscription.periodType).toUpperCase();
    sandbox = subscription.isSandbox;
  }
  const kind: TikTokPurchase['kind'] =
    periodType === 'TRIAL' ? 'trial' : lifetime ? 'lifetime' : 'subscription';
  // A paid introductory period charges its own price, not the regular one.
  const price =
    periodType === 'INTRO' && typeof product.introPrice?.price === 'number'
      ? product.introPrice.price
      : product.price;
  return {
    kind,
    productId: product.identifier,
    price: typeof price === 'number' ? price : null,
    currency: product.currencyCode || null,
    transactionId: transactionId || null,
    sandbox: sandbox === true,
  };
}

/**
 * Buys `packageIdentifier` from `offeringIdentifier`, the offering the
 * paywall showed, so the price paid is the price on screen. Without one (or
 * when that offering no longer loads) it buys from the offering
 * {@link fetchRevenueCatOfferings} would pick, unless `exactOffering` is set: a
 * sale price must never turn into a purchase at the regular one.
 */
export async function purchaseRevenueCatPackage(
  packageIdentifier: string,
  offeringIdentifier?: string | null,
  {
    exactOffering = false,
    expectedPackage,
  }: { exactOffering?: boolean; expectedPackage?: RevenueCatPurchaseExpectation } = {},
): Promise<RevenueCatActionResult> {
  // Dev-only mock packages have no real store product to buy.
  if (__DEV__ && packageIdentifier.startsWith('dev_')) {
    return {
      customerState: null,
      message: 'This is a dev-only mock plan. Purchases need a real StoreKit / RevenueCat setup.',
      status: 'not_available',
    };
  }

  const environment = getRevenueCatEnvironment();

  if (!environment.isConfigured || !environment.canMakePurchases) {
    return {
      customerState: null,
      message: getRevenueCatNotAvailableMessage(environment),
      status: 'not_available',
    };
  }

  // A subscriber is Pro already, so only Lifetime itself proves they got it.
  let isGranted = isRevenueCatCustomerStateActive;
  try {
    await ensureRevenueCatConfigured();
    const appUserId = activeRevenueCatAppUserId;
    const offerings = await Purchases.getOfferings();

    const shown = offeringIdentifier ? offerings.all?.[offeringIdentifier] : undefined;
    const offering = shown?.availablePackages.some((p) => p.identifier === packageIdentifier)
      ? shown
      : exactOffering
        ? undefined
        : pickOffering(
            offerings,
            environment.offeringIdentifier,
            appUserId ? await readRememberedServedOffering(appUserId) : null,
          );

    const pkg = offering?.availablePackages.find((p) => p.identifier === packageIdentifier);

    if (!pkg || !offering) {
      return {
        customerState: null,
        message: 'Package not found.',
        status: 'not_found',
      };
    }

    if (expectedPackage) {
      const productMismatch =
        expectedPackage.productIdentifier !== undefined &&
        pkg.product.identifier !== expectedPackage.productIdentifier;
      const priceMismatch =
        Math.abs(pkg.product.price - expectedPackage.price) > 1e-6 ||
        pkg.product.currencyCode !== expectedPackage.currencyCode;
      const offeringRejected =
        expectedPackage.validateOffering !== undefined &&
        !expectedPackage.validateOffering({
          identifier: offering.identifier,
          metadata: offering.metadata ?? undefined,
        });
      if (productMismatch || priceMismatch || offeringRejected) {
        return {
          customerState: null,
          message: 'Package not found.',
          status: 'not_found',
        };
      }
    }

    if (String(pkg.packageType) === 'LIFETIME') isGranted = isRevenueCatCustomerStateLifetime;
    const { customerInfo, transaction } = await Purchases.purchasePackage(pkg);
    const customerState = toRevenueCatCustomerState(customerInfo);

    if (!isGranted(customerState)) {
      return {
        customerState,
        message: null,
        status: 'pending',
      };
    }

    // TikTok's StartTrial / Subscribe / Purchase, from the app at the moment
    // of the sale (README "TikTok app events"). Restores and already-owned
    // products never reach this line. Not awaited: ad measurement must not
    // delay the paywall.
    // Built after this function returns, outside its try: nothing in ad
    // measurement can turn a charged purchase into a reported failure.
    void Promise.resolve()
      .then(() => {
        const sale = toTikTokPurchase(pkg, customerInfo, transaction?.transactionIdentifier);
        return sale ? reportTikTokPurchase(sale) : null;
      })
      .catch(() => {});

    return {
      customerState,
      message: null,
      status: 'success',
    };
  } catch (error) {
    // The store can reject the purchase because the account already owns the
    // product — e.g. a lifetime unlock bought before a device reset that
    // regenerated our App User ID. Rather than dead-ending on "you already own
    // this item", restore it: this re-posts the store purchase to the current
    // App User ID and grants Pro if the transfer succeeds.
    const purchasesError = error as Partial<PurchasesError> | null;
    if (purchasesError?.code === PURCHASES_ERROR_CODE.PRODUCT_ALREADY_PURCHASED_ERROR) {
      const restoreResult = await restoreRevenueCatPurchases();
      if (restoreResult.status !== 'success') {
        return restoreResult;
      }
      // A restore, not a sale: the paywall reports it as one.
      return {
        ...restoreResult,
        message: null,
        status: isGranted(restoreResult.customerState) ? 'success' : 'error',
        reason: isGranted(restoreResult.customerState)
          ? 'restored_owned_product'
          : 'owned_product_not_restored',
        errorCode: getRevenueCatErrorCode(purchasesError),
      };
    }

    return toRevenueCatErrorResult(error);
  }
}

export async function restoreRevenueCatPurchases(): Promise<RevenueCatActionResult> {
  const environment = getRevenueCatEnvironment();

  if (!environment.isConfigured || !environment.canMakePurchases) {
    return {
      customerState: null,
      message: getRevenueCatNotAvailableMessage(environment),
      status: 'not_available',
    };
  }

  try {
    await ensureRevenueCatConfigured();

    // Explicit restore posts Play purchases with isRestore=true. Background
    // sync uses the SDK's account-sharing policy instead, and must not precede
    // or short-circuit this user-requested restore. Android restore needs SDK
    // 10+: 9.x silently returned no one-time purchases. Neither API recovers a
    // consumed purchase.
    const customerInfo = await Purchases.restorePurchases();
    const customerState = toRevenueCatCustomerState(customerInfo);
    return {
      customerState,
      message: null,
      status: 'success',
    };
  } catch (error) {
    const result = toRevenueCatErrorResult(error);
    const code = (error as Partial<PurchasesError> | null)?.code;
    const isConnectivity =
      code === PURCHASES_ERROR_CODE.NETWORK_ERROR ||
      code === PURCHASES_ERROR_CODE.OFFLINE_CONNECTION_ERROR;
    if (result.status === 'error' && !isConnectivity) {
      reportError(error, { context: 'revenueCat.restore', platform: Platform.OS });
    }
    return result;
  }
}
