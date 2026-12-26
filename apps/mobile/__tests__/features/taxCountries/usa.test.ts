import { usa } from '~/features/taxRelief/countries/usa';

import { taxExample } from '../../helpers/taxExample';

/**
 * Federal income tax for 2026. Every case equals the published 2026 rules of
 * the IRS Tax Withholding Estimator, run locally on 27 December 2026.
 */
const us = (example: Parameters<typeof taxExample>[2]) => taxExample(usa, 2026, example);

it('A: single on a median wage', () => {
  expect(us({ income: { salary: 64_000 } })).toMatchObject({
    chargeableIncome: 47_900,
    taxPayable: 5_503,
  });
});

it('B: IRA, student loan interest, overtime and a gift without itemising', () => {
  const estimate = us({
    answers: { workPlan: false },
    income: { salary: 64_000 },
    claims: { us_ira: 3_000, us_student_loan: 1_800, us_overtime: 2_400, us_charity: 1_200 },
  });
  expect(estimate).toMatchObject({ chargeableIncome: 39_700, taxPayable: 4_519 });
});

it('C: a couple with two children in day care', () => {
  const estimate = us({
    answers: { status: 'joint', children: 2, inCare: 2 },
    income: { salary: 70_000, spouse: 45_000 },
    claims: { us_child_care: 9_000, us_charity: 2_500 },
  });
  expect(estimate.line('us_child_care')).toMatchObject({ allowed: 6_000, value: 2_100 });
  expect(estimate).toMatchObject({ chargeableIncome: 80_800, tax: 9_203, taxPayable: 2_703 });
});

it('E: a high-earning couple who itemise', () => {
  const estimate = us({
    answers: { status: 'joint', children: 2 },
    income: { salary: 400_000, spouse: 120_000 },
    claims: { us_salt: 48_000, us_mortgage: 26_000, us_charity: 12_000 },
  });
  expect(estimate.line('us_salt').allowed).toBe(35_900);
  expect(estimate.line('us_standard').allowed).toBe(0);
  expect(estimate).toMatchObject({ chargeableIncome: 448_700, tax: 96_496 });
  // 4,400 of child credit less 50 for each 1,000 above 400,000 leaves nothing.
  expect(estimate.taxPayable).toBe(98_926);
});

it('G: a parent on a low wage is paid credits back', () => {
  const estimate = us({
    answers: { status: 'head', children: 1 },
    income: { salary: 24_000 },
  });
  expect(estimate).toMatchObject({ tax: 0, taxPayable: -6_105 });
  expect(estimate.line('us_earned_income').allowed).toBe(4_405);
});

it('I: a freelancer pays self-employment tax and gets the business income deduction', () => {
  const estimate = us({
    answers: { incomeTypes: ['business'] },
    claims: { business_income: 80_000, us_se_health: 4_800 },
  });
  expect(estimate.line('us_qbi').allowed).toBe(10_690);
  expect(estimate).toMatchObject({ chargeableIncome: 42_758, tax: 4_885, taxPayable: 16_189 });
  expect(estimate.extras).toEqual([{ key: 'us_self_employment', amount: 11_304 }]);
});

it('J: a pensioner gets the larger standard deduction and the senior one', () => {
  const estimate = us({ answers: { age: '65plus' }, income: { other: 90_400 } });
  expect(estimate.line('us_senior').allowed).toBe(5_076);
  expect(estimate).toMatchObject({ chargeableIncome: 67_174, taxPayable: 9_491 });
});

it('fades the IRA deduction for someone with a plan at work', () => {
  const ira = (salary: number) =>
    us({ income: { salary }, claims: { us_ira: 7_500 } }).line('us_ira').allowed;
  expect(ira(80_000)).toBe(7_500);
  expect(ira(86_000)).toBe(3_750);
  expect(ira(95_000)).toBe(0);
});

it('taxes long-term gains and qualified dividends at 0 and 15%', () => {
  const answers = { incomeTypes: ['salary', 'investment'] };
  const low = us({ answers, income: { salary: 40_000 }, claims: { us_dividends: 5_000 } });
  expect(low.taxPayable).toBe(us({ income: { salary: 40_000 } }).taxPayable);
  const more = us({ answers, income: { salary: 90_000 }, claims: { us_dividends: 5_000 } });
  expect(more.taxPayable - us({ income: { salary: 90_000 } }).taxPayable).toBe(750);
});
