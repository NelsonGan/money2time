/**
 * Native notification service using expo-notifications.
 *
 * Handles permission requests, scheduled notifications (daily check-in, weekly
 * and monthly review, card bill reminders), immediate notifications (recurring transaction alerts),
 * and routing a notification tap back into the app.
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import type { LiveEarningsSchedule, NotificationPreferences, WeekStartsOn } from '~/types';

import {
  BILL_DUE_ID_PREFIX,
  billDueLedgerPrefix,
  billDueReminderId,
  type BillDueReminderRequest,
  DAILY_CHECKIN_ID,
  EAS_PROJECT_ID,
  isTransientNotificationServiceError,
  LEGACY_WEEKLY_SUMMARY_ID,
  LIVE_EARNINGS_START_IDS,
  liveEarningsStartId,
  liveEarningsStartUrl,
  MONTHLY_REVIEW_ID,
  monthlyReminderDay,
  onPushTokenChange,
  PUSH_TOPICS,
  reviewNotificationUrl,
  TRIAL_REMINDER_ID,
  WEEKLY_REVIEW_ID,
} from './notifications.shared';

export * from './notifications.shared';

// Permission management

export async function requestPermissions(): Promise<'granted' | 'denied' | 'undetermined'> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return 'granted';

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted' ? 'granted' : status === 'denied' ? 'denied' : 'undetermined';
}

/**
 * The permission and whether the system prompt can still be shown: false once
 * iOS (or Android after repeated refusals) only lets Settings turn it on.
 */
export async function getPermissionState(): Promise<{
  status: 'granted' | 'denied' | 'undetermined';
  canAskAgain: boolean;
}> {
  const { status, canAskAgain } = await Notifications.getPermissionsAsync();
  return {
    status: status === 'granted' ? 'granted' : status === 'denied' ? 'denied' : 'undetermined',
    canAskAgain,
  };
}

export async function getPermissionStatus(): Promise<'granted' | 'denied' | 'undetermined'> {
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted' ? 'granted' : status === 'denied' ? 'denied' : 'undetermined';
}

// Foreground handler — show recurring transaction notifications in-app

export function initNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });

  // Android notification channel
  if (Platform.OS === 'android') {
    void Notifications.setNotificationChannelAsync('default', {
      name: I18n.t('notifications.channel_name'),
      // expo-notifications 58's build output (`export var X = /*#__PURE__*/ …`)
      // hides the enum from eslint-plugin-import; it is exported at runtime.
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.DEFAULT,
    });
    void ensurePushChannels().catch(() => undefined);
  }
}

// Push notifications (sent by the notifications Worker through Expo)

/**
 * Makes the Android channel each kind of push comes in on (PUSH_TOPICS; a
 * no-op elsewhere), named in the app's language.
 */
export async function ensurePushChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Promise.all(
    PUSH_TOPICS.map((topic) =>
      Notifications.setNotificationChannelAsync(topic.id, {
        name: I18n.t(topic.channelNameKey),
        importance:
          topic.importance === 'high'
            ? // eslint-disable-next-line import/namespace -- see initNotificationHandler
              Notifications.AndroidImportance.HIGH
            : // eslint-disable-next-line import/namespace -- see initNotificationHandler
              Notifications.AndroidImportance.DEFAULT,
      }),
    ),
  );
}

/** This install's Expo push token, or null when the build cannot get one. */
export async function getExpoPushToken(): Promise<string | null> {
  const { data } = await Notifications.getExpoPushTokenAsync({ projectId: EAS_PROJECT_ID });
  return typeof data === 'string' && data ? data : null;
}

/** Calls `onChange` when the OS gives the app a different push token. */
export function subscribePushTokenChanges(onChange: () => void): () => void {
  const changed = onPushTokenChange(onChange);
  const subscription = Notifications.addPushTokenListener(({ data }) =>
    changed(typeof data === 'string' ? data : JSON.stringify(data)),
  );
  return () => subscription.remove();
}

// Notification taps

/** Pulls the deep link out of a notification payload, if it carries one. */
function urlFromResponse(response: Notifications.NotificationResponse | null): string | null {
  const data = response?.notification.request.content.data;
  const url = data && typeof data === 'object' ? (data as Record<string, unknown>).url : null;
  return typeof url === 'string' && url.length > 0 ? url : null;
}

/**
 * Routes notification taps to `onDeepLink`.
 *
 * expo-notifications does not surface taps through `Linking`, so the payload's
 * `url` has to be replayed by hand. `getLastNotificationResponseAsync` covers
 * the cold-start case (the app was launched *by* the tap, before any listener
 * could exist).
 *
 * That call keeps returning the same response for the rest of the process, and
 * the app re-subscribes whenever `isLoading` flips (a backup restore, an
 * import, a mode switch). Without a guard, each of those would replay the tap
 * and yank the user back to the review page, resetting the stack under any
 * editor they had open. So every handled response is recorded here, from both
 * paths, and never acted on twice.
 */
