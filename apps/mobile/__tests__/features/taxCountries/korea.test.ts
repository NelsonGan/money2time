import { korea } from '~/features/taxRelief/countries/korea';

import { taxExample } from '../../helpers/taxExample';

/**
 * Income tax for 2026. A to E are what the National Tax Service's own 2026
 * calculator returned for the same inputs, to the won, on 27 December 2026
 * (teys.hometax.go.kr); F follows the simple expense rate by hand.
 */
const kr = (example: Parameters<typeof taxExample>[2]) => taxExample(korea, 2026, example);
const M = 1_000_000;
const taxAndLocal = (estimate: ReturnType<typeof kr>) => [
  estimate.tax - estimate.rebates,
  estimate.extras[0]?.amount ?? 0,
];

it('A: an employee with no claims', () => {
  const estimate = kr({
    income: { salary: 36 * M },
    claims: { kr_pension: 1_710_000, kr_social: 1_464_240 + 324_000 },
  });
  expect(estimate.chargeableIncome).toBe(20_351_760);
  expect(taxAndLocal(estimate)).toEqual([1_076_764, 107_676]);
});

it('B: card spending, savings, rent and medical costs take it all off', () => {
  const estimate = kr({
    income: { salary: 36 * M },
    claims: {
      kr_pension: 1_710_000,
      kr_social: 1_788_240,
      kr_housing_savings: 2.4 * M,
      kr_credit_card: 9 * M,
      kr_debit_card: 6 * M,
      kr_culture: 0.6 * M,
      kr_transport: 0.9 * M,
      kr_medical_self: 1.8 * M,
      kr_insurance: 0.96 * M,
      kr_rent: 6.6 * M,
      kr_pension_savings: 3 * M,
    },
  });
  expect(estimate.chargeableIncome).toBe(17_051_760);
  expect(estimate.taxPayable).toBe(0);
  expect(estimate.line('kr_medical_self')).toMatchObject({ floor: 1_080_000, value: 108_000 });
});

it('C: a family with a mortgage', () => {
  const estimate = kr({
    answers: {
      marital: 'married',
      spouseDepends: true,
      olderChildren: 1,
      youngerChildren: 1,
      home: 'own',
      mortgage: 'one',
    },
    income: { salary: 62 * M },
    claims: {
      kr_pension: 2_944_560,
      kr_social: 2_521_680 + 558_000,
      kr_mortgage: 5.4 * M,
      kr_credit_card: 24 * M,
      kr_debit_card: 7 * M,
      kr_culture: 0.8 * M,
      kr_market: 1.2 * M,
      kr_transport: 1.5 * M,
      kr_insurance: 1.5 * M,
      kr_medical_family: 2.9 * M,
      kr_medical_self: 0.4 * M,
      kr_education_school: 2.5 * M,
      kr_political: 0.1 * M,
    },
  });
  const cards = ['credit_card', 'debit_card', 'culture', 'market', 'transport'];
  expect(cards.reduce((total, key) => total + estimate.line(`kr_${key}`).value, 0)).toBe(4_695_000);
  expect(estimate.chargeableIncome).toBe(27_030_760);
  expect(taxAndLocal(estimate)).toEqual([1_082_705, 108_270]);
});

it('D: a high earner, held to the 25m overall limit', () => {
  const estimate = kr({
    answers: { marital: 'married', olderChildren: 1, home: 'own', mortgage: 'both' },
    income: { salary: 180 * M },
    claims: {
      kr_pension: 3_693_540,
      kr_social: 7_321_320 + 1_620_000,
      kr_mortgage: 22 * M,
      kr_credit_card: 54 * M,
      kr_debit_card: 20 * M,
      kr_market: 3 * M,
      kr_transport: 3 * M,
      kr_growth_fund: 10 * M,
      kr_pension_savings: 7 * M,
      kr_irp: 5 * M,
      kr_insurance: 2 * M,
      kr_medical_family: 9 * M,
      kr_donations: 14 * M,
      kr_hometown: 0.5 * M,
    },
  });
  expect(estimate.chargeableIncome).toBe(123_015_140);
  expect(taxAndLocal(estimate)).toEqual([22_549_390, 2_254_939]);
});

it('E: low pay does better with the standard credit', () => {
  const estimate = kr({
    income: { salary: 16.8 * M },
    claims: { kr_pension: 798_000, kr_social: 683_280 + 151_200 },
  });
  expect(estimate.chargeableIncome).toBe(6_732_000);
  expect(taxAndLocal(estimate)).toEqual([51_764, 5_176]);
});

it('F: a freelancer on the simple expense rate, unless real costs are higher', () => {
  const freelance = { incomeTypes: ['business'] };
  const estimate = kr({
    answers: freelance,
    claims: { business_income: 30 * M, kr_pension: 1.2 * M },
  });
  expect(estimate.chargeableIncome).toBe(8_070_000);
  expect(taxAndLocal(estimate)).toEqual([414_200, 41_420]);
  expect(
    kr({
      answers: freelance,
      claims: { business_income: 30 * M, business_expense: 25 * M, kr_pension: 1.2 * M },
    }).chargeableIncome,
  ).toBe(2_300_000);
});

it('works contributions out from pay, and follows the 2027 act', () => {
  expect(kr({ income: { salary: 36 * M } }).line('kr_pension')).toMatchObject({
    allowed: 1_710_000,
    assumed: true,
  });
  const next = taxExample(korea, 2027, {
    answers: { newborns: 1, marital: 'married', newlyWed: true },
    income: { salary: 36 * M },
    claims: { kr_rent: 14 * M },
  });
  expect(next.line('kr_rent').allowed).toBe(14 * M);
  expect(
    next.lines.some(({ line }) => ['kr_transport', 'kr_family_credit'].includes(line.key)),
  ).toBe(false);
});
