/**
 * Web / unsupported-platform fallback for notifications.
 *
 * All functions are safe no-ops so the rest of the app can import from
 * `~/services/notifications` without platform guards.
 */

import type { LiveEarningsSchedule, NotificationPreferences, WeekStartsOn } from '~/types';

import type { BillDueReminderRequest } from './notifications.shared';

export * from './notifications.shared';

export interface SyncNotificationOptions {
  weekStartsOn: WeekStartsOn;
  firstDayOfMonth: number;
}

export async function requestPermissions(): Promise<'granted' | 'denied' | 'undetermined'> {
  return 'denied';
}

export async function getPermissionState(): Promise<{
  status: 'granted' | 'denied' | 'undetermined';
  canAskAgain: boolean;
}> {
  return { status: 'denied', canAskAgain: false };
}

export async function getPermissionStatus(): Promise<'granted' | 'denied' | 'undetermined'> {
  return 'denied';
}

export function initNotificationHandler(): void {}

export async function ensurePushChannels(): Promise<void> {}

export async function getExpoPushToken(): Promise<string | null> {
  return null;
}

export function subscribePushTokenChanges(_onChange: () => void): () => void {
  return () => {};
}

export function subscribeNotificationResponses(_onDeepLink: (url: string) => void): () => void {
  return () => {};
}

export async function scheduleTrialReminder(
  _date: Date,
  _content: { title: string; body: string; url: string },
): Promise<'unchanged' | 'scheduled' | 'missing'> {
  return 'missing';
}

export async function cancelTrialReminder(): Promise<void> {}

export async function replaceTaxReminders(
  _prefix: string,
  _reminders: { id: string; date: Date; title: string; body: string; url: string }[],
): Promise<void> {}

export async function scheduleDailyCheckin(_hour: number, _minute: number): Promise<void> {}

export async function cancelDailyCheckin(): Promise<void> {}

export async function scheduleWeeklyReview(
  _weekStartsOn: WeekStartsOn,
  _hour: number,
  _minute: number,
): Promise<void> {}

export async function cancelWeeklyReview(): Promise<void> {}

export async function scheduleMonthlyReview(
  _firstDayOfMonth: number,
  _hour: number,
  _minute: number,
): Promise<void> {}

export async function cancelMonthlyReview(): Promise<void> {}

export async function fireRecurringTransactionNotification(
  _ruleName: string,
  _amount: string,
  _hours?: string,
): Promise<void> {}

export async function syncScheduledNotifications(
  _prefs: NotificationPreferences,
  _options: SyncNotificationOptions,
): Promise<void> {}

export async function scheduleLiveEarningsStart(
  _schedule: LiveEarningsSchedule,
  _options: { pushStartArmed: boolean },
): Promise<void> {}

export async function cancelLiveEarningsStart(): Promise<void> {}

export async function scheduleBillDueReminders(
  _ledgerId: string,
  _reminders: readonly BillDueReminderRequest[],
): Promise<void> {}

export async function cancelBillDueReminders(): Promise<void> {}

export async function cancelAllNotifications(): Promise<void> {}

export async function fireTestNotification(
  _title: string,
  _body: string,
  _url?: string,
): Promise<void> {}
