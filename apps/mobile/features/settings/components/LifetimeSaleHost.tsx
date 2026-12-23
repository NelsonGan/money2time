import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { isScreenFreeForAppLevelPrompt } from '~/services/appLevelPromptGate';
import { reportError } from '~/services/errorReporting';
import { subscribePromptChanges } from '~/services/globalPromptCoordinator';
import { requestOpenLifetimeSale } from '~/services/paywallNavigation';

import { useLifetimeSaleActive } from '../hooks/useLifetimeSale';
import { LIFETIME_SALE_PROMPT_SOURCE } from '../lib/lifetimeSale';
import {
  clearPendingLifetimeSalePrompt,
  hasLifetimeSaleBeenShown,
  hasPendingLifetimeSalePrompt,
  loadLifetimeSaleOffer,
  markLifetimeSaleShown,
  subscribeLifetimeSalePrompt,
} from '../lifetimeSale';

/** Lets the sheet that saved the entry finish closing. */
const PROMPT_DELAY_MS = 900;

/**
 * Opens the Lifetime sale once, after an eligible member logs an entry. The
 * price is loaded first, so the screen never opens with nothing to sell.
 * `allowed` is the same gate as `PaywallRepromptHost`'s. Renders nothing.
 */
export function LifetimeSaleHost({ allowed }: { allowed: boolean }) {
  const active = useLifetimeSaleActive({ reportExposure: true });
  const ready = allowed && active;
  const readyRef = useRef(ready);
  readyRef.current = ready;
  const runningRef = useRef(false);
  const [attempt, setAttempt] = useState(0);

  // Anything that could free the screen tries again.
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  useEffect(() => subscribeLifetimeSalePrompt(retry), [retry]);
  useEffect(() => subscribePromptChanges(retry), [retry]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') retry();
    });
    return () => subscription.remove();
  }, [retry]);

  useEffect(() => {
    if (!ready || !hasPendingLifetimeSalePrompt()) return undefined;
    const canOpen = () => readyRef.current && isScreenFreeForAppLevelPrompt();
    const timer = setTimeout(() => {
      if (runningRef.current || !canOpen()) return;
      runningRef.current = true;
      void (async () => {
        if (await hasLifetimeSaleBeenShown()) {
          clearPendingLifetimeSalePrompt();
          return;
        }
        // Not on sale here (yet): the next logged entry asks again.
        if (!(await loadLifetimeSaleOffer())) {
          clearPendingLifetimeSalePrompt();
          return;
        }
        // The screen can stop being free while the price loads.
        if (!canOpen()) return;
        clearPendingLifetimeSalePrompt();
        await markLifetimeSaleShown();
        requestOpenLifetimeSale(LIFETIME_SALE_PROMPT_SOURCE);
      })()
        .catch(reportError)
        .finally(() => {
          runningRef.current = false;
        });
    }, PROMPT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [ready, attempt]);

  return null;
}
