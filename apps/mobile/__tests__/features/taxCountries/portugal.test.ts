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

it('keeps what comes off exempt pay from spilling onto other income', () => {
  const answers = { filing: 'joint', jovem: 'first' };
  expect(pt({ answers, income: { salary: 20_000, spouse: 30_000 } }).taxPayable).toBeCloseTo(
    4_363.58,
    1,
  );
  expect(
    pt({ answers: { jovem: 'first' }, income: { salary: 20_000, other: 10_000 } }).taxPayable,
  ).toBeCloseTo(1_001.14, 1);
});

it('looks at rent and dues for what a low income keeps', () => {
  const rented = pt({
    answers: { incomeTypes: ['salary', 'rental'] },
    income: { salary: 12_880 },
    claims: { rental_income: 12_000, pt_general: 1_000 },
  });
  expect(rented.taxPayable).toBeCloseTo(3_761.74, 1);
  const member = pt({ income: { salary: 13_500 }, claims: { pt_union: 135, pt_general: 1_000 } });
  // What the dues take off, the law leaves out of the free amount again.
  expect(member.taxPayable).toBeCloseTo(272.3, 1);
});

it('sets the limit on gifts once union dues are off the income', () => {
  const limit = (claims: Record<string, number>) =>
    pt({ income: { salary: 60_000 }, claims: { pt_donations: 100_000, ...claims } });
  const plain = limit({});
  const member = limit({ pt_union: 1_000 });
  // 600 of the dues count, twice.
  expect(plain.chargeableIncome - member.chargeableIncome).toBeCloseTo(1_200, 2);
  for (const { line, tax } of [plain, member]) {
    expect(line('pt_donations').value).toBeCloseTo(0.15 * tax, 1);
  }
});

it('shows a freelancer’s receipts whole, for costs do not lower the taxed share', () => {
  const total = (business_expense: number) =>
    pt({
      answers: { incomeTypes: ['salary', 'business'] },
      income: { salary: 80_000 },
      claims: { business_income: 20_000, business_expense },
    });
  expect(total(5_000)).toMatchObject({
    aggregateIncome: 100_000,
    taxPayable: total(35_000).taxPayable,
  });
  expect(total(35_000).aggregateIncome).toBe(100_000);
});

it('gives rent or mortgage interest, not both', () => {
  const estimate = pt({
    income: { salary: 25_000 },
    claims: { pt_rent: 8_400, pt_loan: 3_000 },
  });
  expect(estimate.taxPayable).toBeCloseTo(2_457.58, 1);
});

it('leaves out part of a disabled freelancer’s receipts before the coefficient', () => {
  const estimate = pt({
    answers: { disability: '60', incomeTypes: ['business'] },
    claims: { business_income: 30_000 },
  });
  expect(estimate.taxPayable).toBeCloseTo(1_259.12, 1);
});

it('takes no more off a small pension than its taxed part', () => {
  const tax = (other: number) =>
    pt({ answers: { disability: '90' }, income: { salary: 40_000, other } }).tax;
  // 400 of the 4,000 is left out, and the fixed deduction takes the other 3,600.
  expect(tax(4_000)).toBeCloseTo(tax(0), 2);
  const couple = (spouse: number) =>
    pt({
      answers: { filing: 'joint', spouseDisability: '60' },
      income: { salary: 60_000, spouse },
    }).tax;
  expect(couple(4_000)).toBeCloseTo(couple(0), 2);
});

it('follows the social index in 2027', () => {
  const estimate = pt({ income: { salary: 28_000 }, claims: { pt_general: 1_000 } }, 2027);
  expect(estimate.taxPayable).toBeCloseTo(3_722.15, 1);
});

it('halves the credit for a child who lives with both parents in turn', () => {
  const credit = (shared: number) =>
    pt({ answers: { older: 1, shared }, income: { salary: 30_000 } }).line('pt_children').value;
  expect(credit(1)).toBe(300);
  expect(credit(0)).toBe(600);
});

// Every claim checked against the law once more, 27 December 2026.
it('leaves the islands’ own minimum wages untaxed from 2027', () => {
  const tax = (place: string, salary: number) =>
    pt({ answers: { place }, income: { salary }, claims: { pt_general: 1_000 } }, 2027).taxPayable;
  expect(tax('azores', 14_259)).toBe(0);
  expect(tax('madeira', 14_700)).toBe(0);
  expect(tax('mainland', 14_700)).toBeGreaterThan(0);
});

it('offers a shop no costs or contributions, which its share covers', () => {
  const lines = portugal
    .rules(2026, { incomeTypes: ['business'], trade: 'sales' })
    ?.lines.map(({ key }) => key);
  expect(lines).toContain('business_income');
  expect(lines).not.toContain('business_expense');
  expect(lines).not.toContain('pt_self_social');
});

it('gives no credit for a disability of nobody', () => {
  const pay = { income: { salary: 30_000 } };
  expect(pt({ ...pay, answers: { disabledFamily: 5 } }).taxPayable).toBe(pt(pay).taxPayable);
});

it('gives a couple the credit and the free part of pay whoever has the disability', () => {
  const joint = (answers: Record<string, string>, salary: number, spouse: number) =>
    pt({ answers: { filing: 'joint', ...answers }, income: { salary, spouse } }).taxPayable;
  expect(joint({ spouseDisability: '60' }, 30_000, 20_000)).toBeCloseTo(3_976.65, 2);
  expect(joint({ disability: '60' }, 20_000, 30_000)).toBeCloseTo(3_976.65, 2);
});
