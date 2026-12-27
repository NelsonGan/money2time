import { poland } from '~/features/taxRelief/countries/poland';

import { taxExample } from '../../helpers/taxExample';

/**
 * Tax for 2026. The joint and single parent cases match the finance
 * ministry's examples, the first one a pay calculator (27 December 2026).
 */
const pl = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(poland, year, example);

it('takes costs and contributions off pay', () => {
  const estimate = pl({ income: { salary: 91_200 } });
  expect(estimate.line('pl_social')).toMatchObject({ value: 12_503.52, assumed: true });
  expect(estimate).toMatchObject({ chargeableIncome: 75_696, tax: 5_483.52, taxPayable: 5_484 });
});

it('counts IKZE, internet, dues and gifts, those up to 6% of income', () => {
  const estimate = pl({
    income: { salary: 91_200 },
    claims: { pl_ikze: 5_000, pl_internet: 720, pl_union: 600, pl_donations: 6_000 },
  });
  expect(estimate.line('pl_donations').allowed).toBe(5_292);
  expect(estimate.taxPayable).toBe(4_090);
});

it('halves a couple’s income for the scale, with child relief', () => {
  const estimate = pl({
    answers: { filing: 'joint', children: 3 },
    income: { salary: 120_000, spouse: 60_000 },
    claims: { pl_ikze: 11_304 },
  });
  expect(estimate.line('pl_child_relief').value).toBe(4_224.12);
  expect(estimate).toMatchObject({ tax: 9_362.16, taxPayable: 5_138 });
});

it('reaches the second rate', () => {
  expect(pl({ income: { salary: 360_000 }, claims: { pl_ikze: 11_304 } }).taxPayable).toBe(70_018);
});

it('pays a single parent the relief the tax leaves over', () => {
  expect(
    pl({ answers: { filing: 'parent', children: 2 }, income: { salary: 57_672 } }).taxPayable,
  ).toBe(-2_224.08);
});

it('gives no child relief for one child above the income limit', () => {
  const relief = (salary: number, filing: string) =>
    pl({ answers: { filing, children: 1 }, income: { salary } }).line('pl_child_relief').value;
  expect(relief(60_000, 'single')).toBe(1_112.04);
  expect(relief(80_000, 'single')).toBe(0);
  expect(relief(120_000, 'parent')).toBe(1_112.04);
});

it('taxes a business on the scale, at 19% or by ryczałt', () => {
  const business = (regime: string, claims: Record<string, number> = {}) =>
    pl({
      answers: { incomeTypes: ['business'], regime, lumpRate: 12 },
      claims: { business_income: 150_000, pl_own_social: 21_000, ...claims },
    }).taxPayable;
  expect(business('scale', { business_expense: 40_000, pl_ikze: 16_956 })).toBe(5_045);
  expect(business('flat', { business_expense: 40_000 })).toBe(16_910);
  expect(business('lump')).toBe(15_480);
});

it('leaves a young person’s pay free up to the limit', () => {
  const estimate = pl({ answers: { relief: 'youth' }, income: { salary: 150_000 } });
  expect(estimate.line('pl_free_pay').allowed).toBe(85_528);
  expect(estimate).toMatchObject({ chargeableIncome: 52_633, taxPayable: 2_716 });
});

// Found by an independent review of the law, 27 December 2026.
it('charges the solidarity levy on each person, before reliefs', () => {
  expect(
    pl({
      answers: { filing: 'joint' },
      income: { salary: 1_600_000 },
      claims: { pl_ikze: 11_304, pl_thermo: 53_000 },
    }).taxPayable,
  ).toBeCloseTo(433_575, -1);
});

it('closes the joint return to a business taxed apart, with only its own reliefs', () => {
  const flat = (claims: Record<string, number> = {}, answers = {}) =>
    pl({
      answers: { incomeTypes: ['business'], regime: 'flat', disabled: true, ...answers },
      claims: { business_income: 160_000, pl_own_social: 20_000, pl_own_health: 6_000, ...claims },
    }).taxPayable;
  expect(flat({ pl_internet: 760, pl_rehab: 10_000 })).toBe(25_460);
  expect(flat({}, { filing: 'joint' })).toBe(25_460);
  // Ryczałt takes gifts up to 6% of revenue.
  expect(
    pl({
      answers: { incomeTypes: ['business'], regime: 'lump', lumpRate: 12 },
      claims: {
        business_income: 150_000,
        pl_own_social: 20_000,
        pl_own_health: 9_000,
        pl_donations: 6_000,
      },
    }).taxPayable,
  ).toBe(14_340);
});

it('pays child relief out of a business’s contributions too', () => {
  expect(
    pl({
      answers: { incomeTypes: ['business'], children: 2 },
      claims: { business_income: 50_000, business_expense: 10_000, pl_own_social: 15_000 },
    }).taxPayable,
  ).toBe(-2_224.08);
});

it('holds author’s costs and free pay to one limit, and lets a couple’s rent run to 200,000 zł', () => {
  expect(
    pl({
      answers: { relief: 'youth' },
      income: { salary: 250_000 },
      claims: { pl_author: 60_000 },
    }).line('pl_author').allowed,
  ).toBe(34_472);
  expect(
    pl({
      answers: { filing: 'joint', incomeTypes: ['rental'] },
      claims: { rental_income: 180_000 },
    }).taxPayable,
  ).toBe(15_300);
  expect(poland.filing(2026, { incomeTypes: ['salary', 'business'], regime: 'flat' }).form).toBe(
    'PIT-36L + PIT-37',
  );
});

it('keeps a business loss for the business', () => {
  const estimate = pl({
    answers: { incomeTypes: ['salary', 'business'], regime: 'scale' },
    income: { salary: 100_000 },
    claims: { business_income: 20_000, business_expense: 50_000 },
  });
  expect(estimate.taxPayable).toBe(6_395);
});

