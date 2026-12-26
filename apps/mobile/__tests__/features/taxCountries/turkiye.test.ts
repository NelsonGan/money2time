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
  expect(estimate.taxPayable).toBeCloseTo(69_858.8 + 24_019.5, 2);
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
