/**
 * @jest-environment ./__tests__/environments/timeZoneEnvironment.js
 */
jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));

import { DEFAULT_LEDGER_ID } from '~/lib/db/ledgerScope';
import { homeOffsetFor, rewriteLegacyDates } from '~/lib/db/legacyDates';
import migration105 from '~/lib/db/migrations/105_local_transaction_dates';
import { dayKeyFromIsoLocal } from '~/utils/formatters';
import { resetLocalDays } from '~/utils/localDate';

import { openAppDatabase } from '../helpers/appDatabase';

// Dates older versions stored as UTC instants, rewritten once in the zone they
// were written in (lib/db/legacyDates.ts), on real SQLite with every migration.

const STAMP = '2026-12-01T05:00:00.000Z';

/** Set by the time zone environment named at the top of this file. */
declare const setTimeZone: (zone: string | undefined) => void;

/** Puts the phone in `zone`, dropping the local days cached in the old one. */
function changeTimeZone(zone: string | undefined) {
  setTimeZone(zone);
  resetLocalDays();
}

afterEach(() => changeTimeZone(undefined));

type App = ReturnType<typeof openAppDatabase>;

function addTransaction(app: App, id: string, date: string, deletedAt: string | null = null) {
  app.connection
    .prepare(
      `INSERT INTO transactions (id, ledger_id, type, amount, currency, date, created_at, updated_at, deleted_at)
        VALUES (?, ?, 'expense', 10, 'MYR', ?, ?, ?, ?)`,
    )
    .run(id, DEFAULT_LEDGER_ID, date, STAMP, STAMP, deletedAt);
}

function addRule(
  app: App,
  id: string,
  dates: { next: string; end?: string | null; planStart?: string | null },
) {
  app.connection
    .prepare(
      `INSERT INTO recurring_rules (id, ledger_id, name, type, amount, currency, recurrence_pattern,
          next_run_date, end_date, instalment_start_date, created_at, updated_at)
        VALUES (?, ?, 'Rent', 'expense', 100, 'MYR', 'monthly', ?, ?, ?, ?, ?)`,
    )
    .run(
      id,
      DEFAULT_LEDGER_ID,
      dates.next,
      dates.end ?? null,
      dates.planStart ?? null,
      STAMP,
      STAMP,
    );
}

const dateOf = (app: App, id: string) =>
  app.all('SELECT date, updated_at FROM transactions WHERE id = ?', id)[0];
const ruleOf = (app: App, id: string) =>
  app.all(
    'SELECT next_run_date, end_date, instalment_start_date FROM recurring_rules WHERE id = ?',
    id,
  )[0];

/** A Kuala Lumpur user's rows as 1.9.x stored them (the shapes in a real account). */
function seedKualaLumpurHistory(app: App) {
  // 1 December, picked in the editor: local midnight.
  addTransaction(app, 'allowance', '2026-11-30T16:00:00.000Z');
  addTransaction(app, 'parking', '2026-11-30T16:00:00.000Z');
  addTransaction(app, 'phone-bill', '2026-12-01T16:00:00.000Z');
  addTransaction(app, 'groceries', '2026-11-28T16:00:00.000Z');
  // Added on the spot at 23:42:10.531 on 1 December.
  addTransaction(app, 'supper', '2026-12-01T15:42:10.531Z');
  // Already in the new form.
  addTransaction(app, 'new-day', '2026-12-05');
  addTransaction(app, 'new-time', '2026-12-05T08:15:00.000');
  addTransaction(app, 'gone', '2026-11-30T16:00:00.000Z', STAMP);
  addRule(app, 'rent', {
    next: '2026-12-31T16:00:00.000Z',
    end: '2030-07-01T15:59:59.999Z',
  });
  addRule(app, 'plan', {
    next: '2027-01-14T16:00:00.000Z',
    planStart: '2026-11-14T16:00:00.000Z',
  });
}

