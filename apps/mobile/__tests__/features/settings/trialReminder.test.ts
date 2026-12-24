import type { NotificationRequestInput, NotificationResponse } from 'expo-notifications';

import type { RevenueCatCustomerState } from '~/services/revenueCat';

const mockStore = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStore.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockStore.set(key, value);
    }),
  },
}));

// Exercise the native adapter too. Mocking scheduleTrialReminder hid the
// difference between a rejected Expo write and an accepted notification.
let mockPermission: 'granted' | 'denied' | 'undetermined' = 'granted';
const mockPending = new Map<string, NotificationRequestInput>();
const mockSchedule = jest.fn(async (request: NotificationRequestInput) => {
  mockPending.set(request.identifier!, request);
});
const mockCancel = jest.fn(async (id: string) => {
  mockPending.delete(id);
});
const mockGetPending = jest.fn(async () => [...mockPending.values()]);
const mockTrack = jest.fn();
let mockTap: (response: NotificationResponse) => void;
const mockLastResponse = jest.fn();
jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DATE: 'date' },
  getPermissionsAsync: async () => ({ status: mockPermission }),
  scheduleNotificationAsync: mockSchedule,
  cancelScheduledNotificationAsync: mockCancel,
  getAllScheduledNotificationsAsync: mockGetPending,
  addNotificationResponseReceivedListener: (listener: typeof mockTap) => {
    mockTap = listener;
    return { remove: jest.fn() };
  },
  getLastNotificationResponseAsync: mockLastResponse,
}));
jest.mock('~/services/notifications', () => jest.requireActual('~/services/notifications.native'));
jest.mock('~/services/analytics', () => ({
  AnalyticsEvents: { PRO_TRIAL_REMINDER: 'Pro Trial Reminder' },
  trackEvent: mockTrack,
}));

const NOW = new Date(2026, 10, 27, 21, 15);
const DUE = new Date(2026, 11, 2, 10, 0);
const ID = 'm2t-pro-trial-reminder';
const XPC_ERROR = new Error('Error Domain=NSCocoaErrorDomain Code=4097');
const trial: RevenueCatCustomerState = {
  activatedAt: NOW.toISOString(),
  activeProductIdentifier: 'm2t_pro_annual',
  expirationDate: new Date(2026, 11, 4, 21, 15).toISOString(),
  latestPurchaseDate: NOW.toISOString(),
  hasRenewingSubscription: true,
  periodType: 'trial',
};

// A new JS process shares the phone's pending requests.
function load() {
  let mod!: typeof import('~/features/settings/trialReminder');
  jest.isolateModules(() => {
    mod = require('~/features/settings/trialReminder');
  });
  return mod;
}

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
  jest.clearAllMocks();
  mockStore.clear();
  mockPending.clear();
  mockPermission = 'granted';
});

afterEach(() => {
  jest.useRealTimers();
});

