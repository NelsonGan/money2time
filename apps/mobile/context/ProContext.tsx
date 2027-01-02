import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { AppState } from 'react-native';

import { useApp } from '~/context/AppContext';
import {
  noteLifetimeUpgrade,
  noteLifetimeUpgradePending,
} from '~/features/settings/lifetimeUpgrade';
import { syncTrialReminder } from '~/features/settings/trialReminder';
import { isAccountPro, isAccountProLoaded, subscribeAccountPro } from '~/services/accountPro';
import {
  buildProAnalyticsProfile,
  identifyUser,
  setSuperProperties,
  setUserProperties,
} from '~/services/analytics';
import { reportError } from '~/services/errorReporting';
import { createProCustomerStateRefresh } from '~/services/proCustomerStateRefresh';
import {
  fetchRevenueCatCustomerState,
  fetchRevenueCatOfferings,
  invalidateRevenueCatCustomerInfoCache,
  isRevenueCatCustomerStateActive,
  purchaseRevenueCatPackage,
  restoreRevenueCatPurchases,
  type RevenueCatActionResult,
  type RevenueCatCustomerState,
  type RevenueCatOffering,
  type RevenueCatPackage,
  type RevenueCatPurchaseExpectation,
  setRevenueCatAppUserId,
  subscribeToRevenueCatCustomerStateUpdates,
  syncRevenueCatAnalyticsIdentifiers,
} from '~/services/revenueCat';
import { runAfterInteractions } from '~/utils/interactions';
import { perfMark } from '~/utils/perfTrace';
import { whenSplashHidden } from '~/utils/splashState';

interface ProContextValue {
  /** This phone's purchase (`isStorePro`) or the Cloud Sync account's Pro. */
  isPro: boolean;
  /** This install's own RevenueCat entitlement, without the account's. */
  isStorePro: boolean;
  /**
   * Pro only through the signed-in Cloud Sync account: a purchase made, or
   * restored, on another phone (services/accountPro.ts).
   */
  isAccountPro: boolean;
  isLoading: boolean;
  /**
   * Whether `isPro` reflects a settled RevenueCat answer for this identity.
   * `isPro` is a `false` placeholder until then; see proCustomerStateRefresh.
   */
  isStatusKnown: boolean;
  customerState: RevenueCatCustomerState | null;
  offering: RevenueCatOffering | null;
  /**
   * Buys from the offering on screen or, for a screen that shows another one (a
   * sale), from `offeringIdentifier` and nothing else.
   */
  purchasePackage: (
    packageIdentifier: string,
    offeringIdentifier?: string,
    expectedPackage?: RevenueCatPurchaseExpectation,
  ) => Promise<RevenueCatActionResult>;
  restorePurchases: () => Promise<RevenueCatActionResult>;
  /** Refresh status and the offering; resolves to the offering it loaded. */
  refresh: () => Promise<RevenueCatOffering | null>;
  /** Dev-only override of Pro status. `null` means use the real RevenueCat state. No-op outside __DEV__. */
  devProOverride: boolean | null;
  setDevProOverride: (value: boolean | null) => void;
}

const ProContext = createContext<ProContextValue | null>(null);

// Just the Pro flag, on its own context. The full value above also changes
// while RevenueCat refreshes (the loading flag, a fresh customer object),
// which happens at launch and on every return to the foreground; most screens
// only ask whether the user is Pro, and re-rendering them for the rest was
// wasted work at exactly the moments the app is busiest.
const ProStatusContext = createContext<boolean | null>(null);
// And whether that flag is the real answer yet (`isStatusKnown`), for the few
// places that act on "not Pro" and so must not act on the placeholder.
const ProStatusKnownContext = createContext<boolean | null>(null);