it('takes a pension account and gifts off private rent', () => {
  const estimate = pl({
    answers: { incomeTypes: ['rental'] },
    claims: { rental_income: 60_000, pl_ikze: 10_000, pl_donations: 2_000 },
  });
  expect(estimate.taxPayable).toBe(4_080);
});

it('gives a married parent of one child the higher limit when filing alone', () => {
  const tax = (married: boolean) =>
    pl({
      answers: { children: 1, married, spouseIncome: 20_000 },
      income: { salary: 80_000 },
    }).taxPayable;
  expect(tax(true)).toBe(3_212);
  expect(tax(false)).toBe(4_324);
});

it('has a limit for each spouse on a joint return', () => {
  const estimate = pl({
    answers: { filing: 'joint' },
    income: { salary: 150_000, spouse: 150_000 },
    claims: { pl_ikze: 22_608, pl_thermo: 106_000, pl_internet: 1_520 },
  });
  expect(estimate.taxPayable).toBe(7_529);
});

// Every claim checked against the law once more, 27 December 2026.
it('tests a couple’s income for one child after costs and contributions', () => {
  const parents = { answers: { children: 1, married: true, spouseIncome: 65_000 } };
  expect(pl({ ...parents, income: { salary: 65_000 } }).taxPayable).toBe(1_659);
  // A business at 19% files alone, but the partner's income still counts.
  const owner = (spouseIncome: number) =>
    pl({
      answers: {
        incomeTypes: ['business'],
        regime: 'flat',
        filing: 'joint',
        children: 1,
        spouseIncome,
      },
      claims: { business_income: 60_000 },
    }).line('pl_child_relief').value;
  expect(owner(40_000)).toBe(1_112.04);
  expect(owner(80_000)).toBe(0);
});

it('has a limit on gifts and dues for each spouse', () => {
  const couple = (income: Record<string, number>, claims: Record<string, number>) =>
    pl({ answers: { filing: 'joint' }, income, claims });
  const both = { salary: 100_000, spouse: 100_000 };
  expect(couple(both, { pl_donations: 11_640 }).taxPayable).toBe(11_393);
  expect(couple(both, { pl_union: 1_680 }).line('pl_union').allowed).toBe(1_680);
  expect(couple({ spouse: 100_000 }, { pl_donations: 3_000 }).line('pl_donations').allowed).toBe(
    3_000,
  );
});

it('gives child relief for a child entered only as disabled', () => {
  expect(pl({ answers: { disabledChildren: 1 }, income: { salary: 60_000 } }).taxPayable).toBe(
    1_141,
  );
});

it('has more costs for several jobs at once', () => {
  const costs = (answers: Record<string, unknown>) =>
    pl({ answers, income: { salary: 100_000 } }).line('pl_costs').allowed;
  expect(costs({ severalJobs: true })).toBe(4_500);
  expect(costs({ severalJobs: true, commutes: true })).toBe(5_400);
});

it('takes off rent what a 19% business may not', () => {
  const estimate = pl({
    answers: { incomeTypes: ['business', 'rental'], regime: 'flat' },
    claims: {
      business_income: 100_000,
      pl_own_social: 20_000,
      rental_income: 60_000,
      pl_internet: 760,
      pl_donations: 2_000,
    },
  });
  // 19% of 80,000, and 8.5% of 57,240.
  expect(estimate.taxPayable).toBe(15_200 + 4_865);
});

it('tests the limit for one child without ryczałt, and without what a relief frees', () => {
  const relief = (example: Parameters<typeof pl>[0]) => pl(example).line('pl_child_relief').value;
  // 61,717.50 of pay after costs: contributions of the business do not bring it under 56,000.
  expect(
    relief({
      answers: { incomeTypes: ['salary', 'business'], regime: 'lump', children: 1 },
      income: { salary: 75_000 },
      claims: { business_income: 50_000, pl_own_social: 20_000 },
    }),
  ).toBe(0);
  const returned = {
    answers: { incomeTypes: ['business'], regime: 'flat', relief: 'return', children: 1 },
    claims: { business_income: 150_000, pl_own_social: 10_000 },
  };
  expect(relief(returned)).toBe(1_112.04);
  expect(pl(returned).line('pl_free_pay').allowed).toBe(85_528);
});

it('pays child relief out up to the contributions of a business', () => {
  expect(
    pl({
      answers: { incomeTypes: ['business'], children: 2 },
      claims: { business_income: 3_000, pl_own_social: 1_000 },
    }).taxPayable,
    // 1,000, and 9% of 2,000.
  ).toBe(-1_180);
});

it('pays child relief out of a pensioner’s health contributions', () => {
  const pensioner = (children: number) =>
    pl({ answers: { children }, income: { other: 30_000 } }).taxPayable;
  expect(pensioner(2)).toBe(-2_224.08);
  // No more than 9% of the pension.
  expect(pensioner(3)).toBe(-2_700);
});

it('takes a 19% business’s health contributions off the income tested for one child', () => {
  expect(
    pl({
      answers: { children: 1, incomeTypes: ['salary', 'business'], regime: 'flat' },
      income: { salary: 38_000 },
      claims: { business_income: 30_000, pl_own_health: 4_300 },
    }).taxPayable,
  ).toBeCloseTo(3_770.96, 0);
});

it('leaves what a relief frees out of the solidarity levy', () => {
  const estimate = pl({
    answers: { incomeTypes: ['business'], regime: 'flat', relief: 'return' },
    claims: { business_income: 1_200_000 },
  });
  // 4% of what is above a million once 85,528 are free.
  expect(estimate.extras).toContainEqual({ key: 'pl_solidarity', amount: 4_579 });
});
