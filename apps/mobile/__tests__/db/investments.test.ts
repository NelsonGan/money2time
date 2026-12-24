import { SYNC_TABLES } from '~/features/cloudSync/lib/syncTables';
import { holdingPosition } from '~/features/investments/lib/investmentMath';
import { getDb, getSQLite } from '~/lib/db/client';
import { setActiveLedgerId } from '~/lib/db/ledgerScope';
import { accountsRepository } from '~/lib/repositories/accountsRepository';
import {
  investmentsRepository,
  type InvestmentTradeInput,
} from '~/lib/repositories/investmentsRepository';
import { marketPricesRepository } from '~/lib/repositories/marketPricesRepository';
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
      assetId: null,
      priceSource: 'manual',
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
        assetId: null,
        priceSource: 'manual',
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

  it('keeps the worth something was taken out of when another is typed that day', () => {
    const id = addGold(trade({ quantity: 1000, price: 1 }));
    const day = '2026-12-10';
    investmentsRepository.setPrices([{ holdingId: id, price: 1500, date: day }]);
    investmentsRepository.saveTrade(
      id,
      trade({ type: 'sell', date: day, quantity: 300, price: 1 }),
    );
    investmentsRepository.setPrices([{ holdingId: id, price: 1250, date: day }]);
    investmentsRepository.setPrices([{ holdingId: id, price: 1260, date: day }]);
    expect(entries().filter((entry) => entry.type === 'price')).toHaveLength(2);
    expect(holdingPosition({ unit: 'value' }, entries())).toMatchObject({
      value: 1260,
      realisedGain: 100,
    });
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

  describe('changed apart on two phones', () => {
    const sync = (sql: string) => app.connection.exec(sql);
    const cash = () => ledgerBalance(broker)! + investmentsRepository.cashDelta(broker);

    it('is no longer paid for by a transfer the other one deleted', () => {
      addGold(paidFromBank(4000));
      sync(`UPDATE transactions SET deleted_at = '2026-12-02'`);
      investmentsRepository.reconcile();
      expect(entries()[0]).toMatchObject({ cashAmount: null, transactionId: null });
      expect([ledgerBalance(bank), cash()]).toEqual([5000, 0]);
    });

    it('takes along what was bought of an investment the other one deleted', () => {
      const id = addGold(paidFromBank(4000));
      sync(`UPDATE investment_holdings SET deleted_at = '2026-12-02' WHERE id = '${id}'`);
      investmentsRepository.reconcile();
      expect(ledgerBalance(bank)).toBe(5000);
      expect(ledgerBalance(broker)).toBe(0);
      expect(
        app.connection.prepare('SELECT 1 FROM investment_entries WHERE deleted_at IS NULL').all(),
      ).toEqual([]);
    });

    it('leaves money of another ledger where it is', () => {
      const id = addGold(paidFromBank(4000));
      sync(`UPDATE transactions SET ledger_id = 'private'`);
      sync(`UPDATE investment_holdings SET deleted_at = '2026-12-02' WHERE id = '${id}'`);
      investmentsRepository.reconcile();
      expect(app.connection.prepare('SELECT deleted_at FROM transactions').get()).toEqual({
        deleted_at: null,
      });
    });

    it('moves units at the cost the other one corrected', () => {
      const id = addGold();
      const there = accountsRepository.create({
        name: 'There',
        type: 'investment',
        currency: 'MYR',
        startingBalance: 0,
        includeInTotals: true,
      });
      const holding = investmentsRepository.listHoldings()[0]!;
      accountsRepository.moveInvestment(
        { holdingId: id, quantity: 10, date: '2026-12-10' },
        { account: there, holding, price: null },
      );
      sync(`UPDATE investment_entries SET price = 300 WHERE type = 'buy'`);
      investmentsRepository.reconcile();
      expect(entries().map(({ price }) => price)).toEqual([300, 300, 300]);
      const changes = () => app.connection.prepare('SELECT total_changes() AS n').get()!.n;
      const before = changes();
      investmentsRepository.reconcile();
      // Nothing is left to put right, so phones do not answer each other for ever.
      expect(changes()).toBe(before);
    });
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

  describe('money paid out', () => {
    const income = (amount: number, accountId = bank) => ({
      type: 'income' as const,
      amount,
      currency: 'MYR',
      accountId,
      categoryId: null,
      date: '2026-12-10',
      note: 'Dividend, Gold',
    });

    it('is an income entry of the account that received it, corrected and deleted with it', () => {
      const id = addGold();
      const payout = { date: '2026-12-10', amount: 40, income: income(40), reinvest: null };
      investmentsRepository.savePayout(id, payout);
      const paid = () => entries().find((entry) => entry.type === 'dividend');
      expect(paid()).toMatchObject({ price: 40, quantity: 0, cashAmount: null });
      expect(ledgerBalance(bank)).toBe(5040);

      const transactionId = paid()!.transactionId!;
      transactionsRepository.update(transactionId, { note: 'Year end' });
      investmentsRepository.savePayout(
        id,
        { ...payout, amount: 45, income: income(45) },
        paid()!.id,
      );
      expect(paid()).toMatchObject({ price: 45, transactionId });
      expect(transactionsRepository.getById(transactionId)).toMatchObject({
        amount: 45,
        note: 'Year end',
      });

      // The income deleted on its own leaves the dividend in the history.
      transactionsRepository.softDelete(transactionId);
      expect(paid()).toMatchObject({ price: 45, transactionId: null });
      investmentsRepository.savePayout(id, payout, paid()!.id);
      expect(ledgerBalance(bank)).toBe(5040);
      investmentsRepository.deleteEntry(paid()!.id);
      expect(paid()).toBeUndefined();
      expect(ledgerBalance(bank)).toBe(5000);
    });

    it('goes with the investment account, though a bank received it', () => {
      const id = addGold();
      investmentsRepository.savePayout(id, {
        date: '2026-12-10',
        amount: 40,
        income: income(40),
        reinvest: null,
      });
      accountsRepository.softDelete(broker);
      expect(ledgerBalance(bank)).toBe(5000);
    });

    it('is no money kept in once the entry an older app gave it is gone', () => {
      const id = addGold();
      const paid = () => entries().find((entry) => entry.type === 'dividend')!;
      const payout = { date: '2026-12-10', amount: 40, income: income(40), reinvest: null };
      investmentsRepository.savePayout(id, payout);
      investmentsRepository.updateEntry(paid().id, { quantity: 40 }, '2026-12-11');
      investmentsRepository.forgetTradeMoney();
      expect(paid()).toMatchObject({ price: 40, quantity: 0, transactionId: null });
      investmentsRepository.savePayout(id, payout, paid().id);
      investmentsRepository.updateEntry(paid().id, { quantity: 40 }, '2026-12-11');
      transactionsRepository.softDelete(paid().transactionId!);
      expect(paid()).toMatchObject({ price: 40, quantity: 0, transactionId: null });
    });

    it('stays in when it is kept there, and leaves for a bank when corrected', () => {
      const id = addGold();
      const kept = { date: '2026-12-10', amount: 40, keptIn: true, income: null, reinvest: null };
      investmentsRepository.savePayout(id, kept);
      const paid = () => entries().find((entry) => entry.type === 'dividend')!;
      expect(paid()).toMatchObject({ price: 40, quantity: 40, transactionId: null });
      investmentsRepository.savePayout(
        id,
        { ...kept, keptIn: false, income: income(40) },
        paid().id,
      );
      expect(paid()).toMatchObject({ price: 40, quantity: 0 });
      expect(ledgerBalance(bank)).toBe(5040);
    });

    it('passes through the investment account’s cash when it buys more', () => {
      const id = addGold();
      investmentsRepository.savePayout(id, {
        date: '2026-12-10',
        amount: 40,
        income: income(40, broker),
        reinvest: trade({ date: '2026-12-10', quantity: 0.1, cashAmount: -40 }),
      });
      expect(holdingPosition({ unit: 'gram' }, entries())).toMatchObject({
        quantity: 10.1,
        invested: 4040,
        income: 40,
      });
      expect(ledgerBalance(broker)! + investmentsRepository.cashDelta(broker)).toBe(0);
    });

    it('stays, as no income, when transactions are cleared or its income becomes an expense', () => {
      const id = addGold();
      const payout = { date: '2026-12-10', amount: 40, income: income(40), reinvest: null };
      investmentsRepository.savePayout(id, payout);
      const paid = () => entries().find((entry) => entry.type === 'dividend')!;
      transactionsRepository.update(paid().transactionId!, { type: 'expense' });
      expect(paid()).toMatchObject({ price: 40, transactionId: null });
      investmentsRepository.savePayout(id, payout, paid().id);
      investmentsRepository.forgetTradeMoney();
      expect(paid()).toMatchObject({ price: 40, transactionId: null });
    });
  });

  it('records a split and corrects it', () => {
    const id = addGold();
    investmentsRepository.saveSplit(id, { date: '2026-12-10', from: 1, to: 10 });
    const line = entries().find((entry) => entry.type === 'split')!;
    expect(line).toMatchObject({ quantity: 10, price: 1, cashAmount: null });
    investmentsRepository.saveSplit(id, { date: '2026-12-11', from: 1, to: 5 }, line.id);
    expect(holdingPosition({ unit: 'gram' }, entries())).toMatchObject({ quantity: 50, price: 80 });
  });

  it('leaves alone a kind of line a newer app wrote', () => {
    const id = addGold();
    investmentsRepository.insertEntry(
      id,
      { type: 'merger' as never, date: '2026-12-12', price: 3 },
      '2026-12-12T00:00:00.000Z',
    );
    expect(entries()).toHaveLength(1);
  });

  describe('a move', () => {
    const details = {
      kind: 'metal' as const,
      name: 'Gold',
      symbol: 'XAU',
      logoId: 'metal/gold',
      unit: 'gram' as const,
      currency: 'MYR',
      assetId: null,
      priceSource: 'manual' as const,
    };
    const own = {
      name: 'Gold',
      type: 'investment' as const,
      currency: 'MYR',
      startingBalance: 0,
      includeInTotals: true,
      logoId: 'metal/gold',
    };
    const of = (holdingId: string) =>
      holdingPosition(
        { unit: 'gram' },
        entries().filter((entry) => entry.holdingId === holdingId),
      );

    it('makes units a single investment, and takes it back whole', () => {
      const id = addGold(trade(), 560);
      accountsRepository.moveInvestment(
        { holdingId: id, quantity: 4, date: '2026-12-21' },
        { account: own, holding: details, price: 560 },
      );
      const made = investmentsRepository.listHoldings().find((holding) => holding.id !== id)!;
      expect(made).toMatchObject({ solo: true, logoId: null });
      expect(of(id)).toMatchObject({ quantity: 6, value: 3360, realisedGain: 0 });
      expect(of(made.id)).toMatchObject({ quantity: 4, invested: 1600, value: 2240 });

      const arrived = entries().find((entry) => entry.type === 'move' && entry.quantity > 0)!;
      accountsRepository.undoInvestmentMove(arrived.moveId!);
      expect(of(id)).toMatchObject({ quantity: 10, value: 5600 });
      expect(investmentsRepository.listHoldings().map((holding) => holding.id)).toEqual([id]);
      expect(accountsRepository.getById(made.accountId)).toBeNull();
    });

    it('archives a single investment it empties, and brings it back when undone', () => {
      const solo = accountsRepository.createSoloInvestment(own, details, () => ({
        trade: trade(),
        price: null,
        priceDate: '2026-12-01',
      }));
      const { accountId } = investmentsRepository.listHoldings()[0]!;
      accountsRepository.moveInvestment(
        { holdingId: solo, quantity: 10, date: '2026-12-21', emptied: accountId },
        { account: broker, holding: details, price: 400 },
      );
      expect(accountsRepository.getById(accountId)!.archivedAt).not.toBeNull();
      const left = entries().find((entry) => entry.type === 'move' && entry.quantity < 0)!;
      accountsRepository.undoInvestmentMove(left.moveId!);
      expect(accountsRepository.getById(accountId)!.archivedAt).toBeNull();
      expect(investmentsRepository.listHoldings().map((holding) => holding.id)).toEqual([solo]);
      expect(of(solo).quantity).toBe(10);
    });

    it('is undone in its own ledger only, and leaves a portfolio archived by hand alone', () => {
      const id = addGold();
      accountsRepository.moveInvestment(
        { holdingId: id, quantity: 4, date: '2026-12-21' },
        { account: own, holding: details, price: 400 },
      );
      accountsRepository.update(broker, { archivedAt: '2026-12-22T00:00:00.000Z' });
      const lines = entries().filter((entry) => entry.type === 'move');
      // The same two lines, as a copy of the whole ledger has them.
      app.db.runSync(
        `INSERT INTO investment_holdings (id, ledger_id, account_id, kind, name, unit, currency, created_at, updated_at)
         VALUES ('copied', 'other', 'x', 'metal', 'Gold', 'gram', 'MYR', '', '')`,
      );
      for (const { quantity, price, date, createdAt, moveId } of lines) {
        app.db.runSync(
          `INSERT INTO investment_entries (id, holding_id, type, date, quantity, price, move_id, created_at, updated_at)
           VALUES (?, 'copied', 'move', ?, ?, ?, ?, ?, ?)`,
          [`copy${quantity}`, date, quantity, price, moveId, createdAt, createdAt],
        );
      }
      accountsRepository.undoInvestmentMove(lines[0]!.moveId!);
      expect(of(id).quantity).toBe(10);
      expect(accountsRepository.getById(broker)!.archivedAt).toBe('2026-12-22T00:00:00.000Z');
      const copies = app.db.getAllSync<{ deleted_at: string | null }>(
        `SELECT deleted_at FROM investment_entries WHERE holding_id = 'copied'`,
      );
      expect(copies.map((row) => row.deleted_at)).toEqual([null, null]);
    });

    it('joins the same thing already there, which stays when it is undone', () => {
      const id = addGold();
      const there = addGold(trade({ quantity: 5, price: 300 }));
      accountsRepository.moveInvestment(
        { holdingId: id, quantity: 5, date: '2026-12-21' },
        { holdingId: there, price: null },
      );
      expect(of(there)).toMatchObject({ quantity: 10, invested: 3500 });
      const arrived = entries().find((entry) => entry.type === 'move' && entry.quantity > 0)!;
      accountsRepository.undoInvestmentMove(arrived.moveId!);
      expect(of(there)).toMatchObject({ quantity: 5, invested: 1500 });
      expect(of(id).quantity).toBe(10);
    });

    const sideOf = (holdingId: string) =>
      entries().find((entry) => entry.type === 'move' && entry.holdingId === holdingId)!;

    it('takes what the units had paid out along, in proportion', () => {
      const id = addGold();
      investmentsRepository.savePayout(id, {
        date: '2026-12-05',
        amount: 100,
        income: null,
        reinvest: null,
      });
      const there = addGold(trade({ quantity: 5, price: 300 }));
      accountsRepository.moveInvestment(
        { holdingId: id, quantity: 4, date: '2026-12-21' },
        { holdingId: there, price: null },
      );
      expect(of(id)).toMatchObject({ incomeHeld: 60, income: 100 });
      expect(of(there)).toMatchObject({ incomeHeld: 40, income: 0 });
    });

    it('keeps the cost true wherever units went when their purchase is corrected', () => {
      const id = addGold();
      const next = addGold(trade({ quantity: 5, price: 300 }));
      const last = addGold(trade({ quantity: 5, price: 300 }));
      const date = '2026-12-21';
      accountsRepository.moveInvestment(
        { holdingId: id, quantity: 10, date },
        { holdingId: next, price: null },
      );
      accountsRepository.moveInvestment(
        { holdingId: next, quantity: 15, date },
        { holdingId: last, price: null },
      );
      expect(of(last).invested).toBeCloseTo(7000);
      const bought = entries().find((entry) => entry.holdingId === id && entry.type === 'buy')!;
      investmentsRepository.saveTrade(id, trade({ price: 500 }), bought.id);
      expect(sideOf(id).price).toBe(500);
      expect(of(id).invested).toBe(0);
      expect(of(last).invested).toBeCloseTo(8000);
    });

    it('loses nothing when a holding moves out bit by bit', () => {
      const id = addGold();
      investmentsRepository.savePayout(id, {
        date: '2026-12-05',
        amount: 0.5,
        income: null,
        reinvest: null,
      });
      const there = addGold(trade({ quantity: 5, price: 300 }));
      for (let count = 0; count < 10; count += 1) {
        accountsRepository.moveInvestment(
          { holdingId: id, quantity: 1, date: '2026-12-21' },
          { holdingId: there, price: null },
        );
      }
      expect(of(id)).toMatchObject({ quantity: 0, incomeHeld: 0 });
      expect(of(there)).toMatchObject({ quantity: 15, invested: 5500, incomeHeld: 0.5 });
    });

    it('follows a correction through any number of moves, however small the price', () => {
      const id = addGold(trade({ quantity: 1e9, price: 1e-8 }));
      const other = addGold(trade({ quantity: 1, price: 0 }));
      jest.useFakeTimers({ now: Date.now() });
      for (let count = 0; count < 41; count += 1) {
        jest.advanceTimersByTime(1000);
        const [from, to] = count % 2 === 0 ? [id, other] : [other, id];
        accountsRepository.moveInvestment(
          { holdingId: from, quantity: 1e9, date: '2026-12-21' },
          { holdingId: to, price: null },
        );
      }
      jest.useRealTimers();
      expect(of(other).invested).toBeCloseTo(10);
      const bought = entries().find((entry) => entry.holdingId === id && entry.type === 'buy')!;
      investmentsRepository.saveTrade(id, trade({ quantity: 1e9, price: 1.05e-8 }), bought.id);
      expect(of(other).invested).toBeCloseTo(10.5);
    });

    it('settles moves of one instant that feed each other, in whatever order', () => {
      const holdings = [
        addGold(trade({ quantity: 6, price: 100 })),
        ...[1, 2, 3].map(() => addGold(trade({ quantity: 0, price: 0 }))),
      ];
      const [a, b, c, d] = holdings as [string, string, string, string];
      const go = (from: string, to: string) =>
        accountsRepository.moveInvestment(
          { holdingId: from, quantity: 1, date: '2026-12-21' },
          { holdingId: to, price: null },
        );
      jest.useFakeTimers({ now: Date.now() });
      for (const to of [b, c, d]) go(a, to);
      jest.advanceTimersByTime(1000);
      go(c, d);
      go(b, c);
      go(a, b);
      jest.useRealTimers();
      const bought = entries().find((entry) => entry.holdingId === a && entry.type === 'buy')!;
      investmentsRepository.saveTrade(a, trade({ quantity: 6, price: 200 }), bought.id);
      expect(
        entries()
          .filter(({ type }) => type === 'move')
          .map(({ price }) => price),
      ).toEqual(Array.from({ length: 12 }, () => 200));
    });

    it.each(['source', 'destination'])(
      'corrects a line that arrives from another phone later, when the %s changes',
      (side) => {
        const id = addGold();
        const there = addGold(trade({ quantity: 5, price: 300 }));
        accountsRepository.moveInvestment(
          { holdingId: id, quantity: 4, date: '2026-12-21' },
          { holdingId: there, price: null },
        );
        const arrived = sideOf(there).id;
        const bought = entries().find((entry) => entry.holdingId === id && entry.type === 'buy')!;
        const hide = (at: string | null) =>
          app.db.runSync('UPDATE investment_entries SET deleted_at = ? WHERE id = ?', [
            at,
            arrived,
          ]);
        hide('2026-12-21T00:00:00.000Z');
        investmentsRepository.saveTrade(id, trade({ price: 500 }), bought.id);
        hide(null);
        expect(sideOf(there).price).toBe(400);
        const touched = side === 'source' ? id : there;
        investmentsRepository.setPrices([{ holdingId: touched, price: 510, date: '2026-12-21' }]);
        expect(sideOf(there).price).toBe(500);
      },
    );

    it('takes the price it brought along back, unless the user typed over it', () => {
      const id = addGold(trade(), 560);
      const there = addGold(trade({ quantity: 5, price: 300 }));
      const go = () =>
        accountsRepository.moveInvestment(
          { holdingId: id, quantity: 4, date: '2026-12-21' },
          { holdingId: there, price: 560 },
        );
      go();
      expect(of(there).price).toBe(560);
      accountsRepository.undoInvestmentMove(sideOf(id).moveId!);
      expect(of(there).price).toBe(300);
      go();
      investmentsRepository.setPrices([{ holdingId: there, price: 570, date: '2026-12-21' }]);
      accountsRepository.undoInvestmentMove(sideOf(id).moveId!);
      expect(of(there).price).toBe(570);
    });

    it('writes nothing when the other side is gone', () => {
      const id = addGold();
      for (const into of [
        { holdingId: 'gone', price: null },
        { account: 'gone', holding: details, price: 400 },
      ]) {
        expect(() =>
          accountsRepository.moveInvestment(
            { holdingId: id, quantity: 4, date: '2026-12-21' },
            into,
          ),
        ).toThrow();
      }
      expect(entries()).toHaveLength(1);
    });
  });

  describe('an automatic price', () => {
    const follow = { assetId: 'metal/gold', priceSource: 'auto' } as const;
    it('is switched on for an asset, and what was typed stays', () => {
      const id = addGold(trade(), 560);
      investmentsRepository.updateHolding(id, follow);
      expect(investmentsRepository.listHoldings()).toEqual([
        expect.objectContaining({ assetId: 'metal/gold', priceSource: 'auto' }),
      ]);
      expect(entries()).toHaveLength(2);
    });

    it('is switched off with its last prices kept, once however often it is', () => {
      const id = addGold();
      investmentsRepository.updateHolding(id, follow);
      investmentsRepository.updateHolding(id, { priceSource: 'manual' }, [
        { date: '2026-12-31', price: 600 },
        { date: '2027-01-05', price: 610 },
      ]);
      investmentsRepository.updateHolding(id, follow);
      investmentsRepository.updateHolding(id, { priceSource: 'manual' }, [
        { date: '2027-01-05', price: 615 },
      ]);
      expect(investmentsRepository.listHoldings()[0]).toMatchObject({
        assetId: 'metal/gold',
        priceSource: 'manual',
      });
      const kept = entries().filter(({ source }) => source === 'market');
      expect(kept.map(({ date, price }) => [date, price]).sort()).toEqual([
        ['2026-12-31', 600],
        ['2027-01-05', 615],
      ]);
      expect(holdingPosition({ unit: 'gram' }, entries()).value).toBe(6150);
    });

    it('is kept a day at a time, the last one fetched counting, and never synced', () => {
      const gold = { assetId: 'metal/gold', currency: 'USD' };
      const at = '2026-12-21T10:00:00.000Z';
      marketPricesRepository.save([
        { ...gold, day: '2026-12-21', price: 4000, asOf: at },
        { ...gold, day: '2026-12-20', price: 3990, asOf: '2026-12-20T23:59:59.000Z' },
        { ...gold, assetId: 'metal/silver', day: '2026-12-21', price: 50, asOf: at },
      ]);
      marketPricesRepository.save([
        { ...gold, day: '2026-12-21', price: 4010, asOf: at },
        // Seen before the one that is there: it is not the day's last.
        { ...gold, day: '2026-12-20', price: 1, asOf: '2026-12-20T09:00:00.000Z' },
      ]);
      expect(
        marketPricesRepository.list(['metal/gold']).map(({ day, price }) => [day, price]),
      ).toEqual([
        ['2026-12-20', 3990],
        ['2026-12-21', 4010],
      ]);
      expect(marketPricesRepository.list([])).toEqual([]);
      expect(SYNC_TABLES).not.toContain('market_prices');
    });
  });

  it('shows only the open ledger’s holdings', () => {
    addGold();
    setActiveLedgerId('other');
    expect(investmentsRepository.listHoldings()).toEqual([]);
    expect(entries()).toEqual([]);
    setActiveLedgerId('default');
  });
});
