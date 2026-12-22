import { holdingPosition } from '~/features/investments/lib/investmentMath';
import { getDb, getSQLite } from '~/lib/db/client';
import { setActiveLedgerId } from '~/lib/db/ledgerScope';
import { accountsRepository } from '~/lib/repositories/accountsRepository';
import {
  investmentsRepository,
  type InvestmentTradeInput,
} from '~/lib/repositories/investmentsRepository';
import { transactionsRepository } from '~/lib/repositories/transactionsRepository';

import { openAppDatabase } from '../helpers/appDatabase';

// Investment accounts on real SQLite (migration 115): holdings, their dated
// entries, and the transfers that go with them.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

let app: ReturnType<typeof openAppDatabase>;
let broker: string;
let bank: string;

beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  setActiveLedgerId('default');
  const account = { currency: 'MYR', includeInTotals: true };
  broker = accountsRepository.create({
    ...account,
    name: 'Broker',
    type: 'investment',
    startingBalance: 0,
  });
  bank = accountsRepository.create({
    ...account,
    name: 'Bank',
    type: 'debit',
    startingBalance: 5000,
  });
});

afterEach(() => app.close());

const trade = (overrides: Partial<InvestmentTradeInput> = {}): InvestmentTradeInput => ({
  type: 'buy',
  date: '2026-12-01',
  quantity: 10,
  price: 400,
  fee: 0,
  cashAmount: null,
  transfer: null,
  ...overrides,
});
const paidFromBank = (amount: number) =>
  trade({
    cashAmount: -amount,
    transfer: {
      type: 'transfer',
      amount,
      currency: 'MYR',
      date: '2026-12-01',
      fromAccountId: bank,
      toAccountId: broker,
    },
  });
const addGold = (opening = trade(), price: number | null = null) =>
  investmentsRepository.createHolding(
    {
      accountId: broker,
      kind: 'metal',
      name: 'Gold',
      symbol: 'XAU',
      logoId: 'metal/gold',
      unit: 'gram',
      currency: 'MYR',
    },
    { trade: opening, price, priceDate: '2026-12-20' },
  );
const entries = () => investmentsRepository.listEntries();
const ledgerBalance = (id: string) =>
  accountsRepository.getBalances().find((row) => row.accountId === id)?.balance;

