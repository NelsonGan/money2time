import { india } from '~/features/taxRelief/countries/india';
import { askedQuestions, readAnswers } from '~/features/taxRelief/lib/questions';

import { taxExample } from '../../helpers/taxExample';

/** Tax for 2026-27: every total is what both official calculators give, rounded to ten rupees (27 December 2026). */
const inr = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(india, year, example);
/** What either regime and the cheaper one cost: the new one has no line for most claims. */
const both = ({ answers, income, claims = {} }: Parameters<typeof taxExample>[2]) =>
  (['new', 'old', 'best'] as const).map((regime) => {
    const given = { ...india.defaultAnswers(), ...answers, regime };
    const known = new Set(india.rules(2026, given)?.lines.map(({ key }) => key));
    const counted = Object.entries(claims).filter(([key]) => known.has(key));
    return inr({ answers: given, income, claims: Object.fromEntries(counted) }).taxPayable;
  });

it('uses the cheaper regime', () => {
  expect(both({ income: { salary: 600_000 } })).toEqual([0, 23_400, 0]);
  expect(
    inr({
      answers: { regime: 'old' },
      income: { salary: 600_000 },
      claims: { in_savings: 60_000, in_health: 15_000, in_nps: 10_000 },
    }),
  ).toMatchObject({ chargeableIncome: 465_000, taxPayable: 0 });
});

it('works out rent allowance, savings and health cover in the old regime', () => {
  const example = {
    answers: { basic: 750_000, hra: 300_000, metro: true, seniorParents: true },
    income: { salary: 1_500_000 },
    claims: {
      in_rent: 300_000,
      in_professional_tax: 2_500,
      in_savings: 170_000,
      in_nps: 60_000,
      in_health: 20_000,
      in_health_parents: 52_000,
    },
  };
  const old = inr({ ...example, answers: { ...example.answers, regime: 'old' } });
  expect(old.line('in_rent').value).toBe(225_000);
  expect(old.chargeableIncome).toBe(952_500);
  expect(both(example)).toEqual([97_500, 107_120, 97_500]);
});

it('takes a family’s claims off', () => {
  expect(
    both({
      answers: { seniorParents: true },
      income: { salary: 2_000_000, other: 40_000 },
      claims: {
        in_child_allowance: 72_000,
        in_professional_tax: 2_500,
        in_home_loan: 240_000,
        in_savings: 180_000,
        in_health: 24_000,
        in_health_parents: 45_000,
        in_deposit_interest: 14_000,
        in_donations: 20_000,
      },
    }),
  ).toEqual([200_720, 265_670, 200_720]);
});

it('adds the surcharge, with relief just above its limit', () => {
  expect(
    inr({
      answers: { regime: 'new', basic: 2_000_000 },
      income: { salary: 6_000_000 },
      claims: { in_nps_employer: 280_000 },
    }),
  ).toMatchObject({ chargeableIncome: 5_645_000, taxPayable: 1_456_880 });
  expect(inr({ answers: { regime: 'new' }, income: { salary: 5_175_000 } }).taxPayable).toBe(
    1_227_200,
  );
  // And just above the income the rebate frees.
  expect(inr({ answers: { regime: 'new' }, income: { salary: 1_280_000 } }).taxPayable).toBe(5_200);
});

it('takes a loss on a let home off the salary in the old regime', () => {
  const estimate = inr({
    answers: { regime: 'old', incomeTypes: ['salary', 'rental'] },
    income: { salary: 1_000_000 },
    claims: { rental_income: 300_000, in_municipal_tax: 12_000, in_let_interest: 350_000 },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 801_600, taxPayable: 75_730 });
});

it('takes half of a profession’s receipts as profit', () => {
  const estimate = inr({
    answers: { regime: 'new', incomeTypes: ['business'] },
    income: { other: 30_000 },
    claims: { business_income: 2_600_000 },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 1_330_000, taxPayable: 82_680 });
  expect(india.filing(2026, { incomeTypes: ['business'] })).toMatchObject({
    form: 'ITR-4 / ITR-3',
    dueDate: '2027-08-31',
  });
});

// Found by an independent review of the law, 27 December 2026.
it('goes by the patient’s age for a serious illness, and bars rent beside one’s own home', () => {
  expect(
    inr({
      answers: { regime: 'old', seniorParents: true },
      income: { salary: 1_200_000 },
      claims: { in_illness: 100_000 },
    }).taxPayable,
  ).toBe(132_600);
  expect(
    inr({
      answers: { regime: 'old' },
      income: { salary: 1_200_000 },
      // However little the interest is.
      claims: { in_home_loan: 10_000, in_rent: 240_000 },
    }).taxPayable,
  ).toBe(160_680);
});

