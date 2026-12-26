import { spain } from '~/features/taxRelief/countries/spain';

import { taxExample } from '../../helpers/taxExample';

/**
 * State and regional tax for 2026. The method matches the tax agency's
 * published examples for Aragón and Madrid (27 December 2026).
 */
const es = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(spain, year, example);

it('taxes pay on the State’s and the region’s scale', () => {
  const estimate = es({ income: { salary: 30_000 } });
  expect(estimate.line('es_social')).toMatchObject({ value: 1_950, assumed: true });
  expect(estimate).toMatchObject({ chargeableIncome: 26_050, taxPayable: 4_598.01 });
});

it('takes a tenth of the rent off the State’s half, within an income limit', () => {
  const estimate = es({
    income: { salary: 30_000 },
    claims: { es_union: 200, es_pension: 1_000, es_rent: 9_000, es_donations: 300 },
  });
  expect(estimate.line('es_rent').allowed).toBe(8_323.82);
  expect(estimate.line('es_donations').value).toBe(220);
  expect(estimate.taxPayable).toBe(3_212.03);
});

it('files a couple together, with children and the maternity credit', () => {
  const estimate = es({
    answers: { region: 'valencia', filing: 'joint', children: 2, under3: 1, mother: true },
    income: { salary: 42_000 },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 33_870, taxPayable: 4_281.38 });
});

it('taxes dividends apart, and adds the solidarity contribution to high pay', () => {
  const estimate = es({
    answers: { region: 'cataluna', incomeTypes: ['salary', 'investment'] },
    income: { salary: 120_000 },
    claims: { es_savings: 5_000, es_pension: 1_500 },
  });
  expect(estimate.line('es_social').value).toBeCloseTo(4_109.61, 1);
  expect(estimate.taxPayable).toBeCloseTo(41_785.83, 1);
});

it('leaves nothing to pay on the minimum wage', () => {
  const estimate = es({ income: { salary: 17_094 } });
  expect(estimate.line('es_work_cut').allowed).toBeCloseTo(5_322.94, 1);
  expect(estimate.line('es_low_wage').value).toBeCloseTo(525.23, 1);
  expect(estimate.taxPayable).toBe(0);
});

it('takes flat costs off a freelancer, and half off the profit of a home let', () => {
  const estimate = es({
    answers: { region: 'aragon', incomeTypes: ['business', 'rental'] },
    claims: {
      business_income: 40_000,
      business_expense: 9_600,
      rental_income: 9_000,
      rental_expense: 3_000,
    },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 30_400, taxPayable: 6_185.14 });
});

it('ends the credits for panels and electric cars with 2026', () => {
  const lines = (year: number) => es({}, year).lines.map(({ line }) => line.key);
  expect(lines(2026)).toEqual(expect.arrayContaining(['es_solar', 'es_electric_car']));
  expect(lines(2027)).not.toEqual(expect.arrayContaining(['es_solar']));
  expect(lines(2027)).toContain('es_building');
});
