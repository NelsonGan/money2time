import { usa } from '~/features/taxRelief/countries/usa';

import { taxExample } from '../../helpers/taxExample';

/**
 * Federal income tax for 2026. Every case equals the published 2026 rules of
 * the IRS Tax Withholding Estimator, run locally on 27 December 2026.
 */
const us = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(usa, year, example);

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
  // The employer has taken 1,800 of the extra Medicare tax itself.
  expect(estimate.taxPayable).toBe(98_926 - 1_800);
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

it('limits child care to what the lower earner made, a business included', () => {
  const couple = us({
    answers: { status: 'joint', incomeTypes: ['business'], children: 2, inCare: 2 },
    income: { spouse: 60_000 },
    claims: { business_income: 80_000, us_child_care: 6_000 },
  });
  expect(couple.taxPayable).toBe(14_781);
  // Someone who earned nothing had nobody to work for.
  const pensioner = us({
    answers: { children: 1, inCare: 1 },
    income: { other: 50_000 },
    claims: { us_child_care: 3_000 },
  });
  expect(pensioner.taxPayable).toBe(1_623);
});

it('shrinks the business income deduction at higher incomes, but not below $400', () => {
  const estimate = us({
    answers: { incomeTypes: ['business'] },
    claims: {
      business_income: 350_000,
      us_salt: 45_000,
      us_mortgage: 25_000,
      us_charity: 10_000,
    },
  });
  // 66,775 less 77.857% of it: (260,143 - 201,750) / 75,000.
  expect(estimate.line('us_qbi').allowed).toBe(14_785);
  expect(estimate.taxPayable).toBe(88_332);
  const small = us({
    answers: { incomeTypes: ['salary', 'business'] },
    income: { salary: 60_000 },
    claims: { business_income: 1_500 },
  });
  expect(small.line('us_qbi').allowed).toBe(400);
});

it('takes 2/37 of what a very high earner itemises', () => {
  const estimate = us({
    answers: { status: 'joint', children: 2 },
    income: { salary: 850_000 },
    claims: { us_salt: 50_000, us_mortgage: 30_000, us_charity: 20_000 },
  });
  expect(estimate.taxPayable).toBe(222_552 - 5_400);
});

it('gives the earned income credit by age and by investment income', () => {
  const credit = (answers: Record<string, unknown>, claims = {}, year = 2026) =>
    us(
      {
        answers: { incomeTypes: ['salary', 'rental', 'investment'], ...answers },
        income: { salary: answers.children ? 20_000 : 10_000 },
        claims,
      },
      year,
    ).line('us_earned_income').allowed;
  expect(credit({})).toBeGreaterThan(600);
  expect(credit({ age: 'under25' })).toBe(0);
  expect(credit({ age: '65plus' })).toBe(0);
  const parent = { status: 'head', children: 1 };
  expect(credit(parent, { us_interest: 12_400 })).toBe(0);
  expect(credit(parent, { us_interest: 12_400 }, 2027)).toBeGreaterThan(3_000);
  expect(credit(parent, { rental_income: 13_000 })).toBe(0);
});

it('adds catch-up payments by each age, and the scholarship credit from 2027', () => {
  const cap = (answers: Record<string, unknown>, line: string, year = 2026) =>
    us({ answers: { workPlan: false, ...answers }, income: { salary: 60_000 } }, year).lines.find(
      (result) => result.line.key === line,
    )?.cap;
  expect(cap({ age: '50to54' }, 'us_ira')).toBe(8_600);
  expect(cap({ status: 'joint', spouseAge: '50to64' }, 'us_ira')).toBe(16_100);
  expect(cap({ age: '55to64', hsa: 'self' }, 'us_hsa')).toBe(5_400);
  expect(cap({}, 'us_scholarship')).toBeUndefined();
  expect(cap({}, 'us_scholarship', 2027)).toBe(1_700);
  expect(usa.filing(2027, { incomeTypes: ['business'] }).schedule[3]?.date).toBe('2028-01-18');
});

it('takes a loss on rent off up to a limit, which looks at income after a business loss', () => {
  const total = (answers: object, salary: number, claims: Record<string, number>) =>
    us({
      answers: { incomeTypes: ['salary', 'business', 'rental'], ...answers },
      income: { salary },
      claims,
    }).aggregateIncome;
  expect(total({}, 140_000, { business_expense: 40_000, rental_expense: 25_000 })).toBe(75_000);
  // 25,000 of the 40,000; from 100,000 of income on, half of what is above it less.
  expect(total({ status: 'joint' }, 50_000, { rental_expense: 40_000 })).toBe(25_000);
  expect(total({}, 130_000, { rental_expense: 25_000 })).toBe(120_000);
});

