import { getDb, getSQLite } from '~/lib/db/client';
import { setActiveLedgerId } from '~/lib/db/ledgerScope';
import { exchangeRatesRepository as rates } from '~/lib/repositories/exchangeRatesRepository';
import { settingsRepository } from '~/lib/repositories/settingsRepository';
import { changeMainCurrency } from '~/services/changeMainCurrency';

import { openAppDatabase } from '../helpers/appDatabase';

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

const change = { ledgerId: 'default', from: 'USD', to: 'MYR', rate: 4 };
let app: ReturnType<typeof openAppDatabase>;
beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  app.db.execSync(`
  INSERT INTO settings (id,app_user_id,created_at,updated_at) VALUES ('primary','test','x','x');
  INSERT INTO ledgers (id,currency_code,created_at,updated_at) VALUES ('work','USD','x','x');
  INSERT INTO transactions (id,ledger_id,type,amount,currency,reporting_currency,reporting_amount,fx_rate,account_amount,date,created_at,updated_at) VALUES
  ('a','default','expense',10,'USD','USD',10,1,NULL,'2026-01-01','x','x'),
  ('b','default','income',50,'MYR','USD',10,0.2,12,'2026-01-01','x','x'),
  ('c','default','expense',20,'EUR','USD',25,1.25,22,'2026-01-01','x','x'),
  ('d','work','expense',30,'USD','USD',30,1,NULL,'2026-01-01','x','x'),
  ('e','default','transfer',50,'USD',NULL,NULL,NULL,NULL,'2026-01-01','x','x');
  INSERT INTO monthly_wage_settings (id,month,wage_type,wage_amount,hours_worked_per_week,workdays_per_week,commute_minutes_per_workday,base_hourly_rate,true_hourly_rate,created_at,updated_at)
  VALUES('w','2026-01','monthly',1000,40,5,0,10,9,'x','x');
  INSERT INTO monthly_budgets (id,ledger_id,month,total_amount,currency,fx_rate,created_at,updated_at) VALUES
  ('a','default','2026-01',300,NULL,NULL,'x','x'),('b','default','2026-02',400,'MYR',0.2,'x','x'),('c','default','2026-03',500,'EUR',1.1,'x','x');
  `);
});
afterEach(() => {
  setActiveLedgerId('default');
  app.close();
});
it('revalues reporting snapshots and wages while keeping native amounts and budget limits', () => {
  rates.setManualRate('USD', 'EUR', 0.9, '2026-01-01');
  changeMainCurrency(change);
  expect(settingsRepository.get().currencyCode).toBe('MYR');
  expect(rates.getRate('MYR', 'USD')?.rate).toBe(0.25);
  expect(rates.getRate('MYR', 'EUR')?.rate).toBe(0.225);
  expect(
    app
      .all('SELECT amount,account_amount,reporting_amount,fx_rate FROM transactions ORDER BY id')
      .map(Object.values),
  ).toEqual([
    [10, null, 40, 4],
    [50, 12, 50, 1],
    [20, 22, 100, 5],
    [30, null, 30, 1],
    [50, null, null, null],
  ]);
  expect(
    app
      .all('SELECT total_amount,currency,fx_rate FROM monthly_budgets ORDER BY id')
      .map(Object.values),
  ).toEqual([
    [300, 'USD', 4],
    [400, null, null],
    [500, 'EUR', 4.4],
  ]);
  expect(
    app
      .all('SELECT wage_amount,base_hourly_rate,true_hourly_rate FROM monthly_wage_settings')
      .map(Object.values),
  ).toEqual([[4000, 40, 36]]);
});
it('lets totals follow the main currency again once it is the one they were shown in', () => {
  settingsRepository.updateSettings({ totalsCurrency: 'MYR' });
  changeMainCurrency(change);
  expect(settingsRepository.get().totalsCurrency).toBeNull();
});
it('rolls back even cached rates if an unpriced entry cannot be converted', () => {
  app.db.execSync("UPDATE transactions SET fx_rate=NULL, reporting_amount=amount WHERE id='c'");
  expect(() => changeMainCurrency(change)).toThrow('EUR');
  expect(rates.list()).toEqual([]);
  expect(settingsRepository.get().currencyCode).toBe('USD');
  rates.setManualRate('USD', 'EUR', 0.5, '2026-01-01');
  changeMainCurrency(change);
  expect(
    app.all("SELECT reporting_amount FROM transactions WHERE id='c'")[0].reporting_amount,
  ).toBe(160);
});
it('scopes changes to a secondary ledger and rejects stale or invalid requests', () => {
  setActiveLedgerId('work');
  expect(() => changeMainCurrency(change)).toThrow();
  expect(() => changeMainCurrency({ ...change, ledgerId: 'work', rate: 0 })).toThrow();
  changeMainCurrency({ ...change, ledgerId: 'work' });
  expect(settingsRepository.get().currencyCode).toBe('MYR');
  setActiveLedgerId('default');
  expect(settingsRepository.get().currencyCode).toBe('USD');
  expect(app.all('SELECT wage_amount FROM monthly_wage_settings')[0].wage_amount).toBe(1000);
  expect(
    app.all("SELECT reporting_amount FROM transactions WHERE id='d'")[0].reporting_amount,
  ).toBe(120);
});

