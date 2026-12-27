import { uk } from '~/features/taxRelief/countries/uk';

import { taxExample } from '../../helpers/taxExample';

/**
 * Income Tax for 2025/26 to 2027/28. The 2025/26 and 2026/27 cases match
 * HMRC's tax calculation worksheet; the child benefit charge its calculator,
 * and the freelancer its Self Assessment estimator (27 December 2026).
 */
const gb = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(uk, year, example);

it('taxes pay above the personal allowance', () => {
  expect(gb({ income: { salary: 41_000 } })).toMatchObject({
    chargeableIncome: 28_430,
    taxPayable: 5_686,
  });
});

it('takes job expenses off, and gives a basic-rate payer nothing more for pension and Gift Aid', () => {
  expect(
    gb({
      income: { salary: 41_000 },
      claims: {
        gb_subscriptions: 240,
        gb_uniform: 60,
        gb_mileage: 450,
        gb_pension: 1_600,
        gb_gift_aid: 320,
      },
    }).taxPayable,
  ).toBe(5_536);
});

it('widens the basic band for pension and Gift Aid, and charges child benefit', () => {
  const estimate = gb({
    answers: { children: 2 },
    income: { salary: 72_000 },
    claims: { gb_pension: 4_000, gb_gift_aid: 800 },
  });
  expect(estimate.tax).toBe(15_032);
  expect(estimate.extras).toEqual([{ key: 'gb_child_benefit', amount: 714 }]);
  expect(estimate.taxPayable).toBe(15_746);
});

it('shrinks the allowance above £100,000 and stacks interest and dividends on pay', () => {
  const estimate = gb({
    answers: { incomeTypes: ['salary', 'investment'] },
    income: { salary: 118_000 },
    claims: { gb_interest: 3_000, gb_dividends: 6_000, gb_pension: 12_000, gb_gift_aid: 1_600 },
  });
  expect(estimate.line('gb_personal').allowed).toBe(7_570);
  expect(estimate.taxPayable).toBe(36_198.25);
});

it('leaves a low earner little, and nothing with Marriage Allowance', () => {
  const low = {
    income: { salary: 13_000 },
    claims: { gb_uniform: 60, gb_interest: 1_200 },
  };
  const answers = { incomeTypes: ['salary', 'investment'] };
  expect(gb({ ...low, answers }).taxPayable).toBe(74);
  expect(gb({ ...low, answers: { ...answers, marriage: 'get' } }).taxPayable).toBe(0);
});

it('adds Class 4 for a freelancer and gives basic-rate relief on a landlord’s interest', () => {
  const estimate = gb({
    answers: { incomeTypes: ['business', 'rental'] },
    claims: {
      business_income: 42_000,
      business_expense: 6_000,
      rental_income: 14_400,
      rental_expense: 2_400,
      gb_finance: 5_000,
    },
  });
  expect(estimate).toMatchObject({ tax: 7_086, rebates: 1_000, taxPayable: 7_491.8 });
});

it('uses the Scottish bands', () => {
  expect(
    gb({
      answers: { scotland: true },
      income: { salary: 52_000 },
      claims: { gb_pension: 2_400 },
    }).taxPayable,
  ).toBe(9_162.05);
});

it('files 2025/26 by 31 January 2027, at that year’s dividend rates', () => {
  const estimate = gb(
    {
      answers: { incomeTypes: ['salary', 'investment'] },
      income: { salary: 48_000, withheld: 7_084.2 },
      claims: {
        gb_subscriptions: 200,
        gb_interest: 1_800,
        gb_dividends: 4_500,
        gb_gift_aid: 400,
      },
    },
    2025,
  );
  expect(estimate).toMatchObject({ taxPayable: 8_488.5, balance: 1_404.3 });
  expect(uk.filing(2025, {}).dueDate).toBe('2027-01-31');
  expect(uk.period?.(2025)).toEqual({ start: '2025-04-06', end: '2026-04-05' });
});

