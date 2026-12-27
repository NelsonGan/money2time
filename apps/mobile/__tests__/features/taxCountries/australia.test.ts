import { australia } from '~/features/taxRelief/countries/australia';

import { taxExample } from '../../helpers/taxExample';

/**
 * Income tax for 2026-27 and 2027-28. The first case and the 2027-28 figures
 * match the Treasury's tax cut tables; the levy and the seniors offset the
 * ATO's own examples (27 December 2026).
 */
const au = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(australia, year, example);

it('takes the $1,000 standard deduction off pay', () => {
  const estimate = au({ income: { salary: 74_100 } });
  expect(estimate).toMatchObject({ chargeableIncome: 73_100, tax: 12_450, taxPayable: 13_912 });
  expect(estimate.extras).toEqual([{ key: 'au_medicare', amount: 1_462 }]);
  expect(au({ income: { salary: 74_100 } }, 2027).taxPayable).toBe(13_394);
});

it('counts work costs only once they pass it, and the rest on top', () => {
  const estimate = au({
    income: { salary: 74_100 },
    claims: {
      au_home: 500,
      au_tools: 333,
      au_union: 600,
      au_donations: 300,
      au_tax_agent: 200,
      au_super: 2_000,
    },
  });
  expect(estimate.line('au_standard').allowed).toBe(167);
  expect(estimate).toMatchObject({ chargeableIncome: 70_000, taxPayable: 12_920 });
  expect(au({ income: { salary: 74_100 }, claims: { au_tools: 1_600 } }).chargeableIncome).toBe(
    72_500,
  );
});

it('lowers the levy for a family', () => {
  const estimate = au({
    answers: { partner: true, partnerIncome: 9_000, children: 2 },
    income: { salary: 50_000 },
  });
  expect(estimate.line('au_low_income').value).toBe(265);
  expect(estimate.taxPayable).toBe(4_983.6);
});

it('adds the surcharge without hospital cover, and caps super beside the employer’s 12%', () => {
  const estimate = au({
    answers: { uncovered: 12 },
    income: { salary: 200_000 },
    claims: { au_super: 10_000 },
  });
  expect(estimate.line('au_super').allowed).toBe(8_500);
  expect(estimate.extras).toContainEqual({ key: 'au_surcharge', amount: 2_857.5 });
  expect(estimate.taxPayable).toBe(58_262.5);
});

it('gives low earners the offsets', () => {
  expect(au({ income: { salary: 30_000 } }).taxPayable).toBe(1_018.9);
  expect(au({ income: { salary: 30_000 } }, 2027).taxPayable).toBe(660.9);
});

it('adds a business and a rental loss to pay', () => {
  const example = {
    answers: { incomeTypes: ['salary', 'business', 'rental'] },
    income: { salary: 60_000 },
    claims: {
      business_income: 26_000,
      business_expense: 6_000,
      rental_income: 15_000,
      rental_expense: 20_000,
    },
  };
  const estimate = au(example);
  expect(estimate.line('au_small_business').value).toBe(550.05);
  expect(estimate.taxPayable).toBe(13_649.95);
  // From 2027-28, a loss on a home bought after 12 May 2026 waits for rent.
  const answers = { ...example.answers, newRental: true };
  expect(au({ ...example, answers }, 2026).chargeableIncome).toBe(74_000);
  expect(au({ ...example, answers }, 2027).chargeableIncome).toBe(79_000);
});

it('gives a senior the offset instead of the levy', () => {
  const estimate = au({ answers: { age: '67to69' }, income: { other: 40_000 } });
  expect(estimate.line('au_senior').value).toBe(1_735);
  expect(estimate.taxPayable).toBe(960);
});

it('collects a study loan, never more than is left of it', () => {
  // The ATO's example has repayment income of $86,380.
  const loan = (studyLoan: number) =>
    au({ answers: { studyLoan }, income: { salary: 87_380 } }).extras.find(
      ({ key }) => key === 'au_study_loan',
    )?.amount;
  expect(loan(20_000)).toBe(2_527.8);
  expect(loan(1_000)).toBe(1_000);
});

it('pays out franking credits and the health rebate', () => {
  const estimate = au({
    income: { other: 15_000, withheld: 0 },
    claims: { au_franking: 1_500, au_private_health: 1_000 },
  });
  expect(estimate.taxPayable).toBe(-1_741.18);
});

// Found by an independent review of the law, 27 December 2026.
it('uses the seniors’ family limit for the levy when either partner is a senior', () => {
  // The ATO's own example: 68 with $49,700, a partner with $21,700.
  const estimate = au({
    answers: { age: '67to69', partner: true, partnerIncome: 21_700, partnerSenior: true },
    income: { other: 49_700 },
  });
  expect(estimate.extras).toEqual([{ key: 'au_medicare', amount: 92.9 }]);
  expect(estimate.line('au_senior').value).toBeGreaterThan(0);
});

it('ends the higher health rebate by age in April 2027, but for pensioners', () => {
  const rebate = (pension: string, year: number) =>
    au(
      {
        answers: { age: '70plus', pension },
        income: { other: 60_000 },
        claims: { au_private_health: 4_000 },
      },
      year,
    ).line('au_private_health').value;
  expect(rebate('qualify', 2027)).toBe(964.72);
  expect(rebate('paid', 2027)).toBe(1_286.32);
  expect(rebate('qualify', 2026)).toBe(1_205.92);
});

it('never gives a business more offset than its share of taxable income', () => {
  expect(
    au({
      answers: { incomeTypes: ['business'] },
      claims: { business_income: 50_000, au_super: 15_000 },
    }).taxPayable,
  ).toBe(2_115.7);
});

it('gives 15% for benefits, whatever the lowest band is', () => {
  expect(
    au({ income: { salary: 30_000, other: 25_000 }, claims: { au_benefits: 25_000 } }, 2027)
      .taxPayable,
  ).toBe(4_242);
});

it('counts political gifts to parties and to independents apart', () => {
  expect(
    au({ income: { salary: 100_000 }, claims: { au_union: 600, au_political: 3_000 } }).taxPayable,
  ).toBe(21_048);
});

it('adds back only a rental loss that came off income', () => {
  const estimate = au(
    {
      answers: { incomeTypes: ['salary', 'rental'], newRental: true, studyLoan: 30_000 },
      income: { salary: 80_000 },
      claims: { rental_income: 20_000, rental_expense: 40_000 },
    },
    2027,
  );
  expect(estimate.extras?.find(({ key }) => key === 'au_study_loan')?.amount).toBeCloseTo(
    1_420.8,
    2,
  );
});
