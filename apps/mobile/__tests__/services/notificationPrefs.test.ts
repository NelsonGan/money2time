import { readFileSync } from 'node:fs';
import path from 'node:path';

import en from '~/lib/i18n/locales/en';
import {
  DEFAULT_NOTIFICATION_PREFS,
  EAS_PROJECT_ID,
  enabledPushTopics,
  normalizeNotificationPrefs,
  PUSH_TOPICS,
  reviewNotificationUrl,
} from '~/services/notifications.shared';

import appJson from '../../app.json';

describe('DEFAULT_NOTIFICATION_PREFS', () => {
  it('has both review reminders on by default', () => {
    expect(DEFAULT_NOTIFICATION_PREFS.weeklyReview.enabled).toBe(true);
    expect(DEFAULT_NOTIFICATION_PREFS.monthlyReview.enabled).toBe(true);
  });
});

describe('card bill reminders', () => {
  it('are on by default, 3 days and 1 day before at 9:00, including for prefs stored before they existed', () => {
    expect(DEFAULT_NOTIFICATION_PREFS.billDue).toEqual({
      enabled: true,
      daysBefore: [3, 1],
      hour: 9,
      minute: 0,
      cards: {},
    });
    expect(normalizeNotificationPrefs({ recurringAlert: { enabled: false } }).billDue).toEqual(
      DEFAULT_NOTIFICATION_PREFS.billDue,
    );
  });

  it('take the default days and time on prefs stored before those could be chosen', () => {
    // Every blob from the first release of card bill reminders.
    expect(normalizeNotificationPrefs({ billDue: { enabled: true } }).billDue).toEqual(
      DEFAULT_NOTIFICATION_PREFS.billDue,
    );
    expect(normalizeNotificationPrefs({ billDue: { enabled: false } }).billDue).toEqual({
      ...DEFAULT_NOTIFICATION_PREFS.billDue,
      enabled: false,
    });
  });

  it('keep a stored choice', () => {
    expect(normalizeNotificationPrefs({ billDue: { enabled: false } }).billDue.enabled).toBe(false);
    expect(normalizeNotificationPrefs({ billDue: { enabled: 'no' } }).billDue.enabled).toBe(true);
    const stored = { enabled: true, daysBefore: [7, 0], hour: 20, minute: 30, cards: {} };
    expect(normalizeNotificationPrefs({ billDue: stored }).billDue).toEqual(stored);
  });

  it('fall back to the default time for an hour or minute out of range, keeping the rest', () => {
    const read = (hour: unknown, minute: unknown) =>
      normalizeNotificationPrefs({ billDue: { enabled: false, daysBefore: [7], hour, minute } })
        .billDue;
    expect(read(25, 30)).toEqual({
      enabled: false,
      daysBefore: [7],
      hour: 9,
      minute: 30,
      cards: {},
    });
    expect(read(-1, 30).hour).toBe(9);
    expect(read('20', 30).hour).toBe(9);
    expect(read(20, 60)).toEqual({
      enabled: false,
      daysBefore: [7],
      hour: 20,
      minute: 0,
      cards: {},
    });
  });

  it("keep each card's own choice, and drop entries that say nothing", () => {
    const read = (cards: unknown) =>
      normalizeNotificationPrefs({ billDue: { enabled: true, daysBefore: [3], hour: 8, cards } })
        .billDue.cards;
    expect(
      read({
        amex: { enabled: true, custom: { daysBefore: [7, 0], hour: 20, minute: 30 } },
        cimb: { enabled: false, custom: null },
        // On with nothing of its own: the default, so not kept.
        visa: { enabled: true, custom: null },
        junk: 'x',
      }),
    ).toEqual({
      amex: { enabled: true, custom: { daysBefore: [7, 0], hour: 20, minute: 30 } },
      cimb: { enabled: false, custom: null },
    });
    // A custom field that does not read takes the default's.
    expect(read({ amex: { enabled: true, custom: { daysBefore: [], hour: 99 } } })).toEqual({
      amex: { enabled: true, custom: { daysBefore: [3], hour: 8, minute: 0 } },
    });
    expect(read('nope')).toEqual({});
  });

  it('keep only the offered days, longest first, and never none', () => {
    const read = (daysBefore: unknown) =>
      normalizeNotificationPrefs({ billDue: { enabled: true, daysBefore } }).billDue.daysBefore;
    expect(read([0, 1, 1, 5, '3', 7])).toEqual([7, 1, 0]);
    expect(read([])).toEqual(DEFAULT_NOTIFICATION_PREFS.billDue.daysBefore);
    expect(read([2, 'x'])).toEqual(DEFAULT_NOTIFICATION_PREFS.billDue.daysBefore);
    expect(read('3')).toEqual(DEFAULT_NOTIFICATION_PREFS.billDue.daysBefore);
  });
});

