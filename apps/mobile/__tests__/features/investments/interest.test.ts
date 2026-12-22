import {
  accrue,
  type InterestEntry,
  type InterestTerms,
  nextPayment,
  termLength,
  termOn,
} from '~/features/investments/lib/interest';

const terms = (over: Partial<InterestTerms> = {}): InterestTerms => ({
  every: 'daily',
  effective: false,
  tax: 0,
  paidOut: false,
  startDate: null,
  maturesOn: null,
  renews: false,
  ...over,
});
const line = (type: string, date: string, amount: number, keptIn = false): InterestEntry => ({
  type,
  date,
  quantity: type === 'buy' || type === 'sell' || type === 'move' ? amount : 0,
  price: type === 'buy' || type === 'sell' ? 1 : amount,
  keptIn,
  standsIn: false,
  moved: false,
});
const rate = (date: string, percent: number) => line('rate', date, percent);
const put = (date: string, amount: number) => line('buy', date, amount);
const total = (payments: { amount: number }[]) =>
  Math.round(payments.reduce((sum, { amount }) => sum + amount, 0) * 100) / 100;

describe('a fixed deposit', () => {
  const entries = [put('2026-01-15', 10_000), rate('2026-01-15', 3.65)];
  const year = terms({ every: 'maturity', startDate: '2026-01-15', maturesOn: '2027-01-15' });

  it('pays simple interest on the days it was held, on the day it matures', () => {
    expect(accrue(year, entries, '2027-01-14')).toEqual({
      payments: [],
      pending: 364,
      balance: 10_000,
      rate: 3.65,
    });
    const matured = accrue(year, entries, '2027-01-15');
    expect(matured.payments).toEqual([{ date: '2027-01-15', amount: 365 }]);
    expect(matured.balance).toBe(10_365);
    // Principal x rate x actual days / 365, as Malaysian banks print it.
    const half = terms({ every: 'maturity', startDate: '2026-01-15', maturesOn: '2026-07-15' });
    expect(accrue(half, entries, '2026-07-15').payments[0]!.amount).toBe(181);
  });

  it('earns nothing more once matured, or goes on for as long again when it renews', () => {
    expect(accrue(year, entries, '2028-06-01').balance).toBe(10_365);
    const renewed = accrue({ ...year, renews: true }, entries, '2028-01-15');
    // The second year earns on the first one's interest too.
    expect(renewed.payments.map(({ amount }) => amount)).toEqual([365, 378.32]);
    const principal = accrue({ ...year, renews: true, paidOut: true }, entries, '2028-01-15');
    expect(principal.payments.map(({ amount }) => amount)).toEqual([365, 365]);
    expect(principal.balance).toBe(10_000);
  });

  it('pays every so many months counted from the day it began', () => {
    const { payments } = accrue(
      terms({ every: 'semiannually', startDate: '2026-01-31', maturesOn: '2027-07-31' }),
      [put('2026-01-31', 10_000), rate('2026-01-31', 4)],
      '2027-12-31',
    );
    expect(payments.map(({ date }) => date)).toEqual(['2026-07-31', '2027-01-31', '2027-07-31']);
  });

  it('compounds each quarter as an Indian cumulative deposit does, within a few rupees', () => {
    const { balance } = accrue(
      terms({ every: 'quarterly', startDate: '2026-04-01', maturesOn: '2027-04-01' }),
      [put('2026-04-01', 100_000), rate('2026-04-01', 7)],
      '2027-04-01',
    );
    expect(Math.abs(balance - 100_000 * 1.0175 ** 4)).toBeLessThan(5);
  });

  it('gives an APY exactly over its year, however often it is paid', () => {
    for (const every of ['daily', 'monthly', 'yearly', 'maturity'] as const) {
      const cd = terms({
        every,
        effective: true,
        startDate: '2026-01-15',
        maturesOn: '2027-01-15',
      });
      const { balance } = accrue(
        cd,
        [put('2026-01-15', 10_000), rate('2026-01-15', 4)],
        '2027-01-15',
      );
      expect(balance).toBeCloseTo(10_400, 1);
    }
  });

  it('earns nothing before its term begins, whenever the rate was recorded', () => {
    const { payments } = accrue(
      terms({ every: 'maturity', startDate: '2026-01-11', maturesOn: '2026-01-21' }),
      [put('2026-01-01', 10_000), rate('2026-01-01', 3.65)],
      '2026-02-01',
    );
    expect(payments).toEqual([{ date: '2026-01-21', amount: 10 }]);
  });

  it('loses what had not been paid when all of it is taken out early', () => {
    const broken = accrue(year, [...entries, line('sell', '2026-06-01', 10_000)], '2027-02-01');
    expect(broken).toMatchObject({ payments: [], pending: 0, balance: 0 });
  });
});

