import { mexico } from '~/features/taxRelief/countries/mexico';

import { taxExample } from '../../helpers/taxExample';

/**
 * ISR for 2026, worked out from the law's table. The same steps give the
 * results SAT prints in two guides for 2025 (27 December 2026).
 */
const mx = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(mexico, year, example);

it('taxes pay without its exempt part', () => {
  const estimate = mx({ income: { salary: 189_000 }, claims: { mx_exempt: 5_019.3 } });
  expect(estimate).toMatchObject({ chargeableIncome: 183_980.7, taxPayable: 17_547.15 });
});

it('counts claims inside the general limit, and tuition and Afore beside it', () => {
  const estimate = mx({
    answers: { primary: 1 },
    income: { salary: 189_000 },
    claims: {
      mx_exempt: 5_019.3,
      mx_medical: 12_000,
      mx_glasses: 3_000,
      mx_insurance: 9_000,
      mx_retirement: 10_000,
      mx_tuition: 20_000,
    },
  });
  expect(estimate.line('mx_glasses').allowed).toBe(2_500);
  expect(estimate.line('mx_tuition').allowed).toBe(12_900);
  expect(estimate.groups[0]?.cap).toBe(28_350);
  expect(estimate.taxPayable).toBe(10_660.94);
});

it('cuts a family’s claims to 15% of income', () => {
  const estimate = mx({
    answers: { primary: 1, secondary: 1 },
    income: { salary: 524_000 },
    claims: {
      mx_exempt: 5_278.95,
      mx_mortgage: 45_000,
      mx_medical: 30_000,
      mx_donations: 5_000,
      mx_bus: 8_000,
      mx_tuition: 55_000,
    },
  });
  expect(estimate.chargeableIncome).toBe(407_321.05);
  expect(estimate.taxPayable).toBe(64_343.69);
});

it('holds the limits at five yearly UMA on high pay', () => {
  const estimate = mx({
    income: { salary: 2_600_000 },
    claims: {
      mx_exempt: 3_519.3,
      mx_medical: 260_000,
      mx_retirement: 300_000,
      mx_disability: 50_000,
    },
  });
  expect(estimate.line('mx_medical').allowed).toBe(213_973.2);
  expect(estimate.line('mx_retirement').allowed).toBe(213_973.2);
  expect(estimate.taxPayable).toBe(585_544.78);
});

it('gives low pay the employment subsidy', () => {
  const estimate = mx({
    income: { salary: 125_000 },
    claims: { mx_exempt: 3_519.3, mx_medical: 18_000 },
  });
  expect(estimate.line('mx_subsidy').value).toBe(6_428.36);
  expect(estimate.taxPayable).toBe(522.5);
});

it('loses the subsidy that the tax on low pay does not use', () => {
  const alone = mx({ income: { salary: 60_000 }, claims: { mx_exempt: 2_400 } });
  const beside = mx({ income: { salary: 60_000, other: 80_000 }, claims: { mx_exempt: 2_400 } });
  // 194.59 + 6.4% of what 57,600 is above 10,135.12: none of the rest goes on other income.
  expect(alone.line('mx_subsidy').value).toBe(3_232.34);
  expect(alone.taxPayable).toBe(0);
  expect(beside.line('mx_subsidy').value).toBe(3_232.34);
});

it('adds fees and rent, with the flat 35%', () => {
  const estimate = mx({
    answers: { incomeTypes: ['salary', 'business', 'rental'] },
    income: { salary: 243_519.3, other: 4_000 },
    claims: {
      mx_exempt: 3_519.3,
      business_income: 200_000,
      business_expense: 50_000,
      rental_income: 120_000,
      mx_predial: 3_000,
      mx_medical: 20_000,
    },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 449_000, taxPayable: 73_778.66 });
});

it('pays out what a company’s tax on dividends adds to the tax', () => {
  const estimate = mx({
    answers: { incomeTypes: ['investment'] },
    claims: { mx_dividends: 200_000 },
  });
  expect(estimate.tax).toBe(38_369.7);
  expect(estimate.taxPayable).toBe(-47_346.3);
});

it('takes the subsidy the payslips show, for months of low pay in a better year', () => {
  const year = { income: { salary: 160_000 } };
  expect(mx(year).line('mx_subsidy').value).toBe(0);
  expect(mx({ ...year, claims: { mx_subsidy: 5_892.71 } }).line('mx_subsidy').value).toBe(5_892.71);
  // Twelve months of it at most, whatever the pay.
  expect(mx({ income: { salary: 360_000 } }).line('mx_subsidy').cap).toBe(6_428.36);
});

it('dates the monthly payments of fees and rent on the 17th', () => {
  const dates = mexico.filing(2026, { incomeTypes: ['business'] }).schedule.map(({ date }) => date);
  expect(dates).toHaveLength(12);
  // January's falls on a Tuesday; April's on a Sunday, so the Monday after.
  expect([dates[0], dates[3], dates[11]]).toEqual(['2026-02-17', '2026-05-18', '2027-01-18']);
  expect(mexico.filing(2026, {}).schedule).toEqual([]);
});

it('measures the general limit by all that was received', () => {
  const rent = mx({
    answers: { incomeTypes: ['rental'], letting: 'blind' },
    claims: { rental_income: 240_000, mx_predial: 4_000, mx_medical: 40_000 },
  });
  expect(rent.taxPayable).toBeCloseTo(8_312.96, 1);
  const fees = mx({
    answers: { incomeTypes: ['business'] },
    claims: { business_income: 600_000, business_expense: 300_000, mx_medical: 80_000 },
  });
  expect(fees.taxPayable).toBeCloseTo(24_331.91, 1);
});

it('takes a loss on rent off other income in the year’s total', () => {
  const estimate = mx({
    answers: { incomeTypes: ['rental'], letting: 'actual' },
    income: { other: 100_000 },
    claims: { rental_income: 20_000, rental_expense: 60_000 },
  });
  expect(estimate).toMatchObject({ aggregateIncome: 60_000, reliefs: 0, taxPayable: 3_385.94 });
});

it('keeps a business loss out of the year’s total', () => {
  const estimate = mx({
    answers: { incomeTypes: ['salary', 'business'] },
    income: { salary: 300_000 },
    claims: { business_income: 40_000, business_expense: 96_000 },
  });
  expect(estimate.aggregateIncome).toBe(300_000);
  expect(estimate.reliefs).toBeCloseTo(3_519.3, 2);
  expect(estimate.taxPayable).toBeCloseTo(40_668.19, 2);
});
