import { netherlands } from '~/features/taxRelief/countries/netherlands';

import { taxExample } from '../../helpers/taxExample';

/**
 * Box 1 for 2026 and 2027. Scales and credits match the official payroll
 * tables for every pay level and age, and most cases a second calculator to
 * a euro or two (27 December 2026).
 */
const nl = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(netherlands, year, example);

it('takes both credits off the tax on pay', () => {
  const estimate = nl({ income: { salary: 48_600 } });
  expect(estimate.tax).toBe(17_549);
  expect(estimate.line('nl_general').value).toBe(1_909);
  expect(estimate.line('nl_labour').value).toBe(5_490);
  expect(estimate.taxPayable).toBe(10_150);
  expect(nl({ income: { salary: 48_600 } }, 2027).taxPayable).toBe(9_837);
});

it('counts medical costs and gifts above their thresholds', () => {
  const estimate = nl({
    income: { salary: 48_600 },
    claims: {
      nl_commute: 951,
      nl_annuity: 2_000,
      nl_medical: 1_000,
      nl_medicine: 300,
      nl_gifts: 700,
    },
  });
  expect(estimate.line('nl_medical').value + estimate.line('nl_medicine').value).toBe(547);
  expect(estimate.line('nl_gifts').value).toBe(244);
  expect(estimate).toMatchObject({ chargeableIncome: 44_858, tax: 16_144, taxPayable: 8_506 });
});

it('sets a home’s notional rent against its mortgage interest', () => {
  const estimate = nl({
    answers: { homeValue: 400_000, partner: true, partnerIncome: 27_000, youngChild: true },
    income: { salary: 64_800 },
    claims: { nl_mortgage: 9_000 },
  });
  // The working parent credit is for the partner who earns less.
  expect(estimate.line('nl_parent').value).toBe(0);
  expect(estimate).toMatchObject({ chargeableIncome: 57_200, taxPayable: 14_986 });
});

it('limits what deductions save at the top rate', () => {
  const estimate = nl({
    answers: { homeValue: 750_000 },
    income: { salary: 108_000 },
    claims: { nl_mortgage: 15_000, nl_gifts_periodic: 2_400, nl_annuity: 5_000 },
  });
  expect(estimate.extras).toEqual([{ key: 'nl_adjustment', amount: 2_077 }]);
  expect(estimate).toMatchObject({ chargeableIncome: 88_225, taxPayable: 34_056 });
});

it('leaves low pay little tax', () => {
  expect(nl({ income: { salary: 13_500 } }).taxPayable).toBe(238);
  expect(nl({ income: { salary: 13_500 } }, 2027).taxPayable).toBe(322);
});

it('takes the self-employed deduction and exemption off profit, with Zvw beside it', () => {
  const estimate = nl({
    answers: { incomeTypes: ['business'], hours: 'yes' },
    claims: {
      business_income: 75_000,
      business_expense: 15_000,
      nl_disability: 2_400,
      nl_annuity: 3_000,
    },
  });
  expect(estimate.line('nl_small_business').allowed).toBe(7_468);
  expect(estimate.extras).toEqual([{ key: 'nl_health', amount: 2_489 }]);
  expect(estimate).toMatchObject({ chargeableIncome: 45_932, taxPayable: 9_720 + 2_489 });
});

it('gives a pensioner lower rates and the elderly credits', () => {
  const estimate = nl({
    answers: { pensioner: true },
    income: { other: 32_400 },
    claims: { nl_medical: 800, nl_medicine: 600 },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 30_856, taxPayable: 1_379 });
});

it('takes a business loss off pay, but for the exempt part', () => {
  const estimate = nl({
    answers: { incomeTypes: ['salary', 'business'] },
    income: { salary: 50_000 },
    claims: { business_income: 5_000, business_expense: 15_000 },
  });
  // 10,000 less 12.7%.
  expect(estimate.chargeableIncome).toBe(50_000 - 8_730);
  expect(estimate.line('nl_small_business').allowed).toBe(0);
});

it('limits deductions at the top rate only for what they took off there', () => {
  const adjustment = (salary: number, deed: number) =>
    nl({ income: { salary }, claims: { nl_gifts_periodic: deed } }).extras.find(
      ({ key }) => key === 'nl_adjustment',
    )?.amount;
  // More given than earned: nothing was taxed at the top rate.
  expect(adjustment(20_000, 100_000)).toBeUndefined();
  // 108,000 less 40,000: 29,574 of it was above 78,426.
  expect(adjustment(108_000, 40_000)).toBe(3_531);
});

it('sets credits against the limit on deductions too', () => {
  const estimate = nl({ income: { salary: 100_000 }, claims: { nl_gifts_periodic: 95_000 } });
  expect(estimate.taxPayable).toBe(0);
});

it('gives the working parent credit to the partner who earns less from work', () => {
  const parent = (lowerEarner: boolean) =>
    nl({
      answers: { partner: true, partnerIncome: 35_000, youngChild: true, lowerEarner },
      income: { salary: 35_000 },
    }).taxPayable;
  expect(parent(true)).toBe(1_222);
  expect(parent(false)).toBe(4_254);
});

it('counts a pension toward the top of the health contribution', () => {
  const estimate = nl({
    answers: { pensioner: true, incomeTypes: ['business'] },
    income: { other: 50_000 },
    claims: { business_income: 40_000 },
  });
  expect(estimate.taxPayable).toBe(23_713);
});

it('gives people born before 1946 their longer first band', () => {
  const tax = (year: number) =>
    nl({ answers: { pensioner: true, born1945: true }, income: { other: 45_000 } }, year)
      .taxPayable;
  expect(tax(2026)).toBe(5_119);
  expect(tax(2027)).toBe(4_934);
});

it('builds annuity room from benefits, and raises medicine for a retired partner', () => {
  const annuity = nl({ income: { other: 45_000 }, claims: { nl_annuity: 3_000 } });
  expect(annuity.taxPayable).toBe(12_739);
  const medicine = nl({
    answers: { partner: true, partnerIncome: 10_000, partnerPensioner: true },
    income: { salary: 30_000 },
    claims: { nl_medicine: 2_000 },
  });
  expect(medicine.taxPayable).toBe(940);
});

// Every claim checked against the law once more, 27 December 2026.
it('counts home help because of illness, raised, for a pensioner', () => {
  const pensioner = { answers: { pensioner: true }, income: { other: 35_000 } };
  expect(nl(pensioner).taxPayable).toBe(2_252);
  expect(nl({ ...pensioner, claims: { nl_medicine: 2_000 } }).taxPayable).toBe(1_476);
});
