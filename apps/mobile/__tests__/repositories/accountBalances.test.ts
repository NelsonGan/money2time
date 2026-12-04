import { getDb, getSQLite } from '~/lib/db/client';
import { accountsRepository } from '~/lib/repositories/accountsRepository';

import { openAppDatabase } from '../helpers/appDatabase';

// Account balances on real SQLite (migration 099's covering indexes): the
// single-pass query must give exactly what summing every live row by hand
// gives, for every kind of row a balance counts.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

const NOW = '2026-12-01T00:00:00.000Z';
const TYPES = ['income', 'expense', 'transfer', 'balance_adjustment'] as const;

let app: ReturnType<typeof openAppDatabase>;

beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
});

function addAccount(id: string, type: string, startingBalance: number, ledgerId = 'default') {
  app.db.runSync(
    `INSERT INTO accounts (id, ledger_id, name, type, currency, starting_balance, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'MYR', ?, ?, ?)`,
    [id, ledgerId, id, type, startingBalance, NOW, NOW],
  );
}

describe('accountsRepository.getBalances', () => {
  it('matches a row-by-row sum for every row type, currency override and deleted row', () => {
    addAccount('cash', 'debit', 100);
    addAccount('card', 'credit', 0);
    addAccount('bank', 'debit', 50);
    addAccount('elsewhere', 'debit', 0, 'other-ledger');
    const ids = ['cash', 'card', 'bank', 'elsewhere'];

    let seed = 7;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;
    const expected = new Map<string, Record<string, number>>(
      ids.map((id) => [id, { income: 0, expense: 0, in: 0, out: 0, adjust: 0 }]),
    );
    for (let index = 0; index < 400; index += 1) {
      const type = pick(TYPES);
      const amount = Math.round(random() * 10000) / 100;
      const accountAmount = random() < 0.2 ? Math.round(random() * 10000) / 100 : null;
      const toAmount = random() < 0.2 ? Math.round(random() * 10000) / 100 : null;
      const deleted = random() < 0.1;
      const from = pick(ids);
      let to = pick(ids);
      while (to === from) to = pick(ids);
      const isTransfer = type === 'transfer';
      app.db.runSync(
        `INSERT INTO transactions (id, ledger_id, type, amount, currency, date, account_id,
           from_account_id, to_account_id, account_amount, to_amount, deleted_at, created_at, updated_at)
         VALUES (?, 'default', ?, ?, 'MYR', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          `t${index}`,
          type,
          amount,
          NOW,
          isTransfer ? null : from,
          isTransfer ? from : null,
          isTransfer ? to : null,
          accountAmount,
          toAmount,
          deleted ? NOW : null,
          NOW,
          NOW,
        ],
      );
      if (deleted) continue;
      if (isTransfer) {
        expected.get(to)!.in += toAmount ?? amount;
        expected.get(from)!.out += amount;
      } else {
        const bucket = { income: 'income', expense: 'expense', balance_adjustment: 'adjust' }[type];
        expected.get(from)![bucket] += accountAmount ?? amount;
      }
    }

    const accounts = accountsRepository.list();
    expect(accounts.map((account) => account.id).sort()).toEqual(['bank', 'card', 'cash']);
    const balances = new Map(
      accountsRepository.getBalances(accounts).map((row) => [row.accountId, row.balance]),
    );
    const starting: Record<string, number> = { cash: 100, card: 0, bank: 50 };
    for (const account of accounts) {
      const e = expected.get(account.id)!;
      const want =
        account.type === 'credit'
          ? starting[account.id]! + e.expense + e.out - e.income - e.in + e.adjust
          : starting[account.id]! + e.income + e.in - e.expense - e.out + e.adjust;
      expect(balances.get(account.id)).toBeCloseTo(want, 6);
    }
  });

  it('reads every sum from its covering index, not the table', () => {
    const queries: string[] = [];
    const getAllSync = app.db.getAllSync.bind(app.db);
    jest.spyOn(app.db, 'getAllSync').mockImplementation(((sql: string, ...params: never[]) => {
      queries.push(sql);
      return getAllSync(sql, ...params);
    }) as typeof app.db.getAllSync);
    addAccount('cash', 'debit', 0);
    accountsRepository.getBalances(accountsRepository.list());
    const balanceQuery = queries.find((sql) => sql.includes('transfer_in'))!;
    const plan = (
      getAllSync(`EXPLAIN QUERY PLAN ${balanceQuery}`, '["cash"]') as { detail: string }[]
    )
      .map((row) => row.detail)
      .join('\n');
    for (const index of [
      'idx_transactions_balance_account',
      'idx_transactions_balance_to_account',
      'idx_transactions_balance_from_account',
    ]) {
      expect(plan).toContain(`COVERING INDEX ${index}`);
    }
    expect(plan).not.toMatch(/SCAN transactions/);
  });
});
