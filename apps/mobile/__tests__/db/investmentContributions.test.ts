import { holdingPosition } from '~/features/investments/lib/investmentMath';
import { getDb, getSQLite } from '~/lib/db/client';
import { copyLedgerRows } from '~/lib/db/ledgerCopy';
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

const schedule = {
  id: 'c1',
  amount: 100,
  moneyAccountId: null,
  pattern: 'monthly',
  interval: 1,
  anchorDay: 25,
} as const;
const repeat = (overrides: Partial<InvestmentContribution> = {}) =>
  investmentsRepository.setContribution(epf, {
    ...schedule,
    startDate: '2026-10-25',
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
  expect(run('2026-12-22')).toBe(false);
  expect(run('2026-12-25')).toBe(true);
  expect(entries()).toHaveLength(4);
});

it('writes the row another phone would, and never one deleted since', () => {
  repeat();
  run('2026-10-25');
  const id = contributionEntryId('c1', '2026-10-25');
  expect(entries().some((entry) => entry.id === id)).toBe(true);
  investmentsRepository.deleteEntry(id);
  run('2026-10-25');
  expect(entries().map(({ date }) => date)).toEqual(['2026-09-25']);
});

it('fills in a long history over several runs', () => {
  repeat({ pattern: 'daily', anchorDay: null, startDate: '2025-09-01' });
  expect(run('2026-10-25')).toBe(true);
  expect(entries()).toHaveLength(401);
  expect(run('2026-10-25')).toBe(true);
  expect(entries()).toHaveLength(421);
  expect(run('2026-10-25')).toBe(false);
});

it('leaves the investment as it was, so an offline phone undoes no change of another', () => {
  repeat();
  const row = () => app.db.getFirstSync('SELECT * FROM investment_holdings WHERE id = ?', [epf]);
  const before = row();
  run('2026-12-22');
  expect(entries()).toHaveLength(3);
  expect(row()).toEqual(before);
});

