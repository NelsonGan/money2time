import { canada } from '~/features/taxRelief/countries/canada';

import { taxExample } from '../../helpers/taxExample';

/**
 * Federal and provincial tax for 2026. The method matches the CRA payroll
 * booklet's examples and KPMG's table for 13 jurisdictions; each case here
 * was worked out by hand from the same figures (27 December 2026).
 */
const ca = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(canada, year, example);
const extra = (estimate: ReturnType<typeof ca>, key: string) =>
  estimate.extras.find((candidate) => candidate.key === key)?.amount ?? 0;

it('taxes pay in Ontario, with the health premium', () => {
  const estimate = ca({ income: { salary: 65_000 } });
  expect(estimate.chargeableIncome).toBe(64_385);
  expect(estimate.taxPayable).toBeCloseTo(9_725.5, 1);
  expect(extra(estimate, 'ca_health_premium')).toBe(600);
  expect(extra(estimate, 'ca_provincial')).toBeCloseTo(2_818.52, 1);
});

it('gives the pension amount for a private pension, not for old age security', () => {
  const amount = (other: number) =>
    ca({
      answers: { age: '70plus', pension: true, oas: 8_500 },
      income: { salary: 50_000, other },
    }).line('ca_pension').allowed;
  expect(amount(8_500)).toBe(0);
  // 14% and 5.05% of the 500 beside it.
  expect(amount(9_000)).toBeCloseTo(95.25, 2);
});

it('raises only what Nova Scotia raised for 2027', () => {
  const senior = ca(
    { answers: { province: 'NS', age: '65to69' }, income: { other: 45_000 } },
    2027,
  );
  expect(senior.taxPayable).toBeCloseTo(5_936.85, 1);
  const disabled = ca(
    { answers: { province: 'NS', disabled: true }, income: { salary: 60_000 } },
    2027,
  );
  expect(disabled.taxPayable).toBeCloseTo(8_599.53, 1);
});

it('counts gifts at 19% in Prince Edward Island', () => {
  const tax = (gifts: number) =>
    ca({
      answers: { province: 'PE' },
      income: { salary: 90_000 },
      claims: { ca_donations: gifts },
    }).taxPayable;
  expect(tax(0) - tax(5_000)).toBeCloseTo(2_351, 0);
});

it('takes RRSP and dues off income, and gifts and medical costs off both taxes', () => {
  const estimate = ca({
    income: { salary: 65_000 },
    claims: { ca_rrsp: 5_000, ca_union: 600, ca_donations: 500, ca_medical: 3_000 },
  });
  expect(estimate.chargeableIncome).toBe(58_785);
  expect(estimate.line('ca_medical').allowed).toBeCloseTo(1_236.45, 2);
  expect(estimate.taxPayable).toBeCloseTo(7_670.97, 1);
});

it('leaves a single parent little tax, and pays out the workers benefit', () => {
  const estimate = ca({
    answers: { young: 1 },
    income: { salary: 45_000 },
    claims: { ca_child_care: 7_000 },
  });
  expect(estimate.chargeableIncome).toBe(37_585);
  expect(estimate.line('ca_workers_benefit').value).toBe(1_918.9);
  expect(estimate.taxPayable).toBeCloseTo(450.01 - 1_918.9, 1);
});

it('counts a spouse in British Columbia', () => {
  const estimate = ca({
    answers: { province: 'BC', partner: true, partnerIncome: 5_000 },
    income: { salary: 90_000 },
  });
  expect(estimate.chargeableIncome).toBe(88_873);
  expect(estimate.taxPayable).toBeCloseTo(14_016.69, 1);
});

it('shrinks the basic amount at the top, in Alberta', () => {
  const estimate = ca({ answers: { province: 'AB' }, income: { salary: 280_000 } });
  expect(estimate.chargeableIncome).toBe(278_873);
  expect(extra(estimate, 'ca_provincial')).toBeCloseTo(28_220.88, 1);
  expect(estimate.taxPayable).toBeCloseTo(91_288.87, 1);
});

it('drops Newfoundland’s tax for a low income', () => {
  const estimate = ca({ answers: { province: 'NL' }, income: { salary: 22_000 } });
  expect(extra(estimate, 'ca_provincial')).toBe(0);
  expect(estimate.taxPayable).toBeCloseTo(362.27 - 1_665, 1);
});

it('adds both halves of CPP to a business’s tax', () => {
  const estimate = ca({
    answers: { province: 'SK', incomeTypes: ['business'] },
    claims: { business_income: 75_000, business_expense: 15_000 },
  });
  expect(estimate.chargeableIncome).toBe(56_073.25);
  expect(extra(estimate, 'ca_cpp')).toBe(6_723.5);
  expect(estimate.taxPayable).toBeCloseTo(15_363.78, 1);
});

it('gives Quebec its federal return alone, less the abatement', () => {
  const estimate = ca({ answers: { province: 'QC' }, income: { salary: 60_000 } });
  expect(estimate.extras).toEqual([]);
  expect(estimate.taxPayable).toBeCloseTo(5_302.21 - 874.86, 1);
});

