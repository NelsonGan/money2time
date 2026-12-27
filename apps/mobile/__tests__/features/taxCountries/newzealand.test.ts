import { newZealand } from '~/features/taxRelief/countries/newzealand';

import { taxExample } from '../../helpers/taxExample';

/**
 * Income tax for 2026-27. Bands, credit and levy give every row of Inland
 * Revenue's PAYE tables to the cent (27 December 2026).
 */
const nz = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(newZealand, year, example);

it('adds the ACC levy that PAYE holds', () => {
  const estimate = nz({ income: { salary: 73_788 } });
  expect(estimate.tax).toBe(14_356.9);
  expect(estimate.extras).toEqual([{ key: 'nz_acc', amount: 1_291.29 }]);
});

it('counts a few costs, and pays a third of donations', () => {
  const estimate = nz({
    income: { salary: 73_788 },
    claims: {
      nz_income_protection: 2_400,
      nz_tax_agent: 288,
      nz_investment_costs: 2_100,
      nz_donations: 1_500,
    },
  });
  expect(estimate.line('nz_earner').value).toBe(130);
  expect(estimate.taxPayable).toBeCloseTo(12_790.5 + 1_291.29 - 500, 2);
});

it('pays forty percent of childcare, less as the household earns more', () => {
  const family = (partnerIncome: number) =>
    nz({
      answers: { supported: true, childcare: true, partnerIncome },
      income: { salary: 70_000 },
      claims: { nz_family_boost: 10_400 },
    });
  expect(family(30_000).tax).toBe(13_220.5);
  expect(family(30_000).line('nz_family_boost').value).toBe(4_160);
  // 57,286 a quarter and more: nothing.
  expect(family(160_000).line('nz_family_boost').value).toBe(0);
});

it('keeps a loss on rent for later, and limits donations to taxable income', () => {
  const estimate = nz({
    answers: { incomeTypes: ['salary', 'rental'] },
    income: { salary: 200_000 },
    claims: { rental_income: 28_600, rental_expense: 35_000, nz_donations: 30_000 },
  });
  expect(estimate.taxPayable).toBeCloseTo(57_077.5 + 2_741.22 - 10_000, 2);
  const generous = (year: number) =>
    nz({ income: { salary: 200_000 }, claims: { nz_donations: 120_000 } }, year).line(
      'nz_donations',
    ).value;
  expect(generous(2026)).toBe(40_000);
  expect(generous(2027)).toBe(33_333.33);
});

it('gives the independent earner credit, unless a family credit was paid', () => {
  expect(nz({ income: { salary: 27_000 } }).taxPayable).toBeCloseTo(3_113 + 472.5, 2);
  expect(nz({ answers: { supported: true }, income: { salary: 27_000 } }).taxPayable).toBeCloseTo(
    3_633 + 472.5,
    2,
  );
});

it('takes imputation credits off, and files an IR3 for other income', () => {
  const estimate = nz({
    answers: { incomeTypes: ['salary', 'rental'] },
    income: { salary: 60_000, other: 2_500 },
    claims: { rental_income: 26_000, rental_expense: 20_000, nz_imputation: 280 },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 68_500, tax: 12_770.5 });
  expect(estimate.taxPayable).toBeCloseTo(12_295.5 + 1_050, 2);
  expect(newZealand.filing(2026, { incomeTypes: ['rental'] }).form).toBe('IR3');
  expect(newZealand.filing(2026, {}).form).toBe('Income tax assessment');
});

it('takes costs off before it limits donations to taxable income', () => {
  const estimate = nz({
    income: { salary: 50_000 },
    claims: { nz_income_protection: 10_000, nz_donations: 50_000 },
  });
  expect(estimate.line('nz_donations').value).toBe(13_333.33);
  expect(estimate.taxPayable).toBe(-7_070.33);
});

it('takes a business loss off pay', () => {
  const estimate = nz({
    answers: { incomeTypes: ['salary', 'business'] },
    income: { salary: 80_000 },
    claims: { business_income: 15_000, business_expense: 25_000 },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 70_000, taxPayable: 14_620.5 });
});

it('keeps a loss on rent out of the year’s total', () => {
  const estimate = nz({
    answers: { incomeTypes: ['salary', 'rental'] },
    income: { salary: 70_000 },
    claims: { rental_income: 10_000, rental_expense: 12_000, nz_income_protection: 3_000 },
  });
  expect(estimate).toMatchObject({ aggregateIncome: 70_000, reliefs: 3_000 });
  expect(estimate.taxPayable).toBeCloseTo(13_155.5, 2);
});
