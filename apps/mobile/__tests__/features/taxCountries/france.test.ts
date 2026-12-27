import { france } from '~/features/taxRelief/countries/france';

import { taxExample } from '../../helpers/taxExample';

/**
 * Income tax on 2026 income under the finance law for 2027. The method
 * matches the tax office's table for 2025 income (3,672 figures), and the
 * cases its preview calculator on the year before's scale (27 December 2026).
 */
const fr = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(france, year, example);

it('takes ten percent off pay and gives the low-tax rebate', () => {
  const estimate = fr({ income: { salary: 27_600 } });
  expect(estimate).toMatchObject({ chargeableIncome: 24_840, tax: 1_428, taxPayable: 1_159 });
  expect(estimate.line('fr_rebate').value).toBe(269);
  expect(fr({ income: { salary: 19_400 } }).taxPayable).toBe(0);
});

it('pays credits out beyond the tax', () => {
  const estimate = fr({
    income: { salary: 27_600 },
    claims: {
      fr_plan: 1_000,
      fr_home_help: 2_000,
      fr_gifts: 300,
      fr_gifts_aid: 100,
      fr_union: 300,
    },
  });
  expect(estimate.line('fr_union').allowed).toBe(276);
  expect(estimate).toMatchObject({ chargeableIncome: 23_840, taxPayable: -456 });
});

it('divides a family’s income by its shares', () => {
  const estimate = fr({
    answers: { status: 'couple', children: 2, under6: 1 },
    income: { salary: 42_000, spouse: 30_000 },
    claims: { fr_childcare: 4_000 },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 64_800, tax: 3_216, taxPayable: 1_408 });
});

it('caps what home help and shares save, and adds the high-income contribution', () => {
  const estimate = fr({
    income: { salary: 300_000 },
    claims: { fr_home_help: 14_000, fr_sme: 30_000, fr_gifts: 1_000 },
  });
  expect(estimate.chargeableIncome).toBe(285_125);
  expect(estimate.extras).toEqual([{ key: 'fr_high_income', amount: 1_054 }]);
  expect(estimate.taxPayable).toBe(94_708);
});

it('gives a lone parent the higher ceiling', () => {
  expect(
    fr({ answers: { children: 2, loneParent: true }, income: { salary: 75_000 } }).taxPayable,
  ).toBe(6_999);
});

it('taxes a set part of a small business and of rent', () => {
  const estimate = fr({
    answers: { incomeTypes: ['salary', 'business', 'rental'], trade: 'professions' },
    income: { salary: 20_000 },
    claims: { business_income: 10_000, rental_income: 6_000 },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 28_800, taxPayable: 2_514 });
});

it('takes up to €1,000 off a retired couple’s pensions', () => {
  const estimate = fr({ answers: { status: 'couple' }, income: { other: 44_000 } });
  expect(estimate).toMatchObject({ chargeableIncome: 43_000, tax: 2_122, taxPayable: 1_569 });
});

it('uses actual work costs only when they beat the ten percent', () => {
  const pay = { income: { salary: 40_000 } };
  const usual = fr(pay);
  expect(fr({ ...pay, claims: { fr_real_costs: 3_000 } }).taxPayable).toBe(usual.taxPayable);
  expect(fr({ ...pay, claims: { fr_real_costs: 6_500 } }).chargeableIncome).toBe(33_500);
});

it('gives a widowed parent a couple’s shares under one person’s ceiling', () => {
  const answers = { status: 'widowed', children: 1 };
  expect(fr({ answers, income: { salary: 120_000 } }).taxPayable).toBe(20_128);
  // Living alone with the child adds nothing: that half share is for the divorced.
  expect(
    fr({ answers: { ...answers, loneParent: true }, income: { salary: 120_000 } }).taxPayable,
  ).toBe(20_128);
});

it('holds all gifts to a fifth of taxable income, but for 2,000 to aid charities', () => {
  const estimate = fr({
    income: { salary: 60_000 },
    claims: { fr_gifts_aid: 5_000, fr_gifts: 7_000, fr_party: 6_000 },
  });
  expect(estimate.line('fr_party').allowed).toBe(800);
  expect(estimate.taxPayable).toBe(524);
});

it('raises the limit for help at home with age, children or a disability', () => {
  const claims = { fr_home_help: 18_000 };
  const cap = (answers: Record<string, unknown>) =>
    fr({ answers, income: { salary: 60_000 }, claims }).line('fr_home_help').cap;
  expect(cap({})).toBe(12_000);
  expect(cap({ children: 1, elders: 1 })).toBe(15_000);
  expect(cap({ disabled: 1 })).toBe(20_000);
});

it('lets a couple share their retirement plan ceilings', () => {
  const estimate = fr({
    answers: { status: 'couple' },
    income: { salary: 20_000, spouse: 80_000 },
    claims: { fr_plan: 9_000 },
  });
  expect(estimate.line('fr_plan').allowed).toBe(9_000);
  expect(estimate.taxPayable).toBe(10_205);
});

it('takes a spouse’s actual work costs on their own', () => {
  const estimate = fr({
    answers: { status: 'couple' },
    income: { salary: 40_000, spouse: 30_000 },
    claims: { fr_spouse_costs: 5_000 },
  });
  expect(estimate.chargeableIncome).toBe(36_000 + 25_000);
});

