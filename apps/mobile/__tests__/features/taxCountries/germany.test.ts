import { germany } from '~/features/taxRelief/countries/germany';

import { taxExample } from '../../helpers/taxExample';

/**
 * Income tax for 2026. The scale and the solidarity surcharge match the
 * finance ministry's calculator for 19 incomes, single and joint; the rest
 * follows the law step by step (27 December 2026).
 */
const de = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(germany, year, example);
const extra = (estimate: ReturnType<typeof de>, key: string) =>
  estimate.extras.find((candidate) => candidate.key === key)?.amount ?? 0;

it('takes contributions off pay, worked out until the certificate is there', () => {
  const estimate = de({ income: { salary: 52_000 } });
  expect(estimate.line('de_pension')).toMatchObject({ value: 4_836, assumed: true });
  expect(estimate.line('de_health').value).toBe(4_368);
  expect(estimate.line('de_care').value).toBe(1_248);
  expect(estimate).toMatchObject({ chargeableIncome: 40_282, taxPayable: 7_299 });
});

it('counts work costs above the lump sum, union dues on top, and church tax', () => {
  const estimate = de({
    answers: { church: 'other' },
    income: { salary: 52_000 },
    claims: {
      de_commute: 1_170.4,
      de_home_office: 420,
      de_work_costs: 750,
      de_union: 312,
      de_church_tax: 650,
      de_donations: 240,
      de_party: 100,
      de_household: 600,
      de_craftsmen: 900,
    },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 38_005, tax: 6_584, rebates: 350 });
  expect(extra(estimate, 'church')).toBe(561.06);
});

it('splits a couple’s income, and pays child benefit when that is worth more', () => {
  const estimate = de({
    answers: { status: 'joint', children: 2, under14: 2 },
    income: { salary: 58_000, spouse: 26_000 },
    claims: {
      de_commute: 2_052,
      de_childcare: 6_800,
      de_medical: 2_600,
      de_household: 500,
    },
  });
  expect(estimate.line('de_medical').allowed).toBe(35.98);
  expect(estimate.line('de_children').allowed).toBe(0);
  expect(estimate).toMatchObject({ chargeableIncome: 59_072, tax: 8_172, taxPayable: 8_072 });
});

it('gives a high-earning couple the child allowances, less the benefit', () => {
  const estimate = de({
    answers: { status: 'joint', children: 2, under14: 2, church: 'south' },
    income: { salary: 150_000, spouse: 60_000 },
    claims: {
      de_basisrente: 10_000,
      de_childcare: 9_000,
      de_donations: 3_000,
      de_church_tax: 3_000,
      de_household: 22_000,
      de_craftsmen: 7_000,
    },
  });
  expect(estimate.line('de_children').allowed).toBe(19_512);
  expect(estimate).toMatchObject({ chargeableIncome: 136_907, tax: 35_236, rebates: 5_200 });
  expect(extra(estimate, 'de_child_benefit')).toBe(6_216);
  expect(extra(estimate, 'surcharge')).toBe(0);
  expect(extra(estimate, 'church')).toBe(2_402.88);
});

it('caps a basic pension beside the state one, and adds the solidarity surcharge', () => {
  const estimate = de({
    answers: { church: 'south' },
    income: { salary: 130_000 },
    claims: {
      de_basisrente: 15_000,
      de_donations: 1_000,
      de_party: 4_000,
      de_church_tax: 2_400,
    },
  });
  expect(estimate.line('de_basisrente').allowed).toBeCloseTo(11_965.6, 2);
  expect(estimate).toMatchObject({ chargeableIncome: 95_741, tax: 29_075, rebates: 1_650 });
  expect(extra(estimate, 'surcharge')).toBe(841.92);
  expect(extra(estimate, 'church')).toBe(2_194);
});

it('tops insurance up to its least amount on low pay', () => {
  const estimate = de({ income: { salary: 18_000 }, claims: { de_commute: 2_793 } });
  const { value: health } = estimate.line('de_health');
  expect(health + estimate.line('de_care').value + estimate.line('de_insurance').value).toBeCloseTo(
    1_900,
    1,
  );
  expect(estimate).toMatchObject({ chargeableIncome: 11_837, taxPayable: 0 });
});

it('takes all of a freelancer’s own cover', () => {
  const estimate = de({
    answers: { incomeTypes: ['business', 'rental'] },
    claims: {
      business_income: 60_000,
      business_expense: 12_000,
      rental_income: 9_000,
      rental_expense: 6_000,
      de_health: 8_619,
      de_care: 2_142,
      de_basisrente: 5_000,
      de_donations: 500,
    },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 34_739, taxPayable: 5_592 });
});

it('raises the rate for parental pay, and frees small earnings beside a job', () => {
  const plain = de({ income: { salary: 30_000 } });
  const withBenefit = de({ answers: { benefits: 9_000 }, income: { salary: 30_000 } });
  expect(withBenefit.chargeableIncome).toBe(plain.chargeableIncome);
  expect(withBenefit.taxPayable).toBeGreaterThan(plain.taxPayable);
  expect(de({ income: { salary: 52_000, other: 400 } }).taxPayable).toBe(7_299);
});

// Found by an independent review of the law, 27 December 2026.
it('takes no employer’s share off a freelancing couple’s pension room', () => {
  expect(
    de({
      answers: { status: 'joint', incomeTypes: ['business'] },
      claims: {
        business_income: 100_000,
        de_pension: 20_000,
        de_basisrente: 30_000,
        de_health: 12_000,
        de_care: 3_000,
      },
    }).taxPayable,
  ).toBe(1_910);
});

