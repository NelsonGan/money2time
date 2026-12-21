import {
  DEFAULT_LIVE_EARNINGS_SCHEDULE,
  normalizeLiveEarningsSchedule,
} from '~/features/widgets/lib/liveEarningsSchedule';
import type {
  BillDueCardPref,
  BillDueDaysBefore,
  BillDueSchedule,
  NotificationPreferences,
  Weekday,
} from '~/types';

/**
 * The card bill reminders on offer, in days before the due date, longest
 * first (the order the settings show them and the prefs keep them in).
 */
export const BILL_DUE_DAYS_BEFORE_OPTIONS: readonly BillDueDaysBefore[] = [7, 3, 1, 0];

export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  dailyCheckin: {
    enabled: false,
    hour: 20,
    minute: 0,
  },
  recurringAlert: {
    enabled: true,
  },
  // Three days ahead leaves time to move money across before paying; the day
  // before is the last nudge.
  billDue: {
    enabled: true,
    daysBefore: [3, 1],
    hour: 9,
    minute: 0,
    cards: {},
  },
  groupActivity: {
    enabled: true,
  },
  weeklyReview: {
    enabled: true,
    hour: 10,
    minute: 0,
  },
  monthlyReview: {
    enabled: true,
    hour: 10,
    minute: 0,
  },
  liveEarningsStart: normalizeLiveEarningsSchedule(DEFAULT_LIVE_EARNINGS_SCHEDULE),
};

export type PermissionStatus = 'granted' | 'denied' | 'undetermined';

// Notification identifiers for scheduling
export const DAILY_CHECKIN_ID = 'm2t-daily-checkin';
export const WEEKLY_REVIEW_ID = 'm2t-weekly-review';
export const MONTHLY_REVIEW_ID = 'm2t-monthly-review';
/** The one reminder before a free trial's first charge (features/settings/trialReminder). */
export const TRIAL_REMINDER_ID = 'm2t-pro-trial-reminder';
/** Where tapping the trial reminder goes: Pro management, to keep or cancel. */
export const PRO_MANAGEMENT_URL = 'money2time://pro-management';

/**
 * A kind of push notification the notifications Worker sends (its
 * src/topics.ts). The phone registers the topics whose setting is on
 * (pushRegistration.ts); on Android each comes in on a channel with the
 * topic's id, which the app makes before it registers, since Expo drops a
 * push naming a channel the phone has not made. A new kind is a topic in the
 * Worker and an entry here (README: Notifications Worker).
 */
export interface PushTopic {
  /** The Worker's topic, also the Android channel's id. */
  id: string;
  /** The Android channel's name, as an i18n key. */
  channelNameKey: string;
  /** `high`: shows at once (heads-up on Android). */
  importance: 'high' | 'default';
  /** Whether the user takes it (Settings › Notifications). */
  isOn: (prefs: NotificationPreferences) => boolean;
}

export const PUSH_TOPICS: readonly PushTopic[] = [
  {
    // Someone else added a bill or payment with the user in a group.
    id: 'groups',
    channelNameKey: 'notifications.group_activity.channel_name',
    importance: 'high',
    isOn: (prefs) => prefs.groupActivity.enabled,
  },
];

/** The topics this phone takes, in PUSH_TOPICS' order. */
export function enabledPushTopics(prefs: NotificationPreferences): string[] {
  return PUSH_TOPICS.filter((topic) => topic.isOn(prefs)).map((topic) => topic.id);
}

/**
 * Turns the OS's push token reports into changes. The token is reported
 * again on every fetch (expo-notifications sends it from each
 * `getDevicePushTokenAsync`, so from each `getExpoPushTokenAsync` too):
 * fetching in answer to a repeat would never stop. The first token seen is no
 * change either, since the app fetches one whenever it opens.
 */
