import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Keyboard } from 'react-native';

import { useApp } from '~/context/AppContext';
import { usePro } from '~/context/ProContext';
import { isScreenFreeForAppLevelPrompt } from '~/services/appLevelPromptGate';
import { reportError } from '~/services/errorReporting';
import { subscribePromptChanges } from '~/services/globalPromptCoordinator';
import { subscribeOverlayClosed } from '~/services/overlayPresence';
import { requestOpenLifetimeSale } from '~/services/paywallNavigation';

import { useLifetimeSale } from '../hooks/useLifetimeSale';
import { isLifetimeSaleOpen, LIFETIME_SALE_PROMPT_SOURCE } from '../lib/lifetimeSale';
import {
  hasLifetimeSaleBeenShown,
  loadLifetimeSaleResult,
  markLifetimeSaleShown,
} from '../lifetimeSale';

/** Lets the first screen settle, and comes before `PaywallRepromptHost`'s 2.5 s. */
const OPEN_DELAY_MS = 2000;
/** After a load that failed (offline), which retries discovery in the background. */
const FAILED_LOAD_RETRY_MS = 30_000;

/**
 * Discovers active remote Lifetime sales from RevenueCat on launch and every
 * foreground — even while a paywall or modal is open so sale targeting never
 * goes stale — and opens a newly discovered sale once for eligible free
 * members when the screen is free. `allowed` gates only automatic presentation,
 * matching `PaywallRepromptHost`. Renders nothing.
 */
export function LifetimeSaleHost({ allowed }: { allowed: boolean }) {
  const { settings } = useApp();
  const appUserId = settings.appUserId ?? null;
  const firstAppOpen = settings.firstAppOpen ?? null;
  const { isPro } = usePro();
  const { eligible, activeOffer } = useLifetimeSale();

  // Discovery runs whenever the member is eligible, independent of modal gates.
  const [discoveryAttempt, setDiscoveryAttempt] = useState(0);
  const discoveryRunningRef = useRef(false);
  const discoveryMissedRef = useRef(false);
  const refreshDiscovery = useCallback(() => setDiscoveryAttempt((n) => n + 1), []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshDiscovery();
    });
    return () => subscription.remove();
  }, [refreshDiscovery]);

  useEffect(() => {
    if (!eligible) return undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let ended = false;
    if (discoveryRunningRef.current) {
      discoveryMissedRef.current = true;
      return undefined;
    }
    discoveryRunningRef.current = true;
    void loadLifetimeSaleResult(appUserId, firstAppOpen)
      .then((result) => {
        if (!ended && result.status === 'failed') {
          retryTimer = setTimeout(refreshDiscovery, FAILED_LOAD_RETRY_MS);
        }
      })
      .catch((error: unknown) => {
        reportError(error);
        if (!ended) retryTimer = setTimeout(refreshDiscovery, FAILED_LOAD_RETRY_MS);
      })
      .finally(() => {
        discoveryRunningRef.current = false;
        if (discoveryMissedRef.current) {
          discoveryMissedRef.current = false;
          refreshDiscovery();
        }
      });
    return () => {
      ended = true;
      clearTimeout(retryTimer);
    };
  }, [eligible, appUserId, firstAppOpen, discoveryAttempt, refreshDiscovery]);

  // Automatic presentation stays gated on `allowed`, free status, and a clear screen.
  const canPresent = allowed && eligible && !isPro && activeOffer !== null;
  const canPresentRef = useRef(canPresent);
  canPresentRef.current = canPresent;
  const blockedRef = useRef(false);
  const [presentAttempt, setPresentAttempt] = useState(0);
  const retryPresent = useCallback(() => setPresentAttempt((n) => n + 1), []);

  useEffect(() => subscribePromptChanges(retryPresent), [retryPresent]);
  useEffect(() => {
    const retryIfBlocked = () => {
      if (blockedRef.current) retryPresent();
    };
    const stopOverlays = subscribeOverlayClosed(retryIfBlocked);
    const keyboard = Keyboard.addListener('keyboardDidHide', retryIfBlocked);
    return () => {
      stopOverlays();
      keyboard.remove();
    };
  }, [retryPresent]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && blockedRef.current) retryPresent();
    });
    return () => subscription.remove();
  }, [retryPresent]);

  useEffect(() => {
    if (!canPresent || !activeOffer) return undefined;
    let ended = false;
    blockedRef.current = false;
    const timer = setTimeout(() => {
      void (async () => {
        if (ended || !canPresentRef.current) return;
        if (!isLifetimeSaleOpen(activeOffer.sale, new Date())) return;
        if (await hasLifetimeSaleBeenShown(activeOffer.sale)) return;
        if (ended || !canPresentRef.current) return;
        if (
          !isScreenFreeForAppLevelPrompt() ||
          !requestOpenLifetimeSale(LIFETIME_SALE_PROMPT_SOURCE)
        ) {
          blockedRef.current = true;
          return;
        }
        await markLifetimeSaleShown(activeOffer.sale);
      })().catch(reportError);
    }, OPEN_DELAY_MS);
    return () => {
      ended = true;
      clearTimeout(timer);
    };
  }, [canPresent, activeOffer, presentAttempt]);

  return null;
}
