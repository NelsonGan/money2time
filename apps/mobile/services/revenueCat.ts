import type {
  RevenueCatActionResult,
  RevenueCatCustomerState,
  RevenueCatCustomerStateUpdateListener,
  RevenueCatOffering,
  RevenueCatPurchaseExpectation,
} from './revenueCat.shared';

export * from './revenueCat.shared';

export function setRevenueCatAppUserId(_appUserId: string | null) {}

export async function syncRevenueCatAnalyticsIdentifiers(): Promise<void> {}

export async function invalidateRevenueCatCustomerInfoCache(): Promise<void> {}

export async function fetchRevenueCatCustomerState(): Promise<RevenueCatCustomerState | null> {
  return null;
}

export async function fetchRevenueCatOfferings(): Promise<RevenueCatOffering | null> {
  return null;
}

export async function fetchRevenueCatAllOfferings(): Promise<RevenueCatOffering[] | undefined> {
  return [];
}

export function subscribeToRevenueCatCustomerStateUpdates(
  _listener: RevenueCatCustomerStateUpdateListener,
) {
  return () => {};
}

export async function trackRevenueCatPaywallImpression(
  _paywallId: string,
  _offeringIdentifier: string,
): Promise<boolean> {
  return false;
}

export async function purchaseRevenueCatPackage(
  _packageIdentifier: string,
  _offeringIdentifier?: string | null,
  _options?: { exactOffering?: boolean; expectedPackage?: RevenueCatPurchaseExpectation },
): Promise<RevenueCatActionResult> {
  return {
    customerState: null,
    message: 'Purchases are not available on this platform.',
    status: 'not_available',
  };
}

export async function restoreRevenueCatPurchases(): Promise<RevenueCatActionResult> {
  return {
    customerState: null,
    message: 'Purchases are not available on this platform.',
    status: 'not_available',
  };
}
