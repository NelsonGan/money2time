import { ireland } from '~/features/taxRelief/countries/ireland';

import { taxExample } from '../../helpers/taxExample';

/**
 * Income tax and USC for 2026. The recipe matches all 52 rows of the
 * Department of Finance's 2026 tables (the first and third cases are among
 * them); the others follow it by hand.
 */
const ie = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(ireland, year, example);
const incomeTax = (estimate: ReturnType<typeof ie>) => estimate.tax - estimate.rebates;
const extra = (estimate: ReturnType<typeof ie>, key: string) =>
  estimate.extras.find((one) => one.key === key)?.amount ?? 0;

it('taxes a single employee', () => {
  const estimate = ie({ income: { salary: 45_000 } });
  expect(incomeTax(estimate)).toBe(5_200);
  expect(extra(estimate, 'ie_usc')).toBeCloseTo(882.82, 2);
});

it('gives rent, health costs, an AVC and home working', () => {
  const estimate = ie({
    income: { salary: 45_000 },
    claims: { ie_rent: 12_000, ie_health: 1_000, ie_pension: 2_000, ie_remote: 657.53 },
  });
  expect(estimate.line('ie_rent')).toMatchObject({ allowed: 5_000, value: 1_000 });
  expect(incomeTax(estimate)).toBeCloseTo(3_360.55, 1);
  expect(extra(estimate, 'ie_usc')).toBeCloseTo(882.82, 2);
});

it('gives a couple the wider band or the home carer credit, whichever is better', () => {
  const family = { answers: { status: 'joint', homeCarer: true }, income: { salary: 55_000 } };
  const plain = ie(family);
  expect(incomeTax(plain)).toBe(3_450);
  expect(extra(plain, 'ie_usc')).toBeCloseTo(1_182.82, 2);
  expect(incomeTax(ie({ ...family, claims: { ie_mortgage: 4_000, ie_health: 800 } }))).toBe(2_890);
});

it('limits a pension payment by age and earnings', () => {
  const estimate = ie({
    answers: { age: '40s' },
    income: { salary: 150_000 },
    claims: { ie_pension: 35_000 },
  });
  expect(estimate.line('ie_pension').allowed).toBe(28_750);
  expect(incomeTax(estimate)).toBe(35_700);
  expect(extra(estimate, 'ie_usc')).toBeCloseTo(8_030.62, 2);
});

it('never pays a credit out', () => {
  const estimate = ie({ income: { salary: 22_000 }, claims: { ie_rent: 9_000 } });
  expect(incomeTax(estimate)).toBe(0);
  expect(estimate.taxSaved).toBe(400);
  expect(extra(estimate, 'ie_usc')).toBeCloseTo(259.82, 2);
});

it('adds PRSI on rent, and the landlord relief', () => {
  const estimate = ie({
    answers: { incomeTypes: ['salary', 'rental'], landlord: true },
    income: { salary: 40_000 },
    claims: { rental_income: 15_000, rental_expense: 3_000 },
  });
  expect(incomeTax(estimate)).toBe(7_000);
  expect(extra(estimate, 'ie_usc')).toBeCloseTo(1_092.82, 2);
  // An employee's other income is class K: 4.2375% with no least amount.
  expect(extra(estimate, 'ie_prsi')).toBe(508.5);
});

it('takes 2,350 off tuition once, and widens rent in 2027 as the mortgage credit ends', () => {
  const tuition = ie({
    answers: { courses: 2 },
    income: { salary: 60_000 },
    claims: { ie_tuition: 20_000 },
  });
  expect(tuition.line('ie_tuition')).toMatchObject({ allowed: 11_650, value: 2_330 });
  const next = ie({ income: { salary: 45_000 }, claims: { ie_rent: 12_000 } }, 2027);
  expect(next.line('ie_rent').value).toBe(1_150);
  expect(next.lines.some(({ line }) => line.key === 'ie_mortgage')).toBe(false);
});

it('exempts a small income from 65', () => {
  const retired = { answers: { age: '65to69' }, income: { salary: 18_000 } };
  expect(incomeTax(ie(retired))).toBe(0);
  // 40% of the 1,000 above the limit is more than the ordinary tax after credits.
  expect(incomeTax(ie({ ...retired, income: { other: 19_000 } }))).toBe(400);
});

it('lets an employee claim for four years, and Form 11 be filed by 31 October', () => {
  expect(ireland.filing(2026, {}).dueDate).toBe('2030-12-31');
  expect(ireland.filing(2026, { incomeTypes: ['business'] })).toMatchObject({
    form: 'Form 11',
    dueDate: '2027-10-31',
  });
});

it('gives a widowed parent more in the first years', () => {
  const credits = (bereaved: string, singleParent = true) =>
    ie({ answers: { status: 'widowed', singleParent, bereaved }, income: { salary: 60_000 } })
      .rebates;
  const later = credits('longer');
  expect(credits('one') - later).toBe(3_600);
  expect(credits('five') - later).toBe(1_800);
  // The year itself keeps a couple's credit instead of a single parent's.
  expect(credits('same') - later).toBe(2_000 - 1_900);
});