it('halves the childcare limit of a child in shared custody', () => {
  const estimate = fr({
    answers: { shared: 1, under6: 1 },
    income: { salary: 60_000 },
    claims: { fr_childcare: 3_500 },
  });
  expect(estimate.line('fr_childcare').value).toBe(875);
});

it('collects no tax under €61, and pays out only what credits add to it', () => {
  const pay = { income: { salary: 19_800 } };
  expect(fr(pay).taxPayable).toBe(0);
  expect(fr({ ...pay, claims: { fr_home_help: 40 } }).taxPayable).toBe(0);
  expect(fr({ ...pay, claims: { fr_home_help: 200 } }).taxPayable).toBe(-62);
});

it('takes a loss on the books off pay, and one on rent up to 10,700', () => {
  const loss = (incomeType: string, answers: Record<string, unknown>) =>
    fr({
      answers: { incomeTypes: ['salary', incomeType], ...answers },
      income: { salary: 50_000 },
      claims: { [`${incomeType}_income`]: 5_000, [`${incomeType}_expense`]: 20_000 },
    }).chargeableIncome;
  expect(loss('business', { trade: 'books' })).toBe(45_000 - 15_000);
  expect(loss('rental', { letting: 'books' })).toBe(45_000 - 10_700);
});

it('takes payments on account by the month, on rent too', () => {
  const dates = france.filing(2026, { incomeTypes: ['rental'] }).schedule.map(({ date }) => date);
  expect(dates).toHaveLength(12);
  // 15 February 2026 is a Sunday.
  expect(dates.slice(0, 3)).toEqual(['2026-01-15', '2026-02-16', '2026-03-16']);
});

it('keeps a loss on furnished rent apart, with the higher levies on a profit', () => {
  const answers = { incomeTypes: ['salary', 'rental'], letting: 'furnishedBooks' };
  const loss = fr({
    answers,
    income: { salary: 50_000 },
    claims: { rental_income: 9_000, rental_expense: 15_000 },
  });
  expect(loss.taxPayable).toBe(6_452);
});

it('holds only a retirement pension to the low limit of the ten percent', () => {
  const estimate = fr({
    answers: { status: 'single', children: 2, maintenance: 24_000 },
    income: { salary: 30_000, other: 24_000 },
  });
  const without = fr({
    answers: { status: 'single', children: 2 },
    income: { salary: 30_000, other: 24_000 },
  });
  expect(estimate.chargeableIncome).toBe(without.chargeableIncome - 1_400);
});

it('counts 15,000 of help in the first year of hiring it', () => {
  const estimate = fr({
    answers: { firstHire: true },
    income: { salary: 60_000 },
    claims: { fr_home_help: 15_000 },
  });
  expect(estimate.taxPayable).toBe(1_652);
});

it('gives a pensioner the credit for union dues, up to 1% of the pension', () => {
  const estimate = fr({
    answers: { incomeTypes: [] },
    income: { other: 30_000 },
    claims: { fr_union: 200 },
  });
  expect(estimate.line('fr_union')).toMatchObject({ allowed: 200, value: 132, cap: 300 });
  expect(estimate.taxPayable).toBe(1_692);
});

it('keeps the old limit on pensions for a household that owed nothing in 2025', () => {
  const tax = (lowTax: boolean, year?: number) =>
    fr({ answers: { status: 'couple', elders: 2, lowTax }, income: { other: 35_000 } }, year)
      .taxPayable;
  expect(tax(false)).toBe(131);
  expect(tax(true)).toBe(0);
  expect(tax(true, 2027)).toBe(tax(false, 2027));
});

it('limits gifts by the income left after real work costs', () => {
  const estimate = fr({
    income: { salary: 150_000 },
    claims: { fr_real_costs: 70_000, fr_gifts: 25_000 },
  });
  expect(estimate.line('fr_gifts').cap).toBe(16_000);
  expect(estimate.line('fr_ten').value).toBe(0);
  expect(estimate.taxPayable).toBe(6_392);
});

it('takes costs off receipts only for real books', () => {
  const lines = (trade: string, letting: string) =>
    fr({ answers: { incomeTypes: ['business', 'rental'], trade, letting } }).lines.map(
      ({ line }) => line.key,
    );
  expect(lines('services', 'bare')).not.toContain('business_expense');
  expect(lines('services', 'bare')).not.toContain('rental_expense');
  expect(lines('books', 'furnishedBooks')).toEqual(
    expect.arrayContaining(['business_expense', 'rental_expense']),
  );
});

it('keeps the old limit for a couple of 63 who owed next to nothing the year before', () => {
  const tax = (lowTax: boolean) =>
    fr({ answers: { status: 'couple', lowTax }, income: { other: 35_000 } }).taxPayable;
  expect(tax(false)).toBe(131);
  expect(tax(true)).toBe(0);
});

it('shows the ten percent or the real costs, never both, with dues inside the costs', () => {
  // What is paid to a parent leaves so little that the ten percent does as well.
  const small = fr({
    income: { salary: 30_000 },
    claims: { fr_real_costs: 4_000, fr_maintenance: 20_000 },
  });
  expect(small.line('fr_real_costs').value).toBe(0);
  expect(small.line('fr_ten').allowed).toBe(3_000);
  const real = fr({ income: { salary: 30_000 }, claims: { fr_real_costs: 4_000, fr_union: 300 } });
  expect(real.line('fr_real_costs').value).toBe(4_300);
  expect(real.line('fr_union').value).toBe(0);
  expect(real.lines.find(({ line }) => line.key === 'fr_ten')?.allowed).toBe(0);
});