describe('savings and money market funds', () => {
  it('adds each night to the balance the next day', () => {
    const { payments, balance } = accrue(
      terms(),
      [put('2026-03-01', 10_000), rate('2026-03-01', 3.65)],
      '2026-03-04',
    );
    expect(payments).toEqual([
      { date: '2026-03-02', amount: 1 },
      { date: '2026-03-03', amount: 1 },
      { date: '2026-03-04', amount: 1 },
    ]);
    expect(balance).toBe(10_003);
  });

  it('carries on the part of a cent a small balance earns', () => {
    const { payments } = accrue(
      terms(),
      [put('2026-01-01', 20), rate('2026-01-01', 3.65)],
      '2026-12-31',
    );
    expect(total(payments)).toBeCloseTo(0.73, 1);
  });

  it('pays on the last day of the month, quarter, half and year', () => {
    const next = (every: InterestTerms['every'], day: string) => nextPayment(terms({ every }), day);
    expect(next('monthly', '2026-02-10')).toBe('2026-02-28');
    expect(next('monthly', '2026-02-28')).toBe('2026-03-31');
    expect(next('quarterly', '2026-02-10')).toBe('2026-03-31');
    expect(next('semiannually', '2026-06-30')).toBe('2026-12-31');
    expect(next('yearly', '2026-12-31')).toBe('2027-12-31');
    expect(next('weekly', '2026-01-13')).toBe('2026-01-19');
    expect(next('weekly', '2026-01-19')).toBe('2026-01-26');
    expect(next('maturity', '2026-01-13')).toBeNull();
  });

  it('earns on what was there each night, at the rate of that night', () => {
    const { payments } = accrue(
      terms({ every: 'monthly' }),
      [
        put('2026-01-01', 10_000),
        rate('2026-01-01', 3.65),
        put('2026-01-11', 10_000),
        rate('2026-01-21', 7.3),
      ],
      '2026-01-31',
    );
    // 10 nights of 1, 10 of 2, 10 of 4.
    expect(payments).toEqual([{ date: '2026-01-31', amount: 70 }]);
  });

  it('starts from a worth typed off the bank, with that day’s interest in it already', () => {
    const { payments, balance } = accrue(
      terms(),
      [put('2026-01-01', 10_000), rate('2026-01-01', 3.65), line('price', '2026-01-03', 20_000)],
      '2026-01-04',
    );
    expect(payments.map(({ amount }) => amount)).toEqual([1, 1, 2]);
    expect(balance).toBe(20_002);
  });

  it('takes tax off before it arrives', () => {
    const { payments, balance } = accrue(
      terms({ every: 'monthly', tax: 20 }),
      [put('2026-01-01', 10_000), rate('2026-01-01', 3.65)],
      '2026-01-31',
    );
    expect(payments).toEqual([{ date: '2026-01-31', amount: 24 }]);
    expect(balance).toBe(10_024);
  });

  it('gives way to interest recorded as the bank paid it, and adds a bonus on top', () => {
    const { payments, balance } = accrue(
      terms({ every: 'monthly' }),
      [
        put('2026-01-01', 10_000),
        rate('2026-01-01', 3.65),
        { ...line('dividend', '2026-01-31', 29.5, true), standsIn: true },
      ],
      '2026-02-28',
    );
    expect(payments).toEqual([{ date: '2026-02-28', amount: 28.08 }]);
    expect(balance).toBe(10_057.58);
    const bonus = accrue(
      terms(),
      [
        put('2026-01-01', 10_000),
        rate('2026-01-01', 3.65),
        line('dividend', '2026-01-11', 0.25, true),
      ],
      '2026-01-11',
    );
    expect(bonus.balance).toBe(10_010.25);
  });

  it('gives way to it on a day that is no longer one it is due on', () => {
    const paid = { ...line('dividend', '2026-01-31', 98, true), standsIn: true };
    const { payments } = accrue(
      terms({ every: 'quarterly' }),
      [put('2026-01-01', 10_000), rate('2026-01-01', 12), paid],
      '2026-03-31',
    );
    // January's is what was recorded; only what came after it is still to be added.
    expect(payments).toEqual([{ date: '2026-03-31', amount: 195.87 }]);
  });

  it('earns again once something worth nothing for a while is worth something', () => {
    const entries = [
      put('2026-01-01', 10_000),
      rate('2026-01-01', 3.65),
      line('price', '2026-01-10', 0),
      line('price', '2026-01-20', 10_000),
    ];
    expect(accrue(terms(), entries, '2026-01-21').payments.at(-1)).toEqual({
      date: '2026-01-21',
      amount: 1,
    });
  });

  it('goes on with what had built up in the account it came from', () => {
    const arrived = { ...rate('2026-01-11', 3.65), quantity: 10 };
    const { payments } = accrue(
      terms({ every: 'monthly' }),
      [line('move', '2026-01-11', 10_000), arrived],
      '2026-01-31',
    );
    expect(payments).toEqual([{ date: '2026-01-31', amount: 30 }]);
  });

  it('earns nothing without a rate, before it, or from a year typed wrong', () => {
    const money = put('2026-01-01', 10_000);
    expect(accrue(terms(), [money], '2026-12-31').payments).toEqual([]);
    expect(accrue(terms(), [money, rate('2026-06-01', 3)], '2026-05-01').payments).toEqual([]);
    expect(accrue(terms(), [rate('0206-01-01', 3), money], '2026-05-01').payments).toEqual([]);
  });
});

describe('terms', () => {
  it('reads a length in months where it is one, else in days', () => {
    expect(termLength('2026-01-31', '2026-02-28')).toEqual({ months: 1 });
    expect(termLength('2026-01-15', '2027-01-15')).toEqual({ months: 12 });
    expect(termLength('2026-01-01', '2027-03-21')).toEqual({ days: 444 });
  });

  it('counts renewals from the first, so the 31st comes back', () => {
    const monthly = terms({ startDate: '2026-01-31', maturesOn: '2026-02-28', renews: true });
    expect(termOn(monthly, '2026-02-27')).toEqual({ start: '2026-01-31', end: '2026-02-28' });
    expect(termOn(monthly, '2026-02-28')).toEqual({ start: '2026-02-28', end: '2026-03-31' });
    expect(termOn(monthly, '2031-08-01')).toEqual({ start: '2031-07-31', end: '2031-08-31' });
  });
});
