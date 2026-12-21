let mockPermission: 'granted' | 'denied' | 'undetermined' = 'granted';
const mockSchedule = jest.fn(async (_ledgerId: string, _reminders: unknown[]) => undefined);
const mockCancelAll = jest.fn(async () => undefined);
jest.mock('~/services/notifications', () => ({
  cancelBillDueReminders: () => mockCancelAll(),
  getPermissionStatus: jest.fn(async () => mockPermission),
  scheduleBillDueReminders: (ledgerId: string, reminders: unknown[]) =>
    mockSchedule(ledgerId, reminders),
}));

import {
  type BillDueReminderSchedule,
  billDueRemindersFor,
} from '~/features/settings/lib/billDueReminders';
import { I18n } from '~/lib/i18n';
import type { Account } from '~/types';
import type { CreditSummary } from '~/utils/statementPeriods';

const NOW = new Date(2026, 11, 4, 10, 0);
/** The schedule cards had before the days could be chosen: the morning before. */
const DAY_BEFORE: BillDueReminderSchedule = { daysBefore: [1], hour: 9, minute: 0 };

/** The one reminder under DAY_BEFORE, or null. */
function billDueReminderFor(account: Account, owed: CreditSummary, now: Date) {
  const reminders = billDueRemindersFor(account, owed, now, DAY_BEFORE);
  expect(reminders.length).toBeLessThanOrEqual(1);
  return reminders[0] ?? null;
}

function card(overrides: Partial<Account> = {}): Account {
  return {
    id: 'visa',
    name: 'Maybank Visa',
    type: 'credit',
    accountGroup: null,
    creditStatementDay: 25,
    creditDueDay: 15,
    creditDueDaysAfterStatement: null,
    currency: 'MYR',
    startingBalance: 0,
    includeInTotals: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  } as Account;
}

function summary(overrides: Partial<CreditSummary> = {}): CreditSummary {
  return { payable: 0, outstanding: 0, earlierPayable: 0, ...overrides };
}