describe('syncTrialReminder', () => {
  it('verifies one dated reminder with its price and keeps it across foregrounds and restarts', async () => {
    const { rememberTrialPrice, syncTrialReminder } = load();
    await rememberTrialPrice('m2t_pro_annual', 'RM74.90 / year');
    await syncTrialReminder(trial);
    expect(mockPending.get(ID)).toMatchObject({
      trigger: { type: 'date', date: DUE },
      content: { data: { url: 'money2time://pro-management', remindAt: DUE.toISOString() } },
    });
    expect(mockPending.get(ID)?.content.body).toContain('trial_ending_body_price');
    await syncTrialReminder({ ...trial });
    await load().syncTrialReminder(trial);
    expect(mockSchedule).toHaveBeenCalledTimes(1);
    expect(mockTrack).toHaveBeenCalledTimes(1);
    expect(mockTrack).toHaveBeenCalledWith('Pro Trial Reminder', {
      outcome: 'scheduled',
      attempt: 1,
    });
  });

  it('leaves the price out when it was not kept for this product', async () => {
    const { rememberTrialPrice, syncTrialReminder } = load();
    await rememberTrialPrice('m2t_pro_monthly', 'RM14.90 / month');
    await syncTrialReminder(trial);
    expect(mockPending.get(ID)?.content.body).not.toContain('body_price');
  });

  it('replaces a changed date and repairs a lost request on foreground', async () => {
    const { syncTrialReminder } = load();
    await syncTrialReminder(trial);
    const moved = { ...trial, expirationDate: new Date(2026, 11, 5, 21, 15).toISOString() };
    await syncTrialReminder(moved);
    expect(mockPending.get(ID)?.trigger).toMatchObject({ date: new Date(2026, 11, 3, 10) });
    mockPending.clear();
    await syncTrialReminder(moved);
    expect(mockPending.size).toBe(1);
    expect(mockSchedule).toHaveBeenCalledTimes(3);
  });

  it('keeps the original reminder if a price update fails, then retries on foreground', async () => {
    const { rememberTrialPrice, syncTrialReminder } = load();
    await syncTrialReminder(trial);
    const original = mockPending.get(ID);
    await rememberTrialPrice('m2t_pro_annual', 'RM74.90 / year');
    mockSchedule.mockRejectedValueOnce(new Error('bad request'));
    await expect(syncTrialReminder(trial)).rejects.toThrow('bad request');
    expect(mockCancel).not.toHaveBeenCalled();
    expect(mockPending.get(ID)).toBe(original);
    expect(mockTrack).toHaveBeenLastCalledWith('Pro Trial Reminder', {
      outcome: 'failed',
      reason: 'error',
      attempt: 1,
    });
    await syncTrialReminder(trial);
    expect(mockPending.get(ID)?.content.body).toContain('trial_ending_body_price');
  });

  it.each([
    XPC_ERROR,
    new Error('Error Domain=UNErrorDomain Code=2003 "Source is not authorized"'),
  ])('retries a temporary iOS rejection once: %s', async (error) => {
    mockSchedule.mockRejectedValueOnce(error);
    const run = load().syncTrialReminder(trial);
    await jest.runAllTimersAsync();
    await run;
    expect(mockSchedule).toHaveBeenCalledTimes(2);
    expect(mockPending.size).toBe(1);
    expect(mockTrack.mock.calls).toEqual([
      ['Pro Trial Reminder', { outcome: 'failed', reason: 'transient', attempt: 1 }],
      ['Pro Trial Reminder', { outcome: 'scheduled', attempt: 2 }],
    ]);
  });

  it('reports both failures and retries the unchanged trial on the next sync', async () => {
    const { syncTrialReminder } = load();
    mockSchedule.mockRejectedValueOnce(XPC_ERROR).mockRejectedValueOnce(XPC_ERROR);
    const failed = expect(syncTrialReminder(trial)).rejects.toThrow('4097');
    await jest.runAllTimersAsync();
    await failed;
    expect(mockSchedule).toHaveBeenCalledTimes(2);
    expect(mockPending.size).toBe(0);
    expect(mockTrack).toHaveBeenLastCalledWith('Pro Trial Reminder', {
      outcome: 'failed',
      reason: 'transient',
      attempt: 2,
    });
    await syncTrialReminder({ ...trial });
    expect(mockPending.size).toBe(1);
  });

  it('detects a resolved write that never reached the pending queue', async () => {
    mockSchedule.mockResolvedValueOnce(undefined);
    const run = load().syncTrialReminder(trial);
    await jest.runAllTimersAsync();
    await run;
    expect(mockTrack).toHaveBeenNthCalledWith(1, 'Pro Trial Reminder', {
      outcome: 'failed',
      reason: 'missing',
      attempt: 1,
    });
    expect(mockSchedule).toHaveBeenCalledTimes(2);
    expect(mockPending.size).toBe(1);
  });

  it('can still write after an unavailable preflight read', async () => {
    mockGetPending.mockRejectedValueOnce(XPC_ERROR);
    await load().syncTrialReminder(trial);
    expect(mockPending.size).toBe(1);
  });

  it('does not retry past the reminder time', async () => {
    jest.setSystemTime(new Date(DUE.getTime() - 100));
    mockSchedule.mockRejectedValueOnce(XPC_ERROR);
    const run = load().syncTrialReminder(trial);
    await jest.runAllTimersAsync();
    await run;
    expect(mockSchedule).toHaveBeenCalledTimes(1);
  });

  it('lets a cancellation supersede a retry and a late permission callback', async () => {
    const { syncTrialReminder, refreshTrialReminder } = load();
    mockSchedule.mockRejectedValueOnce(XPC_ERROR);
    const start = syncTrialReminder(trial);
    await jest.advanceTimersByTimeAsync(1);
    const cancel = syncTrialReminder({ ...trial, hasRenewingSubscription: false });
    await jest.runAllTimersAsync();
    await Promise.all([start, cancel]);
    await refreshTrialReminder();
    expect(mockSchedule).toHaveBeenCalledTimes(1);
    expect(mockPending.size).toBe(0);
  });

  it('applies cancellation after an in-flight write, even when the phone responds slowly', async () => {
    const { syncTrialReminder } = load();
    mockSchedule.mockImplementationOnce(async (request) => {
      await new Promise<void>((resolve) => setTimeout(resolve, 100));
      mockPending.set(ID, request);
    });
    const start = syncTrialReminder(trial);
    await jest.advanceTimersByTimeAsync(1);
    expect(mockSchedule).toHaveBeenCalledTimes(1);
    const stop = syncTrialReminder({ ...trial, hasRenewingSubscription: false });
    await jest.runAllTimersAsync();
    await Promise.all([start, stop]);
    expect(mockPending.size).toBe(0);
  });

  it('cancels once after a cancellation or conversion, retrying a failed cancel', async () => {
    const { syncTrialReminder } = load();
    await syncTrialReminder(trial);
    const stopped = { ...trial, hasRenewingSubscription: false };
    mockCancel.mockRejectedValueOnce(XPC_ERROR);
    await expect(syncTrialReminder(stopped)).rejects.toThrow('4097');
    await syncTrialReminder(stopped);
    await syncTrialReminder({ ...trial, periodType: 'normal' });
    expect(mockCancel).toHaveBeenCalledTimes(2);
    expect(mockPending.size).toBe(0);
  });

  it('reports a permission block once and schedules after permission is granted', async () => {
    mockPermission = 'denied';
    const { syncTrialReminder, refreshTrialReminder } = load();
    await syncTrialReminder(trial);
    await syncTrialReminder(trial);
    expect(mockSchedule).not.toHaveBeenCalled();
    expect(mockTrack.mock.calls).toEqual([
      ['Pro Trial Reminder', { outcome: 'blocked', permission: 'denied' }],
    ]);
    mockPermission = 'granted';
    await refreshTrialReminder();
    expect(mockPending.size).toBe(1);
  });

  it('schedules it again after a data reset cancelled every notification', async () => {
    const { forgetScheduledTrialReminder, syncTrialReminder } = load();
    await syncTrialReminder(trial);
    forgetScheduledTrialReminder();
    mockPending.clear();
    await syncTrialReminder({ ...trial });
    expect(mockSchedule).toHaveBeenCalledTimes(2);
  });
});

it('counts a notification tap once when the same response is replayed', async () => {
  const { subscribeNotificationResponses } = require('~/services/notifications.native');
  const response: NotificationResponse = {
    actionIdentifier: 'default',
    notification: {
      date: NOW.getTime(),
      request: {
        identifier: ID,
        trigger: null,
        content: {
          title: 'Your trial ends in 2 days',
          subtitle: null,
          body: null,
          data: { url: 'money2time://pro-management' },
          categoryIdentifier: null,
          sound: null,
          launchImageName: null,
          badge: null,
          attachments: [],
          threadIdentifier: null,
        },
      },
    },
  };
  mockLastResponse.mockResolvedValue(response);
  const route = jest.fn();
  const unsubscribe = subscribeNotificationResponses(route);
  mockTap(response);
  await Promise.resolve();
  unsubscribe();
  expect(route).toHaveBeenCalledTimes(1);
  expect(mockTrack.mock.calls).toEqual([['Pro Trial Reminder', { outcome: 'opened' }]]);
});
