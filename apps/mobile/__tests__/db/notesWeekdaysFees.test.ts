import { getDb, getSQLite } from '~/lib/db/client';
import { setActiveLedgerId } from '~/lib/db/ledgerScope';
import { receiptSplitsRepository } from '~/lib/repositories/receiptSplitsRepository';
import { recurringRulesRepository } from '~/lib/repositories/recurringRulesRepository';

import { openAppDatabase } from '../helpers/appDatabase';

// Migration 125 on real SQLite: the weekdays a recurring rule runs on, and the
// fees of a split receipt, saved and read back.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

const NOW = '2026-12-31T00:00:00.000Z';
let app: ReturnType<typeof openAppDatabase>;

beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  setActiveLedgerId('default');
  app.connection.exec(`
    INSERT INTO accounts (id, ledger_id, name, type, currency, created_at, updated_at)
      VALUES ('cash', 'default', 'Cash', 'debit', 'MYR', '${NOW}', '${NOW}');
    INSERT INTO categories (id, ledger_id, name, type, icon, created_at, updated_at)
      VALUES ('parking', 'default', 'Parking', 'expense', 'parking', '${NOW}', '${NOW}');
  `);
});

afterEach(() => app.close());

const parking = {
  name: 'Parking',
  type: 'expense' as const,
  amount: 10,
  currency: 'MYR',
  accountId: 'cash',
  categoryId: 'parking',
  recurrencePattern: 'weekly' as const,
  recurrenceWeekdays: [1, 2, 3, 4, 5],
  // A Saturday.
  nextRunDate: '2027-01-02',
};
const saved = () => recurringRulesRepository.list()[0]!;

