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