describe('billDueRemindersFor', () => {
  it('reminds the morning before an unpaid statement is due, for what it bills', () => {
    const reminder = billDueReminderFor(card(), summary({ payable: 500, outstanding: 80 }), NOW);
    expect(reminder).toMatchObject({ accountId: 'visa', accountName: 'Maybank Visa', amount: 500 });
    // Statement on 25 Nov, due on the 15th after it.
    expect(reminder?.dueDate).toEqual(new Date(2026, 11, 15));
    expect(reminder?.remindAt).toEqual(new Date(2026, 11, 14, 9));
  });

  it('reminds about the next statement when only new spending is owed', () => {
    const reminder = billDueReminderFor(card(), summary({ outstanding: 200 }), NOW);
    expect(reminder?.amount).toBe(200);
    // Next statement on 25 Dec, due 15 Jan.
    expect(reminder?.dueDate).toEqual(new Date(2027, 0, 15));
    expect(reminder?.remindAt).toEqual(new Date(2027, 0, 14, 9));
  });

  it('has nothing to remind about when the card owes nothing', () => {
    expect(billDueReminderFor(card(), summary(), NOW)).toBeNull();
    // A sub-cent residue that shows as zero is nothing owed too.
    expect(billDueReminderFor(card(), summary({ outstanding: 0.001 }), NOW)).toBeNull();
    // An overpaid card carries its credit as negative outstanding: no bill.
    expect(billDueReminderFor(card(), summary({ outstanding: -80 }), NOW)).toBeNull();
  });

  it('skips a bill whose reminder time has passed', () => {
    const lateMorning = new Date(2026, 11, 14, 9, 30);
    expect(billDueReminderFor(card(), summary({ payable: 500 }), lateMorning)).toBeNull();
  });

  it('skips accounts that are not live credit cards with a due date', () => {
    const owed = summary({ payable: 500 });
    expect(billDueReminderFor(card({ type: 'debit' }), owed, NOW)).toBeNull();
    expect(billDueReminderFor(card({ archivedAt: '2026-11-01T00:00:00Z' }), owed, NOW)).toBeNull();
    expect(billDueReminderFor(card({ creditDueDay: null }), owed, NOW)).toBeNull();
  });

  it('uses the fixed due day when the card has no statement day', () => {
    const reminder = billDueReminderFor(
      card({ creditStatementDay: null, creditDueDay: 20 }),
      summary({ outstanding: 90 }),
      NOW,
    );
    expect(reminder?.dueDate).toEqual(new Date(2026, 11, 20));
    expect(reminder?.amount).toBe(90);
  });

  it('reminds about an earlier statement first under a long days-after grace period', () => {
    const now = new Date(2026, 11, 1, 10, 0);
    const reminder = billDueReminderFor(
      card({ creditDueDaysAfterStatement: 40 }),
      summary({ payable: 300, earlierPayable: 100 }),
      now,
    );
    // The 25 Oct statement is due 40 days later, on 4 Dec, before the 25 Nov one.
    expect(reminder?.dueDate).toEqual(new Date(2026, 11, 4));
    expect(reminder?.amount).toBe(100);
  });

  it('reminds about the latest statement, for all it bills, once an earlier one is late', () => {
    const now = new Date(2026, 11, 10, 10, 0);
    const reminder = billDueReminderFor(
      card({ creditDueDaysAfterStatement: 40 }),
      summary({ payable: 300, earlierPayable: 100 }),
      now,
    );
    // The 25 Oct statement was due 4 Dec; the 25 Nov one is due 4 Jan.
    expect(reminder?.dueDate).toEqual(new Date(2027, 0, 4));
    expect(reminder?.amount).toBe(300);
  });

  it('reminds on each chosen day before the bill, at the chosen time', () => {
    const reminders = billDueRemindersFor(card(), summary({ payable: 500 }), NOW, {
      daysBefore: [7, 3, 0],
      hour: 20,
      minute: 30,
    });
    // Due 15 Dec.
    expect(reminders.map((reminder) => [reminder.daysBefore, reminder.remindAt])).toEqual([
      [7, new Date(2026, 11, 8, 20, 30)],
      [3, new Date(2026, 11, 12, 20, 30)],
      [0, new Date(2026, 11, 15, 20, 30)],
    ]);
    expect(reminders.every((reminder) => reminder.amount === 500)).toBe(true);
  });

  it('keeps only the reminders still ahead', () => {
    // 10 Dec: a week before the 15th has passed; 3 days before has not.
    const reminders = billDueRemindersFor(
      card(),
      summary({ payable: 500 }),
      new Date(2026, 11, 10, 10, 0),
      { daysBefore: [7, 3, 1], hour: 9, minute: 0 },
    );
    expect(reminders.map((reminder) => reminder.daysBefore)).toEqual([3, 1]);
  });

  it('moves on to the latest bill only once every reminder of an earlier one has passed', () => {
    const schedule: BillDueReminderSchedule = { daysBefore: [3, 0], hour: 9, minute: 0 };
    const owed = summary({ payable: 300, earlierPayable: 100 });
    const grace = card({ creditDueDaysAfterStatement: 40 });
    // 2 Dec: the 25 Oct statement (due 4 Dec) still has its due-date reminder ahead.
    expect(
      billDueRemindersFor(grace, owed, new Date(2026, 11, 2, 10, 0), schedule).map((reminder) => [
        reminder.dueDate,
        reminder.daysBefore,
      ]),
    ).toEqual([[new Date(2026, 11, 4), 0]]);
    // 4 Dec, after 9:00: on to the 25 Nov statement, due 4 Jan.
    expect(
      billDueRemindersFor(grace, owed, new Date(2026, 11, 4, 10, 0), schedule).map(
        (reminder) => reminder.dueDate,
      ),
    ).toEqual([new Date(2027, 0, 4), new Date(2027, 0, 4)]);
  });

  it('asks for the whole bill when an earlier statement left owing is due before the latest', () => {
    const reminder = billDueReminderFor(
      card({ creditDueDaysAfterStatement: 20 }),
      summary({ payable: 400, earlierPayable: 100 }),
      NOW,
    );
    // 25 Oct + 20 days fell before the 25 Nov statement, so the 25 Nov bill
    // (due 15 Dec) carries what is left of it.
    expect(reminder?.dueDate).toEqual(new Date(2026, 11, 15));
    expect(reminder?.amount).toBe(400);
  });
});

// A fresh module per test: it remembers what it scheduled.
function load() {
  let mod!: typeof import('~/features/settings/billDueReminders');
  jest.isolateModules(() => {
    mod = require('~/features/settings/billDueReminders');
  });
  return mod;
}

