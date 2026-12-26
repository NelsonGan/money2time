import { sweden } from '~/features/taxRelief/countries/sweden';

import { taxExample } from '../../helpers/taxExample';

/**
 * Tax for 2026 at the average municipal rate. The formulas give every value
 * of the tax agency's withholding tables for 2026 and 2027 (27 December
 * 2026). RUT and ROT are left out: they came off the invoices already.
 */
const se = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(sweden, year, example);

it('works out the allowance and the job credit on pay', () => {
  const estimate = se({ income: { salary: 459_600 } });
  expect(estimate.line('se_basic').allowed).toBe(18_100);
  expect(estimate.line('se_job').value).toBe(50_657);
  expect(estimate.line('se_earned').value).toBe(1_500);
  expect(estimate).toMatchObject({ tax: 142_957, taxPayable: 93_273 });
});

it('counts travel and work costs above their floors, and credits for interest and gifts', () => {
  const estimate = se({
    income: { salary: 459_600 },
    claims: {
      se_travel: 27_000,
      se_work_costs: 9_000,
      se_interest: 40_000,
      se_gifts: 3_000,
      se_unemployment: 1_920,
    },
  });
  expect(estimate.line('se_travel').allowed).toBe(12_000);
  expect(estimate.taxPayable).toBe(76_111);
});

it('charges the pension fee on parental pay, but gives it no job credit', () => {
  const estimate = se({
    answers: { benefits: 60_000, houseFee: 5_212 },
    income: { salary: 300_000 },
    claims: { se_interest: 45_000 },
  });
  expect(estimate.line('se_job').value).toBe(34_480);
  expect(estimate.taxPayable).toBe(65_386);
});

it('adds state tax on high pay, and 21% for interest above 100,000 kr', () => {
  const estimate = se({
    income: { salary: 1_200_000 },
    claims: { se_travel: 40_000, se_interest: 140_000, se_gifts: 15_000, se_rot: 60_000 },
  });
  expect(estimate.line('se_interest').value).toBe(38_400);
  expect(estimate.line('se_gifts').value).toBe(3_000);
  expect(estimate.taxPayable).toBe(312_024 + 75_000);
});

it('leaves low pay little tax', () => {
  expect(se({ income: { salary: 60_000 } }).taxPayable).toBe(4_647);
});

it('adds a sole trader’s contributions', () => {
  const estimate = se({
    answers: { incomeTypes: ['business'] },
    claims: { business_income: 700_000, business_expense: 200_000 },
  });
  expect(estimate.extras).toContainEqual({ key: 'social', amount: 93_637 });
  expect(estimate.taxPayable).toBe(166_121);
});

it('gives a senior the higher allowance', () => {
  const estimate = se({
    answers: { senior: true },
    income: { salary: 60_000, other: 240_000 },
  });
  expect(estimate.line('se_basic').allowed).toBe(136_500);
  expect(estimate.taxPayable).toBe(40_476);
});