let handledResponseKey: string | null = null;

/**
 * Identifies one *delivery*, not one notification. The review reminders reuse a
 * fixed identifier every week/month, so the delivery time has to be part of the
 * key or tapping this week's reminder would be mistaken for last week's.
 */
function responseKey(response: Notifications.NotificationResponse): string {
  return `${response.notification.request.identifier}:${response.notification.date}`;
}

export function subscribeNotificationResponses(onDeepLink: (url: string) => void): () => void {
  const handle = (response: Notifications.NotificationResponse) => {
    const url = urlFromResponse(response);
    if (!url) return;
    const key = responseKey(response);
    if (
      response.notification.request.identifier === TRIAL_REMINDER_ID &&
      key !== handledResponseKey
    ) {
      void trackEvent(AnalyticsEvents.PRO_TRIAL_REMINDER, { outcome: 'opened' });
    }
    handledResponseKey = key;
    onDeepLink(url);
  };
  const subscription = Notifications.addNotificationResponseReceivedListener(handle);

  void Notifications.getLastNotificationResponseAsync().then((response) => {
    if (response && responseKey(response) !== handledResponseKey) handle(response);
  });

  return () => subscription.remove();
}

/**
 * `scheduleNotificationAsync` / `cancelScheduledNotificationAsync` with the
 * transient iOS daemon failure swallowed (see
 * `isTransientNotificationServiceError`). Everything else still throws.
 *
 * Cancels go through the same wrapper as schedules on purpose: the very first
 * daemon call `syncScheduledNotifications` makes is a cancel (clearing the
 * legacy weekly-summary identifier), so when the XPC connection is already
 * dead that is the call that fails, before any schedule is even attempted.
 * Trial reminders and `cancelLiveEarningsStart` call Expo directly because
 * their callers need to know when a write fails.
 */
async function scheduleNotification(
  request: Parameters<typeof Notifications.scheduleNotificationAsync>[0],
): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync(request);
  } catch (error) {
    if (!isTransientNotificationServiceError(error)) throw error;
  }
}

async function cancelNotification(identifier: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  } catch (error) {
    if (!isTransientNotificationServiceError(error)) throw error;
  }
}

// Daily check-in