describe('migration 105', () => {
  it('keeps every day a Kuala Lumpur user entered when it runs in Hanoi', () => {
    const app = openAppDatabase();
    seedKualaLumpurHistory(app);
    changeTimeZone('Asia/Ho_Chi_Minh');

    migration105.up(app.db);

    expect(dateOf(app, 'allowance')).toEqual({ date: '2026-12-01', updated_at: STAMP });
    expect(dateOf(app, 'parking')?.date).toBe('2026-12-01');
    expect(dateOf(app, 'phone-bill')?.date).toBe('2026-12-02');
    expect(dateOf(app, 'groceries')?.date).toBe('2026-11-29');
    expect(dateOf(app, 'supper')?.date).toBe('2026-12-01T23:42:10.531');
    expect(dateOf(app, 'new-day')?.date).toBe('2026-12-05');
    expect(dateOf(app, 'new-time')?.date).toBe('2026-12-05T08:15:00.000');
    // Nothing shows a deleted row, and rewriting it would only sync it again.
    expect(dateOf(app, 'gone')?.date).toBe('2026-11-30T16:00:00.000Z');
    expect(ruleOf(app, 'rent')).toEqual({
      next_run_date: '2027-01-01',
      end_date: '2030-07-01T23:59:59.999',
      instalment_start_date: null,
    });
    expect(ruleOf(app, 'plan')).toMatchObject({
      next_run_date: '2027-01-15',
      instalment_start_date: '2026-11-15',
    });
    // And Hanoi now shows them on their own days.
    expect(dayKeyFromIsoLocal(dateOf(app, 'allowance')!.date as string)).toBe('2026-12-01');
    expect(dayKeyFromIsoLocal(dateOf(app, 'supper')!.date as string)).toBe('2026-12-01');
    app.close();
  });

  it('reads them in the phone’s zone when that is where they were written', () => {
    const app = openAppDatabase();
    seedKualaLumpurHistory(app);
    changeTimeZone('Asia/Kuala_Lumpur');

    const result = rewriteLegacyDates(app.db);

    expect(result).toEqual({ transactions: 5, ruleDates: 4, fixedHomeOffset: null });
    expect(dateOf(app, 'allowance')?.date).toBe('2026-12-01');
    expect(dateOf(app, 'supper')?.date).toBe('2026-12-01T23:42:10.531');
    app.close();
  });

  it('finds nothing to do the second time', () => {
    const app = openAppDatabase();
    seedKualaLumpurHistory(app);
    changeTimeZone('Asia/Ho_Chi_Minh');
    expect(rewriteLegacyDates(app.db)).toMatchObject({ transactions: 5, fixedHomeOffset: 480 });
    const before = app.all('SELECT id, date FROM transactions ORDER BY id');

    expect(rewriteLegacyDates(app.db)).toEqual({
      transactions: 0,
      ruleDates: 0,
      fixedHomeOffset: null,
    });
    expect(app.all('SELECT id, date FROM transactions ORDER BY id')).toEqual(before);
    app.close();
  });

  it('follows daylight saving at home rather than one fixed offset', () => {
    const app = openAppDatabase();
    changeTimeZone('Europe/London');
    // Local midnights in London: GMT in winter, BST (UTC+1) in summer.
    addTransaction(app, 'winter', '2026-01-15T00:00:00.000Z');
    addTransaction(app, 'summer', '2026-07-14T23:00:00.000Z');
    addTransaction(app, 'summer-2', '2026-07-19T23:00:00.000Z');
    addTransaction(app, 'lunch', '2026-07-15T11:20:31.004Z');

    expect(rewriteLegacyDates(app.db).fixedHomeOffset).toBeNull();
    expect(dateOf(app, 'winter')?.date).toBe('2026-01-15');
    expect(dateOf(app, 'summer')?.date).toBe('2026-07-15');
    expect(dateOf(app, 'summer-2')?.date).toBe('2026-07-20');
    expect(dateOf(app, 'lunch')?.date).toBe('2026-07-15T12:20:31.004');
    app.close();
  });

  it('finds home from the user’s own entries, not runs stepped in UTC', () => {
    const app = openAppDatabase();
    changeTimeZone('Asia/Ho_Chi_Minh');
    // Two days picked in Kuala Lumpur, outnumbered by runs an older version
    // stepped at UTC midnight.
    addTransaction(app, 'allowance', '2026-11-30T16:00:00.000Z');
    addTransaction(app, 'parking', '2026-12-02T16:00:00.000Z');
    ['01', '02', '03', '04', '05'].forEach((day) =>
      addTransaction(app, `rr:rent:2026-12-${day}`, `2026-12-${day}T00:00:00.000Z`),
    );

    expect(rewriteLegacyDates(app.db).fixedHomeOffset).toBe(480);
    expect(dateOf(app, 'allowance')?.date).toBe('2026-12-01');
    expect(dateOf(app, 'parking')?.date).toBe('2026-12-03');
    // A run keeps the day it showed at home.
    expect(dateOf(app, 'rr:rent:2026-12-01')?.date).toBe('2026-12-01T08:00:00.000');
    app.close();
  });

  it('finds a western home when the update runs in Asia', () => {
    const app = openAppDatabase();
    changeTimeZone('Asia/Tokyo');
    // Days picked in Los Angeles (UTC−8 in winter), and lunch at 12:30 there.
    addTransaction(app, 'rent', '2026-12-01T08:00:00.000Z');
    addTransaction(app, 'gas', '2026-12-04T08:00:00.000Z');
    addTransaction(app, 'lunch', '2026-12-04T20:30:12.345Z');

    expect(rewriteLegacyDates(app.db).fixedHomeOffset).toBe(-480);
    expect(dateOf(app, 'rent')?.date).toBe('2026-12-01');
    expect(dateOf(app, 'gas')?.date).toBe('2026-12-04');
    expect(dateOf(app, 'lunch')?.date).toBe('2026-12-04T12:30:12.345');
    app.close();
  });

  it('reads offsets written out, and leaves values that are not dates', () => {
    const app = openAppDatabase();
    changeTimeZone('Asia/Kuala_Lumpur');
    addTransaction(app, 'colon', '2026-12-01T00:00:00.000+08:00');
    addTransaction(app, 'no-colon', '2026-12-01T09:30:00+0800');
    addTransaction(app, 'junk', 'garbageZ');

    expect(rewriteLegacyDates(app.db).transactions).toBe(2);
    expect(dateOf(app, 'colon')?.date).toBe('2026-12-01');
    expect(dateOf(app, 'no-colon')?.date).toBe('2026-12-01T09:30:00.000');
    expect(dateOf(app, 'junk')?.date).toBe('garbageZ');
    app.close();
  });
});

describe('homeOffsetFor', () => {
  const hanoi = () => 420;
  const klMidnight = (day: number) => Date.UTC(2026, 10, day - 1, 16);

  it('takes the offset most local midnights point at when the phone’s zone explains fewer', () => {
    const offsetAt = homeOffsetFor([klMidnight(1), klMidnight(2), klMidnight(9)], hanoi);
    expect(offsetAt(0)).toBe(480);
  });

  it('keeps the phone’s zone when it explains them', () => {
    const hanoiMidnight = Date.UTC(2026, 10, 30, 17);
    expect(homeOffsetFor([hanoiMidnight, klMidnight(2)], hanoi)).toBe(hanoi);
  });

  it('keeps the phone’s zone when nothing is shaped like a midnight', () => {
    expect(homeOffsetFor([Date.UTC(2026, 10, 1, 4, 12, 9, 301)], hanoi)).toBe(hanoi);
    expect(homeOffsetFor([], hanoi)).toBe(hanoi);
  });
});