it('takes no money from an account of another ledger', () => {
  repeat({ moneyAccountId: bank });
  app.db.runSync("UPDATE accounts SET ledger_id = 'other' WHERE id = ?", [bank]);
  expect(run('2026-12-22')).toBe(false);
  expect(entries()).toHaveLength(1);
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
  const id = contributionEntryId('c1', '2026-10-25');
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
  const move = (quantity: number, date = '2026-10-01') => {
    const account = accountsRepository.create({
      name: 'Other',
      type: 'investment',
      currency: 'MYR',
      includeInTotals: true,
      startingBalance: 0,
    });
    accountsRepository.moveInvestment(
      { holdingId: epf, quantity, date },
      { account, holding, price: null },
    );
    const at = (id: string) =>
      investmentsRepository.listHoldings().find(({ accountId }) => accountId === id);
    return { from: () => at(savings), to: () => at(account) };
  };

  const goesOn = { id: 'c1', amount: 100, startDate: '2026-10-25' };

  it('goes on where all of it went, and back when the move is undone', () => {
    repeat();
    const { from, to } = move(1000);
    expect(from()?.contribution).toBeNull();
    expect(to()?.contribution).toMatchObject(goesOn);
    accountsRepository.undoInvestmentMove(entries().find(({ type }) => type === 'move')!.moveId!);
    expect(to()).toBeUndefined();
    expect(from()?.contribution).toMatchObject(goesOn);
  });

  it('is the same one on a phone that has not heard of the move', () => {
    repeat();
    run('2026-10-25');
    const { to } = move(1100, '2026-10-26');
    expect(to()?.contribution?.id).toBe('c1');
    // What the other phone added on the old holding is what this one would.
    expect(run('2026-10-25')).toBe(false);
    run('2026-11-25');
    expect(entries().some(({ id }) => id === contributionEntryId('c1', '2026-11-25'))).toBe(true);
  });

  it('comes back from an investment that was there before, and not from another move', () => {
    const there = accountsRepository.create({
      name: 'Other',
      type: 'investment',
      currency: 'MYR',
      includeInTotals: true,
      startingBalance: 0,
    });
    const opening = {
      trade: {
        type: 'buy' as const,
        date: '2026-09-01',
        quantity: 50,
        price: 1,
        fee: 0,
        cashAmount: null,
        transfer: null,
      },
      price: null,
      priceDate: '2026-09-01',
    };
    const other = investmentsRepository.createHolding({ ...holding, accountId: there }, opening);
    const third = investmentsRepository.createHolding({ ...holding, accountId: savings }, opening);
    const of = (id: string) =>
      investmentsRepository.listHoldings().find((item) => item.id === id)?.contribution;
    const into = { holdingId: other, price: null };
    const moveId = (holdingId: string) =>
      entries().find((line) => line.type === 'move' && line.holdingId === holdingId)!.moveId!;
    repeat();
    accountsRepository.moveInvestment({ holdingId: epf, quantity: 1000, date: '2026-10-01' }, into);
    accountsRepository.moveInvestment({ holdingId: third, quantity: 50, date: '2026-10-02' }, into);
    accountsRepository.undoInvestmentMove(moveId(third));
    expect(of(other)).toMatchObject(goesOn);
    expect(of(third)).toBeNull();
    accountsRepository.undoInvestmentMove(moveId(epf));
    expect(of(other)).toBeNull();
    expect(of(epf)).toMatchObject(goesOn);

    // With one on both sides neither is dropped unasked.
    investmentsRepository.setContribution(other, {
      ...schedule,
      id: 'c2',
      startDate: '2026-10-25',
    });
    expect(() =>
      accountsRepository.moveInvestment(
        { holdingId: epf, quantity: 1000, date: '2026-10-03' },
        into,
      ),
    ).toThrow();
    expect(of(epf)).toMatchObject(goesOn);
  });

  it('comes back with the move it went with, not one before it', () => {
    repeat();
    const { from, to } = move(400);
    accountsRepository.moveInvestment(
      { holdingId: epf, quantity: 600, date: '2026-10-02' },
      { holdingId: to()!.id, price: null },
    );
    const [first, second] = ['2026-10-01', '2026-10-02'].map(
      (day) => entries().find((line) => line.type === 'move' && line.date === day)!.moveId!,
    );
    accountsRepository.undoInvestmentMove(first!);
    expect(to()?.contribution).toMatchObject(goesOn);
    expect(from()?.contribution).toBeNull();
    accountsRepository.undoInvestmentMove(second!);
    expect(from()?.contribution).toMatchObject(goesOn);
  });

  it('leaves one started since where it is', () => {
    repeat();
    const { from, to } = move(1000);
    const there = to()!.id;
    investmentsRepository.saveTrade(there, {
      type: 'buy',
      date: '2026-10-02',
      quantity: 250,
      price: 1,
      fee: 0,
      cashAmount: null,
      transfer: null,
    });
    investmentsRepository.setContribution(there, {
      ...schedule,
      id: 'c2',
      startDate: '2026-11-02',
    });
    let made = 0;
    app.db.runSync(
      "INSERT INTO ledgers (id, name, created_at, updated_at) VALUES ('copy', 'Copy', 'x', 'x')",
    );
    copyLedgerRows(app.db as never, 'default', 'copy', () => `new${(made += 1)}`, '2026-12-22');
    const undo = () =>
      accountsRepository.undoInvestmentMove(entries().find(({ type }) => type === 'move')!.moveId!);
    undo();
    expect(to()?.contribution?.id).toBe('c2');
    expect(from()?.contribution).toBeNull();
    // Nor in a copy of the ledger, where it has another name.
    setActiveLedgerId('copy');
    undo();
    const repeating = investmentsRepository
      .listHoldings()
      .filter(({ contribution }) => contribution);
    expect(repeating.map(({ contribution }) => contribution!.startDate)).toEqual(['2026-11-02']);
    const boughtIn = entries().find(({ quantity }) => quantity === 250)!.holdingId;
    expect(repeating[0]!.id).toBe(boughtIn);
  });

  it('archives an investment it emptied, but not one with cash in it', () => {
    const solo = (startingBalance: number) => {
      const holdingId = accountsRepository.createSoloInvestment(
        { name: 'S', type: 'investment', currency: 'MYR', includeInTotals: true, startingBalance },
        holding,
        () => ({
          trade: {
            type: 'buy',
            date: '2026-09-01',
            quantity: 50,
            price: 1,
            fee: 0,
            cashAmount: null,
            transfer: null,
          },
          price: null,
          priceDate: '2026-09-01',
        }),
      );
      const emptied = investmentsRepository
        .listHoldings()
        .find(({ id }) => id === holdingId)!.accountId;
      accountsRepository.moveInvestment(
        { holdingId, quantity: 50, date: '2026-10-01', emptied },
        { holdingId: epf, price: null },
      );
      return accountsRepository.getById(emptied)!.archivedAt;
    };
    expect(solo(0)).not.toBeNull();
    expect(solo(38.33)).toBeNull();
  });

  it('comes back in a copy of the ledger too', () => {
    repeat();
    move(1000);
    let made = 0;
    app.db.runSync(
      "INSERT INTO ledgers (id, name, created_at, updated_at) VALUES ('copy', 'Copy', 'x', 'x')",
    );
    copyLedgerRows(app.db as never, 'default', 'copy', () => `new${(made += 1)}`, '2026-12-22');
    setActiveLedgerId('copy');
    accountsRepository.undoInvestmentMove(entries().find(({ type }) => type === 'move')!.moveId!);
    expect(investmentsRepository.listHoldings().map(({ contribution }) => contribution)).toEqual([
      expect.objectContaining({ amount: 100, startDate: '2026-10-25' }),
    ]);
  });

  it('stays while some of it does', () => {
    repeat();
    const { from, to } = move(400);
    expect(from()?.contribution).toMatchObject({ amount: 100 });
    expect(to()?.contribution).toBeNull();
  });
});