it('asks for the year’s own tax by 31 October', () => {
  // A Saturday, and still the last day.
  const { schedule } = ireland.filing(2026, { incomeTypes: ['business'] });
  expect(schedule.map(({ date }) => date)).toEqual(['2026-10-31']);
  expect(ireland.filing(2026, {}).schedule).toEqual([]);
});

it('takes what a trading loss leaves off the spouse’s income (s. 381)', () => {
  const couple = (salary: number, spouse: number, business_expense: number) =>
    ie({
      answers: { status: 'joint', incomeTypes: ['salary', 'business'] },
      income: { salary, spouse },
      claims: { business_expense },
    }).taxPayable;
  expect(couple(0, 60_000, 20_000)).toBeCloseTo(3_332.82, 2);
  expect(couple(15_000, 60_000, 25_000)).toBeCloseTo(3_452.64, 2);
});

it('takes a trading loss off pay for income tax', () => {
  const estimate = ie({
    answers: { incomeTypes: ['salary', 'business'] },
    income: { salary: 60_000 },
    claims: { business_income: 4_000, business_expense: 14_000 },
  });
  expect(estimate.chargeableIncome).toBe(50_000);
});

it('charges an employee’s rent PRSI without the least amount', () => {
  const estimate = ie({
    answers: { incomeTypes: ['salary', 'rental'], landlord: true },
    income: { salary: 40_000 },
    claims: { rental_income: 12_000 },
  });
  expect(estimate.extras).toContainEqual({ key: 'ie_prsi', amount: 508.5 });
  expect(estimate.taxPayable).toBeCloseTo(8_601.32, 1);
});

it('keeps the State pension free of USC and PRSI, with the employee credit', () => {
  const estimate = ie({ answers: { age: '65to69', welfare: 15_000 }, income: { salary: 10_000 } });
  // 25,000 at 20%, less 2,000, 2,000 and 245, as 10,000 alone bears no USC.
  expect(estimate.taxPayable).toBe(755);
});

it('counts the tax a company held back from a dividend', () => {
  const estimate = ie(
    {
      answers: { incomeTypes: ['salary', 'rental', 'investment'] },
      income: { salary: 55_000 },
      claims: { rental_income: 6_000, ie_dividends: 4_000 },
    },
    2027,
  );
  const without = ie(
    {
      answers: { incomeTypes: ['salary', 'rental'] },
      income: { salary: 55_000, other: 4_000 },
      claims: { rental_income: 6_000 },
    },
    2027,
  );
  expect(without.taxPayable - estimate.taxPayable).toBe(1_000);
});

it('leaves less of part-time fees out', () => {
  const credit = (partTime: boolean) =>
    ie({
      answers: { courses: 1, partTime },
      income: { salary: 40_000 },
      claims: { ie_tuition: 3_000 },
    }).line('ie_tuition').value;
  expect(credit(false)).toBe(130);
  expect(credit(true)).toBe(365);
});

it('taxes two State pensions with a credit each and no USC', () => {
  const estimate = ie({
    answers: {
      status: 'joint',
      age: '70plus',
      welfare: 15_700,
      spouseWelfare: 15_700,
      spouseCard: true,
    },
    income: { salary: 22_000 },
  });
  expect(estimate.taxPayable).toBeCloseTo(2_449.82, 1);
});

it('leaves a little beside pay on the PAYE return', () => {
  const answers = { incomeTypes: ['salary', 'investment'] };
  expect(ireland.filing(2026, { ...answers, sideIncome: false }).form).toBe(
    'PAYE Income Tax Return',
  );
  expect(ireland.filing(2026, { ...answers, sideIncome: true }).form).toBe('Form 11');
});

it('gives one blind credit to a single person, two to a couple', () => {
  const single = ie({ answers: { blind: 2 }, income: { salary: 60_000 } });
  expect(single.taxPayable).toBe(10_582.82);
  expect(ie({ answers: { status: 'joint', blind: 2 } }).line('ie_blind').allowed).toBe(3_900);
});

it('counts the children on a health policy the employer pays', () => {
  const estimate = ie({
    answers: { status: 'joint', insuredChildren: 2 },
    income: { salary: 60_000, spouse: 40_000 },
    claims: { ie_employer_insurance: 3_500 },
  });
  expect(estimate.line('ie_employer_insurance')).toMatchObject({ allowed: 3_000, value: 600 });
});

it('counts a State pension as income for the limit on income protection', () => {
  const estimate = ie({
    answers: { welfare: 15_000 },
    income: { salary: 20_000 },
    claims: { ie_income_protection: 3_000 },
  });
  expect(estimate.line('ie_income_protection')).toMatchObject({ allowed: 3_000, cap: 3_500 });
  expect(estimate.aggregateIncome).toBe(35_000);
});

it('takes a couple’s nursing home costs off both incomes, whoever earns more', () => {
  const couple = (salary: number, spouse: number, ie_nursing_home: number) =>
    ie({
      answers: { status: 'joint' },
      income: { salary, spouse },
      claims: { ie_nursing_home },
    }).taxPayable;
  expect(couple(20_000, 60_000, 40_000)).toBeCloseTo(1_552.64, 2);
  expect(couple(60_000, 20_000, 40_000)).toBeCloseTo(1_552.64, 2);
  expect(couple(0, 70_000, 12_000)).toBeCloseTo(8_232.82, 2);
});
