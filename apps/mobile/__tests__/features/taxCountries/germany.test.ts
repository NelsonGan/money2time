import { germany } from '~/features/taxRelief/countries/germany';

import { taxExample } from '../../helpers/taxExample';

/**
 * Income tax for 2026. The scale and the solidarity surcharge match the
 * finance ministry's calculator for 19 incomes, single and joint; the rest
 * follows the law step by step (27 December 2026).
 */
const de = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(germany, year, example);
const extra = (estimate: ReturnType<typeof de>, key: string) =>
  estimate.extras.find((candidate) => candidate.key === key)?.amount ?? 0;

it('takes contributions off pay, worked out until the certificate is there', () => {
  const estimate = de({ income: { salary: 52_000 } });
  expect(estimate.line('de_pension')).toMatchObject({ value: 4_836, assumed: true });
  expect(estimate.line('de_health').value).toBe(4_368);
  expect(estimate.line('de_care').value).toBe(1_248);
  expect(estimate).toMatchObject({ chargeableIncome: 40_282, taxPayable: 7_299 });
});

it('counts work costs above the lump sum, union dues on top, and church tax', () => {
  const estimate = de({
    answers: { church: 'other' },
    income: { salary: 52_000 },
    claims: {
      de_commute: 1_170.4,
      de_home_office: 420,
      de_work_costs: 750,
      de_union: 312,
      de_church_tax: 650,
      de_donations: 240,
      de_party: 100,
      de_household: 600,
      de_craftsmen: 900,
    },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 38_005, tax: 6_584, rebates: 350 });
  expect(extra(estimate, 'church')).toBe(561.06);
});

it('splits a couple’s income, and pays child benefit when that is worth more', () => {
  const estimate = de({
    answers: { status: 'joint', children: 2, under14: 2 },
    income: { salary: 58_000, spouse: 26_000 },
    claims: {
      de_commute: 2_052,
      de_childcare: 6_800,
      de_medical: 2_600,
      de_household: 500,
    },
  });
  expect(estimate.line('de_medical').allowed).toBe(35.98);
  expect(estimate.line('de_children').allowed).toBe(0);
  expect(estimate).toMatchObject({ chargeableIncome: 59_072, tax: 8_172, taxPayable: 8_072 });
});

it('gives a high-earning couple the child allowances, less the benefit', () => {
  const estimate = de({
    answers: { status: 'joint', children: 2, under14: 2, church: 'south' },
    income: { salary: 150_000, spouse: 60_000 },
    claims: {
      de_basisrente: 10_000,
      de_childcare: 9_000,
      de_donations: 3_000,
      de_church_tax: 3_000,
      de_household: 22_000,
      de_craftsmen: 7_000,
    },
  });
  expect(estimate.line('de_children').allowed).toBe(19_512);
  expect(estimate).toMatchObject({ chargeableIncome: 136_907, tax: 35_236, rebates: 5_200 });
  expect(extra(estimate, 'de_child_benefit')).toBe(6_216);
  expect(extra(estimate, 'surcharge')).toBe(0);
  expect(extra(estimate, 'church')).toBe(2_402.88);
});

it('caps a basic pension beside the state one, and adds the solidarity surcharge', () => {
  const estimate = de({
    answers: { church: 'south' },
    income: { salary: 130_000 },
    claims: {
      de_basisrente: 15_000,
      de_donations: 1_000,
      de_party: 4_000,
      de_church_tax: 2_400,
    },
  });
  expect(estimate.line('de_basisrente').allowed).toBeCloseTo(11_965.6, 2);
  expect(estimate).toMatchObject({ chargeableIncome: 95_741, tax: 29_075, rebates: 1_650 });
  expect(extra(estimate, 'surcharge')).toBe(841.92);
  expect(extra(estimate, 'church')).toBe(2_194);
});

it('tops insurance up to its least amount on low pay', () => {
  const estimate = de({ income: { salary: 18_000 }, claims: { de_commute: 2_793 } });
  const { value: health } = estimate.line('de_health');
  expect(health + estimate.line('de_care').value + estimate.line('de_insurance').value).toBeCloseTo(
    1_900,
    1,
  );
  expect(estimate).toMatchObject({ chargeableIncome: 11_837, taxPayable: 0 });
});

it('takes all of a freelancer’s own cover', () => {
  const estimate = de({
    answers: { incomeTypes: ['business', 'rental'] },
    claims: {
      business_income: 60_000,
      business_expense: 12_000,
      rental_income: 9_000,
      rental_expense: 6_000,
      de_health: 8_619,
      de_care: 2_142,
      de_basisrente: 5_000,
      de_donations: 500,
    },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 34_739, taxPayable: 5_592 });
});

it('raises the rate for parental pay, and frees small earnings beside a job', () => {
  const plain = de({ income: { salary: 30_000 } });
  const withBenefit = de({ answers: { benefits: 9_000 }, income: { salary: 30_000 } });
  expect(withBenefit.chargeableIncome).toBe(plain.chargeableIncome);
  expect(withBenefit.taxPayable).toBeGreaterThan(plain.taxPayable);
  expect(de({ income: { salary: 52_000, other: 400 } }).taxPayable).toBe(7_299);
});
