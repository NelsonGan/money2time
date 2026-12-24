import { getDb, getSQLite } from '~/lib/db/client';
import { exchangeRatesRepository as rates } from '~/lib/repositories/exchangeRatesRepository';
import { refreshRatesNow, runRateRefreshIfDue } from '~/services/exchangeRates';

import { openAppDatabase } from '../helpers/appDatabase';

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

let app: ReturnType<typeof openAppDatabase>;
beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  app.db.execSync(
    "INSERT INTO settings (id,app_user_id,currency_code,created_at,updated_at) VALUES ('primary','test','USD','x','x')",
  );
  rates.setManualRate('USD', 'EUR', 0.5, '2026-01-01');
  rates.setManualRate('USD', 'JPY', 100, '2026-01-01');
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => [
      { date: '2026-12-23', base: 'USD', quote: 'EUR', rate: 0.9 },
      { date: '2026-12-23', base: 'USD', quote: 'JPY', rate: 150 },
      { date: '2026-12-23', base: 'USD', quote: 'GBP', rate: 0.8 },
    ],
  });
});
afterEach(() => app.close());

it('returns only the chosen currency to the automatic rate', async () => {
  await refreshRatesNow(() => 'EUR');
  expect(rates.getRate('USD', 'EUR')).toMatchObject({
    rate: 0.9,
    source: 'api',
    asOfDate: '2026-12-23',
  });
  expect(rates.getRate('USD', 'JPY')).toMatchObject({ rate: 100, source: 'manual' });
});

it('leaves every manual rate alone on an ordinary update', async () => {
  await refreshRatesNow();
  expect(rates.getRate('USD', 'EUR')).toMatchObject({ rate: 0.5, source: 'manual' });
});

it('keeps the manual rate when the download fails', async () => {
  (global.fetch as jest.Mock).mockRejectedValue(new Error('offline'));
  expect((await refreshRatesNow(() => 'EUR')).ok).toBe(false);
  expect(rates.getRate('USD', 'EUR')).toMatchObject({ rate: 0.5, source: 'manual' });
});

it('keeps a rate typed after the user gave up on the download', async () => {
  let wanted = true;
  const refresh = refreshRatesNow(() => (wanted ? 'EUR' : undefined));
  wanted = false;
  rates.setManualRate('USD', 'EUR', 0.95, '2026-12-23');
  expect((await refresh).ok).toBe(true);
  expect(rates.getRate('USD', 'EUR')).toMatchObject({ rate: 0.95, source: 'manual' });
});

it('downloads early when another phone returned a rate to automatic', async () => {
  await refreshRatesNow();
  await runRateRefreshIfDue();
  expect(global.fetch).toHaveBeenCalledTimes(1);
  // As the sync engine leaves it.
  app.db.execSync(
    "UPDATE exchange_rates SET source = 'api', as_of_date = '', updated_at = '' WHERE quote_currency = 'EUR'",
  );
  await runRateRefreshIfDue();
  expect(global.fetch).toHaveBeenCalledTimes(2);
  expect(rates.getRate('USD', 'EUR')).toMatchObject({ rate: 0.9, asOfDate: '2026-12-23' });
});