it('keeps a linked claim valued when the old reporting snapshot was its only filing-currency amount', () => {
  changeMainCurrency(change);
  app.db.execSync(`
    INSERT INTO tax_profiles (id,ledger_id,country,year,name,created_at,updated_at)
    VALUES ('p','default','MY',2026,'Me','x','x');
    INSERT INTO tax_claims (id,profile_id,relief_key,transaction_id,amount,created_at,updated_at) VALUES
    ('1','p','lifestyle','a',NULL,'x','x'),
    ('2','p','lifestyle','b',NULL,'x','x'),
    ('3','p','lifestyle','c',25,'x','x');
  `);
  changeMainCurrency({ ledgerId: 'default', from: 'MYR', to: 'USD', rate: 0.25 });
  expect(
    app.all('SELECT transaction_id, amount FROM tax_claims ORDER BY id').map(Object.values),
  ).toEqual([
    ['a', 40],
    ['b', null],
    ['c', 25],
  ]);
});

it('rolls back every rewritten table when saving the new setting fails', () => {
  app.db.execSync(`CREATE TRIGGER fail_change BEFORE UPDATE OF currency_code ON settings
    BEGIN SELECT RAISE(ABORT, 'failed settings write'); END;`);
  expect(() => changeMainCurrency(change)).toThrow();
  expect(
    app.all("SELECT reporting_amount FROM transactions WHERE id='a'")[0].reporting_amount,
  ).toBe(10);
  expect(app.all("SELECT currency FROM monthly_budgets WHERE id='a'")[0].currency).toBeNull();
  expect(app.all('SELECT wage_amount FROM monthly_wage_settings')[0].wage_amount).toBe(1000);
  expect(rates.list()).toEqual([]);
});

it('leaves rates used by other ledgers alone and keeps spending transfers in reports', () => {
  rates.upsert('MYR', 'EUR', 0.23, '2026-01-02', 'api');
  rates.setManualRate('USD', 'EUR', 0.8, '2026-01-01');
  rates.setManualRate('MYR', 'USD', 0.24, '2026-01-01');
  app.db.execSync("UPDATE transactions SET counts_as_expense=1, to_amount=200 WHERE id='e'");
  changeMainCurrency(change);
  expect(rates.getRate('MYR', 'EUR')).toMatchObject({ rate: 0.23, source: 'api' });
  expect(rates.getRate('MYR', 'USD')?.rate).toBe(0.24);
  expect(
    app.all("SELECT amount,to_amount,reporting_amount FROM transactions WHERE id='e'")[0],
  ).toMatchObject({ amount: 50, to_amount: 200, reporting_amount: 200 });
});

it('cannot revalue a removed ledger whose settings update would be ignored', () => {
  setActiveLedgerId('work');
  app.db.execSync("UPDATE ledgers SET deleted_at='gone' WHERE id='work'");
  expect(() => changeMainCurrency({ ...change, ledgerId: 'work' })).toThrow('Ledger changed');
  expect(
    app.all("SELECT reporting_amount FROM transactions WHERE id='d'")[0].reporting_amount,
  ).toBe(30);
});
