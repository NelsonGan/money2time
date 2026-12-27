import { turkiye } from '~/features/taxRelief/countries/turkiye';

import { taxExample } from '../../helpers/taxExample';

/**
 * Tax for 2026. The return cases match the tax office's calculator, the
 * mixed one its printed method (27 December 2026).
 */
const tr = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(turkiye, year, example);

it('settles one wage in payroll, less the tax on the minimum wage', () => {
  const estimate = tr({ income: { salary: 720_000 } });
  expect(estimate.line('tr_contributions').allowed).toBe(108_000);
  expect(estimate.line('tr_minimum_wage').value).toBe(57_881.2);
  expect(estimate).toMatchObject({ chargeableIncome: 612_000, taxPayable: 69_858.8 });
  expect(tr({ income: { salary: 420_000 } }).taxPayable).toBe(4_018.8);
});

it('counts insurance, union dues and a disability in payroll, but no spending', () => {
  const estimate = tr({
    answers: { disability: 'third' },
    income: { salary: 720_000 },
    claims: { tr_insurance: 48_000, tr_union: 7_200 },
  });
  expect(estimate.taxPayable).toBe(45_234.8);
  const lines = estimate.lines.map(({ line }) => line.key);
  expect(lines).not.toContain('tr_education');
  expect(turkiye.filing(2026, {}).guide).toHaveLength(3);
});

it('takes schooling, health and gifts off wages that go on a return', () => {
  const estimate = tr({
    answers: { declared: true },
    income: { salary: 1_140_000 },
    claims: {
      tr_education: 120_000,
      tr_health: 45_000,
      tr_insurance: 36_000,
      tr_donations_full: 10_000,
    },
  });
  expect(estimate.line('tr_education').allowed + estimate.line('tr_health').allowed).toBe(96_900);
  expect(estimate).toMatchObject({ chargeableIncome: 826_100, tax: 185_547 });
  expect(estimate.taxPayable).toBeCloseTo(185_547 - 57_881.2, 2);
});

it('limits premiums to a share of the wage left after union dues', () => {
  const estimate = tr({
    answers: { declared: true },
    income: { salary: 1_140_000 },
    claims: { tr_union: 9_000, tr_insurance: 200_000 },
  });
  // 15% of 1,140,000 less 171,000 of contributions and the dues.
  expect(estimate.line('tr_insurance')).toMatchObject({ allowed: 144_000, limit: 144_000 });
});

it('limits premiums and gifts on high pay', () => {
  const estimate = tr({
    answers: { declared: true },
    income: { salary: 8_400_000 },
    claims: { tr_education: 400_000, tr_insurance: 500_000, tr_donations: 500_000 },
  });
  expect(estimate.line('tr_insurance').allowed).toBe(396_360);
  expect(estimate.line('tr_donations').allowed).toBe(393_245.7);
  expect(estimate.tax).toBe(2_247_623.32);
});

it('taxes rent on its own return beside a wage', () => {
  const estimate = tr({
    answers: { incomeTypes: ['salary', 'rental'] },
    income: { salary: 720_000 },
    claims: {
      rental_income: 300_000,
      tr_education: 30_000,
      tr_insurance: 20_000,
      tr_donations_full: 5_000,
    },
  });
  expect(estimate.line('tr_education').allowed).toBe(20_570);
  // Insurance comes off the wage, at the wage's own rate.
  expect(estimate.taxPayable).toBeCloseTo(64_458.8 + 27_019.5, 2);
});

it('gives a punctual freelancer five percent, and keeps the wider band for wages', () => {
  expect(
    tr({
      answers: { incomeTypes: ['business'], punctual: true },
      claims: {
        business_income: 2_400_000,
        business_expense: 500_000,
        tr_bagkur: 180_000,
        tr_education: 150_000,
      },
    }).taxPayable,
  ).toBe(410_400);
  expect(
    tr({
      answers: { incomeTypes: ['salary', 'business'], declared: true },
      income: { salary: 1_100_000 },
      claims: { business_income: 665_000 },
    }).tax,
  ).toBe(414_450);
});

it('takes a freelancer’s disability off after the shares of income', () => {
  const estimate = tr({
    answers: { incomeTypes: ['business'], trade: 'freelance', disability: 'first' },
    claims: {
      business_income: 1_000_000,
      tr_education: 100_000,
      tr_insurance: 150_000,
      tr_donations: 50_000,
    },
  });
  expect(estimate.line('tr_insurance').allowed).toBe(150_000);
  expect(estimate.taxPayable).toBe(112_620);
});

