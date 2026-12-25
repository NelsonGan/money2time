import type * as AppContextModule from '~/context/AppContext';
import { getDb, getSQLite } from '~/lib/db/client';
import { accountsRepository } from '~/lib/repositories/accountsRepository';
import { investmentsRepository } from '~/lib/repositories/investmentsRepository';
import { recurringRulesRepository } from '~/lib/repositories/recurringRulesRepository';

import { openAppDatabase } from '../helpers/appDatabase';
import { renderProvider, resetHooks } from '../helpers/hooksRuntime';

// An investment moved away leaves its account archived, through the app's real provider.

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

const { AppProvider, useApp: readApp } = require('~/context/AppContext') as typeof AppContextModule;

let db: ReturnType<typeof openAppDatabase>;

function settle() {
  for (let step = 0; step < 4; step += 1) {
    renderProvider(AppProvider as never);
    jest.advanceTimersByTime(100);
  }
  renderProvider(AppProvider as never);
}

beforeEach(() => {
  jest.useFakeTimers({ now: new Date('2026-12-25T10:00:00.000Z') });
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

it('pauses what repeats into an investment that was moved away', () => {
  const account = (name: string, type: 'debit' | 'investment') =>
    accountsRepository.create({
      name,
      type,
      currency: 'MYR',
      includeInTotals: true,
      startingBalance: 0,
    });
  const bank = account('Bank', 'debit');
  const broker = account('Broker', 'investment');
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
  const monthly = (name: string, isActive: boolean) =>
    recurringRulesRepository.create({
      name,
      type: 'transfer',
      amount: 100,
      currency: 'MYR',
      fromAccountId: bank,
      toAccountId: fund,
      recurrencePattern: 'monthly',
      recurrenceInterval: 1,
      nextRunDate: '2027-01-05',
      isActive,
    } as Parameters<typeof recurringRulesRepository.create>[0]);
  monthly('Save', true);
  monthly('Stopped before', false);
  settle();

  const { id } = readApp().investmentHoldings.find(({ accountId }) => accountId === fund)!;
  // Each write at its own time, as by hand.
  jest.advanceTimersByTime(1000);
  readApp().moveInvestment(id, { quantity: 1000, accountId: broker });
  settle();
  expect(accountsRepository.getById(fund)?.archivedAt).toBeTruthy();
  expect(readApp().recurringRules.map(({ isActive }) => isActive)).toEqual([false, false]);

  // Taken back, only what the move paused goes on.
  jest.advanceTimersByTime(1000);
  const line = readApp().investmentEntries.find(({ type }) => type === 'move')!;
  readApp().deleteInvestmentEntry(line.id);
  settle();
  expect(accountsRepository.getById(fund)?.archivedAt).toBeNull();
  const on = readApp().recurringRules.filter(({ isActive }) => isActive);
  expect(on.map(({ name }) => name)).toEqual(['Save']);
});