/** How long the launch's Pro status read waits for the splash to lift. */
const PRO_REFRESH_FALLBACK_MS = 3000;
export function ProProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useApp();
  const appUserId = settings.appUserId?.trim() ? settings.appUserId : null;
  // Name the RevenueCat user during render, not in an effect: children's
  // effects run first, and a paywall mounted in the same commit would otherwise
  // reach the SDK before it knows who the user is. Idempotent.
  setRevenueCatAppUserId(appUserId);
  const [isPro, setIsPro] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isStatusSettled, setIsStatusSettled] = useState(false);
  // The user the settled flag belongs to, set with the reset below. Children's
  // effects run before this provider's, so in the commit that changes the user
  // a child would still read the previous user's settled flag; comparing in
  // render closes that window.
  const [statusUserId, setStatusUserId] = useState<string | null | undefined>(undefined);
  // The account's stored answer is read at launch too: without it a phone
  // that is Pro only through its account would read as free for a moment.
  const accountPro = useSyncExternalStore(subscribeAccountPro, isAccountPro);
  const accountProLoaded = useSyncExternalStore(subscribeAccountPro, isAccountProLoaded);
  const isStatusKnown = isStatusSettled && statusUserId === appUserId && accountProLoaded;
  const [devProOverride, setDevProOverrideState] = useState<boolean | null>(null);
  const setDevProOverride = useCallback((value: boolean | null) => {
    if (!__DEV__) return;
    setDevProOverrideState(value);
  }, []);
  const [customerState, setCustomerState] = useState<RevenueCatCustomerState | null>(null);
  const [offering, setOffering] = useState<RevenueCatOffering | null>(null);

  const [customerStateRefresh] = useState(() =>
    createProCustomerStateRefresh(
      fetchRevenueCatCustomerState,
      (state) => {
        setCustomerState(state);
        setIsPro(isRevenueCatCustomerStateActive(state));
      },
      setIsStatusSettled,
    ),
  );
  const applyCustomerState = customerStateRefresh.apply;

  // Full refresh: subscription status AND the offering catalogue. Only needed
  // where prices are shown (the paywall), because fetching offerings triggers a
  // StoreKit product request that can block for several seconds on its first,
  // uncached call (measured ~6.9s on a cold-started simulator) — see refreshStatus.
  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const [, nextOffering] = await Promise.all([
        customerStateRefresh.refresh(),
        fetchRevenueCatOfferings(),
      ]);

      setOffering(nextOffering);
      return nextOffering;
    } finally {
      setIsLoading(false);
    }
  }, [customerStateRefresh]);

  // Status-only refresh: resolves whether Pro is active without touching the
  // offering catalogue. `getCustomerInfo` is fast (~200ms) while `getOfferings`
  // blocks on a StoreKit product fetch. This is what runs on the cold-start and
  // resume paths, where we only need `isPro` and must not stall the launch. The
  // paywall (ProPaywallScreen) calls the full `refresh()` itself, with a loading
  // state, so prices load lazily the first time it opens.
  const refreshStatus = useCallback(async () => {
    setIsLoading(true);
    try {
      await customerStateRefresh.refresh();
    } finally {
      setIsLoading(false);
    }
  }, [customerStateRefresh]);

  useEffect(() => {
    setRevenueCatAppUserId(appUserId);
    applyCustomerState(null);
    setStatusUserId(appUserId);
    // The offering on screen belongs to the previous customer (their price
    // test arm); a purchase must never be made from it.
    setOffering(null);
    // `Purchases.configure` does synchronous StoreKit setup on the main thread
    // (Sentry MONEY2TIME-8), so it waits for the launch splash to lift: run
    // any earlier and it holds up the frames that put the first screen up.
    // Pro state isn't needed to paint the first screen. Use the status-only
    // refresh so we skip the offerings/StoreKit-product fetch (needed only on
    // the paywall).
    // A launch that never shows the main screen (an error card) still
    // refreshes, after PRO_REFRESH_FALLBACK_MS.
    let task: ReturnType<typeof runAfterInteractions> | null = null;
    let fallback: ReturnType<typeof setTimeout> | null = null;
    let stopWaiting: (() => void) | null = null;
    const start = () => {
      if (task) return;
      if (fallback) clearTimeout(fallback);
      stopWaiting?.();
      task = runAfterInteractions(() => {
        perfMark('pro_status_refresh');
        void refreshStatus();
      });
    };
    // Runs `start` at once when the splash is already down (a later customer switch).
    stopWaiting = whenSplashHidden(start);
    if (!task) fallback = setTimeout(start, PRO_REFRESH_FALLBACK_MS);
    return () => {
      if (fallback) clearTimeout(fallback);
      stopWaiting?.();
      task?.cancel();
    };
  }, [appUserId, applyCustomerState, refreshStatus]);

  useEffect(() => {
    const unsubscribe = subscribeToRevenueCatCustomerStateUpdates((nextState) => {
      applyCustomerState(nextState);
    });

    return unsubscribe;
  }, [applyCustomerState]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        // Re-check Pro status on resume, but skip offerings — they rarely change
        // and re-fetching them would re-introduce the StoreKit stall on resume.
        void refreshStatus();
      }
    });

    return () => subscription.remove();
  }, [refreshStatus]);

  // The expiry a network re-read was last requested for. The SDK's cache can
  // keep listing an entitlement as active for a grace period after it ends,
  // and each read builds a new state object that re-runs the effect below, so
  // without this an expired-but-cached subscription refreshed in a tight loop.
  const refreshedExpirationRef = useRef<string | null>(null);
  const refreshAfterExpiration = useCallback(
    (expirationDate: string) => {
      if (refreshedExpirationRef.current === expirationDate) return;
      refreshedExpirationRef.current = expirationDate;
      // A renewal shows up as a new expiry, which earns its own re-read.
      void invalidateRevenueCatCustomerInfoCache().then(refreshStatus);
    },
    [refreshStatus],
  );

  useEffect(() => {
    if (!customerState?.activeProductIdentifier || !customerState.expirationDate) {
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const syncExpiration = () => {
      const msUntilExpiration = new Date(customerState.expirationDate!).getTime() - Date.now();

      if (msUntilExpiration <= 0) {
        setIsPro(false);
        refreshAfterExpiration(customerState.expirationDate!);
        return;
      }

      timeoutId = setTimeout(
        () => {
          const stillActive = isRevenueCatCustomerStateActive(customerState);
          setIsPro(stillActive);

          if (stillActive) {
            syncExpiration();
          } else {
            refreshAfterExpiration(customerState.expirationDate!);
          }
        },
        Math.min(msUntilExpiration, 60 * 60 * 1000),
      );
    };

    syncExpiration();

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [customerState, refreshAfterExpiration]);

  // Keep the reminder before a free trial's first charge in step with the
  // store: scheduled while a trial is set to renew, cancelled once it is not.
  // Waits for a settled status, so the empty placeholder state cannot cancel a
  // reminder a trial still needs. A null state once settled is a failed read
  // (offline, store unavailable), not a confirmed absence of a trial, so it
  // leaves the reminder alone too; an identity reset is followed by a real read.
  // The language is a dependency so a scheduled reminder is rewritten in the
  // new one.
  const locale = settings.locale;
  useEffect(() => {
    if (!isStatusKnown || !customerState) return;
    void syncTrialReminder(customerState).catch((error: unknown) =>
      reportError(error, { scope: 'trial_reminder' }),
    );
  }, [customerState, isStatusKnown, locale]);

  useEffect(() => {
    // In the commit that changes the user, the state is still the previous one's.
    if (statusUserId !== appUserId) return;
    void noteLifetimeUpgrade(appUserId, customerState).catch(reportError);
  }, [appUserId, customerState, statusUserId]);

  // Mirror Pro state onto the PostHog person profile and super-properties, so
  // "is this user Pro" is answerable both per-user and per-event.
  //
  // Three things this effect has to get right:
  //
  //  * It reads the raw `isPro`, never `effectiveIsPro` — the __DEV__ override
  //    exists to exercise gated UI locally and must never reach analytics.
  //  * It waits out `isLoading`. Pro starts false and resolves asynchronously,
  //    so writing eagerly would downgrade every returning subscriber to free for
  //    the first few hundred ms of each launch, and PostHog would keep the last
  //    write of whichever race won.
  //  * It compares a signature rather than the state object. `refreshStatus`
  //    runs on every foreground and hands back a fresh object each time, so
  //    without this the app would rewrite an identical profile on every resume.
  //    The signature is scoped to the identity it was written for, so a change
  //    of appUserId re-sends rather than reading as already-sent.
  const proProfileSignatureRef = useRef<string | null>(null);
  useEffect(() => {
    if (isLoading || !appUserId) return;

    const profile = buildProAnalyticsProfile({ isPro, ...customerState });
    const signature = `${appUserId}:${profile.signature}`;
    if (signature === proProfileSignatureRef.current) return;
    proProfileSignatureRef.current = signature;
    let cancelled = false;
    let completed = false;

    void (async () => {
      // Person updates are attributed to whoever is identified at the time, and
      // effects in this provider run *before* the AppContext effect that calls
      // identify (React commits children first). Identifying here is a cheap
      // no-op once it has already happened, and removes that ordering hazard.
      await identifyUser(appUserId);
      if (cancelled) return;
      void syncRevenueCatAnalyticsIdentifiers();
      const profileWritten = await setUserProperties(profile.userProperties, appUserId);
      if (cancelled) return;
      const contextWritten = await setSuperProperties(profile.superProperties, appUserId);
      completed = profileWritten && contextWritten;
      if ((!profileWritten || !contextWritten) && proProfileSignatureRef.current === signature) {
        proProfileSignatureRef.current = null;
      }
    })().catch((error: unknown) => {
      // Nothing awaits this, so an SDK throw would surface as a global
      // unhandled rejection rather than a scoped report. Drop the signature
      // too: a failed write must not be remembered as sent, or the profile
      // stays wrong until the user's Pro state happens to change again.
      if (proProfileSignatureRef.current === signature) proProfileSignatureRef.current = null;
      reportError(error, { scope: 'analytics_pro_profile' });
    });
    return () => {
      cancelled = true;
      if (!completed && proProfileSignatureRef.current === signature) {
        proProfileSignatureRef.current = null;
      }
    };
  }, [appUserId, customerState, isLoading, isPro]);

  const purchasePackage = useCallback(
    async (
      packageIdentifier: string,
      offeringIdentifier?: string,
      expectedPackage?: RevenueCatPurchaseExpectation,
    ): Promise<RevenueCatActionResult> => {
      // From the offering on screen, so the price paid is the price shown.
      const result = await purchaseRevenueCatPackage(
        packageIdentifier,
        offeringIdentifier ?? offering?.identifier,
        { exactOffering: offeringIdentifier !== undefined, expectedPackage },
      );

      if (result.customerState) {
        applyCustomerState(result.customerState);
      }

      if (result.status === 'pending') {
        void noteLifetimeUpgradePending(appUserId).catch(reportError);
        void refreshStatus();
      }

      return result;
    },
    [appUserId, applyCustomerState, offering?.identifier, refreshStatus],
  );

  const restorePurchases = useCallback(async (): Promise<RevenueCatActionResult> => {
    const result = await restoreRevenueCatPurchases();

    if (result.customerState) {
      void noteLifetimeUpgrade(appUserId, result.customerState, { restored: true }).catch(
        reportError,
      );
      applyCustomerState(result.customerState);
    }

    // The SDK response already contains the restored CustomerInfo. A second
    // cached read is unnecessary and can overwrite the successful restore.
    return result;
  }, [appUserId, applyCustomerState]);

  const effectiveIsPro = __DEV__ && devProOverride !== null ? devProOverride : isPro || accountPro;
  const value = useMemo<ProContextValue>(
    () => ({
      isPro: effectiveIsPro,
      isStorePro: isPro,
      isAccountPro: accountPro && !isPro,
      isLoading,
      isStatusKnown,
      customerState,
      offering,
      purchasePackage,
      restorePurchases,
      refresh,
      devProOverride,
      setDevProOverride,
    }),
    [
      effectiveIsPro,
      isPro,
      accountPro,
      isLoading,
      isStatusKnown,
      customerState,
      offering,
      purchasePackage,
      refresh,
      restorePurchases,
      devProOverride,
      setDevProOverride,
    ],
  );

  return (
    <ProContext.Provider value={value}>
      <ProStatusContext.Provider value={effectiveIsPro}>
        <ProStatusKnownContext.Provider value={isStatusKnown}>
          {children}
        </ProStatusKnownContext.Provider>
      </ProStatusContext.Provider>
    </ProContext.Provider>
  );
}

/** Whether the user is Pro, without re-rendering when anything else about Pro changes. */
export function useIsPro() {
  const isPro = useContext(ProStatusContext);
  if (isPro === null) {
    throw new Error('useIsPro must be used within ProProvider');
  }
  return isPro;
}

/**
 * Whether `useIsPro()` is a settled answer for this install, without
 * re-rendering for anything else about Pro. Until then it is a `false`
 * placeholder: wait for this before doing anything a Pro user would lose.
 */
export function useIsProStatusKnown() {
  const isKnown = useContext(ProStatusKnownContext);
  if (isKnown === null) {
    throw new Error('useIsProStatusKnown must be used within ProProvider');
  }
  return isKnown;
}

export function usePro() {
  const context = useContext(ProContext);
  if (!context) {
    throw new Error('usePro must be used within ProProvider');
  }
  return context;
}

export function usePackagesByType(offering: RevenueCatOffering | null) {
  return useMemo(() => {
    if (!offering) return { monthly: null, annual: null, lifetime: null };

    const findPackage = (type: string): RevenueCatPackage | null =>
      offering.packages.find((p) => p.packageType.toUpperCase() === type) ?? null;

    return {
      monthly: findPackage('MONTHLY'),
      annual: findPackage('ANNUAL'),
      lifetime: findPackage('LIFETIME'),
    };
  }, [offering]);
}
