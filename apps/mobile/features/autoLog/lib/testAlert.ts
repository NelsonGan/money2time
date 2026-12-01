// The Android setup screen's test notification: which app's account it
// previews, and why a test failed. Pure; covered by
// __tests__/features/autoLog/testAlert.test.ts.

import type { Account, PaymentAlertPrefs, PaymentAlertSource } from '~/types';
import { extractNotificationAmounts } from '~/utils/notificationAmounts';

import { isPayableAccount } from './binding';
import type { CaptureInput } from './captureQueue';
import { normalizeAlertText } from './text';

/** Why a test failed, in the order the setup screen checks. Also the `reason` analytics sends. */
export type TestAlertFailure =
  /** Notification access is off, so nothing was posted. */
  | 'access_off'
  /** money2time's own notifications are off, so the test could not be posted. */
  | 'notifications_blocked'
  /** Posting the test threw. */
  | 'post_failed'
  /** The phone posted it but never handed it to the listener. */
  | 'not_received'
  /** The listener got it but nothing reached the app (no capture was queued). */
  | 'not_captured'
  /** It arrived, but no chosen app pays from an account the app can log into. */
  | 'no_account'
  /** It arrived with different words than were posted: the phone hid or rewrote its text. */
  | 'text_hidden'
  /** It arrived, but its amount could not be read (or reading it threw). */
  | 'read_failed';

/**
 * The app whose account the test previews: the first chosen app that pays
 * from an account that can still be logged into. The first chosen app alone
 * could point at an account archived or deleted since, and fail the test
 * while every other app is fine.
 */
export function testAlertSource(
  prefs: PaymentAlertPrefs,
  accounts: readonly Account[],
): PaymentAlertSource | null {
  const payable = new Set(accounts.filter(isPayableAccount).map((account) => account.id));
  return (
    Object.values(prefs.sources).find(
      (source) =>
        source.channel === 'android_notification' &&
        source.enabled &&
        source.accountId !== null &&
        payable.has(source.accountId),
    ) ?? null
  );
}

/**
 * What the test that came back looked like, without its text: whether the
 * body is the one posted, how many amounts everything that arrived holds, and
 * how many fields came beside the body. Sent with a failed test, so a phone
 * that hides or adds to notification text shows up in analytics.
 */
export function testAlertDiagnostics(
  capture: Pick<CaptureInput, 'body' | 'extra'>,
  expectedBody: string | null,
  currency: string,
): { textMatches?: boolean; amountCount: number; extraCount: number } {
  const text = normalizeAlertText([capture.body, ...capture.extra]).text;
  return {
    ...(expectedBody === null
      ? {}
      : {
          textMatches:
            normalizeAlertText([capture.body]).text === normalizeAlertText([expectedBody]).text,
        }),
    amountCount: extractNotificationAmounts(text, currency).length,
    extraCount: capture.extra.length,
  };
}

/** What a test result that came back says, or null when it passed. */
export function testResultFailure(result: {
  amount: number | null;
  accountId: string | null;
  scanFailed?: boolean;
  textMatches?: boolean;
}): TestAlertFailure | null {
  if (result.scanFailed) return 'read_failed';
  if (result.amount === null) return result.textMatches === false ? 'text_hidden' : 'read_failed';
  if (result.accountId === null) return 'no_account';
  return null;
}

/**
 * Why a posted test never came back. The listener records when the system
 * handed it the test, so "never delivered" (the OEM blocks the listener while
 * it still looks connected) is told apart from "delivered, not queued".
 */
export function missingTestFailure(
  postedAt: number,
  state: { granted: boolean; testSeenAt: number },
): TestAlertFailure {
  if (!state.granted) return 'access_off';
  return state.testSeenAt >= postedAt ? 'not_captured' : 'not_received';
}

/**
 * Failures the listener's reconnect can fix, so it runs before the user tries
 * again: only a test the system never delivered. One the listener did receive
 * (`not_captured`) proves the binding works, and toggling it would only cut
 * off real notifications while it rebinds.
 */
export function failureNeedsReconnect(failure: TestAlertFailure): boolean {
  return failure === 'not_received';
}

/** Failures after which the test may still arrive late, and should still pass when it does. */
export function failureMayResolveLate(failure: TestAlertFailure): boolean {
  return failure === 'not_received' || failure === 'not_captured';
}

/**
 * OPPO's ColorOS (also on realme and OnePlus phones) stops background apps
 * from starting, which keeps the system from binding the listener, unless
 * Allow background activity and Allow auto launch are on.
 */
export function isColorOsManufacturer(manufacturer: string | null | undefined): boolean {
  return /^(oppo|realme|oneplus)$/i.test((manufacturer ?? '').trim());
}
