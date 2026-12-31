import { getDb, getSQLite } from '~/lib/db/client';
import { setActiveLedgerId } from '~/lib/db/ledgerScope';
import { recurringRulesRepository } from '~/lib/repositories/recurringRulesRepository';

import { openAppDatabase } from '../helpers/appDatabase';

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
      VALUES ('bill', 'default', 'Bill', 'expense', 'parking', '${NOW}', '${NOW}');
  `);
});

afterEach(() => app.close());

const bill = {
  name: 'Internet',
  type: 'expense' as const,
  amount: 50,
  currency: 'MYR',
  accountId: 'cash',
  categoryId: 'bill',
  note: 'Internet',
  recurrencePattern: 'monthly' as const,
  nextRunDate: '2027-01-11',
};
const today = '2026-12-30T14:30:00.000';
const rules = recurringRulesRepository;
const saved = () => rules.list()[0]!;
const entries = () =>
  app.all('SELECT id, date, amount, account_id, category_id, note FROM transactions ORDER BY date');

it('records today, claims the scheduled id once and resumes on the original day next month', () => {
  rules.create(bill);
  const opened = saved();
  expect(rules.payBillEarly(opened, today)).toBe(true);
  expect(rules.payBillEarly(opened, today)).toBe(false);
  expect(saved().nextRunDate).toBe('2027-02-11');
  expect(rules.runDueTransactions('2027-01-11')).toEqual([]);
  expect(entries()).toEqual([
    {
      id: `rr:${opened.id}:2027-01-11`,
      date: today,
      amount: 50,
      account_id: 'cash',
      category_id: 'bill',
      note: 'Internet',
    },
  ]);
  // Even if a stale device restores the old schedule, the same run cannot post twice.
  rules.update(opened.id, { nextRunDate: bill.nextRunDate });
  expect(rules.payBillEarly(saved(), today)).toBe(false);
  rules.runDueTransactions('2027-02-11');
  expect(entries().map((row) => row.date)).toEqual([today, '2027-02-11']);
});

it('keeps the 31st through February and stops after the inclusive final bill', () => {
  rules.create({ ...bill, nextRunDate: '2027-01-31', endDate: '2027-03-31' });
  expect(rules.payBillEarly(saved(), today)).toBe(true);
  expect(saved()).toMatchObject({ nextRunDate: '2027-02-28', anchorDay: 31 });
  expect(rules.payBillEarly(saved(), today)).toBe(true);
  expect(saved().nextRunDate).toBe('2027-03-31');
  expect(rules.payBillEarly(saved(), today)).toBe(true);
  expect(saved().isActive).toBe(false);
  expect(rules.runDueTransactions('2027-04-30')).toEqual([]);
  expect(entries()).toHaveLength(3);
});

it('advances both weekday dates by one occurrence', () => {
  rules.create({
    ...bill,
    recurrencePattern: 'weekly',
    recurrenceWeekdays: [1, 3],
    recurrenceInterval: 2,
  });
  expect(rules.payBillEarly(saved(), today)).toBe(true);
  expect(saved()).toMatchObject({ nextRunDate: '2027-01-13', weekdayNextRun: '2027-01-13' });
  rules.runDueTransactions('2027-01-13');
  expect(saved().nextRunDate).toBe('2027-01-25');
  expect(entries()).toHaveLength(2);
});

it.each([
  { isActive: false },
  { type: 'income' as const },
  { instalmentCount: 3 },
  { endDate: '2027-01-10' },
  { nextRunDate: '2026-12-30' },
  { nextRunDate: '2026-12-29' },
])('rejects an ineligible rule %o', (changes) => {
  rules.create({ ...bill, ...changes });
  const before = saved();
  expect(rules.payBillEarly(before, today)).toBe(false);
  expect(saved()).toEqual(before);
  expect(entries()).toEqual([]);
});

it('rejects a confirmation from a different ledger or a changed bill', () => {
  rules.create(bill);
  const opened = saved();
  setActiveLedgerId('other');
  expect(rules.payBillEarly(opened, today)).toBe(false);
  setActiveLedgerId('default');
  app.connection.exec(
    "UPDATE recurring_rules SET amount=80, updated_at='2026-12-30T12:00:00.000Z'",
  );
  expect(rules.payBillEarly(opened, today)).toBe(false);
  expect(entries()).toEqual([]);
});

it('rolls the entry back if the schedule cannot advance', () => {
  rules.create(bill);
  app.connection.exec(
    "CREATE TRIGGER fail BEFORE UPDATE ON recurring_rules BEGIN SELECT RAISE(ABORT, 'write failed'); END",
  );
  expect(() => rules.payBillEarly(saved(), today)).toThrow();
  expect(entries()).toEqual([]);
  expect(saved().nextRunDate).toBe(bill.nextRunDate);
});

it('repairs a stale future schedule before showing paid bills as due again', () => {
  rules.create(bill);
  expect(rules.payBillEarly(saved(), today)).toBe(true);
  expect(rules.payBillEarly(saved(), today)).toBe(true);
  rules.update(saved().id, { nextRunDate: bill.nextRunDate });
  expect(rules.runDueTransactions(today)).toEqual([]);
  expect(saved().nextRunDate).toBe('2027-03-11');
  expect(entries()).toHaveLength(2);
});

it('sends no new charge alert when catching up over an early payment', () => {
  rules.create(bill);
  expect(rules.payBillEarly(saved(), today)).toBe(true);
  rules.update(saved().id, { nextRunDate: bill.nextRunDate });
  expect(rules.runDueTransactions(bill.nextRunDate)).toEqual([]);
  expect(saved().nextRunDate).toBe('2027-02-11');
  expect(rules.runDueTransactions('2027-02-11')).toHaveLength(1);
});

it.each([
  "UPDATE categories SET deleted_at = '2026-12-30'",
  "UPDATE accounts SET ledger_id = 'other'",
  "UPDATE accounts SET deleted_at = '2026-12-30'",
  'UPDATE recurring_rules SET amount = 90',
])('rejects a changed payment even when the rule timestamp stays the same (%s)', (change) => {
  rules.create(bill);
  const opened = saved();
  app.connection.exec(change);
  expect(rules.payBillEarly(opened, today)).toBe(false);
  expect(saved().nextRunDate).toBe(bill.nextRunDate);
  expect(entries()).toEqual([]);
});

it('stops at the first unpaid date when a due run is followed by a prepaid one', () => {
  rules.create(bill);
  expect(rules.payBillEarly(saved(), today)).toBe(true);
  rules.update(saved().id, { nextRunDate: '2026-12-11' });
  expect(rules.runDueTransactions(today)).toHaveLength(1);
  expect(saved().nextRunDate).toBe('2027-02-11');
  expect(entries().map(({ date }) => date)).toEqual(['2026-12-11', today]);
});
