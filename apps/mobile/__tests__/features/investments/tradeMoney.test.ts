import { priceCurrencies, priceInCurrency } from '~/features/investments/lib/priceCurrency';
import {
  convertAsTraded,
  convertToday,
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
type Money = { id: string; currency: string } | null;
/** A trade typed in dollars, planned at today's rates. */
const plan = (draft: InvestmentTradeDraft, money: Money) =>
  planTradeMoney(draft, broker, money, convertToday(draft.currency, broker, money, convert));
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
    expect(plan(trade(), null)).toEqual({
      cashAmount: null,
      transfer: null,
    });
  });

  it('spends the account’s own cash, fee included, in the account’s currency', () => {
    expect(plan(trade(), broker)).toEqual({
      cashAmount: -840,
      transfer: null,
    });
  });

  it('brings the money in from another account and spends it at once', () => {
    expect(plan(trade(), bank)).toEqual({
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
    expect(plan(trade(), usdBank).transfer).toMatchObject({
      amount: 210,
      currency: 'USD',
      toAmount: 840,
    });
    // A sale pays out what is left after the fee.
    expect(plan(trade({ type: 'sell' }), usdBank)).toEqual({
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
    expect(plan(free, bank)).toEqual({
      cashAmount: null,
      transfer: null,
    });
  });

  it('takes a fee bigger than the sale from the account it was to be paid to', () => {
    const delisted = trade({ type: 'sell', price: 0, fee: 10 });
    expect(plan(delisted, bank)).toEqual({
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
    expect(plan(inRinggit, bank)).toMatchObject({
      cashAmount: -971.33,
      transfer: { amount: 971.33, currency: 'MYR' },
    });
  });
});

describe('convertAsTraded', () => {
  // Bought at 4.5 ringgit to the dollar; today it is 4.
  const bought = { type: 'buy' as const, quantity: 2, price: 100, fee: 0, cashAmount: -900 };
  const asTradedFrom = (
    entry: Parameters<typeof convertAsTraded>[0],
    money: Money,
    transfer: Parameters<typeof convertAsTraded>[3],
  ) => convertAsTraded(entry, broker, money, transfer, convertToday('USD', broker, money, convert));

  it('keeps what the bank paid when an old purchase is saved again', () => {
    const paid = { fromAccountId: 'bank', toAccountId: 'broker', amount: 900, toAmount: null };
    const asTraded = asTradedFrom(bought, bank, paid);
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
    const asTraded = asTradedFrom(bought, sgd, paid);
    expect(planTradeMoney(trade({ fee: 0 }), broker, sgd, asTraded).transfer).toMatchObject({
      amount: 270,
      toAmount: 900,
    });
  });

  it('keeps a transfer the same on both sides when another account in one currency pays', () => {
    const paid = { fromAccountId: 'bank', toAccountId: 'broker', amount: 900, toAmount: null };
    const cash = { id: 'cash', currency: 'MYR' };
    const asTraded = asTradedFrom(bought, cash, paid);
    expect(planTradeMoney(trade({ fee: 0 }), broker, cash, asTraded)).toMatchObject({
      cashAmount: -900,
      transfer: { fromAccountId: 'cash', amount: 900 },
    });
  });

  it('keeps an amount corrected by hand, even with no rate between', () => {
    const inRinggit = { ...bought, quantity: 1, price: 900, cashAmount: -890 };
    const paid = { fromAccountId: 'bank', toAccountId: 'broker', amount: 890, toAmount: null };
    const asTraded = asTradedFrom(inRinggit, bank, paid);
    const same = trade({ quantity: 1, price: 900, fee: 0, currency: 'MYR' });
    expect(planTradeMoney(same, broker, bank, asTraded)).toMatchObject({
      cashAmount: -890,
      transfer: { amount: 890 },
    });
  });

  it('keeps each side of a transfer corrected by hand apart from the cash', () => {
    const sold = { type: 'sell' as const, quantity: 1, price: 25, fee: 0, cashAmount: 100 };
    const paidOut = { fromAccountId: 'broker', toAccountId: 'bank', amount: 90, toAmount: null };
    const again = trade({ type: 'sell', quantity: 1, price: 25, fee: 0 });
    expect(planTradeMoney(again, broker, bank, asTradedFrom(sold, bank, paidOut))).toMatchObject({
      cashAmount: 100,
      transfer: { amount: 90 },
    });

    const paid = { fromAccountId: 'usd', toAccountId: 'broker', amount: 200, toAmount: 880 };
    expect(
      planTradeMoney(trade({ fee: 0 }), broker, usdBank, asTradedFrom(bought, usdBank, paid)),
    ).toMatchObject({ cashAmount: -900, transfer: { amount: 200, toAmount: 880 } });
  });

  it('keeps both sides of a transfer when its accounts now share a currency', () => {
    // Paid while the broker was in dollars, which became 450 ringgit since.
    const settled = { ...bought, quantity: 1, cashAmount: -450 };
    const paid = { fromAccountId: 'bank', toAccountId: 'broker', amount: 400, toAmount: 450 };
    const same = trade({ quantity: 1, fee: 0 });
    expect(planTradeMoney(same, broker, bank, asTradedFrom(settled, bank, paid))).toMatchObject({
      cashAmount: -450,
      transfer: { amount: 400, toAmount: 450 },
    });
  });

  it('uses today’s rate for money that never moved', () => {
    const untracked = { ...bought, cashAmount: null };
    const asTraded = asTradedFrom(untracked, bank, null);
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