it('weighs the child allowance at the rate benefits raise', () => {
  const estimate = de({
    answers: { status: 'joint', children: 1, benefits: 21_600 },
    income: { salary: 110_000 },
  });
  expect(estimate.line('de_children').allowed).toBe(9_756);
});

it('counts a spouse’s own work costs, and a Riester contract when it pays off', () => {
  const pay = { answers: { status: 'joint' }, income: { salary: 58_000, spouse: 40_000 } };
  const usual = de(pay);
  expect(de({ ...pay, claims: { de_spouse_work: 2_230 } }).chargeableIncome).toBe(
    usual.chargeableIncome - 1_000,
  );
  // Costs above that pay come off the couple's other income (§ 2(3)).
  const little = { ...pay, income: { salary: 58_000, spouse: 2_000 } };
  const costs = (de_spouse_work: number) => de({ ...little, claims: { de_spouse_work } });
  expect(costs(2_000).chargeableIncome - costs(5_000).chargeableIncome).toBe(3_000);
  const single = { income: { salary: 60_000 } };
  const riester = de({ ...single, claims: { de_riester: 1_925 } });
  expect(riester.extras).toContainEqual({ key: 'de_riester', amount: 175 });
  expect(riester.chargeableIncome).toBe(de(single).chargeableIncome - 2_100);
  // On low pay the allowance is worth more than the deduction.
  expect(de({ income: { salary: 17_000 }, claims: { de_riester: 600 } }).extras).toEqual([]);
});

it('uses the higher mini-job limit and care surcharge from 2027', () => {
  expect(de({ income: { salary: 60_000 } }, 2027).line('de_care').value).toBe(1_620);
  expect(de({ income: { salary: 7_400 } }, 2027).line('de_pension').value).toBe(0);
});

it('takes support for a former spouse off income, up to its limit', () => {
  const pay = { income: { salary: 60_000 } };
  const estimate = de({ ...pay, claims: { de_alimony: 18_000 } });
  expect(estimate.line('de_alimony').allowed).toBe(13_805);
  // The €36 lump sum for special expenses goes with it.
  expect(de(pay).chargeableIncome - estimate.chargeableIncome).toBe(13_805 - 36);
});

it('sets a shop’s trade tax against its income tax', () => {
  const shop = (hebesatz: number) =>
    de({
      answers: { incomeTypes: ['business'], hebesatz },
      claims: { business_income: 60_000 },
    });
  // 3.5% of what is above 24,500, four times over.
  expect(shop(400).extras?.find(({ key }) => key === 'de_trade_tax')?.amount).toBe(4_970);
  expect(shop(400).taxPayable).toBeCloseTo(shop(0).taxPayable, 0);
  expect(shop(0).extras?.some(({ key }) => key === 'de_trade_tax')).toBe(false);
});

it('leaves part of rent out from 65', () => {
  const taxed = (turned64: string, year?: number) =>
    de(
      {
        answers: { incomeTypes: ['rental'], turned64 },
        claims: { rental_income: 9_000 },
        income: { other: 20_000 },
      },
      year,
    ).chargeableIncome;
  expect(taxed('no') - taxed('2020')).toBe(722);
  // The youngest group's relief is less for every later tax year.
  expect(taxed('no') - taxed('2025')).toBe(608);
  expect(taxed('no', 2027) - taxed('2025', 2027)).toBe(589);
});

// Every claim checked against the law once more, 27 December 2026.
it('gives each parent half for a child in training, and nothing without a child', () => {
  const pay = { income: { salary: 60_000 } };
  expect(de({ ...pay, answers: { children: 1, students: 1 } }).taxPayable).toBe(9_260);
  const nobody = de({ ...pay, answers: { students: 2, under14: 3 } });
  expect(nobody.taxPayable).toBe(de(pay).taxPayable);
  expect(nobody.lines.some(({ line }) => line.key === 'de_childcare')).toBe(false);
});

it('counts private health cover in full, and does not guess it from pay', () => {
  const person = { answers: { privateHealth: true }, income: { salary: 90_000 } };
  expect(de({ ...person, claims: { de_health: 7_000, de_care: 1_000 } }).taxPayable).toBe(19_257);
  expect(de(person).line('de_health').value).toBe(0);
});

it('gives the same in each year of an energy renovation from 2027', () => {
  const owner = { income: { salary: 60_000 }, claims: { de_energy: 40_000 } };
  expect(de(owner).line('de_energy').value).toBe(2_800);
  expect(de(owner, 2027).line('de_energy').value).toBe(2_000);
});

it('counts of a Riester contract what the allowances leave of 2,100, or the 60 everyone pays', () => {
  const parent = { answers: { status: 'joint', children: 8 }, income: { salary: 90_000 } };
  const riester = de({ ...parent, claims: { de_riester: 600 } });
  expect(riester.line('de_riester').allowed).toBe(60);
  expect(riester.taxPayable).toBeLessThanOrEqual(de(parent).taxPayable);
});

it('leaves the sick-pay part out of a spouse’s estimate beside private cover', () => {
  expect(
    de({
      answers: { status: 'joint', privateHealth: true },
      income: { salary: 90_000, spouse: 40_000 },
    }).taxPayable,
  ).toBe(25_084);
});

it('gives each of a couple their own age relief', () => {
  const couple = (spouseTurned64: string) =>
    de({
      answers: { status: 'joint', turned64: '2020', spouseTurned64 },
      income: { salary: 30_000, spouse: 30_000 },
    }).taxPayable;
  expect(couple('no')).toBe(4_318);
  expect(couple('2020')).toBe(4_134);
});