describe('syncBillDueReminders', () => {
  const reminder = billDueReminderFor(card(), summary({ payable: 500 }), NOW)!;
  const [weekBefore, onTheDay] = billDueRemindersFor(card(), summary({ payable: 500 }), NOW, {
    daysBefore: [7, 0],
    hour: 9,
    minute: 0,
  });

  beforeEach(() => {
    mockPermission = 'granted';
    mockSchedule.mockClear();
    mockCancelAll.mockClear();
  });

  it('schedules each reminder for the morning before the bill is due', async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', [reminder], true);
    expect(mockSchedule).toHaveBeenCalledTimes(1);
    const [ledgerId, requests] = mockSchedule.mock.calls[0] as [
      string,
      { accountId: string; date: Date }[],
    ];
    expect(ledgerId).toBe('main');
    expect(requests).toEqual([
      expect.objectContaining({ accountId: 'visa', date: reminder.remindAt }),
    ]);
  });

  it('schedules one reminder per chosen day, each titled for how far off the bill is', async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', [onTheDay, weekBefore], true);
    const [, requests] = mockSchedule.mock.calls[0] as [
      string,
      { daysBefore: number; date: Date; title: string }[],
    ];
    // Soonest first.
    expect(requests.map((request) => [request.daysBefore, request.date])).toEqual([
      [7, weekBefore.remindAt],
      [0, onTheDay.remindAt],
    ]);
    expect(requests.map((request) => request.title)).toEqual([
      I18n.t('notifications.content.bill_due_title_week', { name: 'Maybank Visa' }),
      I18n.t('notifications.content.bill_due_title_today', { name: 'Maybank Visa' }),
    ]);
  });

  it('schedules a new set when the chosen days change', async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', [weekBefore, onTheDay], true);
    await syncBillDueReminders('main', [weekBefore], true);
    expect(mockSchedule).toHaveBeenCalledTimes(2);
    expect(mockSchedule).toHaveBeenLastCalledWith('main', [
      expect.objectContaining({ daysBefore: 7 }),
    ]);
  });

  it('schedules only the soonest reminders past the cap', async () => {
    const { MAX_BILL_DUE_REMINDERS, syncBillDueReminders } = load();
    const many = Array.from({ length: MAX_BILL_DUE_REMINDERS + 5 }, (_, index) => ({
      ...reminder,
      accountId: `card-${index}`,
      // The last ones are the soonest.
      remindAt: new Date(2027, 0, 100 - index, 9),
    }));
    await syncBillDueReminders('main', many, true);
    const [, requests] = mockSchedule.mock.calls[0] as [string, { accountId: string }[]];
    expect(requests).toHaveLength(MAX_BILL_DUE_REMINDERS);
    expect(requests[0].accountId).toBe(`card-${MAX_BILL_DUE_REMINDERS + 4}`);
    expect(requests.map((request) => request.accountId)).not.toContain('card-0');
  });

  it('does not schedule the same set twice', async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', [reminder], true);
    await syncBillDueReminders('main', [{ ...reminder }], true);
    expect(mockSchedule).toHaveBeenCalledTimes(1);
  });

  it("clears every ledger's reminders when the setting is off, once", async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', [reminder], true);
    // Turned off while another ledger is open: the setting is the phone's, so
    // the first ledger's reminder must not fire either.
    await syncBillDueReminders('shared', [], false);
    await syncBillDueReminders('shared', [], false);
    expect(mockCancelAll).toHaveBeenCalledTimes(1);
    expect(mockSchedule).toHaveBeenCalledTimes(1);
  });

  it("restores the other ledgers' reminders when the setting is back on", async () => {
    const { syncBillDueReminders } = load();
    // Still ahead whenever the test runs: only reminders still ahead come back.
    const ahead = { ...reminder, remindAt: new Date(2099, 0, 14, 9) };
    await syncBillDueReminders('main', [ahead], true);
    await syncBillDueReminders('shared', [], true);
    await syncBillDueReminders('shared', [], false);
    mockSchedule.mockClear();
    // Back on while "shared" is open: "main" (not open) gets its reminder back.
    await syncBillDueReminders('shared', [], true);
    expect(mockSchedule).toHaveBeenCalledWith('main', [
      expect.objectContaining({ accountId: 'visa', date: ahead.remindAt }),
    ]);
    const calls = mockSchedule.mock.calls.length;
    // Opening "main" later finds it already scheduled.
    await syncBillDueReminders('main', [ahead], true);
    expect(mockSchedule).toHaveBeenCalledTimes(calls);
  });

  it("cancels only a deleted ledger's reminders", async () => {
    const { cancelLedgerBillDueReminders, syncBillDueReminders } = load();
    await syncBillDueReminders('main', [reminder], true);
    await syncBillDueReminders('trip', [reminder], true);
    await cancelLedgerBillDueReminders('trip');
    expect(mockCancelAll).not.toHaveBeenCalled();
    expect(mockSchedule).toHaveBeenLastCalledWith('trip', []);
    // The open ledger keeps its reminder: nothing to schedule again.
    await syncBillDueReminders('main', [reminder], true);
    expect(mockSchedule).toHaveBeenCalledTimes(3);
  });

  it('waits for permission before scheduling, and schedules once it is granted', async () => {
    const { syncBillDueReminders } = load();
    mockPermission = 'denied';
    await syncBillDueReminders('main', [reminder], true);
    expect(mockSchedule).not.toHaveBeenCalled();
    mockPermission = 'granted';
    await syncBillDueReminders('main', [reminder], true);
    expect(mockSchedule).toHaveBeenCalledTimes(1);
  });

  it("keeps each ledger's reminders apart", async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', [reminder], true);
    // Opening another ledger syncs its own cards, not the first ledger's.
    await syncBillDueReminders('shared', [], true);
    await syncBillDueReminders('main', [reminder], true);
    expect(mockSchedule.mock.calls.map(([ledgerId]) => ledgerId)).toEqual(['main', 'shared']);
  });

  it('schedules again after a reset forgets what was scheduled', async () => {
    const { forgetScheduledBillDueReminders, syncBillDueReminders } = load();
    await syncBillDueReminders('main', [reminder], true);
    forgetScheduledBillDueReminders();
    await syncBillDueReminders('main', [reminder], true);
    expect(mockSchedule).toHaveBeenCalledTimes(2);
  });
});
