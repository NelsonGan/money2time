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

it('holds RUT and ROT to one limit, and asks back what tax cannot cover', () => {
  const estimate = se({
    answers: { houseFee: 10_074 },
    income: { salary: 600_000 },
    claims: { se_interest: 120_000, se_gifts: 10_000, se_rut: 100_000, se_rot: 150_000 },
  });
  expect(estimate.line('se_rut').value + estimate.line('se_rot').value).toBe(75_000);
  // Nothing is left for the gifts, and 6,371 of the invoices' credit is due.
  expect(estimate.extras).toContainEqual({ key: 'se_invoices', amount: 6_371 });
  expect(estimate.taxPayable).toBe(119_885);
  const low = { income: { salary: 80_000 } };
  expect(se({ ...low, claims: { se_rot: 100_000 } }).taxPayable).toBe(6_253 + 30_000);
});

it('counts own pension savings beside a job only against the business', () => {
  const estimate = se({
    answers: { incomeTypes: ['salary', 'business'], workPension: true },
    income: { salary: 600_000 },
    claims: { business_income: 50_000, se_pension: 100_000 },
  });
  expect(estimate.line('se_pension').allowed).toBe(17_500);
  // Its payroll tax, 4,245, is nearly what it saves.
  expect(estimate.taxPayable).toBe(154_915);
  expect(
    se(
      {
        answers: { workPension: false },
        income: { salary: 2_000_000 },
        claims: { se_pension: 600_000 },
      },
      2027,
    ).line('se_pension').allowed,
  ).toBe(596_000);
});

it('charges a business owner born in 1959 the full contributions in 2026', () => {
  const tax = (born1959: boolean, year = 2026) =>
    se(
      {
        answers: { incomeTypes: ['business'], senior: true, born1959 },
        claims: { business_income: 400_000 },
      },
      year,
    ).taxPayable;
  expect(tax(false)).toBe(67_799);
  expect(tax(true)).toBe(94_571);
  expect(tax(true, 2027)).toBe(tax(false, 2027));
});

it('has a sole trader pay F-skatt by the month, later in August and January', () => {
  const dates = sweden.filing(2026, { incomeTypes: ['business'] }).schedule.map(({ date }) => date);
  expect(dates).toHaveLength(12);
  expect(dates).toEqual(
    expect.arrayContaining(['2026-02-12', '2026-04-13', '2026-08-17', '2027-01-18']),
  );
  expect(sweden.filing(2026, {}).schedule).toEqual([]);
});

it('measures a pension by the profit before contributions', () => {
  const estimate = se({
    answers: { incomeTypes: ['business'] },
    claims: { business_income: 400_000, se_pension: 140_000 },
  });
  expect(estimate.line('se_pension').allowed).toBe(140_000);
});

it('taxes a year on benefits alone', () => {
  const estimate = se({ answers: { benefits: 200_000 } });
  expect(estimate.hasIncome).toBe(true);
  expect(estimate.taxPayable).toBeGreaterThan(50_000);
  expect(estimate.taxPayable).toBeLessThan(52_000);
});

// Every claim checked against the law once more, 27 December 2026.
it('takes a sole trader’s pension savings off the profit, with their payroll tax', () => {
  const estimate = se({
    answers: { incomeTypes: ['business'] },
    claims: { business_income: 400_000, se_pension: 100_000 },
  });
  expect(estimate.extras).toContainEqual({ key: 'se_pension_tax', amount: 24_260 });
  expect(estimate.extras).toContainEqual({ key: 'social', amount: 44_907 });
  expect(estimate.taxPayable).toBe(100_893);
});

it('asks invoices’ credits back from someone with benefits alone', () => {
  const estimate = se({ answers: { benefits: 80_000 }, claims: { se_rot: 100_000 } });
  expect(estimate.taxPayable).toBe(36_253);
});

it('charges the lower burial fee in Stockholm', () => {
  const fees = (place: string) =>
    se({ answers: { place }, income: { salary: 600_000 } }).extras.find(
      ({ key }) => key === 'se_fees',
    )?.amount;
  expect(fees('elsewhere')).toBe(2_885);
  expect(fees('stockholm')).toBe(1_591);
});

it('charges no payroll tax on pension savings before there is a profit', () => {
  const claims = { se_pension: 7_200 };
  expect(se({ answers: { incomeTypes: ['business'] }, claims }).taxPayable).toBe(0);
  expect(
    se({ answers: { incomeTypes: ['business'] }, income: { other: 300_000 }, claims }).extras.some(
      ({ key }) => key === 'se_pension_tax',
    ),
  ).toBe(false);
});

it('charges the house fee and takes credits back beside a business loss, which waits', () => {
  const estimate = se({
    answers: { incomeTypes: ['salary', 'business'], houseFee: 10_000 },
    income: { salary: 80_000 },
    claims: { business_expense: 90_000, se_rot: 100_000 },
  });
  expect(estimate.taxPayable).toBe(36_253);
  expect(estimate.aggregateIncome).toBe(80_000);
  // Support paid can take all of the income, but not the fee.
  const giver = se({
    answers: { benefits: 60_000, houseFee: 5_212 },
    claims: { se_support: 60_000 },
  });
  expect(giver.chargeableIncome).toBe(0);
  expect(giver.extras).toContainEqual({ key: 'se_house_fee', amount: 5_212 });
  expect(se({ answers: { houseFee: 5_212 } }).taxPayable).toBe(0);
});

it('gives the regional reduction where it applies', () => {
  const tax = (place: string) => se({ answers: { place }, income: { salary: 400_000 } }).taxPayable;
  expect(tax('elsewhere')).toBe(78_627);
  expect(tax('north')).toBe(76_952);
});
