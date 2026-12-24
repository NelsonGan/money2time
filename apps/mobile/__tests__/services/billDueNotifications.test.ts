/**
 * Card bill reminders on the phone: one notification per card and reminder
 * day, and an update from the one-per-card release must not leave that
 * release's reminder behind to fire as well.
 */

const scheduleNotificationAsync = jest.fn();
const cancelScheduledNotificationAsync = jest.fn();
let scheduled: { identifier: string }[] = [];

jest.mock('expo-notifications', () => ({
  scheduleNotificationAsync: (...args: unknown[]) => scheduleNotificationAsync(...args),
  cancelScheduledNotificationAsync: (...args: unknown[]) =>
    cancelScheduledNotificationAsync(...args),
  getAllScheduledNotificationsAsync: jest.fn(async () => scheduled),
  setNotificationHandler: jest.fn(),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  getPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  getLastNotificationResponseAsync: jest.fn(async () => null),
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily', WEEKLY: 'weekly' },
  AndroidImportance: { DEFAULT: 3, HIGH: 4 },
  setNotificationChannelAsync: jest.fn(),
}));

jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));

import { cancelBillDueReminders, scheduleBillDueReminders } from '~/services/notifications.native';

const date = new Date(2099, 0, 12, 9);
const request = (daysBefore: 3 | 1) => ({
  accountId: 'visa',
  daysBefore,
  date,
  title: 'Maybank Visa bill due',
  body: 'RM500.00 to pay by Thu, 15 Jan.',
});

describe('scheduleBillDueReminders', () => {
  beforeEach(() => {
    scheduleNotificationAsync.mockReset().mockResolvedValue(undefined);
    cancelScheduledNotificationAsync.mockReset().mockResolvedValue(undefined);
  });

  it("schedules one per card and day, and cancels the open ledger's older one-per-card reminder", async () => {
    scheduled = [
      // Scheduled by the release before reminder days could be chosen.
      { identifier: 'm2t-bill-due-main:visa' },
      // Another ledger's, and an unrelated reminder: both stay.
      { identifier: 'm2t-bill-due-trip:amex' },
      { identifier: 'm2t-daily-checkin' },
    ];
    await scheduleBillDueReminders('main', [request(3), request(1)]);

    expect(cancelScheduledNotificationAsync.mock.calls).toEqual([['m2t-bill-due-main:visa']]);
    expect(scheduleNotificationAsync.mock.calls.map(([arg]) => arg.identifier)).toEqual([
      'm2t-bill-due-main:visa:3',
      'm2t-bill-due-main:visa:1',
    ]);
  });

  it('cancels a day no longer chosen', async () => {
    scheduled = [
      { identifier: 'm2t-bill-due-main:visa:3' },
      { identifier: 'm2t-bill-due-main:visa:1' },
    ];
    await scheduleBillDueReminders('main', [request(1)]);
    expect(cancelScheduledNotificationAsync.mock.calls).toEqual([['m2t-bill-due-main:visa:3']]);
  });

  it("turned off, cancels every ledger's reminders, the older ones too", async () => {
    scheduled = [
      { identifier: 'm2t-bill-due-main:visa' },
      { identifier: 'm2t-bill-due-trip:amex:3' },
      { identifier: 'm2t-daily-checkin' },
    ];
    await cancelBillDueReminders();
    expect(cancelScheduledNotificationAsync.mock.calls).toEqual([
      ['m2t-bill-due-main:visa'],
      ['m2t-bill-due-trip:amex:3'],
    ]);
  });
});