describe('investments storage', () => {
  it('reads an investment account back as one', () => {
    expect(accountsRepository.getById(broker)?.type).toBe('investment');
  });

  it('adds a holding with its purchase and what it is worth now', () => {
    const id = addGold(trade(), 560);
    expect(investmentsRepository.listHoldings()).toEqual([
      expect.objectContaining({ id, accountId: broker, kind: 'metal', unit: 'gram' }),
    ]);
    expect(entries()).toEqual([
      expect.objectContaining({ type: 'buy', quantity: 10, price: 400, source: 'manual' }),
      expect.objectContaining({ type: 'price', date: '2026-12-20', price: 560 }),
    ]);
  });

  it('adds an investment as an account of its own, paid for from a bank', () => {
    const id = accountsRepository.createSoloInvestment(
      {
        name: 'Gold bars',
        type: 'investment',
        logoId: 'custom:account-logos/bars.png',
        currency: 'MYR',
        startingBalance: 0,
        includeInTotals: true,
      },
      {
        kind: 'metal',
        name: 'Gold bars',
        symbol: 'XAU',
        logoId: 'custom:account-logos/bars.png',
        unit: 'gram',
        currency: 'MYR',
      },
      (accountId) => {
        const { transfer, ...paid } = paidFromBank(4000);
        return {
          trade: { ...paid, transfer: { ...transfer!, toAccountId: accountId } },
          price: 420,
          priceDate: '2026-12-20',
        };
      },
    );
    const [holding] = investmentsRepository.listHoldings();
    const account = accountsRepository.getById(holding!.accountId)!;
    expect(account).toMatchObject({
      name: 'Gold bars',
      type: 'investment',
      logoId: 'custom:account-logos/bars.png',
    });
    // One use of an upload, so replacing it on the account frees the file.
    expect(holding).toMatchObject({ id, solo: true, name: 'Gold bars', logoId: null });
    expect(entries()).toHaveLength(2);
    expect(ledgerBalance(bank)).toBe(1000);
    expect(ledgerBalance(account.id)! + investmentsRepository.cashDelta(account.id)).toBe(0);

    // Deleting it is deleting its account: the bank has its money back.
    accountsRepository.softDelete(account.id);
    expect(investmentsRepository.listHoldings()).toEqual([]);
    expect(entries()).toEqual([]);
    expect(ledgerBalance(bank)).toBe(5000);
  });

  it('keeps one typed price a day, the last one, and leaves a feed’s alone', () => {
    const holdingId = addGold();
    app.connection.exec(`
      INSERT INTO investment_entries (id, holding_id, type, date, price, source, created_at, updated_at)
        VALUES ('feed', '${holdingId}', 'price', '2026-12-21', 501, 'feed', '2026-12-21', '2026-12-21')
    `);
    investmentsRepository.setPrices([{ holdingId, price: 500, date: '2026-12-21' }]);
    investmentsRepository.setPrices([{ holdingId, price: 510, date: '2026-12-21' }]);
    investmentsRepository.setPrices([{ holdingId, price: 520, date: '2026-12-22' }]);
    const prices = entries().filter((entry) => entry.type === 'price');
    expect(prices.map(({ date, price, source }) => [date, price, source]).sort()).toEqual([
      ['2026-12-21', 501, 'feed'],
      ['2026-12-21', 510, 'manual'],
      ['2026-12-22', 520, 'manual'],
    ]);
  });

  it('corrects a price where it stands, and keeps one a day when it moves', () => {
    const holdingId = addGold(trade(), 560);
    investmentsRepository.setPrices([{ holdingId, price: 500, date: '2026-12-05' }]);
    const recorded = entries().find((entry) => entry.price === 560)!;
    investmentsRepository.correctPrice(recorded.id, 565, recorded.date);
    expect(entries().find((entry) => entry.id === recorded.id)).toMatchObject({
      price: 565,
      createdAt: recorded.createdAt,
    });
    // Moved, it is the last word on its new day, after a purchase already there.
    investmentsRepository.saveTrade(holdingId, trade({ date: '2026-12-05', price: 480 }));
    investmentsRepository.correctPrice(recorded.id, 505, '2026-12-05');
    expect(entries().filter((entry) => entry.type === 'price')).toEqual([
      expect.objectContaining({ id: recorded.id, date: '2026-12-05', price: 505 }),
    ]);
    expect(holdingPosition({ unit: 'gram' }, entries(), '2026-12-05').price).toBe(505);
  });

  it('knows what trades did to an account’s cash', () => {
    const id = addGold(trade({ cashAmount: -4000 }));
    investmentsRepository.saveTrade(id, trade({ type: 'sell', quantity: 1, cashAmount: 450 }));
    expect(investmentsRepository.cashDelta(broker)).toBe(-3550);
    expect(investmentsRepository.cashDelta(bank)).toBe(0);
  });

  it('pays for a purchase with a transfer that the entry owns', () => {
    addGold(paidFromBank(4000));
    const [purchase] = entries();
    expect(transactionsRepository.getById(purchase!.transactionId!)).toMatchObject({
      type: 'transfer',
      amount: 4000,
      fromAccountId: bank,
      toAccountId: broker,
    });
    expect(ledgerBalance(bank)).toBe(1000);

    // Corrected in place, so what the user wrote on it stays.
    transactionsRepository.update(purchase!.transactionId!, { note: 'December gold' });
    investmentsRepository.saveTrade(purchase!.holdingId, paidFromBank(3000), purchase!.id);
    const [corrected] = entries();
    expect(corrected).toMatchObject({ cashAmount: -3000, transactionId: purchase!.transactionId });
    expect(transactionsRepository.getById(purchase!.transactionId!)).toMatchObject({
      amount: 3000,
      note: 'December gold',
    });

    // No longer tracked: the transfer goes, and the bank has its money back.
    investmentsRepository.saveTrade(purchase!.holdingId, trade(), purchase!.id);
    expect(entries()[0]).toMatchObject({ cashAmount: null, transactionId: null });
    expect(ledgerBalance(bank)).toBe(5000);
  });

  it('takes the transfers along when an entry or the whole holding is deleted', () => {
    const id = addGold(paidFromBank(1000));
    investmentsRepository.saveTrade(id, paidFromBank(500));
    expect(ledgerBalance(bank)).toBe(3500);
    const second = entries().find((entry) => entry.cashAmount === -500)!;
    investmentsRepository.deleteEntry(second.id);
    expect(ledgerBalance(bank)).toBe(4000);
    investmentsRepository.deleteHolding(id);
    expect(ledgerBalance(bank)).toBe(5000);
    expect(investmentsRepository.listHoldings()).toEqual([]);
    expect(entries()).toEqual([]);
  });

  it('stops counting on a transfer deleted on its own, or with the account that paid', () => {
    addGold(paidFromBank(1000));
    const [first] = entries();
    transactionsRepository.softDelete(first!.transactionId!);
    expect(entries()[0]).toMatchObject({ quantity: 10, cashAmount: null, transactionId: null });
    expect(ledgerBalance(bank)).toBe(5000);

    investmentsRepository.saveTrade(first!.holdingId, paidFromBank(700), first!.id);
    expect(entries()[0]).toMatchObject({ cashAmount: -700 });
    accountsRepository.softDelete(bank);
    expect(entries()[0]).toMatchObject({ quantity: 10, cashAmount: null, transactionId: null });
  });

  it('stops counting on a transfer that no longer pays for it', () => {
    const id = addGold(paidFromBank(1000));
    const [purchase] = entries();
    const other = accountsRepository.create({
      name: 'Savings',
      type: 'debit',
      currency: 'MYR',
      startingBalance: 0,
      includeInTotals: true,
    });
    // Paid from somewhere else, it still pays.
    transactionsRepository.updateMany([
      { id: purchase!.transactionId!, input: { type: 'transfer', fromAccountId: other } },
    ]);
    expect(entries()[0]).toMatchObject({ cashAmount: -1000 });

    transactionsRepository.updateMany([
      { id: purchase!.transactionId!, input: { fromAccountId: bank, toAccountId: other } },
    ]);
    expect(entries()[0]).toMatchObject({ quantity: 10, cashAmount: null, transactionId: null });

    investmentsRepository.saveTrade(id, paidFromBank(700), purchase!.id);
    transactionsRepository.update(entries()[0]!.transactionId!, {
      type: 'expense',
      accountId: bank,
      fromAccountId: null,
      toAccountId: null,
    });
    expect(entries()[0]).toMatchObject({ cashAmount: null, transactionId: null });
  });

  it('goes with its account', () => {
    addGold(trade(), 560);
    accountsRepository.softDelete(broker);
    const live = app.connection
      .prepare(
        `SELECT (SELECT COUNT(*) FROM investment_holdings WHERE deleted_at IS NULL)
              + (SELECT COUNT(*) FROM investment_entries WHERE deleted_at IS NULL) AS n`,
      )
      .get() as { n: number };
    expect(live.n).toBe(0);
  });

  it('keeps what is owned, but not what paid for it, when transactions are cleared', () => {
    const id = addGold(paidFromBank(4000), 560);
    investmentsRepository.forgetTradeMoney();
    expect(investmentsRepository.listHoldings().map((holding) => holding.id)).toEqual([id]);
    expect(entries().map(({ cashAmount, transactionId }) => [cashAmount, transactionId])).toEqual([
      [null, null],
      [null, null],
    ]);
  });

  it('erases the open ledger’s holdings only, for an import', () => {
    addGold();
    setActiveLedgerId('other');
    investmentsRepository.purgeOpenLedger();
    setActiveLedgerId('default');
    expect(investmentsRepository.listHoldings()).toHaveLength(1);
    investmentsRepository.purgeOpenLedger();
    expect(entries()).toEqual([]);
    expect(investmentsRepository.listHoldings()).toEqual([]);
  });

  it('moves cash, not prices, when the account changes currency', () => {
    addGold(trade({ cashAmount: -4000 }));
    investmentsRepository.redenominateAccount(broker, 0.25);
    expect(entries()[0]).toMatchObject({ cashAmount: -1000, price: 400 });
  });

  it('shows only the open ledger’s holdings', () => {
    addGold();
    setActiveLedgerId('other');
    expect(investmentsRepository.listHoldings()).toEqual([]);
    expect(entries()).toEqual([]);
    setActiveLedgerId('default');
  });
});
