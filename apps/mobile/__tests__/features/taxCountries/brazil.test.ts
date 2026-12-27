import { brazil } from '~/features/taxRelief/countries/brazil';

import { taxExample } from '../../helpers/taxExample';

/**
 * IRPF for 2026. Every case but the donation limit gives the same cents as
 * two independent calculators (27 December 2026).
 */
const br = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(brazil, year, example);

it('leaves income up to R$60,000 free', () => {
  expect(br({ income: { salary: 24_000 } }).taxPayable).toBe(0);
  const estimate = br({ income: { salary: 45_600 } });
  expect(estimate.line('br_reduction').value).toBe(742.09);
  expect(estimate.taxPayable).toBe(0);
});

it('takes the flat discount without many claims', () => {
  const estimate = br({ income: { salary: 78_000 } });
  expect(estimate.line('br_flat').allowed).toBe(15_600);
  expect(estimate).toMatchObject({ tax: 6_255.34, taxPayable: 5_280.46 });
  expect(br({ income: { salary: 88_200 } }).taxPayable).toBe(8_499.32);
});

it('uses the full model once claims are worth more', () => {
  const estimate = br({
    answers: { dependants: 1, pupils: 1 },
    income: { salary: 78_000 },
    claims: { br_inss: 8_538.12, br_education: 9_000, br_health: 4_800, br_pension: 5_000 },
  });
  expect(estimate.line('br_education').allowed).toBe(3_561.5);
  expect(estimate).toMatchObject({ chargeableIncome: 53_825.3, taxPayable: 3_029.96 });
});

it('adds a couple’s incomes on one return', () => {
  const claims = { br_inss: 11_857.08, br_education: 24_000, br_health: 10_800 };
  expect(
    br({ answers: { dependants: 2, pupils: 2 }, income: { salary: 108_000 }, claims }).taxPayable,
  ).toBe(9_354.52);
  expect(
    br({
      answers: { joint: true, dependants: 2, pupils: 2 },
      income: { salary: 108_000, spouse: 48_000 },
      claims: { ...claims, br_inss: 16_280.28, br_health: 14_400 },
    }).taxPayable,
  ).toBe(19_722.5);
});

it('limits a private pension and donations', () => {
  const estimate = br({
    answers: { dependants: 1, pupils: 1 },
    income: { salary: 480_000 },
    claims: {
      br_inss: 11_857.08,
      br_education: 40_000,
      br_health: 20_000,
      br_pension: 70_000,
      br_funds: 10_000,
    },
  });
  expect(estimate.line('br_pension').allowed).toBe(57_600);
  expect(estimate.line('br_funds').allowed).toBe(5_693.37);
  expect(estimate.taxPayable).toBe(89_196.21);
});

it('takes a freelancer’s costs, and leaves part of a pension out from 65', () => {
  expect(
    br({
      answers: { incomeTypes: ['business'] },
      claims: { business_income: 144_000, business_expense: 36_000, br_inss: 20_341.32 },
    }).taxPayable,
  ).toBe(13_201.48);
  expect(
    br({
      answers: { incomeTypes: ['rental'], senior: true },
      income: { other: 72_000 },
      claims: { rental_income: 28_000, rental_expense: 2_800, br_health: 15_000 },
    }).taxPayable,
  ).toBeCloseTo(4_093.7, 1);
});

it('counts a private pension only beside social security', () => {
  const landlord = {
    answers: { incomeTypes: ['rental'] },
    claims: {
      rental_income: 120_000,
      rental_expense: 10_000,
      br_health: 15_000,
      br_pension: 13_200,
    },
  };
  expect(br(landlord).taxPayable).toBe(14_494.34);
  expect(br({ ...landlord, answers: { ...landlord.answers, senior: true } }).taxPayable).toBe(
    11_590.34,
  );
});

it('dates the monthly payments of fees and rent on the last working day', () => {
  const dates = brazil.filing(2026, { incomeTypes: ['rental'] }).schedule.map(({ date }) => date);
  // 28 February is a Saturday, and banks close on 31 December.
  expect([dates[0], dates[10], dates[11]]).toEqual(['2026-02-27', '2026-12-30', '2027-01-29']);
});

// Every claim checked against the law once more, 27 December 2026.
it('counts a private pension for a pensioner of any age', () => {
  const pensioner = br({
    answers: { incomeTypes: [] },
    income: { other: 120_000 },
    claims: { br_health: 30_000, br_pension: 10_000 },
  });
  expect(pensioner.taxPayable).toBe(11_095.34);
});

it('names Brazil’s own costs', () => {
  const lines = brazil.rules(2026, { incomeTypes: ['business', 'rental'] })?.lines;
  const line = (key: string) => lines?.find((candidate) => candidate.key === key);
  expect(line('rental_expense')?.copyKey).toBe('br_rental_expense');
  expect(line('business_expense')?.copyKey).toBe('br_business_expense');
});

it('counts school fees a court has one pay for children who are no dependants', () => {
  expect(
    br({
      answers: { pupils: 2 },
      income: { salary: 200_000 },
      claims: { br_alimony: 40_000, br_education: 7_123 },
    }).taxPayable,
  ).toBeCloseTo(27_875.81, 2);
});

it('shows a freelancer’s receipts whole when the flat discount replaces the costs', () => {
  const estimate = br({
    answers: { incomeTypes: ['business'] },
    claims: { business_income: 100_000, business_expense: 10_000 },
  });
  expect(estimate).toMatchObject({ aggregateIncome: 100_000, reliefs: 17_640 });
  expect(estimate.taxPayable).toBeCloseTo(11_744.34, 2);
});
