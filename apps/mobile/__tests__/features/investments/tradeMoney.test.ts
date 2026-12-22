import { priceCurrencies, priceInCurrency } from '~/features/investments/lib/priceCurrency';
import {
  convertAsTraded,
  type InvestmentTradeDraft,
  payoutReceived,
  planTradeMoney,
  tradeInHoldingCurrency,
} from '~/features/investments/lib/tradeMoney';

const convert = (amount: number, from: string, to: string) =>
  from === to ? amount : from === 'USD' ? amount * 4 : amount / 4;
const broker = { id: 'broker', currency: 'MYR' };
const bank = { id: 'bank', currency: 'MYR' };
const usdBank = { id: 'usd', currency: 'USD' };
const trade = (overrides: Partial<InvestmentTradeDraft> = {}): InvestmentTradeDraft => ({
  type: 'buy',
  date: '2026-12-01',
  quantity: 2,
  price: 100,
  fee: 10,
  currency: 'USD',
  moneyAccountId: null,
  ...overrides,
});

describe('planTradeMoney', () => {
  it('touches no money when it is not tracked', () => {
    expect(planTradeMoney(trade(), broker, null, convert)).toEqual({
      cashAmount: null,
      transfer: null,
    });
  });

  it('spends the account’s own cash, fee included, in the account’s currency', () => {
    expect(planTradeMoney(trade(), broker, broker, convert)).toEqual({
      cashAmount: -840,
      transfer: null,
    });
  });

  it('brings the money in from another account and spends it at once', () => {
    expect(planTradeMoney(trade(), broker, bank, convert)).toEqual({
      cashAmount: -840,
      transfer: {
        fromAccountId: 'bank',
        toAccountId: 'broker',
        amount: 840,
        currency: 'MYR',
        toAmount: null,
      },
    });
  });

  it('sends each side its own currency', () => {
    expect(planTradeMoney(trade(), broker, usdBank, convert).transfer).toMatchObject({
      amount: 210,
      currency: 'USD',
      toAmount: 840,
    });
    // A sale pays out what is left after the fee.
    expect(planTradeMoney(trade({ type: 'sell' }), broker, usdBank, convert)).toEqual({
      cashAmount: 760,
      transfer: {
        fromAccountId: 'broker',
        toAccountId: 'usd',
        amount: 760,
        currency: 'MYR',
        toAmount: 190,
      },
    });
  });

  it('moves nothing for a free share', () => {
    const free = trade({ price: 0, fee: 0 });
    expect(planTradeMoney(free, broker, bank, convert)).toEqual({
      cashAmount: null,
      transfer: null,
    });
  });

  it('takes a fee bigger than the sale from the account it was to be paid to', () => {
    const delisted = trade({ type: 'sell', price: 0, fee: 10 });
    expect(planTradeMoney(delisted, broker, bank, convert)).toEqual({
      cashAmount: -40,
      transfer: {
        fromAccountId: 'bank',
        toAccountId: 'broker',
        amount: 40,
        currency: 'MYR',
        toAmount: null,
      },
    });
  });

  it('moves exactly what was typed when a dollar share is paid for in ringgit', () => {
    const inRinggit = trade({ price: 971.33, quantity: 1, fee: 0, currency: 'MYR' });
    expect(planTradeMoney(inRinggit, broker, bank, convert)).toMatchObject({
      cashAmount: -971.33,
      transfer: { amount: 971.33, currency: 'MYR' },
    });
  });
});

