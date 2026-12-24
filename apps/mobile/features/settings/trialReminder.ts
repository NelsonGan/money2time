import AsyncStorage from '@react-native-async-storage/async-storage';

import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import {
  cancelTrialReminder,
  getPermissionStatus,
  isTransientNotificationServiceError,
  PRO_MANAGEMENT_URL,
  scheduleTrialReminder,
} from '~/services/notifications';
import type { RevenueCatCustomerState } from '~/services/revenueCat';
import { formatWeekdayMonthDay } from '~/utils/formatters';

import {
  TRIAL_REMINDER_LEAD_DAYS,
  trialReminderDateForCustomer,
  withoutDoubledStop,
} from './lib/trialTimeline';

/**
 * Keeps the one reminder before a free trial's first charge in step with what
 * the store says. `ProProvider` calls it with every customer state it settles
 * on, so a trial that starts schedules it, and one the user cancels, converts
 * or loses cancels it, whichever phone or store screen made the change.
 */

/** The price the paywall showed for the trial's plan, kept for the reminder's copy. */
const TRIAL_PRICE_KEY = 'pro-trial-reminder-price';

interface StoredTrialPrice {
  productIdentifier: string;
  priceLabel: string;
}

/** Remember what the trial will cost, for the reminder that names it. */
export async function rememberTrialPrice(
  productIdentifier: string,
  priceLabel: string,
): Promise<void> {
  const value: StoredTrialPrice = { productIdentifier, priceLabel };
  await AsyncStorage.setItem(TRIAL_PRICE_KEY, JSON.stringify(value)).catch(() => undefined);
}

async function readTrialPrice(productIdentifier: string | null): Promise<string | null> {
  if (!productIdentifier) return null;
  try {
    const raw = await AsyncStorage.getItem(TRIAL_PRICE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<StoredTrialPrice>;
    return value.productIdentifier === productIdentifier && typeof value.priceLabel === 'string'
      ? value.priceLabel
      : null;
  } catch {
    return null;
  }
}

// Serialize the paywall and store callbacks. A newer state supersedes a
// pending retry, and its write must run after any write already in progress.
let pendingSync = Promise.resolve();
let revision = 0;
let latestTrial: RevenueCatCustomerState | null = null;
let cancelled = false;
let lastBlockedPermission: string | null = null;

/**
 * Forget what was scheduled, for a caller that cancelled every notification
 * (a full data reset), so the next sync schedules the reminder again.
 */
export function forgetScheduledTrialReminder(): void {
  revision += 1;
  latestTrial = null;
  cancelled = false;
  lastBlockedPermission = null;
}

/** Permission can take long enough for the store to have cancelled the trial. */
export async function refreshTrialReminder(): Promise<void> {
  if (latestTrial) await syncTrialReminder(latestTrial);
}

export function syncTrialReminder(
  state: RevenueCatCustomerState | null,
  now?: Date,
): Promise<void> {
  latestTrial = state?.periodType === 'trial' && state.hasRenewingSubscription ? state : null;
  const current = ++revision;
  const run = pendingSync.then(() => reconcile(state, current, now));
  pendingSync = run.catch(() => undefined);
  return run;
}

async function reconcile(
  state: RevenueCatCustomerState | null,
  current: number,
  now?: Date,
): Promise<void> {
  if (current !== revision) return;
  const remindAt = trialReminderDateForCustomer(state, now ?? new Date());
  if (!remindAt || !state?.expirationDate) {
    lastBlockedPermission = null;
    if (!cancelled) {
      await cancelTrialReminder();
      cancelled = true;
    }
    return;
  }
  cancelled = false;

  const price = await readTrialPrice(state.activeProductIdentifier);
  const date = formatWeekdayMonthDay(new Date(state.expirationDate));
  const content = {
    title: I18n.t('notifications.content.trial_ending_title', { count: TRIAL_REMINDER_LEAD_DAYS }),
    body: withoutDoubledStop(
      price
        ? I18n.t('notifications.content.trial_ending_body_price', { date, price })
        : I18n.t('notifications.content.trial_ending_body', { date }),
      date,
    ),
    url: PRO_MANAGEMENT_URL,
  };

  // Try once more while the app is still open. A later foreground always
  // checks the phone's queue again, including after a failed retry.
  for (const attempt of [1, 2]) {
    if (current !== revision || remindAt.getTime() <= (now?.getTime() ?? Date.now())) return;
    let missing = false;
    try {
      const permission = await getPermissionStatus();
      if (current !== revision) return;
      if (permission !== 'granted') {
        if (permission !== lastBlockedPermission) {
          void trackEvent(AnalyticsEvents.PRO_TRIAL_REMINDER, { outcome: 'blocked', permission });
          lastBlockedPermission = permission;
        }
        return;
      }
      lastBlockedPermission = null;
      const result = await scheduleTrialReminder(remindAt, content);
      if (result === 'unchanged' && attempt === 1) return;
      missing = result === 'missing';
      if (missing) throw new Error('Trial reminder missing from pending notifications');
      void trackEvent(AnalyticsEvents.PRO_TRIAL_REMINDER, { outcome: 'scheduled', attempt });
      return;
    } catch (error) {
      const reason = missing
        ? 'missing'
        : isTransientNotificationServiceError(error)
          ? 'transient'
          : 'error';
      void trackEvent(AnalyticsEvents.PRO_TRIAL_REMINDER, { outcome: 'failed', attempt, reason });
      if (attempt === 2 || reason === 'error') throw error;
      await new Promise<void>((resolve) => setTimeout(resolve, 500));
    }
  }
}
