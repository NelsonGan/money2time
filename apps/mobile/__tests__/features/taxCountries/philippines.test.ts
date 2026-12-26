import { philippines } from '~/features/taxRelief/countries/philippines';

import { taxExample } from '../../helpers/taxExample';

/**
 * Tax for 2026. The cases on pay match the BIR's withholding calculator, and
 * the method 15 illustrations in its regulations (27 December 2026). Pay is
 * twelve months and the 13th month pay.
 */
const ph = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(philippines, year, example);
const pay = (month: number) => ({ salary: 13 * month });

it('leaves the 13th month pay and contributions out of taxable pay', () => {
  const estimate = ph({ income: pay(50_000) });
  expect(estimate.line('ph_bonus').allowed).toBe(50_000);
  expect(estimate.line('ph_contributions').allowed).toBe(38_400);
  expect(estimate).toMatchObject({ chargeableIncome: 561_600, taxPayable: 54_820 });
  expect(ph({ income: pay(22_000) }).taxPayable).toBe(0);
  expect(ph({ income: pay(24_000) }).taxPayable).toBe(2_100);
});

it('gives five percent of a PERA, and takes off union dues', () => {
  expect(
    ph({ income: pay(50_000), claims: { ph_union: 3_600, ph_pera: 100_000 } }).taxPayable,
  ).toBe(49_100);
});

it('taxes bonuses above the limit on high pay', () => {
  const estimate = ph({
    income: { salary: 13 * 300_000 + 600_000 },
    claims: { ph_bonus: 900_000, ph_pera: 250_000 },
  });
  expect(estimate.line('ph_bonus').allowed).toBe(90_000);
  expect(estimate).toMatchObject({ chargeableIncome: 4_356_600, taxPayable: 1_099_480 });
});

it('taxes a freelancer the way they chose', () => {
  const tax = (regime: string, claims: Record<string, number> = {}) =>
    ph({
      answers: { incomeTypes: ['business'], regime },
      claims: { business_income: 900_000, ...claims },
    }).taxPayable;
  expect(tax('eight')).toBe(52_000);
  expect(tax('standard')).toBe(50_500);
  expect(tax('itemised', { business_expense: 500_000, ph_donations: 60_000 })).toBe(16_500);
});

it('gives no free part of the 8% rate beside a salary', () => {
  const tax = (regime: string) =>
    ph({
      answers: { incomeTypes: ['salary', 'business'], regime },
      income: pay(30_000),
      claims: { business_income: 400_000 },
    }).taxPayable;
  expect(tax('eight')).toBe(44_090);
  expect(tax('standard')).toBe(56_620);
});

it('files by form: employees, a business alone, or both', () => {
  const form = (answers: Record<string, unknown>) => philippines.filing(2026, answers).form;
  expect(form({})).toBe('BIR Form 1700');
  expect(form({ incomeTypes: ['business'] })).toBe('BIR Form 1701A');
  expect(form({ incomeTypes: ['salary', 'business'] })).toBe('BIR Form 1701');
});