export function onPushTokenChange(onChange: () => void): (token: string) => void {
  let last: string | null = null;
  return (token) => {
    if (token === last) return;
    const first = last === null;
    last = token;
    if (!first) onChange();
  };
}
/**
 * The Expo project (app.json's `extra.eas.projectId`) an Expo push token is
 * made for: the notifications Worker sends through it.
 */
export const EAS_PROJECT_ID = '27dec73c-197f-4b74-87ae-542e75fc549e';
/** Opens Tax Relief (its reminders). */
export const TAX_RELIEF_URL = 'money2time://tax-relief';
/**
 * Card bill reminders are one notification per card and reminder day,
 * `m2t-bill-due-<ledgerId>:<accountId>:<daysBefore>` (before reminder days
 * could be chosen, `m2t-bill-due-<ledgerId>:<accountId>`). A sync sees only
 * the open ledger's cards, so it finds and cancels that ledger's stale ones,
 * the older form included, by the ledger's prefix and leaves every other
 * ledger's reminders alone.
 */
export const BILL_DUE_ID_PREFIX = 'm2t-bill-due-';

export function billDueLedgerPrefix(ledgerId: string): string {
  return `${BILL_DUE_ID_PREFIX}${ledgerId}:`;
}

export function billDueReminderId(
  ledgerId: string,
  accountId: string,
  daysBefore: BillDueDaysBefore,
): string {
  return `${billDueLedgerPrefix(ledgerId)}${accountId}:${daysBefore}`;
}

/** One of a card's bill reminders, ready to schedule. */
export interface BillDueReminderRequest {
  accountId: string;
  daysBefore: BillDueDaysBefore;
  date: Date;
  title: string;
  body: string;
}

/**
 * Retired identifier of the old "weekly summary" reminder, which the weekly
 * review replaced. Still cancelled on every sync so an install that scheduled
 * one before upgrading does not keep firing it forever.
 */
export const LEGACY_WEEKLY_SUMMARY_ID = 'm2t-weekly-summary';

/**
 * One identifier per weekday, because expo-notifications' WEEKLY trigger fires
 * on a single weekday: a Mon/Wed/Fri schedule is three separate weekly
 * notifications, not one.
 */
export function liveEarningsStartId(weekday: Weekday): string {
  return `m2t-live-earnings-${weekday}`;
}

export const LIVE_EARNINGS_START_IDS: string[] = [0, 1, 2, 3, 4, 5, 6].map((day) =>
  liveEarningsStartId(day as Weekday),
);

/**
 * Deep link the auto-start reminder opens. `start=1` is what tells the app to
 * begin the session rather than only showing the screen, so opening the screen
 * by any other route never starts a clock the user did not ask for.
 */
export function liveEarningsStartUrl(hours: number): string {
  return `money2time://live-earnings?start=1&hours=${hours}`;
}

/** Deep link a review reminder opens when tapped. */
export function reviewNotificationUrl(zoom: 'week' | 'month'): string {
  return `money2time://insights?focus=review&zoom=${zoom}`;
}

/**
 * The last day of the month an OS monthly trigger may be scheduled on.
 *
 * expo-notifications validates a MONTHLY trigger's `day` against the CURRENT
 * calendar month, so day 31 throws a RangeError in any 30-day month and 29/30
 * throw in February (Sentry MONEY2TIME-3P). Even if it were accepted, the
 * underlying OS trigger simply would not fire in a month that short.
 */
export const MAX_MONTHLY_REMINDER_DAY = 28;

/**
 * The day of the month the monthly review reminder actually fires on, given
 * the default day of the user's month cycle (1..31).
 *
 * Days 29..31 roll to the 1st rather than clamping down to the 28th. The
 * reminder exists to recap the month that has just closed, and a cycle
 * starting on the 29th, 30th or 31st closes at the very end of the calendar
 * month, so the 28th would arrive up to three days BEFORE the period it
 * invites the user to review. The 1st is one to three days after the cycle
 * rolls, which is the same side of the boundary every other day lands on.
 */
