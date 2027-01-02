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
  getLifetimeSaleAvailability,
  hasLifetimeSaleBeenShown,
  loadLifetimeSaleOffer,
  markLifetimeSaleShown,
} from '../lifetimeSale';

/** Lets the first screen settle, and comes before `PaywallRepromptHost`'s 2.5 s. */
const OPEN_DELAY_MS = 2000;
/** After a load that failed (offline), which says nothing about the sale. */
const FAILED_LOAD_RETRY_MS = 30_000;

/**
 * Checks RevenueCat for active remote Lifetime sales on launch and every
 * foreground (so sales added, edited or removed remotely take effect without
 * an app update), and opens a new sale once for eligible free members. When
 * another prompt is up, or the member is already doing something, it waits for
 * the next free moment: that prompt, a sheet or the keyboard closing. `allowed`
 * is the same gate as `PaywallRepromptHost`'s. Renders nothing.
 */
export function LifetimeSaleHost({ allowed }: { allowed: boolean }) {
  const { settings } = useApp();
  const appUserId = settings.appUserId ?? null;
  const firstAppOpen = settings.firstAppOpen ?? null;
  const { isPro } = usePro();
  const { eligible } = useLifetimeSale();
  const ready = allowed && eligible;
  const readyRef = useRef(ready);
  readyRef.current = ready;
  const isProRef = useRef(isPro);
  isProRef.current = isPro;
  const runningRef = useRef(false);
  /** The sale was due but the screen was not free. */
  const blockedRef = useRef(false);
  /** A retry came while a load was running. */
  const missedRef = useRef(false);
  const [attempt, setAttempt] = useState(0);

  // Another prompt closing, or the app coming back, tries again.
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  useEffect(() => subscribePromptChanges(retry), [retry]);
  useEffect(() => {
    // These close all day long, so only a sale that is waiting listens.
    const retryIfBlocked = () => {
      if (blockedRef.current) retry();
    };
    const stopOverlays = subscribeOverlayClosed(retryIfBlocked);
    const keyboard = Keyboard.addListener('keyboardDidHide', retryIfBlocked);
    return () => {
      stopOverlays();
      keyboard.remove();
    };
  }, [retry]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') retry();
    });
    return () => subscription.remove();
  }, [retry]);

  useEffect(() => {
    if (!ready) return undefined;
    // A subscriber finds it where they would upgrade.
    const canOpen = () => readyRef.current && !isProRef.current && isScreenFreeForAppLevelPrompt();
    let failedLoadTimer: ReturnType<typeof setTimeout> | undefined;
    let openTimer: ReturnType<typeof setTimeout> | undefined;
    let resolveOpen: (() => void) | null = null;
    let ended = false;
    if (runningRef.current) {
      missedRef.current = true;
      return undefined;
    }
    runningRef.current = true;
    blockedRef.current = false;
    const openAt = Date.now() + OPEN_DELAY_MS;
    void (async () => {
      const offer = await loadLifetimeSaleOffer(appUserId, firstAppOpen);
      if (ended) return;
      if (!offer) {
        if (getLifetimeSaleAvailability(appUserId, firstAppOpen) === 'unknown') {
          failedLoadTimer = setTimeout(retry, FAILED_LOAD_RETRY_MS);
        }
        return;
      }
      if (isProRef.current || (await hasLifetimeSaleBeenShown(offer.sale))) return;
      const waitMs = Math.max(0, openAt - Date.now());
      if (waitMs > 0) {
        await new Promise<void>((resolve) => {
          resolveOpen = resolve;
          openTimer = setTimeout(() => {
            resolveOpen = null;
            resolve();
          }, waitMs);
        });
      }
      if (ended || !isLifetimeSaleOpen(offer.sale, new Date())) return;
      // Checked right before the push: the member can open something while
      // the price loads.
      if (!canOpen() || !requestOpenLifetimeSale(LIFETIME_SALE_PROMPT_SOURCE)) {
        blockedRef.current = true;
        return;
      }
      await markLifetimeSaleShown(offer.sale);
    })()
      .catch(reportError)
      .finally(() => {
        runningRef.current = false;
        if (missedRef.current) {
          missedRef.current = false;
          retry();
        }
      });
    return () => {
      ended = true;
      clearTimeout(openTimer);
      resolveOpen?.();
      clearTimeout(failedLoadTimer);
    };
  }, [ready, attempt, appUserId, firstAppOpen, retry]);

  return null;
}
