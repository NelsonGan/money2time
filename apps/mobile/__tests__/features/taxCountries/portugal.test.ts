import { portugal } from '~/features/taxRelief/countries/portugal';

import { taxExample } from '../../helpers/taxExample';

/**
 * IRS for 2026 at the rates cut in November. The scale matches the
 * government's table of 17 September 2026, and IRS Jovem the accountants'
 * order's cases (27 December 2026).
 */
const pt = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(portugal, year, example);

it('takes the specific deduction off pay', () => {
  const estimate = pt({ income: { salary: 21_000 } });
  expect(estimate).toMatchObject({ chargeableIncome: 16_412.91, taxPayable: 2_454.96 });
});

it('gives credits for invoices, rent and savings', () => {
  const estimate = pt({
    income: { salary: 21_000 },
    claims: { pt_general: 1_000, pt_health: 600, pt_rent: 8_400, pt_ppr: 1_000 },
  });
  expect(estimate.line('pt_general').value).toBe(250);
  expect(estimate.line('pt_rent').value).toBeCloseTo(938.2, 1);
  expect(estimate.taxPayable).toBeCloseTo(976.76, 1);
});

it('halves a couple’s income for the scale, with their children', () => {
  const estimate = pt({
    answers: { filing: 'joint', babies: 1, small: 1 },
    income: { salary: 35_000, spouse: 21_000 },
    claims: { pt_general: 2_000, pt_health: 1_200, pt_education: 2_000, pt_invoice_vat: 60 },
  });
  expect(estimate.line('pt_children').value).toBe(1_500);
  expect(estimate.chargeableIncome).toBe(46_825.82);
  expect(estimate.tax).toBeCloseTo(8_176.41, 1);
  expect(estimate.taxPayable).toBeCloseTo(5_336.41, 1);
});

it('adds the solidarity surcharge and holds credits to one limit at the top', () => {
  const estimate = pt({
    income: { salary: 140_000 },
    claims: { pt_general: 1_000, pt_health: 8_000, pt_rent: 12_000 },
  });
  expect(estimate.chargeableIncome).toBe(124_600);
  expect(estimate.taxPayable).toBeCloseTo(48_114.29, 1);
});

it('leaves income around the minimum wage free', () => {
  const estimate = pt({ income: { salary: 14_000 }, claims: { pt_general: 1_000 } });
  expect(estimate.line('pt_subsistence').allowed).toBeCloseTo(3_331.73, 1);
  expect(estimate.taxPayable).toBeCloseTo(491.9, 1);
  expect(pt({ income: { salary: 12_880 }, claims: { pt_general: 1_000 } }).taxPayable).toBe(0);
});

it('taxes three quarters of a freelancer’s receipts', () => {
  const estimate = pt({
    answers: { incomeTypes: ['business'] },
    claims: { business_income: 30_000, pt_self_social: 4_494 },
  });
  expect(estimate.chargeableIncome).toBe(21_006);
  expect(estimate.taxPayable).toBeCloseTo(3_497.55, 1);
});

it('exempts part of a young person’s pay, at the rate of all of it', () => {
  const estimate = pt({ answers: { jovem: 'second' }, income: { salary: 21_000 } });
  expect(estimate.line('pt_jovem').allowed).toBe(15_750);
  expect(estimate.taxPayable).toBeCloseTo(99.15, 1);
});

it('holds schooling and a student’s rent to 1,100 together', () => {
  const estimate = pt({
    answers: { older: 1 },
    income: { salary: 40_000 },
    claims: { pt_education: 4_000, pt_student_rent: 3_000 },
  });
  expect(estimate.line('pt_education').value).toBe(800);
  expect(estimate.line('pt_student_rent').value).toBe(300);
});

it('gives pay and a pension a deduction each', () => {
  const both = pt({ income: { salary: 20_000, other: 9_000 } });
  expect(both.line('pt_specific').allowed).toBe(2 * 4_587.09);
  expect(pt({ income: { other: 3_000 } }).line('pt_specific').allowed).toBe(3_000);
});

it('halves the overall limit for a couple who file apart, and raises it for children only', () => {
  const claims = { pt_health: 10_000, pt_education: 4_000, pt_rent: 12_000 };
  const credits = (answers: Record<string, unknown>) => {
    const estimate = pt({ answers, income: { salary: 140_000 }, claims });
    return estimate.tax - estimate.taxPayable;
  };
  expect(credits({})).toBeCloseTo(1_000, 1);
  expect(credits({ filing: 'separate' })).toBeCloseTo(500, 1);
  // A parent at home gives 635, and is no dependant for the limit: two children give 1,200.
  expect(credits({ older: 2, parents: 1 })).toBeCloseTo(1_000 + 1_200 + 635, 1);
  expect(credits({ older: 3 })).toBeCloseTo(1_150 + 1_800, 1);
});

it('counts a freelancer’s contributions once', () => {
  const estimate = pt({
    answers: { incomeTypes: ['business'] },
    claims: { business_income: 60_000, pt_self_social: 8_988 },
  });
  // 45,000 taxed, less the 2,988 above a tenth of receipts. Of the 9,000 to
  // prove the other 6,000 count, so 3,000 without invoices is added back.
  expect(estimate.chargeableIncome).toBe(45_012);
});

it('leaves out a tenth of a pension with a disability', () => {
  const estimate = pt({ answers: { disability: '60' }, income: { other: 20_000 } });
  expect(estimate.chargeableIncome).toBe(20_000 - 2_000 - 4_587.09);
});