describe("groups' push notifications", () => {
  it("ask for the app's own Expo project's push token", () => {
    expect(EAS_PROJECT_ID).toBe(appJson.expo.extra.eas.projectId);
  });

  it('are on by default, including for prefs stored before they existed', () => {
    expect(DEFAULT_NOTIFICATION_PREFS.groupActivity.enabled).toBe(true);
    expect(normalizeNotificationPrefs({ billDue: { enabled: false } }).groupActivity).toEqual({
      enabled: true,
    });
  });

  it('keep a stored choice', () => {
    expect(
      normalizeNotificationPrefs({ groupActivity: { enabled: false } }).groupActivity.enabled,
    ).toBe(false);
    expect(
      normalizeNotificationPrefs({ groupActivity: { enabled: 1 } }).groupActivity.enabled,
    ).toBe(true);
  });
});

describe('push topics', () => {
  /** The topics the notifications Worker sends (its src/topics.ts). */
  const workerTopics = () => {
    const source = readFileSync(
      path.join(__dirname, '../../../cloudflare/workers/notifications/src/topics.ts'),
      'utf8',
    );
    const list = /export const TOPICS = \[([\s\S]*?)\] as const/.exec(source)?.[1] ?? '';
    return [...list.matchAll(/^\s*'([a-z][a-z0-9_-]*)',/gm)].map((match) => match[1]);
  };

  it('are each a topic the Worker sends, with a channel named in the app', () => {
    expect(workerTopics()).toContain('groups');
    for (const topic of PUSH_TOPICS) {
      expect(workerTopics()).toContain(topic.id);
      let name: unknown = en;
      for (const part of topic.channelNameKey.split('.')) {
        name = (name as Record<string, unknown> | undefined)?.[part];
      }
      expect(typeof name).toBe('string');
    }
  });

  it('are registered while their setting is on', () => {
    expect(enabledPushTopics(DEFAULT_NOTIFICATION_PREFS)).toEqual(['groups']);
    expect(
      enabledPushTopics({ ...DEFAULT_NOTIFICATION_PREFS, groupActivity: { enabled: false } }),
    ).toEqual([]);
  });
});

describe('normalizeNotificationPrefs', () => {
  it('falls back to defaults for junk input', () => {
    expect(normalizeNotificationPrefs(null)).toEqual(DEFAULT_NOTIFICATION_PREFS);
    expect(normalizeNotificationPrefs('nope')).toEqual(DEFAULT_NOTIFICATION_PREFS);
    expect(normalizeNotificationPrefs(42)).toEqual(DEFAULT_NOTIFICATION_PREFS);
    expect(normalizeNotificationPrefs({})).toEqual(DEFAULT_NOTIFICATION_PREFS);
  });

  it('keeps stored values it can validate', () => {
    const prefs = normalizeNotificationPrefs({
      dailyCheckin: { enabled: true, hour: 7, minute: 30 },
      recurringAlert: { enabled: false },
      weeklyReview: { enabled: false, hour: 18, minute: 0 },
      monthlyReview: { enabled: true, hour: 9, minute: 30 },
    });
    expect(prefs.dailyCheckin).toEqual({ enabled: true, hour: 7, minute: 30 });
    expect(prefs.recurringAlert.enabled).toBe(false);
    expect(prefs.weeklyReview).toEqual({ enabled: false, hour: 18, minute: 0 });
    expect(prefs.monthlyReview.hour).toBe(9);
  });

  it('rejects out-of-range and wrongly-typed fields individually', () => {
    const prefs = normalizeNotificationPrefs({
      dailyCheckin: { enabled: 'yes', hour: 99, minute: -1 },
      weeklyReview: { enabled: true, hour: 8, minute: 15 },
    });
    // Bad fields fall back; the good ones on the same object survive.
    expect(prefs.dailyCheckin).toEqual(DEFAULT_NOTIFICATION_PREFS.dailyCheckin);
    expect(prefs.weeklyReview).toEqual({ enabled: true, hour: 8, minute: 15 });
  });

  describe('upgrading from the pre-review "weekly summary" blob', () => {
    const legacy = {
      dailyCheckin: { enabled: true, hour: 21, minute: 0 },
      recurringAlert: { enabled: true },
      weeklySummary: {
        enabled: false,
        dayOfWeek: 3,
        hour: 19,
        minute: 30,
        displayMode: 'time',
      },
    };

    it('carries the old time of day onto the weekly review', () => {
      const prefs = normalizeNotificationPrefs(legacy);
      expect(prefs.weeklyReview.hour).toBe(19);
      expect(prefs.weeklyReview.minute).toBe(30);
    });

    it("does not inherit the old summary's disabled state", () => {
      // The old summary defaulted to off and had no prominent prompt, so a
      // stored `false` is "never touched it" rather than an opt-out. Review
      // reminders are on by default for everyone.
      expect(normalizeNotificationPrefs(legacy).weeklyReview.enabled).toBe(true);
    });

    it('gives the monthly review plain defaults', () => {
      expect(normalizeNotificationPrefs(legacy).monthlyReview).toEqual(
        DEFAULT_NOTIFICATION_PREFS.monthlyReview,
      );
    });

    it('drops the retired dayOfWeek rather than leaking it through', () => {
      expect(normalizeNotificationPrefs(legacy).weeklyReview).not.toHaveProperty('dayOfWeek');
    });

    it('prefers a real weeklyReview block when both are present', () => {
      const prefs = normalizeNotificationPrefs({
        ...legacy,
        weeklyReview: { enabled: false, hour: 7, minute: 0 },
      });
      expect(prefs.weeklyReview).toEqual({ enabled: false, hour: 7, minute: 0 });
    });
  });

  it('is a fixpoint, so a re-read of its own output is stable', () => {
    const once = normalizeNotificationPrefs({ weeklySummary: { hour: 19, minute: 30 } });
    expect(normalizeNotificationPrefs(once)).toEqual(once);
  });
});