export async function scheduleDailyCheckin(hour: number, minute: number): Promise<void> {
  await cancelDailyCheckin();
  await scheduleNotification({
    identifier: DAILY_CHECKIN_ID,
    content: {
      title: I18n.t('notifications.content.daily_title'),
      body: I18n.t('notifications.content.daily_body'),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function cancelDailyCheckin(): Promise<void> {
  await cancelNotification(DAILY_CHECKIN_ID);
}

// Weekly review

/**
 * `settings.weekStartsOn` is 0=Sunday..6=Saturday (the `Date.getDay()`
 * convention); expo's weekday is 1=Sunday..7=Saturday.
 */
function toExpoWeekday(weekStartsOn: WeekStartsOn): number {
  return weekStartsOn + 1;
}

/**
 * Fires on the first day of the user's week, so the week it recaps has just
 * finished. Only the time of day is user-configurable.
 */
export async function scheduleWeeklyReview(
  weekStartsOn: WeekStartsOn,
  hour: number,
  minute: number,
): Promise<void> {
  await cancelWeeklyReview();
  await scheduleNotification({
    identifier: WEEKLY_REVIEW_ID,
    content: {
      title: I18n.t('notifications.content.weekly_review_title'),
      body: I18n.t('notifications.content.weekly_review_body'),
      data: { url: reviewNotificationUrl('week') },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: toExpoWeekday(weekStartsOn),
      hour,
      minute,
    },
  });
}

export async function cancelWeeklyReview(): Promise<void> {
  await cancelNotification(WEEKLY_REVIEW_ID);
}

// Monthly review

/**
 * Fires on the first day of the user's financial month (`firstDayOfMonth`),
 * put through `monthlyReminderDay` so it names a day that exists in every
 * month: the setting goes up to 31, and expo-notifications validates a MONTHLY
 * trigger's day against the current calendar month, so scheduling day 31 in
 * September threw and left the reminder unscheduled (Sentry MONEY2TIME-3P).
 *
 * This is the month cycle's DEFAULT day, deliberately: an OS monthly trigger is
 * scheduled once and repeats on a fixed day, so it cannot follow a month the
 * user pinned to a different start (see `MonthCycle` in utils/financialMonth).
 * Honouring those would mean a one-shot trigger re-armed on every foreground,
 * which silently stops firing for anyone who does not open the app. A reminder
 * a day or two off for the handful of customized months is the better trade.
 */
export async function scheduleMonthlyReview(
  firstDayOfMonth: number,
  hour: number,
  minute: number,
): Promise<void> {
  await cancelMonthlyReview();
  await scheduleNotification({
    identifier: MONTHLY_REVIEW_ID,
    content: {
      title: I18n.t('notifications.content.monthly_review_title'),
      body: I18n.t('notifications.content.monthly_review_body'),
      data: { url: reviewNotificationUrl('month') },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.MONTHLY,
      day: monthlyReminderDay(firstDayOfMonth),
      hour,
      minute,
    },
  });
}

export async function cancelMonthlyReview(): Promise<void> {
  await cancelNotification(MONTHLY_REVIEW_ID);
}

// Recurring transaction — immediate notification

export async function fireRecurringTransactionNotification(
  ruleName: string,
  amount: string,
  hours?: string,
): Promise<void> {
  const status = await getPermissionStatus();
  if (status !== 'granted') return;

  const body = hours
    ? I18n.t('notifications.content.recurring_body_with_hours', { hours })
    : I18n.t('notifications.content.recurring_body');

  await scheduleNotification({
    content: {
      title: I18n.t('notifications.content.recurring_title', { name: ruleName, amount }),
      body,
    },
    trigger: null, // immediate
  });
}

// Sync all scheduled notifications from prefs

export interface SyncNotificationOptions {
  /** First day of the user's week, driving when the weekly review fires. */
  weekStartsOn: WeekStartsOn;
  /** First day of the user's financial month, driving the monthly review. */
  firstDayOfMonth: number;
}

export async function syncScheduledNotifications(
  prefs: NotificationPreferences,
  options: SyncNotificationOptions,
): Promise<void> {
  const status = await getPermissionStatus();
  if (status !== 'granted') {
    return;
  }

  // The weekly review replaced an older "weekly summary" reminder. Cancelling
  // its identifier unconditionally clears any still-scheduled leftover.
  await cancelNotification(LEGACY_WEEKLY_SUMMARY_ID);

  if (prefs.dailyCheckin.enabled) {
    await scheduleDailyCheckin(prefs.dailyCheckin.hour, prefs.dailyCheckin.minute);
  } else {
    await cancelDailyCheckin();
  }

  if (prefs.weeklyReview.enabled) {
    await scheduleWeeklyReview(
      options.weekStartsOn,
      prefs.weeklyReview.hour,
      prefs.weeklyReview.minute,
    );
  } else {
    await cancelWeeklyReview();
  }

  if (prefs.monthlyReview.enabled) {
    await scheduleMonthlyReview(
      options.firstDayOfMonth,
      prefs.monthlyReview.hour,
      prefs.monthlyReview.minute,
    );
  } else {
    await cancelMonthlyReview();
  }

  // Deliberately NOT the live-earnings auto-start. That one has two possible
  // mechanisms - a push-to-start the server sends, or this notification - and
  // only one may be armed at a time, so `syncLiveEarningsAutoStart` owns both
  // halves of the decision. It runs from the app-lifetime live-earnings hook,
  // which sees every change to the schedule that this function does.
}

// Live-earnings auto-start reminder

/**
 * Schedules one weekly notification per selected day - the **fallback** way to
 * start a shift.
 *
 * `Activity.request()` is foreground-only, so this is as far as an app alone
 * can go: at the chosen time a notification fires and tapping it opens the app
 * and starts the clock. On iOS 17.2 and later the Worker raises the card by
 * itself through a push-to-start token and there is nothing to tap, which is
 * what `pushStartArmed` says - and then this cancels rather than schedules,
 * because a reminder to start a card that is already on the Lock Screen is
 * just noise.
 *
 * Called only from `syncLiveEarningsAutoStart`, which is what decides between
 * the two.
 */
export async function scheduleLiveEarningsStart(
  schedule: LiveEarningsSchedule,
  options: { pushStartArmed: boolean },
): Promise<void> {
  // Android has no Live Activities, so a reminder there would open a screen
  // that only explains the feature does not exist on this device - and there
  // is nothing to cancel either, since none was ever scheduled.
  if (Platform.OS !== 'ios') return;
  await cancelLiveEarningsStart();
  if (options.pushStartArmed || !schedule.enabled) return;

  for (const day of schedule.days) {
    await scheduleNotification({
      identifier: liveEarningsStartId(day),
      content: {
        title: I18n.t('notifications.content.live_earnings_title'),
        body: I18n.t('notifications.content.live_earnings_body'),
        data: { url: liveEarningsStartUrl(schedule.shiftHours) },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        // Expo counts weekdays 1..7 from Sunday; the app counts 0..6.
        weekday: day + 1,
        hour: schedule.hour,
        minute: schedule.minute,
      },
    });
  }
}

/**
 * Cancels all seven, not just the currently-selected days: a day the user has
 * just deselected is exactly the one whose notification has to go.
 */
export async function cancelLiveEarningsStart(): Promise<void> {
  for (const id of LIVE_EARNINGS_START_IDS) {
    // Deliberately NOT the swallowing `cancelNotification`. Every other
    // cancel in this file is one half of a re-runnable sync, so losing one
    // costs nothing. This one is the guard that keeps the reminder and
    // push-to-start from being armed at once, and on the push path
    // `syncLiveEarningsAutoStart` has already registered the schedule by the
    // time it gets here - so a cancel that quietly does nothing leaves the
    // user with a "start your shift" notification for a card the Worker has
    // already raised. That state is worth a report even though the next
    // foreground re-runs the sync and repairs it.
    await Notifications.cancelScheduledNotificationAsync(id);
  }
}

// Free-trial reminder

/**
 * Replace by identifier so a failed price or language update leaves the
 * previous reminder intact. iOS returns an interval for a DATE trigger, so
 * keep the intended fire time in the request for comparisons across launches.
 */
export async function scheduleTrialReminder(
  date: Date,
  content: { title: string; body: string; url: string },
): Promise<'unchanged' | 'scheduled' | 'missing'> {
  const remindAt = date.toISOString();
  const matches = async () =>
    (await Notifications.getAllScheduledNotificationsAsync()).some(
      (request) =>
        request.identifier === TRIAL_REMINDER_ID &&
        request.content.data?.remindAt === remindAt &&
        request.content.title === content.title &&
        request.content.body === content.body &&
        request.content.data.url === content.url,
    );
  // A failed preflight read must never prevent the write.
  if (await matches().catch(() => false)) return 'unchanged';
  await Notifications.scheduleNotificationAsync({
    identifier: TRIAL_REMINDER_ID,
    content: { title: content.title, body: content.body, data: { url: content.url, remindAt } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
  });
  return (await matches()) ? 'scheduled' : 'missing';
}

export async function cancelTrialReminder(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(TRIAL_REMINDER_ID);
}

// Credit card bill reminders

/**
 * Makes a ledger's scheduled card bill reminders exactly `reminders`:
 * schedules each one (a request under an identifier already scheduled replaces
 * it) and cancels the ledger's others, such as a card that was paid off,
 * deleted or lost its due date, a reminder day no longer chosen, or one under
 * the identifier used before reminder days could be chosen. Other ledgers'
 * reminders are left alone. Does not check permission: `syncBillDueReminders`
 * does.
 */
export async function scheduleBillDueReminders(
  ledgerId: string,
  reminders: readonly BillDueReminderRequest[],
): Promise<void> {
  const prefix = billDueLedgerPrefix(ledgerId);
  const wanted = new Set(
    reminders.map((reminder) =>
      billDueReminderId(ledgerId, reminder.accountId, reminder.daysBefore),
    ),
  );
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const request of scheduled) {
    if (request.identifier.startsWith(prefix) && !wanted.has(request.identifier)) {
      await cancelNotification(request.identifier);
    }
  }
  for (const reminder of reminders) {
    await scheduleNotification({
      identifier: billDueReminderId(ledgerId, reminder.accountId, reminder.daysBefore),
      content: { title: reminder.title, body: reminder.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminder.date },
    });
  }
}

/**
 * Cancels every ledger's card bill reminders, for the switch turned off: the
 * setting is the phone's, but each ledger schedules its own.
 */
export async function cancelBillDueReminders(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const request of scheduled) {
    if (request.identifier.startsWith(BILL_DUE_ID_PREFIX)) {
      await cancelNotification(request.identifier);
    }
  }
}

// Tax Relief reminders

/**
 * Replaces Tax Relief's scheduled reminders (every identifier with `prefix`)
 * with `reminders`. Permission is the caller's to check.
 */
export async function replaceTaxReminders(
  prefix: string,
  reminders: { id: string; date: Date; title: string; body: string; url: string }[],
): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((request) => request.identifier.startsWith(prefix))
      .map((request) => cancelNotification(request.identifier)),
  );
  // One that fails (its time just passed) never keeps the rest from scheduling.
  for (const reminder of reminders) {
    await scheduleNotification({
      identifier: reminder.id,
      content: { title: reminder.title, body: reminder.body, data: { url: reminder.url } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminder.date },
    }).catch(() => undefined);
  }
}

// Cancel everything

export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// Test notification (dev only)

export async function fireTestNotification(
  title: string,
  body: string,
  url?: string,
): Promise<void> {
  const status = await getPermissionStatus();
  if (status !== 'granted') return;

  await scheduleNotification({
    content: { title, body, ...(url ? { data: { url } } : {}) },
    trigger: null,
  });
}