it('drops a transfer the purchase that won does not name, but not one the user made theirs', () => {
  repeat({ moneyAccountId: bank });
  run('2026-11-25');
  const [october, november] = ['2026-10-25', '2026-11-25'].map((day) =>
    contributionEntryId('c1', day),
  );
  // Cloud Sync brought both purchases from a phone where they were not tracked.
  app.db.runSync(
    "UPDATE investment_entries SET cash_amount = NULL, transaction_id = NULL WHERE id LIKE 'ic:%'",
  );
  app.db.runSync("UPDATE transactions SET updated_at = '2027-01-01' WHERE id = ?", [
    `${november}:transfer`,
  ]);
  expect(run('2026-11-25')).toBe(true);
  expect(transactionsRepository.getById(`${october}:transfer`)).toBeNull();
  expect(transactionsRepository.getById(`${november}:transfer`)).not.toBeNull();
  expect(balance(bank).balance).toBe(4900);
});

it('waits, still due, for an account that has not arrived and for a rate', () => {
  repeat({ moneyAccountId: 'on-another-phone' });
  expect(run('2026-12-22')).toBe(false);
  expect(entries()).toHaveLength(1);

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

it('goes on in a copy of the ledger from the first day not yet added', () => {
  repeat();
  run('2026-10-25');
  investmentsRepository.deleteEntry(contributionEntryId('c1', '2026-10-25'));
  let made = 0;
  copyLedgerRows(app.db as never, 'default', 'copy', () => `new${(made += 1)}`, '2026-12-22');
  expect(
    app.db.getFirstSync(
      "SELECT repeat_id, repeat_start_date FROM investment_holdings WHERE ledger_id = 'copy'",
    ),
  ).toEqual({ repeat_id: null, repeat_start_date: '2026-11-25' });
});
