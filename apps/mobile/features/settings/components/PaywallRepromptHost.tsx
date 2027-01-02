import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { useApp } from '~/context/AppContext';
import { usePro } from '~/context/ProContext';
import { isScreenFreeForAppLevelPrompt } from '~/services/appLevelPromptGate';
import { reportError } from '~/services/errorReporting';

import { useLifetimeSale } from '../hooks/useLifetimeSale';
import { promptPaywallIfDue } from '../paywallReprompt';

/**
 * How long the app must have been in front, with the gate open, before the
 * paywall is pushed. Longer than `AutoLogLimitPrompt`'s 1.5 s, so when both are
 * due the auto-log paywall goes first, closes this gate (the paywall is a
 * modal route) and restarts the clock.
 */
const PROMPT_DELAY_MS = 2500;

/**
 * Shows the paywall to a free member every three days (paywall source
 * `periodic`; see `features/settings/lib/paywallReprompt.ts`). An app-level
 * prompt like the announcements: `allowed` is false behind the biometric lock,
 * over a modal route, while another prompt shows and until the navigator is
 * ready. When the timer fires, and again right before the push, it also needs
 * `isScreenFreeForAppLevelPrompt`: no other prompt, sheet, picker, system sheet,
 * voice capture or keyboard up and no widget or Back Tap link still opening;
 * otherwise it waits for the next foreground. It waits for a confirmed Pro
 * status, so the `false` placeholder RevenueCat starts with can never show it
 * to a Pro member. It waits while the member has
 * the Lifetime sale, whose price this paywall would contradict. Renders nothing.
 */
export function PaywallRepromptHost({ allowed }: { allowed: boolean }) {
  const { settings } = useApp();
  const { isPro, isStatusKnown, customerState } = usePro();
  const onboardingCompleted = !!settings.onboardingCompleted;
  const hasRenewingSubscription = !!customerState?.hasRenewingSubscription;
  const sale = useLifetimeSale();
  const hasSale =
    sale.eligible && (sale.availability === 'available' || sale.availability === 'unknown');
  const ready =
    allowed &&
    !hasSale &&
    isStatusKnown &&
    !isPro &&
    !hasRenewingSubscription &&
    onboardingCompleted;
  const latest = useRef({ isPro, hasRenewingSubscription, isStatusKnown, onboardingCompleted });
  latest.current = { isPro, hasRenewingSubscription, isStatusKnown, onboardingCompleted };
  const runningRef = useRef(false);
  // Read when the push is about to happen, not when the timer was set: the
  // gate can close while the prompt reads storage (a widget link opening the
  // quick-add sheet), and the effect's cleanup cannot stop a check in flight.
  const readyRef = useRef(ready);
  readyRef.current = ready;

  useEffect(() => {
    if (!ready) return undefined;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const canOpen = () => readyRef.current && isScreenFreeForAppLevelPrompt();
    const check = () => {
      if (runningRef.current) return;
      runningRef.current = true;
      void promptPaywallIfDue(latest.current, Date.now(), canOpen)
        .catch(reportError)
        .finally(() => {
          runningRef.current = false;
        });
    };
    const schedule = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        if (canOpen()) check();
      }, PROMPT_DELAY_MS);
    };
    // Once when the gate opens (launch, a closed modal), then on every foreground.
    schedule();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') schedule();
      else if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    });
    return () => {
      subscription.remove();
      if (timer) clearTimeout(timer);
    };
  }, [ready]);

  return null;
}