export function monthlyReminderDay(firstDayOfMonth: number | null | undefined): number {
  if (typeof firstDayOfMonth !== 'number' || !Number.isInteger(firstDayOfMonth)) return 1;
  if (firstDayOfMonth < 1 || firstDayOfMonth > MAX_MONTHLY_REMINDER_DAY) return 1;
  return firstDayOfMonth;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asIntInRange(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  const rounded = Math.round(value);
  return rounded < min || rounded > max ? fallback : rounded;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

/**
 * Reads a stored notification-prefs blob into a fully-populated object.
 *
 * The blob is schemaless JSON written by older builds, so every field is
 * validated rather than trusted. Installs that predate the review reminders
 * carry a `weeklySummary` block instead: its time-of-day choice is carried
 * across to `weeklyReview`, but not its `enabled` flag —
 * review reminders are on by default, and the old summary defaulted to off, so
 * inheriting that would silently opt everyone out of the new feature.
 */
export function normalizeNotificationPrefs(raw: unknown): NotificationPreferences {
  if (!isRecord(raw)) return DEFAULT_NOTIFICATION_PREFS;

  const defaults = DEFAULT_NOTIFICATION_PREFS;
  const dailyCheckin = isRecord(raw.dailyCheckin) ? raw.dailyCheckin : {};
  const recurringAlert = isRecord(raw.recurringAlert) ? raw.recurringAlert : {};
  const billDue = isRecord(raw.billDue) ? raw.billDue : {};
  const groupActivity = isRecord(raw.groupActivity) ? raw.groupActivity : {};
  const legacyWeekly = isRecord(raw.weeklySummary) ? raw.weeklySummary : null;
  const weeklyReview = isRecord(raw.weeklyReview) ? raw.weeklyReview : (legacyWeekly ?? {});
  const monthlyReview = isRecord(raw.monthlyReview) ? raw.monthlyReview : {};

  return {
    dailyCheckin: {
      enabled: asBoolean(dailyCheckin.enabled, defaults.dailyCheckin.enabled),
      hour: asIntInRange(dailyCheckin.hour, 0, 23, defaults.dailyCheckin.hour),
      minute: asIntInRange(dailyCheckin.minute, 0, 59, defaults.dailyCheckin.minute),
    },
    recurringAlert: {
      enabled: asBoolean(recurringAlert.enabled, defaults.recurringAlert.enabled),
    },
    // Absent on every blob written before card bill reminders shipped, which
    // reads as the default (on). The days, time and cards came later: a blob
    // with only `enabled` takes the default days and time, every card on them.
    billDue: (() => {
      const schedule = asBillDueSchedule(billDue, defaults.billDue);
      return {
        enabled: asBoolean(billDue.enabled, defaults.billDue.enabled),
        ...schedule,
        cards: asBillDueCards(billDue.cards, schedule),
      };
    })(),
    // Absent before groups' push notifications shipped: on, like the default.
    groupActivity: {
      enabled: asBoolean(groupActivity.enabled, defaults.groupActivity.enabled),
    },
    weeklyReview: {
      // A legacy blob has no `weeklyReview.enabled`; fall through to the default.
      enabled: asBoolean(
        isRecord(raw.weeklyReview) ? raw.weeklyReview.enabled : undefined,
        defaults.weeklyReview.enabled,
      ),
      hour: asIntInRange(weeklyReview.hour, 0, 23, defaults.weeklyReview.hour),
      minute: asIntInRange(weeklyReview.minute, 0, 59, defaults.weeklyReview.minute),
    },
    monthlyReview: {
      enabled: asBoolean(monthlyReview.enabled, defaults.monthlyReview.enabled),
      hour: asIntInRange(monthlyReview.hour, 0, 23, defaults.monthlyReview.hour),
      minute: asIntInRange(monthlyReview.minute, 0, 59, defaults.monthlyReview.minute),
    },
    // Absent on every blob written before the auto-start schedule shipped,
    // which normalizes to the off-by-default schedule.
    liveEarningsStart: normalizeLiveEarningsSchedule(raw.liveEarningsStart),
  };
}

function asBillDueSchedule(
  raw: Record<string, unknown>,
  fallback: BillDueSchedule,
): BillDueSchedule {
  return {
    daysBefore: asBillDueDaysBefore(raw.daysBefore, fallback.daysBefore),
    hour: asIntInRange(raw.hour, 0, 23, fallback.hour),
    minute: asIntInRange(raw.minute, 0, 59, fallback.minute),
  };
}

/**
 * The cards set apart from the default. An entry that is on with no schedule
 * of its own is the default, so it is left out; a custom field that does not
 * read falls back to the default's.
 */
function asBillDueCards(raw: unknown, fallback: BillDueSchedule): Record<string, BillDueCardPref> {
  if (!isRecord(raw)) return {};
  const cards: Record<string, BillDueCardPref> = {};
  for (const [accountId, value] of Object.entries(raw)) {
    if (!isRecord(value)) continue;
    const enabled = asBoolean(value.enabled, true);
    const custom = isRecord(value.custom) ? asBillDueSchedule(value.custom, fallback) : null;
    if (enabled && !custom) continue;
    cards[accountId] = { enabled, custom };
  }
  return cards;
}

/**
 * The offered reminder days in `raw`, longest first, or `fallback` when it
 * holds none: the screen keeps at least one chosen, so an empty or unreadable
 * list is not a choice to keep.
 */
function asBillDueDaysBefore(raw: unknown, fallback: BillDueDaysBefore[]): BillDueDaysBefore[] {
  if (!Array.isArray(raw)) return fallback;
  const days = BILL_DUE_DAYS_BEFORE_OPTIONS.filter((option) => raw.includes(option));
  return days.length > 0 ? days : fallback;
}

/**
 * True for iOS scheduling/cancel failures that reflect a race the top-level
 * `status !== 'granted'` guard in `syncScheduledNotifications` already tried
 * to prevent, rather than a bug in the request. Two shapes are known:
 *
 * - `NSCocoaErrorDomain` code 4097 (`NSXPCConnectionInvalid`) against
 *   `com.apple.usernotifications.listener`: the app's XPC connection to the
 *   notifications daemon was torn down before it answered, every report with
 *   the app in the background mid-sync (Sentry MONEY2TIME-R). Nothing is
 *   wrong with the request, the permission or the device; the identical call
 *   succeeds on the next attempt.
 * - `UNErrorDomain` code 2003 ("Repository could not save notification.
 *   Source is not authorized.", `UNAuthorizationStatus=Denied`): also every
 *   report with the app in the background — specifically, background-launched
 *   for the auto-backup task, which runs the same full `refreshAll` sync that
 *   an interactive foreground launch does (Sentry MONEY2TIME-R). The earlier
 *   `getPermissionStatus()` read `granted`, moments before this write-time
 *   check disagreed; that gap is exactly what the top-level guard exists to
 *   close, and a background launch cannot call `requestPermissionsAsync` to
 *   resolve the disagreement in the user's favor. The next foreground sync
 *   reads the real status and either reschedules or (if truly revoked)
 *   cleanly skips, so nothing is lost by staying quiet now.
 *
 * Anything outside these two shapes still propagates: a rejected trigger, a
 * malformed request, or a permission denial the app itself observed via
 * `getPermissionStatus()` is a real bug and must stay visible.
 */
export function isTransientNotificationServiceError(error: unknown): boolean {
  const message =
    typeof error === 'string'
      ? error
      : error instanceof Error
        ? error.message
        : typeof (error as { message?: unknown })?.message === 'string'
          ? (error as { message: string }).message
          : '';
  if (!message) return false;
  if (message.includes('NSCocoaErrorDomain') && message.includes('Code=4097')) return true;
  if (
    message.includes('UNErrorDomain') &&
    message.includes('Code=2003') &&
    message.includes('Source is not authorized')
  ) {
    return true;
  }
  return false;
}
