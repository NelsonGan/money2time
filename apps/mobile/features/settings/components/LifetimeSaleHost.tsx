import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { useApp } from '~/context/AppContext';
import { isScreenFreeForAppLevelPrompt } from '~/services/appLevelPromptGate';
import { reportError } from '~/services/errorReporting';
import { subscribePromptChanges } from '~/services/globalPromptCoordinator';
import { requestOpenLifetimeSale } from '~/services/paywallNavigation';

import { useLifetimeSale } from '../hooks/useLifetimeSale';
import { LIFETIME_SALE_PROMPT_SOURCE } from '../lib/lifetimeSale';
import {
  hasLifetimeSaleBeenShown,
  loadLifetimeSaleOffer,
  markLifetimeSaleShown,
} from '../lifetimeSale';

/** Lets the first screen settle, and comes before `PaywallRepromptHost`'s 2.5 s. */
const OPEN_DELAY_MS = 2000;

/**
 * Opens the Lifetime sale once, when an eligible member opens the app, and
 * finds out whether the store sells it to them (the Settings card waits for
 * that). It asks the store again on every foreground, so a sale stopped or
 * resumed in RevenueCat follows without an app update. When another prompt is
 * up, or the member is already doing something, it waits for the next free
 * moment. `allowed` is the same gate as `PaywallRepromptHost`'s. Renders nothing.
 */
export function LifetimeSaleHost({ allowed }: { allowed: boolean }) {
  const { settings } = useApp();
  const appUserId = settings.appUserId ?? null;
  const { eligible } = useLifetimeSale();
  const ready = allowed && eligible;
  const readyRef = useRef(ready);
  readyRef.current = ready;
  const runningRef = useRef(false);
  const [attempt, setAttempt] = useState(0);

  // Another prompt closing, or the app coming back, tries again.
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  useEffect(() => subscribePromptChanges(retry), [retry]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') retry();
    });
    return () => subscription.remove();
  }, [retry]);

  useEffect(() => {
    if (!ready) return undefined;
    const canOpen = () => readyRef.current && isScreenFreeForAppLevelPrompt();
    const timer = setTimeout(() => {
      if (runningRef.current) return;
      runningRef.current = true;
      void (async () => {
        const offer = await loadLifetimeSaleOffer(appUserId);
        if (!offer || (await hasLifetimeSaleBeenShown())) return;
        // Checked right before the push: the member can open something while
        // the price loads.
        if (!canOpen() || !requestOpenLifetimeSale(LIFETIME_SALE_PROMPT_SOURCE)) return;
        await markLifetimeSaleShown();
      })()
        .catch(reportError)
        .finally(() => {
          runningRef.current = false;
        });
    }, OPEN_DELAY_MS);
    return () => clearTimeout(timer);
  }, [ready, attempt, appUserId]);

  return null;
}