it('limits RRSP and FHSA payments to the room there is', () => {
  const claims = { ca_rrsp: 20_000, ca_fhsa: 12_000 };
  const usual = ca({ income: { salary: 60_000 }, claims });
  expect(usual.line('ca_rrsp').allowed).toBe(10_800);
  expect(usual.line('ca_fhsa').allowed).toBe(8_000);
  const room = ca({
    answers: { rrspLimit: 18_000, fhsaRoom: 3_000 },
    income: { salary: 60_000 },
    claims,
  });
  expect(room.line('ca_rrsp').allowed).toBe(18_000);
  expect(room.line('ca_fhsa').allowed).toBe(11_000);
});

it('gives a business until 15 June, but asks for the balance on 30 April', () => {
  const filing = canada.filing(2026, { incomeTypes: ['business'] });
  expect(filing.dueDate).toBe('2027-06-15');
  expect(filing.guide.map(({ params }) => params?.date)).toContain('2027-04-30');
  expect(canada.filing(2026, {}).dueDate).toBe('2027-04-30');
});

it('allows 11,000 of care for a disabled child of any age', () => {
  const cap = (answers: Record<string, unknown>) =>
    ca({ answers, income: { salary: 90_000 } }).line('ca_child_care').cap;
  expect(cap({ young: 1, disabledChildren: 1 })).toBe(11_000);
  expect(cap({ older: 1, disabledChildren: 1 })).toBe(11_000);
  expect(cap({ young: 1, older: 1 })).toBe(13_000);
});

it('leaves a Quebec business’s pension plan to its own return', () => {
  const estimate = ca({
    answers: { province: 'QC', incomeTypes: ['business'] },
    claims: { business_income: 60_000 },
  });
  expect(extra(estimate, 'ca_cpp')).toBe(0);
});

it('pays old age security back from a high income', () => {
  const retired = { age: '70plus', incomeTypes: ['salary'] };
  const estimate = ca({ answers: { ...retired, oas: 9_000 }, income: { other: 115_323 } });
  expect(extra(estimate, 'ca_oas')).toBe(3_000);
  expect(estimate.chargeableIncome).toBe(112_323);
  const low = ca({ answers: { ...retired, oas: 9_000 }, income: { other: 60_000 } });
  expect(extra(low, 'ca_oas')).toBe(0);
});

it('spares part of a second earner’s pay in the workers benefit', () => {
  const benefit = (partnerIncome: number) =>
    ca({
      answers: { partner: true, partnerIncome, partnerWork: partnerIncome },
      income: { salary: 24_000 },
    }).line('ca_workers_benefit').value;
  // 24,000 and 20,000: 16,714 of it does not count against the couple.
  expect(benefit(20_000)).toBeGreaterThan(2_800);
});

it('gives the caregiver amount for a grown relative and a disabled child', () => {
  const credit = (answers: Record<string, unknown>) =>
    ca({ answers, income: { salary: 70_000 } }).line('ca_caregiver').value;
  // 14% of 8,773 and Ontario's 5.05% of 6,122.
  expect(credit({ infirm: 1 })).toBe(1_537.38);
  expect(credit({ young: 1, disabledChildren: 1 })).toBe(383.6);
});

it('gives child care to the partner with the lower income', () => {
  const claim = (partnerIncome: number) =>
    ca({
      answers: { young: 1, partner: true, partnerIncome },
      income: { salary: 70_000 },
      claims: { ca_child_care: 7_000 },
    }).line('ca_child_care').allowed;
  expect(claim(40_000)).toBe(0);
  expect(claim(90_000)).toBe(7_000);
});

it('compares net incomes to see who claims child care', () => {
  const estimate = ca({
    answers: { young: 1, partner: true, partnerIncome: 65_000, partnerWork: 65_000 },
    income: { salary: 75_000 },
    claims: { ca_rrsp: 15_000, ca_child_care: 7_000 },
  });
  expect(estimate.taxPayable).toBeCloseTo(6_789.99, 1);
});

it('pays the workers benefit to a student with a child, and more with a disability', () => {
  const student = ca({
    answers: { young: 1, student: true },
    income: { salary: 20_000 },
    claims: { ca_tuition: 4_000 },
  });
  expect(student.taxPayable).toBeCloseTo(-2_869, 1);
  expect(
    ca({ answers: { disabled: true }, income: { salary: 18_000 } }).line('ca_workers_benefit')
      .value,
  ).toBe(1_665 + 860);
});

it('takes a disabled child’s extra amount back for child care above a limit', () => {
  const estimate = ca({
    answers: { young: 1, disabledChildren: 1 },
    income: { salary: 90_000 },
    claims: { ca_child_care: 11_000 },
  });
  expect(estimate.taxPayable).toBeCloseTo(8_550.52, 1);
});

it('raises Saskatchewan’s family amounts for 2027', () => {
  const estimate = ca(
    { answers: { province: 'SK', age: '65to69', young: 1 }, income: { salary: 60_000 } },
    2027,
  );
  expect(estimate.line('ca_saskatchewan').value).toBe(1_282.16);
});

it('counts only a partner’s work for the workers benefit', () => {
  const benefit = (partnerWork: number) =>
    ca({
      answers: { partner: true, partnerIncome: 25_000, partnerWork },
      income: { salary: 4_000 },
    }).line('ca_workers_benefit').value;
  expect(benefit(0)).toBe(270);
  expect(benefit(25_000)).toBeGreaterThan(2_000);
});

it('gives Manitoba’s families their benefit', () => {
  const estimate = ca({
    answers: { province: 'MB', partner: true, older: 2 },
    income: { salary: 45_000 },
  });
  expect(estimate.taxPayable).toBeCloseTo(1_382.3, 0);
});
