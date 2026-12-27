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

it('counts each degree of disability, and a disabled child’s credit', () => {
  const tax = (answers: Record<string, unknown>, salary = 35_000) =>
    es({ answers, income: { salary } }).taxPayable;
  // From 65% help is taken as needed.
  expect(tax({ disability: 'severe' })).toBe(1_260.51);
  expect(tax({ disability: 'help' })).toBeGreaterThan(tax({ disability: 'severe' }));
  expect(tax({ disability: 'some' })).toBeGreaterThan(tax({ disability: 'help' }));
  expect(tax({ children: 1, halves: false, disabledChildren: 1 }, 30_000)).toBe(2_392.38);
});

it('takes 60% of the whole tax off in Ceuta, before other credits', () => {
  const estimate = es({
    answers: { region: 'ceuta' },
    income: { salary: 30_000 },
    claims: { es_rent: 9_000, es_donations: 300 },
  });
  expect(estimate.taxPayable).toBe(941.28);
});

it('limits the low-wage credit to the tax on the pay', () => {
  const estimate = es({ income: { salary: 12_000, other: 6_000 } });
  expect(estimate.line('es_low_wage').value).toBe(94.88);
  expect(estimate.taxPayable).toBe(296.79);
});

it('counts both ages and both pension plans on a joint return', () => {
  const tax = (spouseAge: string) =>
    es({
      answers: { filing: 'joint', age: '65to74', spouseAge },
      income: { salary: 30_000 },
    }).taxPayable;
  expect(tax('under65') - tax('65to74')).toBeCloseTo(214.16, 1);
  const plan = es({
    answers: { filing: 'joint' },
    income: { salary: 40_000, spouse: 3_000 },
    claims: { es_pension: 3_000 },
  }).line('es_pension');
  // The spouse's own limit is three tenths of what they earned.
  expect(plan.allowed).toBeGreaterThan(2_200);
  expect(plan.allowed).toBeLessThan(2_400);
});

it('adds €600 for each child beyond a large family’s three', () => {
  const credit = (children: number) =>
    es({
      answers: { children, halves: false, largeFamily: 'general' },
      income: { salary: 40_000 },
    }).line('es_large_family').value;
  expect([credit(3), credit(4), credit(5)]).toEqual([1_200, 1_800, 2_400]);
});

it('taxes a pension like pay, without contributions or the low-wage credit', () => {
  const estimate = es({ answers: { pensioner: true }, income: { salary: 17_000 } });
  expect(estimate.line('es_social').value).toBe(0);
  expect(estimate.line('es_low_wage').value).toBe(0);
  expect(estimate.line('es_flat_costs').allowed).toBe(2_000);
  expect(estimate.line('es_work_cut').allowed).toBeGreaterThan(3_500);
});

it('gives Ceuta’s freelancers 15% for costs hard to prove in 2026', () => {
  const estimate = es({
    answers: { region: 'ceuta', incomeTypes: ['business'] },
    claims: { business_income: 15_000 },
  });
  expect(estimate.taxPayable).toBeCloseTo(553.2, 1);
});

it('gives a loyal donor 45% above 250', () => {
  const estimate = es({
    answers: { loyalGiver: true },
    income: { salary: 30_000 },
    claims: { es_donations: 600 },
  });
  expect(estimate.line('es_donations').value).toBe(357.5);
});

it('takes off savings what joint filing or maintenance has left over', () => {
  const tax = (filing: string, claims = {}) =>
    es({
      answers: { filing, incomeTypes: ['investment'] },
      claims: { es_savings: 40_000, ...claims },
    }).taxPayable;
  expect(tax('joint')).toBe(6_472.87);
  expect(tax('single', { es_maintenance: 6_000 })).toBe(5_926.87);
});

it('halves the family credits both parents claim, for someone at work', () => {
  const parent = (answers: Record<string, unknown>, salary = 30_000) =>
    es({ answers: { children: 3, ...answers }, income: { salary } });
  expect(parent({ largeFamily: 'general' }).taxPayable).toBe(3_146.13);
  expect(parent({ largeFamily: 'general', halves: false }).taxPayable).toBeLessThan(3_146.13);
  const disabled = es({
    answers: { children: 1, disabledChildren: 2 },
    income: { salary: 30_000 },
  });
  expect(disabled.line('es_disabled_family').value).toBe(600);
  const investor = es({
    answers: { children: 3, largeFamily: 'general', incomeTypes: ['investment'] },
    claims: { es_savings: 20_000 },
  });
  expect(investor.line('es_large_family').value).toBe(0);
});

it('gives the costs of a disabled worker to someone at work, not to a pensioner', () => {
  const costs = (pensioner: boolean) =>
    es({ answers: { pensioner, disability: 'some' }, income: { salary: 24_000 } }).line(
      'es_flat_costs',
    ).allowed;
  expect([costs(false), costs(true)]).toEqual([5_500, 2_000]);
});

it('gives each of a couple a pension limit from what they earned', () => {
  const estimate = es({
    answers: { filing: 'joint', incomeTypes: ['business'] },
    income: { spouse: 20_000 },
    claims: { business_income: 40_000, es_pension: 3_000 },
  });
  expect(estimate.line('es_pension').allowed).toBe(3_000);
});

it('gives the whole large family credit when no child is counted', () => {
  const holder = { answers: { largeFamily: 'general' }, income: { salary: 30_000 } };
  expect(es(holder).taxPayable).toBeCloseTo(3_398.01, 2);
  // Unemployment benefit is pay (art. 17), so it goes there and keeps the credits.
  expect(es({ income: { salary: 15_000 } }).taxPayable).toBe(0);
});