describe('convertAsTraded', () => {
  // Bought at 4.5 ringgit to the dollar; today it is 4.
  const bought = { type: 'buy' as const, quantity: 2, price: 100, fee: 0, cashAmount: -900 };

  it('keeps what the bank paid when an old purchase is saved again', () => {
    const paid = { fromAccountId: 'bank', toAccountId: 'broker', amount: 900, toAmount: null };
    const asTraded = convertAsTraded(bought, 'USD', broker, bank, paid, convert);
    expect(planTradeMoney(trade({ fee: 0 }), broker, bank, asTraded)).toMatchObject({
      cashAmount: -900,
      transfer: { amount: 900 },
    });
    // One more share costs what the others did.
    const more = trade({ fee: 0, quantity: 3 });
    expect(planTradeMoney(more, broker, bank, asTraded).cashAmount).toBe(-1350);
  });

  it('keeps each side of a transfer between currencies', () => {
    const sgd = { id: 'sgd', currency: 'SGD' };
    const paid = { fromAccountId: 'sgd', toAccountId: 'broker', amount: 270, toAmount: 900 };
    const asTraded = convertAsTraded(bought, 'USD', broker, sgd, paid, convert);
    expect(planTradeMoney(trade({ fee: 0 }), broker, sgd, asTraded).transfer).toMatchObject({
      amount: 270,
      toAmount: 900,
    });
  });

  it('uses today’s rate for money that never moved', () => {
    const untracked = { ...bought, cashAmount: null };
    const asTraded = convertAsTraded(untracked, 'USD', broker, bank, null, convert);
    expect(planTradeMoney(trade({ fee: 0 }), broker, bank, asTraded).cashAmount).toBe(-800);
  });
});

describe('payoutReceived', () => {
  const paid = { amount: 100, currency: 'USD' };

  it('is what was typed, in the currency of the account it went to', () => {
    expect(payoutReceived(paid, 'USD', bank, null, convert)).toBe(400);
    expect(payoutReceived({ amount: 437.21, currency: 'MYR' }, 'USD', bank, null, convert)).toBe(
      437.21,
    );
  });

  it('keeps the rate it was paid at when it is corrected, unless it went elsewhere', () => {
    const income = { accountId: 'bank', amount: 450, accountAmount: null };
    const current = { amount: 100, income };
    expect(payoutReceived(paid, 'USD', bank, current, convert)).toBe(450);
    expect(payoutReceived({ ...paid, amount: 200 }, 'USD', bank, current, convert)).toBe(900);
    const other = { id: 'other', currency: 'MYR' };
    expect(payoutReceived(paid, 'USD', other, current, convert)).toBe(400);
  });
});

const rateTable = { base: 'MYR', rates: { MYR: 1, USD: 0.25 }, asOfDate: null };

describe('tradeInHoldingCurrency', () => {
  it('converts the price of something counted, and the amount of something that is not', () => {
    const typed = { quantity: 3, price: 1000, fee: 10, currency: 'MYR' };
    expect(tradeInHoldingCurrency(typed, { unit: 'share', currency: 'USD' }, rateTable)).toEqual({
      quantity: 3,
      price: 250,
      fee: 2.5,
    });
    const deposit = { quantity: 1000, price: 1, fee: 0, currency: 'MYR' };
    expect(tradeInHoldingCurrency(deposit, { unit: 'value', currency: 'USD' }, rateTable)).toEqual({
      quantity: 250,
      price: 1,
      fee: 0,
    });
  });

  it('keeps an amount that is not counted in units to the cent', () => {
    const deposit = { quantity: 1000.03, price: 1, fee: 0, currency: 'MYR' };
    expect(
      tradeInHoldingCurrency(deposit, { unit: 'value', currency: 'USD' }, rateTable)?.quantity,
    ).toBe(250.01);
  });

  it('gives nothing without a rate', () => {
    const typed = { quantity: 1, price: 1, fee: 0, currency: 'JPY' };
    expect(tradeInHoldingCurrency(typed, { unit: 'value', currency: 'USD' }, rateTable)).toBeNull();
  });
});

describe('priceInCurrency', () => {
  it('brings a typed price into the holding’s currency, keeping small ones', () => {
    expect(priceInCurrency(960, 'MYR', 'USD', rateTable)).toBe(240);
    expect(priceInCurrency(240, 'USD', 'USD', rateTable)).toBe(240);
    expect(priceInCurrency(0.00004, 'MYR', 'USD', rateTable)).toBe(0.00001);
    expect(priceInCurrency(1, 'JPY', 'USD', rateTable)).toBeNull();
  });

  it('offers every currency with a rate, and its own even without one', () => {
    expect(priceCurrencies('USD', rateTable)).toEqual(['USD', 'MYR']);
    expect(priceCurrencies('JPY', rateTable)).toEqual(['JPY']);
  });
});
