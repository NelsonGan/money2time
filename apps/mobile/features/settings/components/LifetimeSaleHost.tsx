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
import { LIFETIME_SALE_PROMPT_SOURCE } from '../lib/lifetimeSale';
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
 * Opens the Lifetime sale once, when an eligible free member opens the app, and
 * finds out whether the store sells it to them (the Settings card and the
 * Lifetime upgrade wait for that). It asks the store again on every foreground,
 * so a sale stopped or resumed in RevenueCat follows without an app update. When another prompt is
 * up, or the member is already doing something, it waits for the next free
 * moment: that prompt, a sheet or the keyboard closing. `allowed` is the same gate as `PaywallRepromptHost`'s. Renders nothing.
 */
export function LifetimeSaleHost({ allowed }: { allowed: boolean }) {
  const { settings } = useApp();
  const appUserId = settings.appUserId ?? null;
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
    let ended = false;
    const timer = setTimeout(() => {
      if (runningRef.current) {
        missedRef.current = true;
        return;
      }
      runningRef.current = true;
      blockedRef.current = false;
      void (async () => {
        const offer = await loadLifetimeSaleOffer(appUserId);
        if (!offer) {
          if (!ended && getLifetimeSaleAvailability(appUserId) === 'unknown') {
            failedLoadTimer = setTimeout(retry, FAILED_LOAD_RETRY_MS);
          }
          return;
        }
        if (isProRef.current || (await hasLifetimeSaleBeenShown(offer.sale))) return;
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
    }, OPEN_DELAY_MS);
    return () => {
      ended = true;
      clearTimeout(timer);
      clearTimeout(failedLoadTimer);
    };
  }, [ready, attempt, appUserId, retry]);

  return null;
}
