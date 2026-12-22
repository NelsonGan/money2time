import { holdingPosition } from '~/features/investments/lib/investmentMath';
import { getDb, getSQLite } from '~/lib/db/client';
import { setActiveLedgerId } from '~/lib/db/ledgerScope';
import { accountsRepository } from '~/lib/repositories/accountsRepository';
import {
  contributionEntryId,
  runDueContributions,
} from '~/lib/repositories/investmentContributions';
import { investmentsRepository } from '~/lib/repositories/investmentsRepository';
import { transactionsRepository } from '~/lib/repositories/transactionsRepository';
import type { InvestmentContribution } from '~/types';

import { openAppDatabase } from '../helpers/appDatabase';

// Money an investment is given by itself, on real SQLite (migration 116).

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

let app: ReturnType<typeof openAppDatabase>;
let savings: string;
let bank: string;
let epf: string;

beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  setActiveLedgerId('default');
  const account = { currency: 'MYR', includeInTotals: true };
  savings = accountsRepository.create({
    ...account,
    name: 'Savings',
    type: 'investment',
    startingBalance: 0,
  });
  bank = accountsRepository.create({
    ...account,
    name: 'Bank',
    type: 'debit',
    startingBalance: 5000,
  });
  epf = investmentsRepository.createHolding(
    {
      accountId: savings,
      kind: 'retirement',
      name: 'EPF',
      symbol: null,
      logoId: null,
      unit: 'value',
      currency: 'MYR',
      assetId: null,
      priceSource: 'manual',
    },
    {
      trade: {
        type: 'buy',
        date: '2026-09-25',
        quantity: 1000,
        price: 1,
        fee: 0,
        cashAmount: null,
        transfer: null,
      },
      price: null,
      priceDate: '2026-09-25',
    },
  );
});

afterEach(() => app.close());

const repeat = (overrides: Partial<InvestmentContribution> = {}) =>
  investmentsRepository.setContribution(epf, {
    amount: 100,
    moneyAccountId: null,
    pattern: 'monthly',
    interval: 1,
    anchorDay: 25,
    nextDate: '2026-10-25',
    ...overrides,
  });
const run = (today: string) => runDueContributions(({ name }) => `Bought ${name}`, today);
const saved = () => investmentsRepository.listHoldings()[0]!.contribution;
const entries = () => investmentsRepository.listEntries();
const balance = (id: string) => accountsRepository.getBalances().find((b) => b.accountId === id)!;

it('adds every one that fell due, each on its day, and only once', () => {
  repeat();
  expect(run('2026-10-24')).toBe(false);
  expect(run('2026-12-22')).toBe(true);
  expect(
    entries()
      .map(({ date }) => date)
      .sort(),
  ).toEqual(['2026-09-25', '2026-10-25', '2026-11-25']);
  expect(holdingPosition({ unit: 'value' }, entries())).toMatchObject({
    value: 1200,
    invested: 1200,
    gain: 0,
  });
  expect(saved()?.nextDate).toBe('2026-12-25');
  expect(run('2026-12-22')).toBe(false);
});

it('writes the row another phone would, and never one deleted since', () => {
  repeat();
  run('2026-10-25');
  const id = contributionEntryId(epf, '2026-10-25');
  expect(entries().some((entry) => entry.id === id)).toBe(true);
  investmentsRepository.deleteEntry(id);
  // This phone's copy of the holding came back as it was before the run.
  repeat();
  run('2026-10-25');
  expect(entries().map(({ date }) => date)).toEqual(['2026-09-25']);
  expect(saved()?.nextDate).toBe('2026-11-25');
});

it('is paid by a transfer from the bank it names, undone with it', () => {
  repeat({ moneyAccountId: bank });
  run('2026-10-25');
  expect(balance(bank).balance).toBe(4900);
  // What came in was spent at once, so none is left as cash.
  expect(balance(savings).balance + investmentsRepository.cashDelta(savings)).toBe(0);
  const entry = entries().find(({ date }) => date === '2026-10-25')!;
  expect(transactionsRepository.getById(entry.transactionId!)).toMatchObject({
    type: 'transfer',
    date: '2026-10-25',
    note: 'Bought EPF',
  });
  investmentsRepository.deleteEntry(entry.id);
  expect(balance(bank).balance).toBe(5000);
});

it('stops when an account of it is archived or deleted', () => {
  repeat({ moneyAccountId: bank });
  accountsRepository.update(bank, { archivedAt: '2026-10-01T00:00:00.000Z' });
  expect(run('2026-12-22')).toBe(true);
  expect(saved()).toBeNull();
  expect(entries()).toHaveLength(1);

  accountsRepository.update(bank, { archivedAt: null });
  repeat({ moneyAccountId: bank });
  accountsRepository.softDelete(bank);
  run('2026-12-22');
  expect(saved()).toBeNull();
});

it('stops at once when the account that pays is deleted', () => {
  repeat({ moneyAccountId: bank });
  accountsRepository.softDelete(bank);
  expect(saved()).toBeNull();
});

it('does not come back from a transfer whose delete arrived first', () => {
  repeat({ moneyAccountId: bank });
  run('2026-10-25');
  const id = contributionEntryId(epf, '2026-10-25');
  investmentsRepository.deleteEntry(id);
  app.db.runSync('DELETE FROM investment_entries WHERE id = ?', [id]);
  repeat({ moneyAccountId: bank });
  run('2026-10-25');
  expect(entries()).toHaveLength(1);
  expect(investmentsRepository.cashDelta(savings)).toBe(0);
});

describe('moved to another account', () => {
  const holding = {
    kind: 'retirement',
    name: 'EPF',
    symbol: null,
    logoId: null,
    unit: 'value',
    currency: 'MYR',
    assetId: null,
    priceSource: 'manual',
  } as const;
  const move = (quantity: number) => {
    const account = accountsRepository.create({
      name: 'Other',
      type: 'investment',
      currency: 'MYR',
      includeInTotals: true,
      startingBalance: 0,
    });
    accountsRepository.moveInvestment(
      { holdingId: epf, quantity, date: '2026-10-01' },
      { account, holding, price: null },
    );
    const at = (id: string) =>
      investmentsRepository.listHoldings().find(({ accountId }) => accountId === id);
    return { from: () => at(savings), to: () => at(account) };
  };

  it('goes on where all of it went, and back when the move is undone', () => {
    repeat();
    const { from, to } = move(1000);
    expect(from()?.contribution).toBeNull();
    expect(to()?.contribution).toMatchObject({ amount: 100, nextDate: '2026-10-25' });
    accountsRepository.undoInvestmentMove(entries().find(({ type }) => type === 'move')!.moveId!);
    expect(to()).toBeUndefined();
    expect(from()?.contribution).toMatchObject({ amount: 100, nextDate: '2026-10-25' });
  });

  it('stays while some of it does', () => {
    repeat();
    const { from, to } = move(400);
    expect(from()?.contribution).toMatchObject({ amount: 100 });
    expect(to()?.contribution).toBeNull();
  });
});

it('waits, still due, for an account that has not arrived and for a rate', () => {
  repeat({ moneyAccountId: 'on-another-phone' });
  expect(run('2026-12-22')).toBe(false);
  expect(saved()?.nextDate).toBe('2026-10-25');

  const abroad = accountsRepository.create({
    name: 'Abroad',
    type: 'debit',
    currency: 'NZD',
    includeInTotals: true,
    startingBalance: 0,
  });
  repeat({ moneyAccountId: abroad });
  expect(run('2026-12-22')).toBe(false);
  expect(entries()).toHaveLength(1);
});
