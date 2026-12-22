import type { InterestTerms } from '~/features/investments/lib/interest';
import {
  canDeleteEntry,
  interestByMonth,
  interestNow,
  withInterest,
} from '~/features/investments/lib/interestLines';
import { holdingPosition } from '~/features/investments/lib/investmentMath';
import { isSameInvestment } from '~/features/investments/lib/soloInvestments';
import { getDb, getSQLite } from '~/lib/db/client';
import { setActiveLedgerId } from '~/lib/db/ledgerScope';
import { accountsRepository } from '~/lib/repositories/accountsRepository';
import { investmentsRepository } from '~/lib/repositories/investmentsRepository';
import type { InvestmentHolding } from '~/types';

import { openAppDatabase } from '../helpers/appDatabase';

// Interest an investment earns by itself, on real SQLite (migration 117): its
// terms and rates are saved, and what it adds is only ever worked out.

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn(), getDb: jest.fn() }));
jest.mock('expo-sqlite', () => ({ addDatabaseChangeListener: jest.fn() }));
jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('../../node_modules/drizzle-orm/index.cjs'),
  ...jest.requireActual('../../node_modules/drizzle-orm/sqlite-core/index.cjs'),
}));

let app: ReturnType<typeof openAppDatabase>;
let account: string;

beforeEach(() => {
  jest.useFakeTimers().setSystemTime(new Date(2026, 0, 16, 12));
  app = openAppDatabase();
  (getSQLite as jest.Mock).mockReturnValue(app.db);
  (getDb as jest.Mock).mockReturnValue(app.orm);
  setActiveLedgerId('default');
  account = accountsRepository.create({
    name: 'Savings',
    type: 'investment',
    currency: 'MYR',
    includeInTotals: true,
    startingBalance: 0,
  });
});

afterEach(() => {
  app.close();
  jest.useRealTimers();
});

const DAILY: InterestTerms = {
  every: 'daily',
  effective: false,
  tax: 0,
  paidOut: false,
  startDate: null,
  maturesOn: null,
  renews: false,
};
const FIXED: InterestTerms = {
  ...DAILY,
  every: 'maturity',
  startDate: '2026-01-06',
  maturesOn: '2027-01-06',
  renews: true,
};

const add = (interest: InterestTerms | null, rate: number | null = 3.65, name = 'Pocket') =>
  investmentsRepository.createHolding(
    {
      accountId: account,
      kind: 'savings',
      name,
      symbol: null,
      logoId: null,
      unit: 'value',
      currency: 'MYR',
      assetId: null,
      priceSource: 'manual',
      interest,
    },
    {
      trade: {
        type: 'buy',
        date: '2026-01-06',
        quantity: 10_000,
        price: 1,
        fee: 0,
        cashAmount: null,
        transfer: null,
      },
      price: null,
      priceDate: '2026-01-16',
      rate,
    },
  );
const get = (id: string) =>
  investmentsRepository.listHoldings().find((holding) => holding.id === id)!;
const worth = (id: string) => {
  const holding = get(id);
  return holdingPosition(holding, investmentsRepository.historyOf(holding));
};
const rows = () => investmentsRepository.listEntries().length;

