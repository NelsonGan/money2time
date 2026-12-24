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
  type BillDueCard,
  type BillDueReminderSchedule,
  billDueRemindersFor,
  billDueRemindersForCards,
} from '~/features/settings/lib/billDueReminders';
import { I18n } from '~/lib/i18n';
import type { Account, NotificationPreferences } from '~/types';
import type { CreditSummary } from '~/utils/statementPeriods';

type BillDuePrefs = NotificationPreferences['billDue'];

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

  it('reminds on the due date itself for a card with only a fixed due day', () => {
    const fixed = card({ creditStatementDay: null, creditDueDay: 15 });
    const schedule: BillDueReminderSchedule = { daysBefore: [1, 0], hour: 20, minute: 0 };
    // The morning of the 15th: the evening's reminder is still ahead.
    const dueDay = billDueRemindersFor(
      fixed,
      summary({ outstanding: 90 }),
      new Date(2026, 11, 15, 8),
      schedule,
    );
    expect(dueDay.map((reminder) => [reminder.daysBefore, reminder.remindAt])).toEqual([
      [0, new Date(2026, 11, 15, 20)],
    ]);
    // Once it has passed, next month's bill.
    const after = billDueRemindersFor(
      fixed,
      summary({ outstanding: 90 }),
      new Date(2026, 11, 15, 21),
      schedule,
    );
    expect(after.map((reminder) => reminder.dueDate)).toEqual([
      new Date(2027, 0, 15),
      new Date(2027, 0, 15),
    ]);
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

describe('billDueRemindersForCards', () => {
  const owed = (id: string): BillDueCard => ({
    account: card({ id, name: id }),
    summary: summary({ payable: 500 }),
    asOf: NOW,
  });
  const defaults = { daysBefore: [3, 1], hour: 9, minute: 0 } as BillDueReminderSchedule;

  it("puts each card on its own schedule, the default's, or none", () => {
    const reminders = billDueRemindersForCards([owed('visa'), owed('amex'), owed('cimb')], NOW, {
      ...defaults,
      cards: {
        amex: { enabled: true, custom: { daysBefore: [7], hour: 20, minute: 15 } },
        cimb: { enabled: false, custom: null },
      },
    });
    // Due 15 Dec; soonest first.
    expect(reminders.map((reminder) => [reminder.accountId, reminder.remindAt])).toEqual([
      ['amex', new Date(2026, 11, 8, 20, 15)],
      ['visa', new Date(2026, 11, 12, 9)],
      ['visa', new Date(2026, 11, 14, 9)],
    ]);
  });

  it('keeps a card off even with days of its own saved', () => {
    expect(
      billDueRemindersForCards([owed('amex')], NOW, {
        ...defaults,
        cards: { amex: { enabled: false, custom: { daysBefore: [7], hour: 20, minute: 0 } } },
      }),
    ).toEqual([]);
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
  type Request = { accountId: string; daysBefore: number; date: Date; title: string };
  const owed = (overrides: Partial<Account> = {}): BillDueCard => ({
    account: card(overrides),
    summary: summary({ payable: 500 }),
    asOf: NOW,
  });
  const visa = [owed()];
  // Due 15 Dec; on NOW (4 Dec) a week before has not passed yet.
  const prefs = { enabled: true, daysBefore: [1], hour: 9, minute: 0, cards: {} } as BillDuePrefs;
  const off = { ...prefs, enabled: false };
  const scheduledFor = (ledgerId: string): Request[] => {
    const calls = mockSchedule.mock.calls.filter(([id]) => id === ledgerId);
    return (calls[calls.length - 1]?.[1] ?? []) as Request[];
  };

  beforeEach(() => {
    jest.useFakeTimers({ now: NOW, doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
    mockPermission = 'granted';
    mockSchedule.mockClear();
    mockCancelAll.mockClear();
  });
  afterEach(() => jest.useRealTimers());

  it('schedules each reminder for the chosen time before the bill is due', async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', visa, prefs);
    expect(mockSchedule).toHaveBeenCalledTimes(1);
    expect(scheduledFor('main')).toEqual([
      expect.objectContaining({ accountId: 'visa', date: new Date(2026, 11, 14, 9) }),
    ]);
  });

  it('schedules one reminder per chosen day, soonest first, each titled for how far off the bill is', async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', visa, { ...prefs, daysBefore: [7, 3, 1, 0] });
    expect(scheduledFor('main').map((request) => [request.daysBefore, request.date])).toEqual([
      [7, new Date(2026, 11, 8, 9)],
      [3, new Date(2026, 11, 12, 9)],
      [1, new Date(2026, 11, 14, 9)],
      [0, new Date(2026, 11, 15, 9)],
    ]);
    const title = (key: string) => I18n.t(key, { name: 'Maybank Visa' });
    expect(scheduledFor('main').map((request) => request.title)).toEqual([
      title('notifications.content.bill_due_title_week'),
      title('notifications.content.bill_due_title_3_days'),
      title('notifications.content.bill_due_title'),
      title('notifications.content.bill_due_title_today'),
    ]);
  });

  it('schedules a new set when the chosen days or time change', async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', visa, { ...prefs, daysBefore: [7, 0] });
    await syncBillDueReminders('main', visa, { ...prefs, daysBefore: [7] });
    expect(scheduledFor('main')).toEqual([expect.objectContaining({ daysBefore: 7 })]);
    await syncBillDueReminders('main', visa, { ...prefs, daysBefore: [7], hour: 20, minute: 30 });
    expect(scheduledFor('main')).toEqual([
      expect.objectContaining({ date: new Date(2026, 11, 8, 20, 30) }),
    ]);
    expect(mockSchedule).toHaveBeenCalledTimes(3);
  });

  describe('the cap, counted across ledgers', () => {
    // A card per due day, 1st to 28th, split across two ledgers. On 4 Dec
    // after 9:00 the 6th's to the 28th's come in December (23), then the 1st's
    // on 31 Dec; the 2nd's to the 4th's are past the cap. (The 5th's reminder
    // passed this morning.)
    const many = Array.from({ length: 28 }, (_, index) =>
      owed({ id: `card-${index + 1}`, creditStatementDay: null, creditDueDay: index + 1 }),
    );
    const scheduledIds = () =>
      [...scheduledFor('main'), ...scheduledFor('trip')].map((request) => request.accountId);

    it.each([
      ['main', 'trip'],
      ['trip', 'main'],
    ])('keeps the soonest of both, %s opened first', async (first, second) => {
      const { MAX_BILL_DUE_REMINDERS, syncBillDueReminders } = load();
      const cards: Record<string, BillDueCard[]> = {
        main: many.slice(0, 14),
        trip: many.slice(14),
      };
      await syncBillDueReminders(first, cards[first], prefs);
      await syncBillDueReminders(second, cards[second], prefs);
      const ids = scheduledIds();
      expect(ids).toHaveLength(MAX_BILL_DUE_REMINDERS);
      expect(scheduledFor('main')[0].accountId).toBe('card-6');
      expect(ids).toContain('card-1');
      expect(ids).not.toContain('card-2');
      expect(ids).not.toContain('card-4');
    });

    it('gives the room back to the other ledger once one is paid', async () => {
      const { syncBillDueReminders } = load();
      await syncBillDueReminders('main', many.slice(0, 14), prefs);
      await syncBillDueReminders('trip', many.slice(14), prefs);
      // "trip" paid off: "main"'s held-back reminders come in.
      await syncBillDueReminders('trip', [], prefs);
      expect(scheduledFor('trip')).toEqual([]);
      expect(scheduledFor('main').map((request) => request.accountId)).toEqual(
        expect.arrayContaining(['card-1', 'card-2', 'card-4']),
      );
    });
  });

  it('schedules a ledger skipped for permission once it is granted, from any ledger', async () => {
    const { syncBillDueReminders } = load();
    mockPermission = 'undetermined';
    await syncBillDueReminders('main', [], prefs);
    await syncBillDueReminders('trip', visa, prefs);
    expect(scheduledFor('trip')).toEqual([]);
    mockPermission = 'granted';
    await syncBillDueReminders('main', [], prefs);
    expect(scheduledFor('trip')).toEqual([expect.objectContaining({ accountId: 'visa' })]);
  });

  it('tries a ledger again after its scheduling failed', async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', visa, prefs);
    await syncBillDueReminders('trip', visa, prefs);
    mockSchedule.mockImplementation(async (ledgerId: string) => {
      if (ledgerId === 'trip') throw new Error('transient');
    });
    await expect(syncBillDueReminders('main', visa, { ...prefs, hour: 20 })).rejects.toThrow(
      'transient',
    );
    mockSchedule.mockImplementation(async () => undefined);
    mockSchedule.mockClear();
    await syncBillDueReminders('main', visa, { ...prefs, hour: 20 });
    expect(mockSchedule.mock.calls.map(([ledgerId]) => ledgerId)).toEqual(['trip']);
    expect(scheduledFor('trip')).toEqual([
      expect.objectContaining({ date: new Date(2026, 11, 14, 20) }),
    ]);
  });

  it("leaves another ledger's reminders alone when only the open ledger's cards change", async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', visa, prefs);
    await syncBillDueReminders('shared', [], prefs);
    mockSchedule.mockClear();
    // A day later, after "main"'s reminder: a save in "shared" does not touch it.
    jest.setSystemTime(new Date(2026, 11, 14, 12));
    await syncBillDueReminders('shared', [owed({ id: 'amex', creditDueDay: 20 })], prefs);
    expect(mockSchedule.mock.calls.map(([ledgerId]) => ledgerId)).toEqual(['shared']);
  });

  it("finds an unopened ledger's bill as of when its cards were read", async () => {
    const { syncBillDueReminders } = load();
    // Read on 10 Dec: RM200 spent since the 25 Nov statement, billed 25 Dec
    // and due 15 Jan.
    const unbilled: BillDueCard = {
      account: card(),
      summary: summary({ outstanding: 200 }),
      asOf: new Date(2026, 11, 10, 10),
    };
    await syncBillDueReminders('main', [unbilled], prefs);
    await syncBillDueReminders('shared', [], prefs);
    // 26 Dec, after that statement closed, the time changes: "main" keeps the 15 Jan bill.
    jest.setSystemTime(new Date(2026, 11, 26, 10));
    await syncBillDueReminders('shared', [], { ...prefs, hour: 20 });
    expect(scheduledFor('main')).toEqual([
      expect.objectContaining({ date: new Date(2027, 0, 14, 20) }),
    ]);
  });

  it("cancels a paid ledger's reminders while another waits for permission", async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', visa, prefs);
    mockPermission = 'denied';
    // The time changes, so both ledgers are due again: "trip" cannot be
    // scheduled, but "main", now paid, is cancelled.
    await syncBillDueReminders('trip', visa, prefs);
    await syncBillDueReminders('main', [], { ...prefs, hour: 20 });
    expect(mockSchedule).toHaveBeenLastCalledWith('main', []);
    expect(mockSchedule.mock.calls.map(([ledgerId]) => ledgerId)).not.toContain('trip');
  });

  it('does not schedule the same set twice', async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', visa, prefs);
    await syncBillDueReminders('main', [owed()], { ...prefs });
    expect(mockSchedule).toHaveBeenCalledTimes(1);
  });

  it("clears every ledger's reminders when the setting is off, once", async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', visa, prefs);
    // Turned off while another ledger is open: the setting is the phone's, so
    // the first ledger's reminder must not fire either.
    await syncBillDueReminders('shared', [], off);
    await syncBillDueReminders('shared', [], off);
    expect(mockCancelAll).toHaveBeenCalledTimes(1);
    expect(mockSchedule).toHaveBeenCalledTimes(1);
  });

  it("brings the other ledgers' reminders back, on the days now chosen, when the setting is back on", async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', visa, prefs);
    await syncBillDueReminders('shared', [], prefs);
    await syncBillDueReminders('shared', [], off);
    mockSchedule.mockClear();
    // Back on while "shared" is open, with other days chosen meanwhile: "main"
    // (not open) gets its reminders back on those days.
    const now = { ...prefs, daysBefore: [3] } as BillDuePrefs;
    await syncBillDueReminders('shared', [], now);
    expect(scheduledFor('main')).toEqual([
      expect.objectContaining({ accountId: 'visa', daysBefore: 3 }),
    ]);
    const calls = mockSchedule.mock.calls.length;
    // Opening "main" later finds it already scheduled.
    await syncBillDueReminders('main', visa, now);
    expect(mockSchedule).toHaveBeenCalledTimes(calls);
  });

  it("moves every remembered ledger's reminders to a new time at once", async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', visa, prefs);
    await syncBillDueReminders('shared', [], prefs);
    await syncBillDueReminders('shared', [], { ...prefs, hour: 20 });
    expect(scheduledFor('main')).toEqual([
      expect.objectContaining({ date: new Date(2026, 11, 14, 20) }),
    ]);
  });

  it("cancels only a deleted ledger's reminders", async () => {
    const { cancelLedgerBillDueReminders, syncBillDueReminders } = load();
    await syncBillDueReminders('main', visa, prefs);
    await syncBillDueReminders('trip', visa, prefs);
    await cancelLedgerBillDueReminders('trip');
    expect(mockCancelAll).not.toHaveBeenCalled();
    expect(mockSchedule).toHaveBeenLastCalledWith('trip', []);
    // The open ledger keeps its reminder, and the deleted one is not brought back.
    await syncBillDueReminders('main', visa, prefs);
    expect(mockSchedule).toHaveBeenCalledTimes(3);
  });

  it('waits for permission before scheduling, and schedules once it is granted', async () => {
    const { syncBillDueReminders } = load();
    mockPermission = 'denied';
    await syncBillDueReminders('main', visa, prefs);
    expect(mockSchedule).not.toHaveBeenCalled();
    mockPermission = 'granted';
    await syncBillDueReminders('main', visa, prefs);
    expect(mockSchedule).toHaveBeenCalledTimes(1);
  });

  it("keeps each ledger's reminders apart", async () => {
    const { syncBillDueReminders } = load();
    await syncBillDueReminders('main', visa, prefs);
    // Opening another ledger syncs its own cards, not the first ledger's.
    await syncBillDueReminders('shared', [], prefs);
    await syncBillDueReminders('main', visa, prefs);
    expect(mockSchedule.mock.calls.map(([ledgerId]) => ledgerId)).toEqual(['main', 'shared']);
  });

  it('schedules again after a reset forgets what was scheduled', async () => {
    const { forgetScheduledBillDueReminders, syncBillDueReminders } = load();
    await syncBillDueReminders('main', visa, prefs);
    forgetScheduledBillDueReminders();
    await syncBillDueReminders('main', visa, prefs);
    expect(mockSchedule).toHaveBeenCalledTimes(2);
  });
});