it('measures the ten percent for gifts before gifts to national funds', () => {
  const estimate = inr({
    answers: { regime: 'old', basic: 1_000_000, hra: 400_000, metro: true, seniorParents: true },
    income: { salary: 2_400_000 },
    claims: {
      in_rent: 420_000,
      in_professional_tax: 2_500,
      in_home_loan: 200_000,
      in_savings: 150_000,
      in_nps: 50_000,
      in_health: 25_000,
      in_health_parents: 50_000,
      in_donations_full: 100_000,
      in_donations: 150_000,
    },
  });
  expect(estimate.taxPayable).toBe(234_780);
});

it('asks advance tax of a small business once, and of no pensioner', () => {
  const dates = (answers: Record<string, unknown>) =>
    india.filing(2026, answers).schedule.map(({ date }) => date);
  expect(dates({ incomeTypes: ['business'], trade: 'profession' })).toEqual(['2027-03-15']);
  expect(dates({ incomeTypes: ['rental'], age: '60to79' })).toEqual([]);
  expect(dates({ incomeTypes: ['rental'] })).toHaveLength(4);
});

it('takes a loss in the books off rent and other income, not off pay', () => {
  const answers = { regime: 'new', incomeTypes: ['business', 'rental'], trade: 'books' };
  const claims = { business_income: 500_000, business_expense: 800_000, rental_income: 1_500_000 };
  expect(inr({ answers, income: { other: 600_000 }, claims }).taxPayable).toBe(85_800);
  const paid = (business_expense: number) =>
    inr({
      answers: { regime: 'new', incomeTypes: ['salary', 'business'], trade: 'books' },
      income: { salary: 2_000_000 },
      claims: { business_expense },
    }).taxPayable;
  expect(paid(300_000)).toBe(paid(0));
});

// Every claim checked against the law once more, 27 December 2026.
it('raises the health limit for a spouse of 60, whatever one’s own age', () => {
  const tax = (seniorSpouse: boolean) =>
    inr({
      answers: { regime: 'old', seniorSpouse },
      income: { salary: 1_200_000 },
      claims: { in_health: 45_000 },
    }).taxPayable;
  expect(tax(false)).toBe(156_000);
  expect(tax(true)).toBe(149_760);
});

it('counts a relative’s disability only for what was spent on them', () => {
  const tax = (spent: number) =>
    inr({
      answers: { regime: 'old', dependant: 'some' },
      income: { salary: 1_200_000 },
      claims: { in_dependant_care: spent },
    }).taxPayable;
  expect(tax(0)).toBe(163_800);
  expect(tax(90_000)).toBe(140_400);
});

it('frees no more deposit interest than was declared', () => {
  const tax = (other: number) =>
    inr({
      answers: { regime: 'old' },
      income: { salary: 1_200_000, other },
      claims: { in_deposit_interest: 10_000 },
    }).taxPayable;
  expect(tax(0)).toBe(163_800);
  expect(tax(10_000)).toBe(163_800);
});

it('adds the interest on a first home above the ordinary limit', () => {
  const estimate = inr({
    answers: { regime: 'old' },
    income: { salary: 1_200_000 },
    claims: { in_home_loan: 200_000, in_first_home_loan: 170_000 },
  });
  // 12,500 and a fifth of 300,000, with the cess.
  expect(estimate).toMatchObject({ chargeableIncome: 800_000, taxPayable: 75_400 });
});

it('asks and offers nothing of the old regime to someone in the new one', () => {
  const lines = india.rules(2026, { regime: 'new', dependant: 'some' })?.lines;
  expect(lines?.map(({ key }) => key)).toEqual(['in_nps_employer', 'in_standard', 'in_rebate']);
  const asked = (regime: string) => {
    const answers = readAnswers(india.questions ?? [], { regime });
    return (india.questions ?? []).flatMap((step) =>
      askedQuestions(step, answers, 2026).map(({ key }) => key),
    );
  };
  expect(asked('new')).toEqual(['resident', 'regime', 'age', 'incomeTypes', 'basic']);
  expect(asked('old')).toEqual(expect.arrayContaining(['seniorSpouse', 'hra', 'government']));
});
