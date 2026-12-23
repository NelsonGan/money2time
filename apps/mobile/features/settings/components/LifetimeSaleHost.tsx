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
 * Finds out whether the store sells the Lifetime sale to an eligible member
 * (the Settings card waits for it), and opens the sale once, right after they
 * log an entry. It never opens with nothing to sell.
 * `allowed` is the same gate as `PaywallRepromptHost`'s. Renders nothing.
 */
export function LifetimeSaleHost({ allowed }: { allowed: boolean }) {
  const { settings } = useApp();
  const appUserId = settings.appUserId ?? null;
  const { eligible, active, availability } = useLifetimeSale({ reportExposure: true });
  // Both groups of the test load the price, so both are counted by the same rule.
  const ready = allowed && eligible;
  const readyRef = useRef(ready);
  readyRef.current = ready && active;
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
    if (!ready) return undefined;
    const prompts = active && hasPendingLifetimeSalePrompt();
    if (availability === 'available' && !prompts) return undefined;
    const canOpen = () => readyRef.current && isScreenFreeForAppLevelPrompt();
    const timer = setTimeout(() => {
      if (runningRef.current) return;
      runningRef.current = true;
      void (async () => {
        const offer = await loadLifetimeSaleOffer(appUserId);
        // Not on sale here, or a failed load: a later moment tries again.
        if (!offer || !hasPendingLifetimeSalePrompt()) return;
        if (await hasLifetimeSaleBeenShown()) {
          clearPendingLifetimeSalePrompt();
          return;
        }
        // Checked right before the push: the member can open something while
        // the price loads. The next free moment tries again.
        if (!canOpen()) return;
        if (!requestOpenLifetimeSale(LIFETIME_SALE_PROMPT_SOURCE)) return;
        clearPendingLifetimeSalePrompt();
        await markLifetimeSaleShown();
      })()
        .catch(reportError)
        .finally(() => {
          runningRef.current = false;
        });
    }, PROMPT_DELAY_MS);
    return () => clearTimeout(timer);
    // `availability` is read, not watched: a failed load waits for the next
    // foreground or entry instead of looping.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, active, attempt, appUserId]);

  return null;
}
