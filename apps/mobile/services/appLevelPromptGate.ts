import { AppState, Keyboard } from 'react-native';

import { isAnyPromptVisible } from '~/services/globalPromptCoordinator';
import { isAnyOverlayOpen, OVERLAY_CLOSE_SETTLE_MS } from '~/services/overlayPresence';

let lastDeepLinkAt = Number.NEGATIVE_INFINITY;

/**
 * Called as a deep link (a widget, Back Tap, a notification) starts to
 * navigate, and again as each later hop lands (the reset, a Back Tap's add
 * action): what it opens reaches the hosts' `allowed`, or reports itself,
 * only a render or two later, so for a moment after each hop the screen does
 * not count as free.
 */
export function noteDeepLinkNavigation(now = Date.now()): void {
  lastDeepLinkAt = now;
}

/**
 * Whether an app-level prompt that pushes a route by itself (the periodic and
 * auto-log limit paywalls) may do so now. Its host's `allowed` already holds
 * it behind the lock, a modal route and the other prompts; this covers what
 * happens over the Main shell without changing the route: the + sheet, the
 * receipt camera and voice capture that a Back Tap or the + button opens
 * there, pickers, sheets and system sheets (`services/overlayPresence`), and
 * the keyboard in a screen inside Main. Check it when the host's timer fires
 * and again just before the push, since the user can open one while the
 * prompt reads storage.
 */
export function isScreenFreeForAppLevelPrompt(now = Date.now()): boolean {
  const sinceDeepLink = now - lastDeepLinkAt;
  return (
    AppState.currentState === 'active' &&
    // A clock moved back since the link counts as long ago, so the paywall is
    // not held until the clock catches up.
    (sinceDeepLink < 0 || sinceDeepLink >= OVERLAY_CLOSE_SETTLE_MS) &&
    !isAnyPromptVisible() &&
    !isAnyOverlayOpen() &&
    !Keyboard.isVisible()
  );
}

/** Test-only. */
export function resetAppLevelPromptGate(): void {
  lastDeepLinkAt = Number.NEGATIVE_INFINITY;
}
