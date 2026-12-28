import { holdingPosition } from '~/features/investments/lib/investmentMath';
import { getDb, getSQLite } from '~/lib/db/client';
import { setActiveLedgerId } from '~/lib/db/ledgerScope';
import { accountsRepository } from '~/lib/repositories/accountsRepository';
import { investmentsRepository } from '~/lib/repositories/investmentsRepository';
import {
  changeTransfers,
  deleteRefusal,
  deleteTransfers,
  mostToTransferOut,
  restoreLostTransferLines,
  settleInvestmentTransfer,
} from '~/lib/repositories/investmentTransfers';
import { recurringRulesRepository } from '~/lib/repositories/recurringRulesRepository';
import { transactionsRepository } from '~/lib/repositories/transactionsRepository';

import { openAppDatabase } from '../helpers/appDatabase';

// Transfers to and from an investment that is one thing, on real SQLite.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

let app: ReturnType<typeof openAppDatabase>;
let bank: string;
let kdi: string;
let gold: string;

function invest(name: string, unit: 'value' | 'gram') {
  const accountId = accountsRepository.create({
    name,
    type: 'investment',
    currency: 'MYR',
    includeInTotals: true,
    startingBalance: 0,
  });
  getSQLite().withTransactionSync(() => {
    investmentsRepository.insertHolding(
      {
        accountId,
        kind: unit === 'value' ? 'savings' : 'metal',
        name,
        symbol: null,
        logoId: null,
        unit,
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
  return accountId;
}

beforeEach(() => {
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  setActiveLedgerId('default');
  bank = accountsRepository.create({
    name: 'Bank',
    type: 'debit',
    currency: 'MYR',
    includeInTotals: true,
    startingBalance: 5000,
  });
  kdi = invest('KDI Save', 'value');
  gold = invest('Gold', 'gram');
});

afterEach(() => app.close());

const move = (fromAccountId: string, toAccountId: string, amount: number, id = 't1') => {
  getSQLite().withTransactionSync(() => {
    transactionsRepository.createWithId(id, {
      type: 'transfer',
      amount,
      currency: 'MYR',
      date: '2026-10-05',
      fromAccountId,
      toAccountId,
    });
    settleInvestmentTransfer(id);
  });
};
/** What an investment holds, what was put in, and the cash beside it. */
const state = (accountId: string) => {
  const holding = investmentsRepository.listHoldings().find((h) => h.accountId === accountId)!;
  const { value, invested, gain } = holdingPosition(
    holding,
    investmentsRepository.listEntries([holding]),
  );
  const balance = accountsRepository.getBalances().find((b) => b.accountId === accountId)!.balance;
  return { value, invested, gain, cash: balance + investmentsRepository.cashDelta(accountId) };
};
const bankBalance = () =>
  accountsRepository.getBalances().find((b) => b.accountId === bank)!.balance;

it('adds a transfer in to the investment, with no gain and no cash left over', () => {
  move(bank, kdi, 200);
  expect(state(kdi)).toEqual({ value: 1200, invested: 1200, gain: 0, cash: 0 });
  expect(bankBalance()).toBe(4800);
});

it('takes a transfer out of the investment, and says the most there is', () => {
  expect(mostToTransferOut(kdi, '2026-10-05', null)).toBe(1000);
  expect(mostToTransferOut(bank, '2026-10-05', null)).toBeNull();
  move(kdi, bank, 300);
  expect(state(kdi)).toEqual({ value: 700, invested: 700, gain: 0, cash: 0 });
  expect(bankBalance()).toBe(5300);
  // Editing it counts its own money as still there.
  expect(mostToTransferOut(kdi, '2026-10-05', 't1')).toBe(1000);
  expect(mostToTransferOut(kdi, '2026-10-05', null)).toBe(700);
});

it('follows a transfer that is changed, sent elsewhere or deleted', () => {
  move(bank, kdi, 200);
  transactionsRepository.update('t1', { amount: 350 });
  settleInvestmentTransfer('t1');
  expect(state(kdi)).toMatchObject({ value: 1350, cash: 0 });

  transactionsRepository.update('t1', { toAccountId: gold });
  settleInvestmentTransfer('t1');
  expect(state(kdi)).toMatchObject({ value: 1000, cash: 0 });

  transactionsRepository.update('t1', { toAccountId: kdi });
  settleInvestmentTransfer('t1');
  expect(state(kdi)).toMatchObject({ value: 1350, cash: 0 });

  transactionsRepository.softDelete('t1');
  expect(state(kdi)).toMatchObject({ value: 1000, invested: 1000, cash: 0 });
});

it('keeps the money as cash where units would have to be bought', () => {
  move(bank, gold, 200);
  expect(state(gold)).toMatchObject({ value: 1000, cash: 200 });
});

it('adds every run of a recurring transfer, once', () => {
  recurringRulesRepository.create({
    name: 'Save',
    type: 'transfer',
    amount: 100,
    currency: 'MYR',
    fromAccountId: bank,
    toAccountId: kdi,
    recurrencePattern: 'monthly',
    recurrenceInterval: 1,
    nextRunDate: '2026-10-01',
  } as Parameters<typeof recurringRulesRepository.create>[0]);
  recurringRulesRepository.runDueTransactions('2026-12-02');
  recurringRulesRepository.runDueTransactions('2026-12-02');
  expect(state(kdi)).toEqual({ value: 1300, invested: 1300, gain: 0, cash: 0 });
  expect(bankBalance()).toBe(4700);
});

it('keeps the rate a transfer was made at when only its day is corrected', () => {
  const holding = investmentsRepository.listHoldings().find((h) => h.accountId === kdi)!;
  move(bank, kdi, 200);
  // Made when 200 was worth 50 of what the investment is priced in.
  app.db.runSync('UPDATE investment_entries SET quantity = 50 WHERE transaction_id = ?', ['t1']);
  transactionsRepository.update('t1', { date: '2026-10-06' });
  settleInvestmentTransfer('t1');
  const line = () =>
    investmentsRepository.listEntries([holding]).find((entry) => entry.transactionId === 't1');
  expect(line()).toMatchObject({ date: '2026-10-06', quantity: 50, cashAmount: -200 });
  transactionsRepository.update('t1', { amount: 400 });
  settleInvestmentTransfer('t1');
  expect(line()).toMatchObject({ quantity: 100, cashAmount: -400 });
});

/** As the app saves an edit: the transfer and what follows it, or neither. */
const edit = (input: Parameters<typeof transactionsRepository.update>[1]) =>
  transactionsRepository.updateMany([{ id: 't1', input }], undefined, (write) =>
    changeTransfers(['t1'], () => {
      write();
      settleInvestmentTransfer('t1');
    }),
  );
const remove = (id = 't1') =>
  getSQLite().withTransactionSync(() =>
    changeTransfers([id], () => transactionsRepository.softDelete(id)),
  );
const holdingOf = (accountId: string) =>
  investmentsRepository.listHoldings().find((holding) => holding.accountId === accountId)!;
const lineOf = (accountId: string, transactionId = 't1') =>
  investmentsRepository
    .listEntries([holdingOf(accountId)])
    .find((entry) => entry.transactionId === transactionId);

describe('between two investments', () => {
  let epf: string;
  beforeEach(() => {
    epf = invest('EPF', 'value');
    move(kdi, epf, 300);
  });

  it('keeps what one has when the other is deleted', () => {
    expect(state(epf)).toMatchObject({ value: 1300, cash: 0 });
    accountsRepository.softDelete(kdi);
    expect(state(epf)).toMatchObject({ value: 1300, cash: 0 });
  });

  it('keeps what was taken out when the one it went to is deleted', () => {
    accountsRepository.softDelete(epf);
    expect(state(kdi)).toMatchObject({ value: 700, cash: 0 });
  });

  it('refuses more on one side than the other has, and changes neither', () => {
    const line = lineOf(epf)!;
    const raise = () =>
      investmentsRepository.saveTrade(
        line.holdingId,
        {
          type: 'buy',
          date: line.date,
          quantity: 5000,
          price: 1,
          fee: 0,
          cashAmount: -5000,
          transfer: {
            type: 'transfer',
            amount: 5000,
            currency: 'MYR',
            date: line.date,
            fromAccountId: kdi,
            toAccountId: epf,
          },
        },
        line.id,
        () => settleInvestmentTransfer('t1'),
      );
    expect(raise).toThrow();
    expect(state(kdi)).toMatchObject({ value: 700, cash: 0 });
    expect(state(epf)).toMatchObject({ value: 1300, cash: 0 });
  });

  it('takes both lines away when one is deleted from its own page', () => {
    investmentsRepository.deleteEntry(lineOf(epf)!.id);
    expect(state(kdi)).toMatchObject({ value: 1000, cash: 0 });
    expect(state(epf)).toMatchObject({ value: 1000, cash: 0 });
  });
});

it('refuses to take back money that was taken out since', () => {
  move(bank, kdi, 500);
  move(kdi, bank, 1200, 't2');
  expect(() => remove()).toThrow();
  expect(() => edit({ amount: 100 })).toThrow();
  expect(state(kdi)).toMatchObject({ value: 300, cash: 0 });
  expect(transactionsRepository.getById('t1')).toMatchObject({ amount: 500 });
  remove('t2');
  remove();
  expect(state(kdi)).toMatchObject({ value: 1000, cash: 0 });
});

it('refuses more than there is, but lets a recurring one take what there is', () => {
  expect(() => move(kdi, bank, 5000)).toThrow();
  expect(state(kdi)).toMatchObject({ value: 1000, cash: 0 });
  expect(transactionsRepository.getById('t1')).toBeNull();
});

it('takes money out before a later worth, and not what a later sale needs', () => {
  const add = (type: 'price' | 'sell' | 'buy', date: string, amount: number) =>
    investmentsRepository.insertEntry(
      holdingOf(kdi).id,
      type === 'price' ? { type, date, price: amount } : { type, date, price: 1, quantity: amount },
      `${date}T00:00:00.000Z`,
    );
  add('price', '2026-10-20', 200);
  expect(mostToTransferOut(kdi, '2026-10-05', null)).toBeCloseTo(1000, 1);

  const other = invest('Other', 'value');
  const { id } = holdingOf(other);
  for (const [type, date, quantity] of [
    ['sell', '2026-10-10', 900],
    ['buy', '2026-10-20', 900],
  ] as const) {
    investmentsRepository.insertEntry(id, { type, date, price: 1, quantity }, `${date}T00:00:00Z`);
  }
  expect(mostToTransferOut(other, '2026-10-05', null)).toBe(100);
});

it('sells again once cash no longer covers it', () => {
  transactionsRepository.createWithId('cash', {
    type: 'income',
    amount: 200,
    currency: 'MYR',
    date: '2026-09-02',
    accountId: kdi,
  });
  move(kdi, bank, 500);
  expect(state(kdi)).toMatchObject({ value: 700, cash: 0 });
  edit({ amount: 150 });
  expect(state(kdi)).toMatchObject({ value: 1000, cash: 50 });
  edit({ amount: 400 });
  expect(state(kdi)).toMatchObject({ value: 800, cash: 0 });
});

it('follows a transfer another phone deleted', () => {
  move(bank, kdi, 200);
  app.db.runSync("UPDATE transactions SET deleted_at = '2026-10-06' WHERE id = 't1'");
  investmentsRepository.reconcile();
  expect(state(kdi)).toMatchObject({ value: 1000, invested: 1000, cash: 0 });
});

it('corrects what units moved on cost when the transfer behind them goes', () => {
  const epf = invest('EPF', 'value');
  move(bank, kdi, 200);
  accountsRepository.moveInvestment(
    { holdingId: holdingOf(kdi).id, quantity: 600, date: '2026-10-15' },
    { holdingId: holdingOf(epf).id, price: null },
  );
  remove();
  expect(state(kdi)).toMatchObject({ value: 400, invested: 400 });
  expect(state(epf)).toMatchObject({ value: 1600, invested: 1600 });
});

it('lets a transfer made by Add money be corrected or turned round', () => {
  const { id } = holdingOf(kdi);
  investmentsRepository.saveTrade(id, {
    type: 'buy',
    date: '2026-10-05',
    quantity: 100,
    price: 1,
    fee: 0,
    cashAmount: -100,
    transfer: {
      type: 'transfer',
      amount: 100,
      currency: 'MYR',
      date: '2026-10-05',
      fromAccountId: bank,
      toAccountId: kdi,
    },
  });
  const made = investmentsRepository
    .listEntries([holdingOf(kdi)])
    .find((entry) => entry.transactionId)!.transactionId!;
  transactionsRepository.update(made, { amount: 250 });
  settleInvestmentTransfer(made);
  expect(state(kdi)).toMatchObject({ value: 1250, cash: 0 });
  expect(mostToTransferOut(kdi, '2026-10-05', made)).toBe(1250);
});

it('sells for a transfer that cash covered at first', () => {
  transactionsRepository.createWithId('cash', {
    type: 'income',
    amount: 200,
    currency: 'MYR',
    date: '2026-09-02',
    accountId: kdi,
  });
  move(kdi, bank, 150);
  expect(state(kdi)).toMatchObject({ value: 1000, cash: 50 });
  edit({ amount: 400 });
  expect(state(kdi)).toMatchObject({ value: 800, cash: 0 });
});

it('keeps the place in its day of a transfer that is corrected', () => {
  move(kdi, bank, 500);
  const { id } = lineOf(kdi)!;
  app.db.runSync("UPDATE investment_entries SET created_at = '2026-10-05T10:00:00Z' WHERE id = ?", [
    id,
  ]);
  investmentsRepository.insertEntry(
    holdingOf(kdi).id,
    { type: 'price', date: '2026-10-05', price: 200, createdAt: '2026-10-05T12:00:00Z' },
    '2026-10-05T12:00:00Z',
  );
  expect(mostToTransferOut(kdi, '2026-10-05', 't1')).toBeGreaterThan(999);
  edit({ amount: 400 });
  expect(state(kdi)).toMatchObject({ value: 200, cash: 0 });
});

it('charges no fee to an investment on its own', () => {
  recurringRulesRepository.create({
    name: 'Save',
    type: 'transfer',
    amount: 100,
    currency: 'MYR',
    fromAccountId: bank,
    toAccountId: kdi,
    recurrencePattern: 'monthly',
    recurrenceInterval: 1,
    nextRunDate: '2026-12-01',
    feeAmount: 2,
    feeCurrency: 'MYR',
    feeSide: 'to',
  } as Parameters<typeof recurringRulesRepository.create>[0]);
  recurringRulesRepository.runDueTransactions('2026-12-02');
  expect(state(kdi)).toMatchObject({ value: 1100, cash: 0 });
});

it('puts back the line of a transfer a sync kept', () => {
  move(bank, kdi, 200);
  app.db.runSync("UPDATE investment_entries SET deleted_at = 'x' WHERE transaction_id = 't1'");
  expect(state(kdi)).toMatchObject({ value: 1000, cash: 200 });
  restoreLostTransferLines();
  expect(state(kdi)).toMatchObject({ value: 1200, cash: 0 });
});

it('moves a withdrawal to a later day behind the deposit made there', () => {
  move(kdi, bank, 500);
  move(bank, kdi, 500, 't2');
  app.db.runSync("UPDATE investment_entries SET created_at = '2026-10-05T10:00:00Z' WHERE id = ?", [
    lineOf(kdi, 't1')!.id,
  ]);
  app.db.runSync(
    "UPDATE investment_entries SET date = '2026-10-06', created_at = '2026-10-06T11:00:00Z' WHERE id = ?",
    [lineOf(kdi, 't2')!.id],
  );
  expect(mostToTransferOut(kdi, '2026-10-06', 't1')).toBe(1500);
  edit({ date: '2026-10-06', amount: 1500 });
  expect(state(kdi)).toMatchObject({ value: 0, cash: 0 });
});

it('puts back lost lines oldest first, and leaves one that cash covered', () => {
  move(kdi, bank, 1000);
  move(bank, kdi, 500, 't2');
  transactionsRepository.update('t2', { date: '2026-10-01' });
  transactionsRepository.update('t1', { amount: 1500 });
  app.db.runSync("UPDATE investment_entries SET deleted_at = 'x' WHERE source = 'transfer'");
  restoreLostTransferLines();
  expect(state(kdi)).toMatchObject({ value: 0, cash: 0 });

  const epf = invest('EPF', 'value');
  transactionsRepository.createWithId('cash', {
    type: 'income',
    amount: 200,
    currency: 'MYR',
    date: '2026-09-02',
    accountId: epf,
  });
  move(epf, bank, 400, 't3');
  transactionsRepository.update('t3', { amount: 150 });
  settleInvestmentTransfer('t3');
  transactionsRepository.softDelete('cash');
  restoreLostTransferLines();
  expect(state(epf)).toMatchObject({ value: 1000, cash: -150 });
});

it('does not delete what another investment has spent since', () => {
  const epf = invest('EPF', 'value');
  move(kdi, epf, 500);
  move(epf, bank, 1500, 't2');
  expect(() => investmentsRepository.deleteHolding(holdingOf(kdi).id)).toThrow();
  expect(state(epf)).toMatchObject({ value: 0, cash: 0 });
});

it('moves a deposit and the withdrawal that needs it in one moment, whatever their ids', () => {
  jest.useFakeTimers({ now: new Date('2026-10-20T10:00:00Z') });
  try {
    move(bank, kdi, 500, 'z-in');
    move(kdi, bank, 1500, 'a-out');
    transactionsRepository.updateMany(
      ['z-in', 'a-out'].map((id) => ({ id, input: { date: '2026-10-10' } })),
      undefined,
      (write) =>
        changeTransfers(['z-in', 'a-out'], () => {
          write();
          settleInvestmentTransfer('z-in');
          settleInvestmentTransfer('a-out');
        }),
    );
    expect(state(kdi)).toMatchObject({ value: 0, cash: 0 });
  } finally {
    jest.useRealTimers();
  }
});

describe('a line that a sync lost', () => {
  const lose = (...ids: string[]) =>
    ids.forEach((id) =>
      app.db.runSync("UPDATE investment_entries SET deleted_at = 'x' WHERE transaction_id = ?", [
        id,
      ]),
    );

  it('goes back before the worth typed after it that day', () => {
    move(bank, kdi, 500);
    app.db.runSync(
      "UPDATE investment_entries SET created_at = '2026-10-05T10:00:00Z' WHERE transaction_id = 't1'",
    );
    investmentsRepository.insertEntry(
      holdingOf(kdi).id,
      { type: 'price', date: '2026-10-05', price: 1550, createdAt: '2026-10-05T12:00:00Z' },
      '2026-10-05T12:00:00Z',
    );
    expect(state(kdi)).toMatchObject({ value: 1550, gain: 50 });
    lose('t1');
    restoreLostTransferLines();
    expect(state(kdi)).toMatchObject({ value: 1550, gain: 50 });
  });

  it('comes in from another investment before it goes on from there', () => {
    const epf = invest('EPF', 'value');
    move(kdi, epf, 500);
    move(epf, bank, 1500, 't2');
    app.db.runSync("UPDATE transactions SET created_at = '2026-01-01' WHERE id = 't2'");
    lose('t1', 't2');
    restoreLostTransferLines();
    expect(state(epf)).toMatchObject({ value: 0, cash: 0 });
    expect(state(kdi)).toMatchObject({ value: 500, cash: 0 });
  });

  it('is not one that cash covered when the transfer came back', () => {
    move(kdi, bank, 400);
    const other = accountsRepository.create({
      name: 'Other',
      type: 'debit',
      currency: 'MYR',
      includeInTotals: true,
      startingBalance: 1000,
    });
    edit({ fromAccountId: other });
    transactionsRepository.createWithId('cash', {
      type: 'income',
      amount: 500,
      currency: 'MYR',
      date: '2026-09-02',
      accountId: kdi,
    });
    edit({ fromAccountId: kdi });
    expect(state(kdi)).toMatchObject({ value: 1000, cash: 100 });
    transactionsRepository.softDelete('cash');
    restoreLostTransferLines();
    expect(state(kdi)).toMatchObject({ value: 1000, cash: -400 });
  });
});

describe('a transfer that comes back after a worth was typed', () => {
  const at = (time: string) => jest.setSystemTime(new Date(`2026-10-05T${time}:00Z`));
  const worth = (price: number) =>
    investmentsRepository.setPrices([{ holdingId: holdingOf(kdi).id, date: '2026-10-05', price }]);
  beforeEach(() => {
    jest.useFakeTimers();
    at('02:00');
  });
  afterEach(() => jest.useRealTimers());

  it('sells from what it is worth now, once cash no longer covers it', () => {
    transactionsRepository.createWithId('cash', {
      type: 'income',
      amount: 500,
      currency: 'MYR',
      date: '2026-09-02',
      accountId: kdi,
    });
    move(kdi, bank, 600);
    at('03:00');
    edit({ amount: 400 });
    at('04:00');
    worth(1500);
    at('05:00');
    expect(mostToTransferOut(kdi, '2026-10-05', 't1')).toBe(2000);
    edit({ amount: 700 });
    // What was sold took its share of the gain along.
    expect(state(kdi)).toMatchObject({ value: 1300, gain: 433.33, cash: 0 });
  });

  it('adds to it when a deposit was sent elsewhere meanwhile', () => {
    move(bank, kdi, 500);
    at('03:00');
    edit({ toAccountId: gold });
    at('04:00');
    worth(1050);
    at('05:00');
    edit({ toAccountId: kdi });
    expect(state(kdi)).toMatchObject({ value: 1550, gain: 50, cash: 0 });
  });
});

it.each([0, 9])('catches up on a withdrawal after its deposits, with %i more due', (others) => {
  const [wallet, jar] = ['Wallet', 'Jar'].map((name) =>
    accountsRepository.create({
      name,
      type: 'debit',
      currency: 'MYR',
      includeInTotals: true,
      startingBalance: 0,
    }),
  );
  const monthly = (fromAccountId: string, toAccountId: string, nextRunDate: string) =>
    recurringRulesRepository.create({
      name: 'Monthly',
      type: 'transfer',
      amount: 900,
      currency: 'MYR',
      fromAccountId,
      toAccountId,
      recurrencePattern: 'monthly',
      recurrenceInterval: 1,
      nextRunDate,
    } as Parameters<typeof recurringRulesRepository.create>[0]);
  monthly(kdi, bank, '2026-10-01');
  for (let index = 0; index < others; index += 1) monthly(wallet, jar, '2026-10-02');
  monthly(bank, kdi, '2026-10-05');
  recurringRulesRepository.runDueTransactions('2026-12-10');
  recurringRulesRepository.runDueTransactions('2026-12-10');
  expect(state(kdi)).toEqual({ value: 1000, invested: 1000, gain: 0, cash: 0 });
  expect(bankBalance()).toBe(5000);
});

it('says a transfer cannot go when its money was taken out since, and changes nothing', () => {
  move(bank, kdi, 200);
  expect(deleteRefusal('t1')).toBeNull();
  expect(state(kdi).value).toBe(1200);
  move(kdi, bank, 1100, 't2');
  expect(deleteRefusal('t1')).toBeInstanceOf(Error);
  expect(state(kdi)).toMatchObject({ value: 100, cash: 0 });
  expect(transactionsRepository.getById('t1')).toBeTruthy();
});

it('takes what a deleted transfer added with it', () => {
  move(bank, kdi, 200);
  getSQLite().withTransactionSync(() => deleteTransfers(['t1']));
  expect(state(kdi)).toEqual({ value: 1000, invested: 1000, gain: 0, cash: 0 });
  expect(bankBalance()).toBe(5000);
});