describe('interest', () => {
  it('keeps the terms, and saves nothing of what they earn', () => {
    const id = add(FIXED);
    expect(get(id).interest).toEqual(FIXED);
    expect(rows()).toBe(2);
    const pocket = add(DAILY);
    expect(worth(pocket)).toMatchObject({ value: 10_010, invested: 10_000, gain: 10, income: 10 });
    expect(rows()).toBe(4);
    expect(get(add(null, null)).interest).toBeNull();
  });

  it('is part of the gain and never money put in, paid out or not', () => {
    const out = add({ ...DAILY, paidOut: true });
    expect(worth(out)).toMatchObject({ value: 10_000, paidOut: 10, gain: 10 });
  });

  it('works everything out again when a rate or its terms are corrected', () => {
    const id = add(DAILY);
    investmentsRepository.saveRate(id, { date: '2026-01-11', rate: 7.3 });
    expect(worth(id).value).toBe(10_015.01);
    // One a day: a second corrects the first.
    investmentsRepository.saveRate(id, { date: '2026-01-11', rate: 0 });
    expect(worth(id).value).toBe(10_005);
    investmentsRepository.saveInterest(id, { ...DAILY, tax: 20 }, null);
    expect(worth(id).value).toBe(10_004);
    // Its name alone leaves them be.
    investmentsRepository.updateHolding(id, { name: 'Pocket 2' });
    expect(get(id).interest?.tax).toBe(20);
  });

  it('can all be taken out, interest too, and leaves nothing behind', () => {
    const id = add(DAILY);
    investmentsRepository.saveTrade(id, {
      type: 'sell',
      date: '2026-01-16',
      quantity: 10_010,
      price: 1,
      fee: 0,
      cashAmount: null,
      transfer: null,
    });
    expect(worth(id)).toMatchObject({ quantity: 0, value: 0, realisedGain: 10 });
  });

  it('moves with what it earned, and goes on where it went', () => {
    const id = add(DAILY);
    const deposit = add(FIXED, 3.65, 'Deposit');
    const other = accountsRepository.create({
      name: 'Other bank',
      type: 'investment',
      currency: 'MYR',
      includeInTotals: true,
      startingBalance: 0,
    });
    const move = (holdingId: string, quantity: number) => {
      const { id: _id, accountId: _account, contribution: _none, ...holding } = get(holdingId);
      accountsRepository.moveInvestment(
        { holdingId, quantity, date: '2026-01-16' },
        { account: other, holding: details(holding), price: null },
      );
      return investmentsRepository
        .listHoldings()
        .find(({ accountId, name }) => accountId === other && name === holding.name)!.id;
    };
    const moved = move(id, 10_010);
    expect(worth(id).quantity).toBe(0);
    expect(worth(moved)).toMatchObject({ value: 10_010, invested: 10_000 });

    const there = move(deposit, 10_000);
    const { pending, atMaturity } = interestNow(
      earning(there),
      investmentsRepository.listEntries([get(there)]),
      '2026-01-16',
    );
    // Ten days had built up, and the year still pays the whole of it.
    expect(pending).toBe(10);
    expect(atMaturity).toBe(10_365);

    const moveId = investmentsRepository
      .listEntries([get(there)])
      .find(({ type }) => type === 'move')!.moveId!;
    accountsRepository.undoInvestmentMove(moveId);
    expect(get(there)).toBeUndefined();
    expect(
      interestNow(earning(deposit), investmentsRepository.listEntries([get(deposit)]), '2026-01-16')
        .pending,
    ).toBe(10);
  });

  it('keeps the cost of what moved right when an earlier deposit is corrected', () => {
    const id = add(DAILY);
    const { id: _id, accountId: _account, contribution: _none, ...holding } = get(id);
    accountsRepository.moveInvestment(
      { holdingId: id, quantity: 5005, date: '2026-01-16' },
      { account, holding: { ...details(holding), name: 'Half' }, price: null },
    );
    const half = investmentsRepository.listHoldings().at(-1)!.id;
    expect(worth(half)).toMatchObject({ value: 5005, invested: 5000 });
    const line = investmentsRepository.listEntries([get(id)]).find(({ type }) => type === 'buy')!;
    const { type: _type, id: _line, ...rest } = line;
    investmentsRepository.saveTrade(
      id,
      {
        type: 'buy',
        date: rest.date,
        quantity: 20_000,
        price: 1,
        fee: 0,
        cashAmount: null,
        transfer: null,
      },
      line.id,
    );
    expect(worth(half).invested).toBeCloseTo(5000, 0);
  });
});