describe('the live-earnings auto-start block', () => {
  it('is off by default, so upgrading never starts scheduling reminders', () => {
    expect(DEFAULT_NOTIFICATION_PREFS.liveEarningsStart.enabled).toBe(false);
  });

  it('is off on a fresh install, which has no stored blob at all', () => {
    expect(normalizeNotificationPrefs(undefined).liveEarningsStart.enabled).toBe(false);
    expect(normalizeNotificationPrefs(null).liveEarningsStart.enabled).toBe(false);
    expect(normalizeNotificationPrefs({}).liveEarningsStart.enabled).toBe(false);
  });

  it('stays off unless `enabled` is the boolean true, never a truthy value', () => {
    for (const value of ['true', 1, {}, []]) {
      expect(
        normalizeNotificationPrefs({ liveEarningsStart: { enabled: value } }).liveEarningsStart
          .enabled,
      ).toBe(false);
    }
  });

  it('is filled in for a blob written before the feature shipped', () => {
    const result = normalizeNotificationPrefs({ dailyCheckin: { enabled: true } });
    expect(result.liveEarningsStart).toEqual(DEFAULT_NOTIFICATION_PREFS.liveEarningsStart);
  });

  it('keeps a stored schedule', () => {
    const stored = { enabled: true, days: [1, 3], hour: 7, minute: 30, hours: 6, shiftHours: 8 };
    expect(normalizeNotificationPrefs({ liveEarningsStart: stored }).liveEarningsStart).toEqual(
      stored,
    );
  });

  it('carries the old single duration onto the shift length it used to be', () => {
    // Before the two split, one `hours` drove both the hand-started session
    // and the scheduled shift, so an upgrading install must keep scheduling
    // the length it already was rather than jumping to a full working day.
    const stored = { enabled: true, days: [1, 3], hour: 7, minute: 30, hours: 6 };
    expect(normalizeNotificationPrefs({ liveEarningsStart: stored }).liveEarningsStart).toEqual({
      ...stored,
      shiftHours: 6,
    });
  });

  it('validates the block rather than trusting it', () => {
    const result = normalizeNotificationPrefs({
      liveEarningsStart: {
        enabled: true,
        days: [1, 99],
        hour: 99,
        minute: 'x',
        hours: 99,
        shiftHours: 99,
      },
    });
    expect(result.liveEarningsStart).toEqual({
      enabled: true,
      days: [1],
      hour: DEFAULT_NOTIFICATION_PREFS.liveEarningsStart.hour,
      minute: DEFAULT_NOTIFICATION_PREFS.liveEarningsStart.minute,
      hours: 24,
      shiftHours: 24,
    });
  });
});

describe('reviewNotificationUrl', () => {
  it('deep links into the review insight at the right zoom', () => {
    expect(reviewNotificationUrl('week')).toBe('money2time://insights?focus=review&zoom=week');
    expect(reviewNotificationUrl('month')).toBe('money2time://insights?focus=review&zoom=month');
  });
});