it('keeps insurance in payroll beside rent, and ends tax-free rent at higher incomes', () => {
  const estimate = tr({
    answers: { incomeTypes: ['salary', 'rental'] },
    income: { salary: 1_400_000 },
    claims: { rental_income: 200_000, tr_insurance: 100_000 },
  });
  expect(estimate.line('tr_rent_free').allowed).toBe(0);
  expect(estimate.taxPayable).toBe(224_418.8);
});

it('dates a business’s quarterly payments', () => {
  const dates = turkiye.filing(2026, { incomeTypes: ['business'] }).schedule;
  expect(dates.map(({ date }) => date)).toEqual([
    '2026-05-18',
    '2026-08-17',
    '2026-11-17',
    '2027-02-17',
    '2027-03-31',
    '2027-08-02',
  ]);
});

it('lets no loss reach wages that payroll settled', () => {
  const estimate = tr({
    answers: { incomeTypes: ['salary', 'business', 'rental'], letting: 'actual' },
    income: { salary: 1_400_000, other: 175_000 },
    claims: { business_expense: 105_000, rental_income: 175_000, rental_expense: 280_000 },
  });
  // 175,000 of the 210,000 comes off the other income.
  expect(estimate).toMatchObject({ aggregateIncome: 1_400_000, reliefs: 210_000 });
});

it('takes a business loss off rent on the same return', () => {
  const estimate = tr({
    answers: { incomeTypes: ['business', 'rental'] },
    claims: { business_income: 100_000, business_expense: 185_000, rental_income: 200_000 },
  });
  // 85% of the rent less the loss.
  expect(estimate.chargeableIncome).toBe(85_000);
});

it('frees the first profits of someone who began before 29', () => {
  const tax = (young: boolean) =>
    tr({
      answers: { incomeTypes: ['business'], young },
      claims: { business_income: 600_000 },
    }).taxPayable;
  expect(tax(false) - tax(true)).toBe(124_500 - 30_500);
});

it('takes costs above the rent off other income', () => {
  const estimate = tr({
    answers: { incomeTypes: ['business', 'rental'], letting: 'actual' },
    claims: { business_income: 800_000, rental_income: 200_000, rental_expense: 300_000 },
  });
  expect(estimate.taxPayable).toBe(151_500);
});

// Every claim checked against the law once more, 27 December 2026.
it('keeps a small rent free at any income', () => {
  const landlord = (rent: number, answers = {}) =>
    tr({
      answers: { incomeTypes: ['salary', 'rental'], ...answers },
      income: { salary: 2_000_000 },
      claims: { rental_income: rent },
    });
  expect(landlord(50_000).taxPayable).toBe(379_618.8);
  expect(landlord(60_000).line('tr_rent_free').allowed).toBe(0);
  expect(
    tr({
      answers: { incomeTypes: ['rental'], highIncome: true },
      claims: { rental_income: 50_000 },
    }).taxPayable,
  ).toBe(0);
});

it('gives the disability allowance to a freelancer, not to a trader', () => {
  const tax = (trade: string) =>
    tr({
      answers: { incomeTypes: ['business'], trade, disability: 'second' },
      claims: { business_income: 500_000 },
    }).taxPayable;
  expect(tax('trader')).toBe(97_500);
  expect(tax('freelance')).toBe(74_820);
});

it('takes no more than five percent of the tax off for filing on time', () => {
  const estimate = tr({
    answers: { incomeTypes: ['business', 'rental'], letting: 'actual', punctual: true },
    claims: { business_income: 800_000, rental_income: 200_000, rental_expense: 300_000 },
  });
  expect(estimate.taxPayable).toBe(151_500 - 7_575);
});

it('has an employee with income from abroad file a return, with the claims it takes', () => {
  const answers = { abroad: true };
  expect(turkiye.filing(2026, answers).form).toBe('Yıllık Gelir Vergisi Beyannamesi');
  const estimate = tr({
    answers,
    income: { salary: 720_000, other: 200_000 },
    claims: { tr_education: 30_000 },
  });
  expect(estimate.line('tr_education').allowed).toBe(20_000);
});

it('has a return for income from abroad add that income, not check the pay', () => {
  const steps = (answers: Record<string, unknown>) =>
    turkiye.filing(2026, answers).guide.map(({ key }) => key.split('.').pop());
  expect(steps({ abroad: true })).toContain('add_income');
  expect(steps({ abroad: true })).not.toContain('check_pay');
  expect(steps({ abroad: true, declared: true })).toContain('check_pay');
});