describe('interest that moved', () => {
  /** A deposit of ten days whose all, interest not paid yet too, went to another account. */
  const moved = (interest: InterestTerms, quantity: number) => {
    const id = add(interest);
    const other = accountsRepository.create({
      name: 'Other bank',
      type: 'investment',
      currency: 'MYR',
      includeInTotals: true,
      startingBalance: 0,
    });
    const { id: _id, accountId: _account, contribution: _none, ...holding } = get(id);
    accountsRepository.moveInvestment(
      { holdingId: id, quantity, date: '2026-01-16' },
      { account: other, holding: details(holding), price: null },
    );
    const there = investmentsRepository.listHoldings().find((item) => item.accountId === other)!.id;
    return { id, there };
  };
  const rateOf = (id: string) =>
    investmentsRepository.listEntries([get(id)]).find(({ type }) => type === 'rate')!;

  it('refuses a rate or terms that leave less than was moved out', () => {
    const { id, there } = moved(DAILY, 10_010);
    const lower = () => investmentsRepository.saveRate(id, { date: '2026-01-06', rate: 0 });
    expect(lower).toThrow();
    expect(() =>
      investmentsRepository.saveInterest(id, { ...DAILY, every: 'monthly' }, null),
    ).toThrow();
    expect(rateOf(id).price).toBe(3.65);
    expect(get(id).interest?.every).toBe('daily');
    expect(worth(there).value).toBe(10_010);
  });

  it('is corrected with the rate it was earned at', () => {
    const { id, there } = moved(FIXED, 10_000);
    expect(rateOf(there).quantity).toBe(10);
    investmentsRepository.saveRate(id, { date: '2026-01-06', rate: 7.3 }, rateOf(id).id);
    expect(rateOf(there)).toMatchObject({ quantity: 20, price: 3.65 });
  });

  it('stays when the rate that came along is changed', () => {
    const { there } = moved(FIXED, 10_000);
    const came = rateOf(there);
    const now = () =>
      interestNow(earning(there), investmentsRepository.listEntries([get(there)]), '2026-01-16');
    investmentsRepository.saveRate(there, { date: '2026-01-16', rate: 4 }, came.id);
    expect(now()).toMatchObject({ rate: 4, pending: 10 });
    // One of its own for that day counts instead, and can be corrected from either line.
    investmentsRepository.saveRate(there, { date: '2026-01-16', rate: 5 });
    expect(now()).toMatchObject({ rate: 5, pending: 10 });
    investmentsRepository.saveRate(there, { date: '2026-01-16', rate: 6 }, came.id);
    expect(now()).toMatchObject({ rate: 6, pending: 10 });
  });

  it('has one rate a day, also beside the one that came with a move', () => {
    const id = add({ ...DAILY, every: 'monthly' });
    const target = add({ ...DAILY, every: 'monthly' }, null, 'Target');
    investmentsRepository.saveRate(target, { date: '2026-01-16', rate: 4 });
    accountsRepository.moveInvestment(
      { holdingId: id, quantity: 10_000, date: '2026-01-16' },
      { holdingId: target, price: null },
    );
    const now = () =>
      interestNow(earning(target), investmentsRepository.listEntries([get(target)]), '2026-01-16');
    expect(now()).toMatchObject({ rate: 4, pending: 10 });
    investmentsRepository.saveRate(target, { date: '2026-01-16', rate: 5 });
    expect(now()).toMatchObject({ rate: 5, pending: 10 });
  });

  describe('into savings that were there', () => {
    const MONTHLY = { ...DAILY, every: 'monthly' as const };
    /** 10,000 with ten days of interest not paid yet, moved into another 10,000. */
    const joined = (sourceRate = 3.65) => {
      const id = add(MONTHLY, sourceRate);
      const target = add(MONTHLY, 3.65, 'Target');
      accountsRepository.moveInvestment(
        { holdingId: id, quantity: 10_000, date: '2026-01-16' },
        { holdingId: target, price: null },
      );
      jest.setSystemTime(new Date(2026, 0, 31, 12));
      return { id, target };
    };
    const sell = (holdingId: string, quantity: number) =>
      investmentsRepository.saveTrade(holdingId, {
        type: 'sell',
        date: '2026-01-31',
        quantity,
        price: 1,
        fee: 0,
        cashAmount: null,
        transfer: null,
      });
    const lineOf = (holdingId: string, type: string) =>
      investmentsRepository.listEntries([get(holdingId)]).find((line) => line.type === type)!;

    it('refuses a correction that leaves a sale there short', () => {
      const { id, target } = joined();
      expect(worth(target).value).toBe(20_050);
      sell(target, 20_050);
      expect(() =>
        investmentsRepository.saveRate(id, { date: '2026-01-06', rate: 0 }, lineOf(id, 'rate').id),
      ).toThrow();
      expect(lineOf(id, 'rate').price).toBe(3.65);
    });

    it('refuses to take a move back whose interest was sold since', () => {
      const { target } = joined();
      sell(target, 10_035);
      expect(() => accountsRepository.undoInvestmentMove(lineOf(target, 'move').moveId!)).toThrow();
      expect(lineOf(target, 'move')).toBeDefined();
    });

    it('brings interest a correction first made', () => {
      const { id, target } = joined(0);
      expect(worth(target).value).toBe(20_040);
      investmentsRepository.saveRate(id, { date: '2026-01-06', rate: 3.65 }, lineOf(id, 'rate').id);
      expect(worth(target).value).toBe(20_050);
      // What it earns itself still goes by its own rate, corrected since.
      investmentsRepository.saveRate(
        target,
        { date: '2026-01-06', rate: 7.3 },
        investmentsRepository
          .listEntries([get(target)])
          .find((line) => line.type === 'rate' && !line.moveId)!.id,
      );
      expect(worth(target).value).toBe(20_090);
    });
  });

  it('refuses a worth below what was taken out later', () => {
    const id = add(DAILY);
    investmentsRepository.saveTrade(id, {
      type: 'sell',
      date: '2026-01-15',
      quantity: 9000,
      price: 1,
      fee: 0,
      cashAmount: 9000,
      transfer: null,
    });
    const on = (price: number, date = '2026-01-10') =>
      investmentsRepository.setPrices([{ holdingId: id, price, date }]);
    expect(() => on(1000)).toThrow();
    expect(rows()).toBe(3);
    on(9500);
    const [typed] = investmentsRepository.listEntries().filter(({ type }) => type === 'price');
    expect(() => investmentsRepository.correctPrice(typed!.id, 1000, typed!.date)).toThrow();
    expect(worth(id).value).toBeGreaterThan(500);
  });

  it('earns from the first day of a term added later, not from when its rate was', () => {
    const id = add(null, null);
    investmentsRepository.saveInterest(id, DAILY, { date: '2026-01-14', rate: 3.65 });
    investmentsRepository.saveInterest(
      id,
      { ...FIXED, every: 'monthly', maturesOn: '2026-01-16' },
      null,
    );
    expect(worth(id).value).toBe(10_010);
  });

  it('refuses another sale left short beside one that was', () => {
    const id = add(DAILY);
    const sale = (date: string, quantity: number) => ({
      ...{ type: 'sell' as const, date, quantity, price: 1, fee: 0 },
      ...{ cashAmount: null, transfer: null },
    });
    // Its purchase has yet to arrive from another phone.
    investmentsRepository.insertEntry(id, sale('2026-01-05', 1), '2026-01-05T00:00:00.000Z');
    investmentsRepository.saveTrade(id, sale('2026-01-15', 9000));
    const buy = investmentsRepository.listEntries([get(id)]).find(({ type }) => type === 'buy')!;
    expect(() =>
      investmentsRepository.saveTrade(id, { ...sale('2026-01-06', 5000), type: 'buy' }, buy.id),
    ).toThrow();
  });

  it('keeps the rate recorded for the day a term is moved to', () => {
    const id = add(FIXED);
    investmentsRepository.saveRate(id, { date: '2026-01-10', rate: 5 });
    const later = { ...FIXED, startDate: '2026-01-10', maturesOn: '2027-01-10' };
    investmentsRepository.saveInterest(id, later, null);
    const rates = investmentsRepository
      .listEntries([get(id)])
      .filter(({ type }) => type === 'rate');
    expect(rates).toMatchObject([{ date: '2026-01-10', price: 5 }]);
  });

  it('takes the first rate along when a term is moved to another day', () => {
    const id = add(FIXED);
    investmentsRepository.saveInterest(
      id,
      { ...FIXED, startDate: '2026-01-10', maturesOn: '2027-01-10' },
      null,
    );
    expect(rateOf(id).date).toBe('2026-01-10');
  });

  it('never joins money that earns nothing', () => {
    const [earns, plain] = [get(add(DAILY)), get(add(null, null))];
    expect(isSameInvestment(earns, plain)).toBe(false);
    expect(isSameInvestment(earns, get(add(DAILY)))).toBe(true);
    expect(isSameInvestment(get(add(FIXED)), get(add(FIXED)))).toBe(false);
  });
});

