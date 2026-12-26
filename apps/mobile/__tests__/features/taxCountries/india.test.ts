import { india } from '~/features/taxRelief/countries/india';

import { taxExample } from '../../helpers/taxExample';

/** Tax for 2026-27: every total is what both official calculators give, rounded to ten rupees (27 December 2026). */
const inr = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(india, year, example);
const both = (example: Parameters<typeof taxExample>[2]) =>
  (['new', 'old', 'best'] as const).map(
    (regime) => inr({ ...example, answers: { ...example.answers, regime } }).taxPayable,
  );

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
    answers: { basic: 750_000, hra: 300_000, seniorParents: true },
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
    form: 'ITR-4',
    dueDate: '2027-08-31',
  });
});
