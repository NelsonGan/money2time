import { ukraine } from '~/features/taxRelief/countries/ukraine';

import { taxExample } from '../../helpers/taxExample';

/**
 * Income tax and military levy for 2026. The method gives the refund on the
 * tax service's sample return (27 December 2026).
 */
const ua = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(ukraine, year, example);
const levy = (salary: number) => ({ key: 'ua_levy', amount: salary * 0.05 });

it('takes 18% and the levy from pay', () => {
  const estimate = ua({ income: { salary: 300_000 } });
  expect(estimate.extras).toEqual([levy(300_000)]);
  expect(estimate.taxPayable).toBe(69_000);
});

it('refunds 18% of schooling, gifts, life cover and interest', () => {
  const claims = {
    ua_education: 30_000,
    ua_donations: 15_000,
    ua_life: 60_000,
    ua_mortgage: 16_000,
  };
  const estimate = ua({ income: { salary: 300_000, withheld: 69_000 }, claims });
  expect(estimate.line('ua_donations').allowed).toBe(12_000);
  expect(estimate.line('ua_life').allowed).toBe(55_920);
  expect(estimate).toMatchObject({ rebates: 20_505.6, balance: -20_505.6 });
});

it('matches the tax service’s sample return', () => {
  expect(ua({ income: { salary: 1_248_798.32 }, claims: { ua_education: 62_800 } }).rebates).toBe(
    11_304,
  );
});

it('leaves the social benefit out of the rebate, but not out of the levy', () => {
  const estimate = ua({
    income: { salary: 108_000 },
    claims: { ua_benefit: 39_936, ua_education: 24_000 },
  });
  expect(estimate.chargeableIncome).toBe(44_064);
  expect(estimate.taxPayable).toBe(7_931.52 + 5_400);
});

it('refunds no more than the tax on pay', () => {
  expect(
    ua({
      income: { salary: 55_200 },
      claims: { ua_benefit: 19_968, ua_education: 50_000 },
    }).taxPayable,
  ).toBe(2_760);
});

it('taxes rent at 18% before 23 October 2026 and 5% after it', () => {
  const estimate = ua({
    answers: { incomeTypes: ['salary', 'rental'] },
    income: { salary: 300_000 },
    claims: { ua_rent_before: 150_000, ua_rent: 30_000, ua_education: 30_000 },
  });
  expect(estimate.extras).toEqual([
    { key: 'ua_other_income', amount: 28_500 },
    { key: 'ua_levy', amount: 24_000 },
  ]);
  expect(estimate.taxPayable).toBe(54_000 - 5_400 + 28_500 + 24_000);
  expect(ukraine.filing(2026, { incomeTypes: ['rental'] }).dueDate).toBe('2027-04-30');
  expect(ukraine.filing(2026, {}).dueDate).toBe('2027-12-31');
});

it('has a single-tax business pay by quarter, with nothing else to declare', () => {
  const filing = ukraine.filing(2026, { incomeTypes: ['salary', 'business'] });
  expect(filing.dueDate).toBe('2027-12-31');
  expect(filing.schedule.map(({ date }) => date)).toEqual([
    '2026-05-20',
    '2026-08-19',
    '2026-11-19',
    '2027-02-19',
  ]);
});

it('has a business on the single tax alone file its own return in February', () => {
  const filing = ukraine.filing(2026, { incomeTypes: ['business'] });
  expect(filing).toMatchObject({
    form: 'Декларація платника єдиного податку',
    dueDate: '2027-02-09',
  });
  expect(ukraine.rules(2026, { incomeTypes: ['business'] })?.lines.map(({ key }) => key)).toEqual([
    'business_income',
  ]);
});

it('has nothing to pay in a return for the rebate alone', () => {
  const steps = ukraine.filing(2026, {}).guide.map(({ key }) => key.split('.').pop());
  expect(steps).toContain('refund');
  expect(steps).not.toContain('pay');
});

it('limits donations to 4% of pay before the social benefit', () => {
  const estimate = ua({
    income: { salary: 108_000 },
    claims: { ua_benefit: 39_936, ua_education: 24_000, ua_donations: 5_000 },
  });
  expect(estimate.line('ua_donations').allowed).toBe(4_320);
  expect(estimate.taxPayable).toBeCloseTo(12_553.92, 2);
});

it('gives pay for a service no rebate, and military pay the lower levy', () => {
  const of = (work: string) => ua({ answers: { work }, income: { salary: 300_000 } });
  expect(of('military').taxPayable).toBe(54_000 + 4_500);
  expect(of('police').taxPayable).toBe(69_000);
  expect(of('police').lines.some(({ line }) => line.key === 'ua_education')).toBe(false);
});

it('has a business taxed on profit declare it by May, and a sole trader pay ten days later', () => {
  const filing = (year: number, trade: string) => {
    const info = ukraine.filing(year, { incomeTypes: ['business'], trade });
    const pay = info.guide.find(({ key }) => key.endsWith('filing.pay'));
    return [info.dueDate, pay?.params?.date, ...info.schedule.map(({ date }) => date)];
  };
  expect(filing(2026, 'general')).toEqual([
    '2027-04-30',
    '2027-05-10',
    // Before the 20th: two of those days are Sundays.
    '2026-04-20',
    '2026-07-20',
    '2026-10-19',
  ]);
  // 31 July 2027 is a Saturday, 30 April 2028 a Sunday.
  expect(filing(2026, 'professional')).toEqual(['2027-04-30', '2027-08-02']);
  expect(filing(2027, 'professional')[0]).toBe('2028-05-01');
});

it('taxes a profession on its profit, 18% and the levy', () => {
  const estimate = ua({
    answers: { incomeTypes: ['business'], trade: 'professional' },
    claims: { business_income: 400_000, business_expense: 100_000 },
  });
  expect(estimate.taxPayable).toBe(300_000 * 0.23);
});

it('has income from abroad declared by the end of April', () => {
  expect(ukraine.filing(2026, { abroad: true }).dueDate).toBe('2027-04-30');
});