it('taxes rent and savings at their announced 2027/28 rates, home working only in 2025/26', () => {
  const example = {
    answers: { incomeTypes: ['salary', 'rental', 'investment'] },
    income: { salary: 30_000 },
    claims: {
      rental_income: 12_000,
      rental_expense: 2_000,
      gb_finance: 4_000,
      gb_interest: 2_000,
    },
  };
  expect(gb(example, 2027).taxPayable).toBe(5_166);
  expect(
    gb({ ...example, answers: { ...example.answers, scotland: true } }, 2027).taxPayable,
  ).toBeCloseTo(5_423.77, 1);
  const lines = (year: number) => gb({}, year).lines.map(({ line }) => line.key);
  expect(lines(2025)).toContain('gb_home_working');
  expect(lines(2026)).not.toContain('gb_home_working');
});

it('takes a landlord’s real costs with loan interest, or the property allowance', () => {
  const tax = (claims: Record<string, number>) =>
    gb({
      answers: { incomeTypes: ['salary', 'rental'] },
      income: { salary: 30_000 },
      claims: { rental_income: 12_000, rental_expense: 400, ...claims },
    }).taxPayable;
  expect(tax({ gb_finance: 6_000 })).toBe(4_606);
  // Without a loan, £1,000 beats £400 of costs.
  expect(tax({})).toBe(5_686);
});

it('gives Marriage Allowance in Scotland up to the intermediate rate', () => {
  const investor = gb({
    answers: { scotland: true, marriage: 'get', incomeTypes: ['salary', 'investment'] },
    income: { salary: 40_000 },
    claims: { gb_dividends: 6_000 },
  });
  // Pay within the intermediate band, dividends within the UK's basic one.
  expect(investor.taxPayable).toBeCloseTo(5_890.32, 1);
  const estimate = gb({ answers: { scotland: true, marriage: 'get' }, income: { salary: 48_000 } });
  expect(estimate.taxPayable).toBe(8_142.05);
  expect(estimate.line('gb_marriage').value).toBe(0);
});

it('counts pension payments up to earnings, or £3,600', () => {
  const estimate = gb({
    answers: { incomeTypes: ['rental'] },
    claims: { rental_income: 70_000, gb_pension: 16_000 },
  });
  expect(estimate.line('gb_pension').value).toBe(3_600);
  expect(estimate.taxPayable).toBe(14_312);
});

it('shows the allowance it uses, whatever a rental loss does', () => {
  const estimate = gb({
    answers: { incomeTypes: ['salary', 'rental'] },
    income: { salary: 110_000 },
    claims: { rental_expense: 20_000 },
  });
  expect(estimate.line('gb_personal').allowed).toBe(7_570);
});

it('charges a side trade 2% once a job has used up the year’s National Insurance', () => {
  const class4 = (salary: number) =>
    gb({
      answers: { incomeTypes: ['salary', 'business'] },
      income: { salary },
      claims: { business_income: 30_000, business_expense: 10_000 },
    }).extras.find(({ key }) => key === 'gb_class4')?.amount;
  expect(class4(0)).toBe(445.8);
  expect(class4(60_000)).toBe(148.6);
});

it('takes a trading loss off pay', () => {
  const estimate = gb({
    answers: { incomeTypes: ['salary', 'business'] },
    income: { salary: 40_000 },
    claims: { business_income: 3_000, business_expense: 11_000 },
  });
  expect(estimate.chargeableIncome).toBe(40_000 - 8_000 - 12_570);
});

it('keeps a loss on rent out of the year’s total, and pays a pension in with its tax', () => {
  const landlord = gb({
    answers: { incomeTypes: ['salary', 'rental'] },
    income: { salary: 60_000 },
    claims: { rental_income: 10_000, rental_expense: 15_000, gb_pension: 4_000 },
  });
  expect(landlord.aggregateIncome).toBe(60_000);
  // The return's box 1 takes 5,000, not the 4,000 paid.
  expect(landlord.line('gb_pension')).toMatchObject({ allowed: 4_000, value: 5_000 });
  expect(landlord.line('gb_pension').line.grossed).toBe(true);
});
