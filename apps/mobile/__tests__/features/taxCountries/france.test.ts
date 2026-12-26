import { france } from '~/features/taxRelief/countries/france';

import { taxExample } from '../../helpers/taxExample';

/**
 * Income tax on 2026 income under the finance law for 2027. The method
 * matches the tax office's table for 2025 income (3,672 figures), and the
 * cases its preview calculator on the year before's scale (27 December 2026).
 */
const fr = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(france, year, example);

it('takes ten percent off pay and gives the low-tax rebate', () => {
  const estimate = fr({ income: { salary: 27_600 } });
  expect(estimate).toMatchObject({ chargeableIncome: 24_840, tax: 1_428, taxPayable: 1_159 });
  expect(estimate.line('fr_rebate').value).toBe(269);
  expect(fr({ income: { salary: 19_400 } }).taxPayable).toBe(0);
});

it('pays credits out beyond the tax', () => {
  const estimate = fr({
    income: { salary: 27_600 },
    claims: {
      fr_plan: 1_000,
      fr_home_help: 2_000,
      fr_gifts: 300,
      fr_gifts_aid: 100,
      fr_union: 300,
    },
  });
  expect(estimate.line('fr_union').allowed).toBe(276);
  expect(estimate).toMatchObject({ chargeableIncome: 23_840, taxPayable: -456 });
});

it('divides a family’s income by its shares', () => {
  const estimate = fr({
    answers: { status: 'couple', children: 2, under6: 1 },
    income: { salary: 42_000, spouse: 30_000 },
    claims: { fr_childcare: 4_000 },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 64_800, tax: 3_216, taxPayable: 1_408 });
});

it('caps what home help and shares save, and adds the high-income contribution', () => {
  const estimate = fr({
    income: { salary: 300_000 },
    claims: { fr_home_help: 14_000, fr_sme: 30_000, fr_gifts: 1_000 },
  });
  expect(estimate.chargeableIncome).toBe(285_125);
  expect(estimate.extras).toEqual([{ key: 'fr_high_income', amount: 1_054 }]);
  expect(estimate.taxPayable).toBe(94_708);
});

it('gives a lone parent the higher ceiling', () => {
  expect(
    fr({ answers: { children: 2, loneParent: true }, income: { salary: 75_000 } }).taxPayable,
  ).toBe(6_999);
});

it('taxes a set part of a small business and of rent', () => {
  const estimate = fr({
    answers: { incomeTypes: ['salary', 'business', 'rental'], trade: 'professions' },
    income: { salary: 20_000 },
    claims: { business_income: 10_000, rental_income: 6_000 },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 28_800, taxPayable: 2_514 });
});

it('takes up to €1,000 off a retired couple’s pensions', () => {
  const estimate = fr({ answers: { status: 'couple' }, income: { other: 44_000 } });
  expect(estimate).toMatchObject({ chargeableIncome: 43_000, tax: 2_122, taxPayable: 1_569 });
});

it('uses actual work costs only when they beat the ten percent', () => {
  const pay = { income: { salary: 40_000 } };
  const usual = fr(pay);
  expect(fr({ ...pay, claims: { fr_real_costs: 3_000 } }).taxPayable).toBe(usual.taxPayable);
  expect(fr({ ...pay, claims: { fr_real_costs: 6_500 } }).chargeableIncome).toBe(33_500);
});