describe('interest the user records', () => {
  it('stands in for the bank’s when it corrects it, and comes on top as a bonus', () => {
    const id = add(DAILY);
    const pay = (amount: number, standsIn: boolean) =>
      investmentsRepository.savePayout(id, {
        date: '2026-01-16',
        amount,
        keptIn: true,
        standsIn,
        income: null,
        reinvest: null,
      });
    pay(0.25, false);
    expect(worth(id).value).toBe(10_010.25);
    pay(2, true);
    expect(worth(id).value).toBe(10_011.25);
  });
});

describe('what a term ends with', () => {
  it('has the interest paid out that day', () => {
    const at = (interest: InterestTerms) => {
      const id = add(interest);
      return interestNow(earning(id), investmentsRepository.listEntries([get(id)]), '2026-01-16');
    };
    expect(at({ ...FIXED, paidOut: true }).atMaturity).toBe(10_365);
    // Paid each month, the last month's comes with the money put in.
    expect(at({ ...FIXED, paidOut: true, every: 'monthly' }).atMaturity).toBe(10_031);
    expect(at(DAILY)).toMatchObject({
      atMaturity: null,
      next: { date: '2026-01-17', amount: 1.01 },
    });
  });
});

describe('interest lines', () => {
  it('tells a month of daily interest as one, and keeps the only purchase', () => {
    const id = add(DAILY);
    jest.setSystemTime(new Date(2026, 1, 3, 12));
    const history = investmentsRepository.historyOf(get(id));
    expect(interestByMonth(history)).toEqual([
      { date: '2026-01-31', amount: expect.closeTo(25.03), payments: 25 },
      { date: '2026-02-03', amount: expect.closeTo(3.01), payments: 3 },
    ]);
    const buy = history.find(({ type }) => type === 'buy')!;
    expect(canDeleteEntry(history, buy)).toBe(false);
  });

  it('leaves everything that earns nothing as it is', () => {
    const id = add(null, null);
    const entries = investmentsRepository.listEntries();
    expect(withInterest([get(id)], entries, '2026-12-31')).toBe(entries);
  });
});

function details(holding: Omit<InvestmentHolding, 'id' | 'accountId' | 'contribution'>) {
  const { kind, name, symbol, logoId, unit, currency, assetId, priceSource, interest } = holding;
  return { kind, name, symbol, logoId, unit, currency, assetId, priceSource, interest };
}

function earning(id: string) {
  return get(id) as InvestmentHolding & { interest: InterestTerms };
}
