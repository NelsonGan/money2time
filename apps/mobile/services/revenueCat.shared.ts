export type RevenueCatAvailabilityReason =
  | 'missing_api_key'
  | 'missing_entitlement'
  | 'expo_go'
  | 'unsupported';

export interface RevenueCatEnvironment {
  isTestStore: boolean;
  isConfigured: boolean;
  canMakePurchases: boolean;
  reason: RevenueCatAvailabilityReason | null;
  offeringIdentifier: string | null;
  entitlementIdentifier: string | null;
}

export interface RevenueCatCustomerState {
  activatedAt: string | null;
  activeProductIdentifier: string | null;
  expirationDate: string | null;
  latestPurchaseDate: string | null;
  /**
   * True when the customer still has at least one active subscription that is
   * set to auto-renew — i.e. it will keep billing. A subscription the user has
   * already cancelled (still active until the end of the paid term, but not
   * renewing) is deliberately excluded. Tracked independently of the resolved
   * entitlement because a Lifetime purchase collapses the entitlement to
   * non-expiring — after that, `expirationDate` alone can no longer reveal a
   * subscription that is still billing in the background.
   */
  hasRenewingSubscription: boolean;
  /**
   * The active entitlement's billing period as the store reports it; `trial`
   * is a free trial that has not charged yet. Null without an active
   * entitlement.
   */
  periodType: RevenueCatPeriodType | null;
}

export type RevenueCatPeriodType = 'normal' | 'intro' | 'trial' | 'prepaid';

export type RevenueCatActionStatus =
  | 'success'
  | 'pending'
  | 'cancelled'
  | 'not_available'
  | 'not_found'
  | 'error';

export interface RevenueCatActionResult {
  customerState: RevenueCatCustomerState | null;
  message: string | null;
  status: RevenueCatActionStatus;
  /**
   * The store SDK's readable error code (e.g. `StoreProblemError`) when the
   * action failed with one. For diagnosing failures in analytics; `message`
   * is what the user sees.
   */
  errorCode?: string | null;
  /**
   * Why a non-obvious status was returned:
   * - `payment_pending`: the store is waiting for payment approval.
   * - `restored_owned_product`: buying hit an already-owned product and a
   *   restore applied it. A restore, not a new sale.
   * - `owned_product_not_restored`: the store account owns the product, but
   *   the restore could not apply it to this user.
   */
  reason?: 'payment_pending' | 'restored_owned_product' | 'owned_product_not_restored';
}

export interface RevenueCatPackage {
  identifier: string;
  /** Store SKU identifier (e.g. App Store / Play product ID), when available. */
  productIdentifier?: string;
  localizedPriceString: string;
  localizedPricePerMonthString: string | null;
  /** Numeric price in the store's local currency — used to compute the annual vs monthly saving. */
  price: number;
  currencyCode: string;
  packageType: string;
  subscriptionPeriod: string | null;
  /** A free trial that the current store account is eligible to redeem. */
  freeTrial: RevenueCatFreeTrial | null;
}

/**
 * Guards a sale purchase so a swapped product, changed price, or retired remote
 * offer under the same offering identifier is never submitted to the store.
 */
export interface RevenueCatPurchaseExpectation {
  productIdentifier?: string;
  price: number;
  currencyCode: string;
  validateOffering?: (offering: {
    identifier: string;
    metadata?: Record<string, unknown>;
  }) => boolean;
}

export type RevenueCatTrialDurationUnit = 'day' | 'week' | 'month' | 'year';

export interface RevenueCatFreeTrial {
  /** Total ISO 8601 duration, normalized from the store period and free billing cycles. */
  durationIso8601: string;
  /** Total duration after applying every free billing cycle. */
  durationCount: number;
  durationUnit: RevenueCatTrialDurationUnit;
}

export interface RevenueCatOffering {
  identifier: string;
  packages: RevenueCatPackage[];
  /** Custom key-value metadata configured on the offering in RevenueCat. */
  metadata?: Record<string, unknown>;
}

/**
 * Fake offering used ONLY in `__DEV__` when real RevenueCat offerings can't be
 * fetched (e.g. the iOS simulator without a StoreKit config, or Expo Go), so the
 * paywall can render realistic prices and the annual "Save X%" badge while
 * developing. Purchases against these packages will not complete — this is for
 * display only. Never returned in production builds.
 */
export const DEV_MOCK_OFFERING: RevenueCatOffering = {
  identifier: 'dev-mock',
  packages: [
    {
      identifier: 'dev_monthly',
      packageType: 'MONTHLY',
      price: 4.99,
      currencyCode: 'USD',
      localizedPriceString: '$4.99',
      localizedPricePerMonthString: '$4.99',
      subscriptionPeriod: 'P1M',
      freeTrial: null,
    },
    {
      identifier: 'dev_annual',
      packageType: 'ANNUAL',
      price: 24.99,
      currencyCode: 'USD',
      localizedPriceString: '$24.99',
      localizedPricePerMonthString: '$2.08',
      subscriptionPeriod: 'P1Y',
      freeTrial: {
        durationIso8601: 'P1W',
        durationCount: 1,
        durationUnit: 'week',
      },
    },
    {
      identifier: 'dev_lifetime',
      packageType: 'LIFETIME',
      price: 49.99,
      currencyCode: 'USD',
      localizedPriceString: '$49.99',
      localizedPricePerMonthString: null,
      subscriptionPeriod: null,
      freeTrial: null,
    },
  ],
};

export type RevenueCatCustomerStateUpdateListener = (
  customerState: RevenueCatCustomerState,
) => void;

export function isRevenueCatCustomerStateActive(customerState: RevenueCatCustomerState | null) {
  if (!customerState?.activeProductIdentifier) {
    return false;
  }

  return !customerState.expirationDate || new Date(customerState.expirationDate) > new Date();
}

/**
 * Lifetime Pro: an active, non-expiring entitlement (a one-time / non-consumable
 * purchase). There is nothing left to upsell to these users.
 */
export function isRevenueCatCustomerStateLifetime(customerState: RevenueCatCustomerState | null) {
  return isRevenueCatCustomerStateActive(customerState) && !customerState?.expirationDate;
}

/**
 * Subscriber: active Pro backed by an auto-renewing subscription (has an
 * expiration date). These users can still upgrade to Lifetime.
 */
export function isRevenueCatCustomerStateSubscriber(customerState: RevenueCatCustomerState | null) {
  return isRevenueCatCustomerStateActive(customerState) && !!customerState?.expirationDate;
}

/**
 * Lifetime owner who *also* still has an auto-renewing subscription billing in
 * the background — e.g. they upgraded from Monthly to Lifetime but never
 * cancelled the sub. These users are being charged for access they already own
 * forever, so we should persistently nudge them to cancel. A subscription the
 * user has already cancelled is not redundant (it stops billing on its own), so
 * it never triggers this warning.
 */
export function hasRedundantSubscription(customerState: RevenueCatCustomerState | null) {
  return (
    isRevenueCatCustomerStateLifetime(customerState) && !!customerState?.hasRenewingSubscription
  );
}
