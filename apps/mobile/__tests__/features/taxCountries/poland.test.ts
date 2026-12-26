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
