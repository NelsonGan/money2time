import type * as AppContextModule from '~/context/AppContext';
import { holdingPosition } from '~/features/investments/lib/investmentMath';
import { getDb, getSQLite } from '~/lib/db/client';
import { accountsRepository } from '~/lib/repositories/accountsRepository';
import { investmentsRepository } from '~/lib/repositories/investmentsRepository';
import { recurringRulesRepository } from '~/lib/repositories/recurringRulesRepository';

import { openAppDatabase } from '../helpers/appDatabase';
import { renderProvider, resetHooks } from '../helpers/hooksRuntime';

// Opening the app after months away, through its real provider.

jest.mock('react', () => require('../helpers/hooksRuntime').hooksReact);
jest.mock('react-native', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('expo-sqlite', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('expo-splash-screen', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('expo-file-system/next', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('expo-secure-store', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('expo-document-picker', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('expo-sharing', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('~/services/haptics', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('~/services/notifications', () => require('../helpers/hooksRuntime').anyModule());
jest.mock('~/services/autoBackup', () => ({
  registerBackgroundTask: jest.fn(),
  unregisterBackgroundTask: jest.fn(),
  runAutoBackupIfDue: async () => ({ skipped: true }),
}));
// No network: the rates are the ones stored below.
jest.mock('~/services/exchangeRates', () => ({
  ...jest.requireActual('~/services/exchangeRates'),
  runRateRefreshIfDue: async () => ({ skipped: true }),
  refreshRatesNow: async () => undefined,
}));
jest.mock('~/services/userAssetGc', () => ({
  runUserAssetGc: jest.fn(),
  runUserAssetGcBackfillOnce: jest.fn(),
}));
jest.mock('~/lib/db/client', () => ({
  getSQLite: jest.fn(),
  getDb: jest.fn(),
  initializeDatabase: () => ({ isDowngrade: false }),
}));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

const { AppProvider } = require('~/context/AppContext') as typeof AppContextModule;

let db: ReturnType<typeof openAppDatabase>;

beforeEach(() => {
  jest.useFakeTimers({ now: new Date('2026-12-10T10:00:00.000Z') });
  db = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(db.db);
  (getDb as jest.Mock).mockReturnValue(db.orm);
  db.db.execSync(`
    INSERT INTO settings (id,app_user_id,currency_code,currency_symbol,created_at,updated_at)
      VALUES ('primary','test','MYR','RM','x','x');
  `);
});
afterEach(() => {
  resetHooks();
  jest.useRealTimers();
  db.close();
});

it('takes a withdrawal from what the investment was given by itself before it', () => {
  const account = (name: string, type: 'debit' | 'investment') =>
    accountsRepository.create({
      name,
      type,
      currency: 'MYR',
      includeInTotals: true,
      startingBalance: 0,
    });
  const bank = account('Bank', 'debit');
  const fund = account('Fund', 'investment');
  db.db.withTransactionSync(() => {
    investmentsRepository.insertHolding(
      {
        accountId: fund,
        kind: 'savings',
        name: 'Fund',
        symbol: null,
        logoId: null,
        unit: 'value',
        currency: 'MYR',
        assetId: null,
        priceSource: 'manual',
      },
      true,
      {
        trade: {
          type: 'buy',
          date: '2026-09-01',
          quantity: 1000,
          price: 1,
          fee: 0,
          cashAmount: null,
          transfer: null,
        },
        price: null,
        priceDate: '2026-09-01',
      },
    );
  });
  const holding = investmentsRepository.listHoldings()[0]!;
  investmentsRepository.setContribution(holding.id, {
    id: 'c1',
    amount: 900,
    moneyAccountId: null,
    pattern: 'monthly',
    interval: 1,
    anchorDay: 1,
    startDate: '2026-10-01',
  });
  recurringRulesRepository.create({
    name: 'Out',
    type: 'transfer',
    amount: 900,
    currency: 'MYR',
    fromAccountId: fund,
    toAccountId: bank,
    recurrencePattern: 'monthly',
    recurrenceInterval: 1,
    nextRunDate: '2026-10-05',
  } as Parameters<typeof recurringRulesRepository.create>[0]);

  renderProvider(AppProvider as never);
  jest.advanceTimersByTime(500);
  renderProvider(AppProvider as never);
  // Three months of 900 in and 900 out.
  expect(holdingPosition(holding, investmentsRepository.listEntries()).value).toBe(1000);
});