describe('a rule on several weekdays', () => {
  it('starts on the first of them and writes one entry on each', () => {
    recurringRulesRepository.create(parking);
    expect(saved()).toMatchObject({
      recurrenceWeekdays: [1, 2, 3, 4, 5],
      nextRunDate: '2027-01-04',
    });

    recurringRulesRepository.runDueTransactions('2027-01-12');
    const dates = app.connection
      .prepare('SELECT date FROM transactions ORDER BY date')
      .all()
      .map((row) => (row as { date: string }).date);
    expect(dates).toEqual([
      '2027-01-04',
      '2027-01-05',
      '2027-01-06',
      '2027-01-07',
      '2027-01-08',
      '2027-01-11',
      '2027-01-12',
    ]);
    expect(saved().nextRunDate).toBe('2027-01-13');
  });

  it('keeps them through a change that leaves them out', () => {
    recurringRulesRepository.create(parking);
    recurringRulesRepository.update(saved().id, { amount: 12 });
    expect(saved()).toMatchObject({ amount: 12, recurrenceWeekdays: [1, 2, 3, 4, 5] });
  });

  it('moves the next run onto new ones, and drops them when it is no longer weekly', () => {
    recurringRulesRepository.create(parking);
    recurringRulesRepository.update(saved().id, {
      recurrencePattern: 'weekly',
      recurrenceWeekdays: [0, 6],
      nextRunDate: '2027-01-04',
    });
    expect(saved()).toMatchObject({ recurrenceWeekdays: [0, 6], nextRunDate: '2027-01-09' });
    recurringRulesRepository.update(saved().id, { recurrencePattern: 'monthly' });
    expect(
      app.connection.prepare('SELECT recurrence_weekdays AS days FROM recurring_rules').get(),
    ).toEqual({ days: null });
  });

  it('takes only its days, or only its next run', () => {
    recurringRulesRepository.create(parking);
    recurringRulesRepository.update(saved().id, { recurrenceWeekdays: [0, 6] });
    expect(saved()).toMatchObject({ recurrenceWeekdays: [0, 6], nextRunDate: '2027-01-09' });
    recurringRulesRepository.update(saved().id, { nextRunDate: '2027-01-12' });
    expect(saved()).toMatchObject({ recurrenceWeekdays: [0, 6], nextRunDate: '2027-01-16' });
  });

  const runDates = () =>
    app.connection
      .prepare('SELECT date FROM transactions ORDER BY date')
      .all()
      .map((row) => (row as { date: string }).date);
  /** An app from before weekdays runs the rule: one entry, a week on, the anchor as it was. */
  const runByOlderApp = (day: string, next: string) => {
    const { id } = saved();
    app.connection.exec(`
      INSERT INTO transactions (id, ledger_id, type, amount, currency, date, created_at, updated_at)
        VALUES ('rr:${id}:${day}', 'default', 'expense', 10, 'MYR', '${day}', '${NOW}', '${NOW}');
      UPDATE recurring_rules SET next_run_date = '${next}';
    `);
  };

  it('makes the days an older app stepped over, and nothing twice', () => {
    recurringRulesRepository.create(parking);
    runByOlderApp('2027-01-04', '2027-01-11');
    recurringRulesRepository.runDueTransactions('2027-01-07');
    expect(runDates()).toEqual(['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07']);
    expect(saved().nextRunDate).toBe('2027-01-08');
    recurringRulesRepository.runDueTransactions('2027-01-07');
    expect(runDates()).toHaveLength(4);
  });

  it('makes them all after an older app ran it more than once', () => {
    recurringRulesRepository.create(parking);
    runByOlderApp('2027-01-04', '2027-01-11');
    runByOlderApp('2027-01-11', '2027-01-18');
    recurringRulesRepository.runDueTransactions('2027-01-12');
    expect(runDates()).toEqual([
      '2027-01-04',
      '2027-01-05',
      '2027-01-06',
      '2027-01-07',
      '2027-01-08',
      '2027-01-11',
      '2027-01-12',
    ]);
  });

  it('leaves a next run postponed in the older app after it ran', () => {
    recurringRulesRepository.create(parking);
    runByOlderApp('2027-01-04', '2027-01-11');
    app.connection.exec("UPDATE recurring_rules SET next_run_date = '2027-01-18'");
    recurringRulesRepository.runDueTransactions('2027-01-12');
    expect(runDates()).toEqual(['2027-01-04']);
  });

  it('goes on when both apps made the same run and the older one synced last', () => {
    recurringRulesRepository.create(parking);
    recurringRulesRepository.runDueTransactions('2027-01-04');
    app.connection.exec("UPDATE recurring_rules SET next_run_date = '2027-01-11'");
    recurringRulesRepository.runDueTransactions('2027-01-06');
    expect(runDates()).toEqual(['2027-01-04', '2027-01-05', '2027-01-06']);
  });

  it('says nothing when the older app already made all that was due', () => {
    recurringRulesRepository.create(parking);
    runByOlderApp('2027-01-04', '2027-01-11');
    expect(recurringRulesRepository.runDueTransactions('2027-01-04')).toEqual([]);
    expect(saved().nextRunDate).toBe('2027-01-05');
    expect(recurringRulesRepository.runDueTransactions('2027-01-05')).toHaveLength(1);
  });

  it('keeps a next run an older app or an assistant moved a week, with no entry made', () => {
    recurringRulesRepository.create(parking);
    app.connection.exec("UPDATE recurring_rules SET next_run_date = '2027-01-11'");
    recurringRulesRepository.runDueTransactions('2027-01-08');
    expect(runDates()).toEqual([]);
    recurringRulesRepository.runDueTransactions('2027-01-11');
    expect(runDates()).toEqual(['2027-01-11']);
  });

  it('leaves a paused rule, and a next run the user moved, alone', () => {
    recurringRulesRepository.create(parking);
    recurringRulesRepository.runDueTransactions('2027-01-04');
    recurringRulesRepository.update(saved().id, { nextRunDate: '2027-01-11' });
    recurringRulesRepository.runDueTransactions('2027-01-08');
    expect(runDates()).toEqual(['2027-01-04']);
    recurringRulesRepository.update(saved().id, { isActive: false });
    recurringRulesRepository.runDueTransactions('2027-01-15');
    expect(runDates()).toEqual(['2027-01-04']);
  });

  it('does not backfill a weekly rule that has run for months and gains days', () => {
    recurringRulesRepository.create({
      ...parking,
      recurrenceWeekdays: null,
      nextRunDate: '2026-11-02',
    });
    recurringRulesRepository.runDueTransactions('2027-01-04');
    const before = runDates().length;
    recurringRulesRepository.update(saved().id, { recurrenceWeekdays: [1, 2] });
    recurringRulesRepository.runDueTransactions('2027-01-08');
    expect(runDates()).toHaveLength(before);
    expect(saved().nextRunDate).toBe('2027-01-11');
  });

  it('is a plain weekly rule without them', () => {
    recurringRulesRepository.create({ ...parking, recurrenceWeekdays: undefined });
    expect(saved()).toMatchObject({ recurrenceWeekdays: null, nextRunDate: '2027-01-02' });
  });
});

it('reads a fee of a split receipt back as one', () => {
  receiptSplitsRepository.createForTransaction('t1', {
    currency: 'MYR',
    source: 'manual',
    items: [
      { name: 'Latte', lineTotal: 12, shares: [{ personName: '', isSelf: true }] },
      { name: 'Delivery fee', lineTotal: 6.5, isFee: true, shares: [{ personName: 'Mei' }] },
    ],
  });
  expect(
    receiptSplitsRepository.getByTransactionId('t1')!.items.map(({ name, isFee }) => [name, isFee]),
  ).toEqual([
    ['Latte', false],
    ['Delivery fee', true],
  ]);
});