it('gives the least business deduction only for profit that is no tips', () => {
  const estimate = us({
    answers: { incomeTypes: ['business'] },
    income: { other: 30_000 },
    claims: { business_income: 10_000, us_tips: 10_000 },
  });
  expect(estimate.line('us_qbi').value).toBe(0);
  expect(estimate.taxPayable).toBe(2_836);
});

it('takes a business loss off what was earned', () => {
  const estimate = us({
    answers: { status: 'head', children: 1, incomeTypes: ['salary', 'business'] },
    income: { salary: 20_000 },
    claims: { business_expense: 8_000 },
  });
  expect(estimate.taxPayable).toBe(-5_514);
});

it('keeps the IRA of a spouse without a plan at work', () => {
  const tax = (spousePlan: boolean) =>
    us({
      answers: { status: 'joint', workPlan: true, spousePlan },
      income: { salary: 100_000, spouse: 60_000 },
      claims: { us_ira: 7_500 },
    }).taxPayable;
  expect(tax(true)).toBe(17_540);
  expect(tax(false)).toBe(15_890);
});

it('ends the IRA deduction of someone filing separately whose spouse has a plan', () => {
  const tax = (spousePlan: boolean) =>
    us({
      answers: { status: 'separate', workPlan: false, spousePlan },
      income: { salary: 90_000 },
      claims: { us_ira: 7_500 },
    }).taxPayable;
  expect(tax(true)).toBe(10_976);
  expect(tax(false)).toBe(9_326);
});

it('offers someone filing separately nothing that takes a joint return', () => {
  const lines = us({
    answers: { status: 'separate', inCare: 1, students: 1 },
    income: { salary: 60_000 },
  }).lines.map(({ line }) => line.key);
  for (const key of ['overtime', 'tips', 'student_loan', 'child_care', 'college', 'learning'])
    expect(lines).not.toContain(`us_${key}`);
});

it('adds one’s own deferral to what a solo 401(k) takes', () => {
  const solo = (age: string, claims: Record<string, number>) =>
    us({
      answers: { incomeTypes: ['business'], age },
      claims: { business_income: 80_000, ...claims },
    });
  // A fifth of 74,348, and 24,500.
  expect(solo('25to49', { us_solo_401k: 35_000 }).line('us_solo_401k')).toMatchObject({
    allowed: 35_000,
    cap: 39_369.6,
  });
  expect(solo('50to54', {}).line('us_solo_401k').cap).toBe(47_369.6);
  expect(solo('25to49', { us_se_pension: 20_000 }).line('us_se_pension').allowed).toBe(14_869.6);
  expect(solo('25to49', { us_se_pension: 14_869.6 }).line('us_solo_401k').cap).toBe(24_500);
});

it('counts donated goods up to half of income, with the cash gifts', () => {
  const estimate = us({
    income: { salary: 200_000 },
    claims: { us_charity: 100_000, us_goods: 80_000 },
  });
  expect(estimate.line('us_goods').allowed).toBe(0);
  expect(estimate.taxPayable).toBe(16_932);
});

it('counts the tips of one’s own business up to its profit', () => {
  const tips = (salary: number) =>
    us({
      answers: { incomeTypes: ['salary', 'business'] },
      income: { salary },
      claims: { business_income: 30_000, business_expense: 20_000, us_tips: 15_000 },
    }).line('us_tips').allowed;
  expect(tips(0)).toBe(9_293);
  expect(tips(30_000)).toBe(15_000);
});

it('pays no college credit out to a student under 24', () => {
  const paid = (under24: boolean) =>
    us({
      answers: { age: 'under25', students: 1, under24 },
      income: { salary: 15_000 },
      claims: { us_college: 4_000 },
    }).taxPayable;
  expect(paid(true)).toBe(0);
  expect(paid(false)).toBe(-1_000);
});

it('leaves tips of a business, deducted by themselves, out of the business deduction', () => {
  const estimate = us({
    answers: { incomeTypes: ['business'] },
    income: { other: 30_000 },
    claims: { business_income: 30_000, us_tips: 10_000 },
  });
  expect(estimate.taxPayable).toBe(7_378);
});

it('asks someone married who files separately nothing about day care or college', () => {
  const rules = usa.rules(2026, { status: 'separate', inCare: 1, students: 1 });
  const keys = rules?.lines.map(({ key }) => key);
  expect(keys).not.toContain('us_child_care');
  expect(keys).not.toContain('us_college');
});
