import { taiwan } from '~/features/taxRelief/countries/taiwan';

import { taxExample } from '../../helpers/taxExample';

/**
 * Income tax for 115年度 (2026). The same steps with 2025 figures gave the
 * Ministry of Finance calculator's result in 21 of 21 joint cases; it has no
 * 2026 figures yet.
 */
const tw = (example: Parameters<typeof taxExample>[2]) => taxExample(taiwan, 2026, example);

it('taxes a salary after the salary deduction, exemption and standard deduction', () => {
  expect(tw({ income: { salary: 600_000 } })).toMatchObject({
    chargeableIncome: 136_000,
    taxPayable: 6_800,
  });
  expect(tw({ income: { salary: 480_000 } }).taxPayable).toBe(800);
  expect(tw({ income: { salary: 464_000 } }).taxPayable).toBe(0);
});

it('itemises when that is more than the standard deduction, with rent on top', () => {
  const estimate = tw({
    answers: { rents: true },
    income: { salary: 600_000 },
    claims: {
      tw_social: 22_000,
      tw_insurance: 30_000,
      tw_medical: 60_000,
      tw_charity: 50_000,
      tw_rent: 60_000,
    },
  });
  expect(estimate.line('tw_insurance').allowed).toBe(24_000);
  expect(estimate.line('tw_standard').allowed).toBe(0);
  expect(estimate).toMatchObject({ chargeableIncome: 56_000, taxPayable: 2_800 });
});

it('gives a household its children, a parent in care, and the basic living difference', () => {
  expect(
    tw({
      answers: { married: true, preschool: 1, minors: 1, others: 1, over70: 1, inCare: 1 },
      income: { salary: 1_300_000, spouse: 900_000 },
    }),
  ).toMatchObject({ chargeableIncome: 487_500, taxPayable: 24_375 });
  const oneEarner = tw({
    answers: { married: true, minors: 2 },
    income: { salary: 1_400_000 },
    claims: { tw_medical: 346_000 },
  });
  expect(oneEarner.line('tw_living').allowed).toBe(29_000);
  expect(oneEarner).toMatchObject({ chargeableIncome: 293_000, taxPayable: 14_650 });
});

it('taxes a high earner’s dividends apart and refuses the rent', () => {
  const estimate = tw({
    answers: { incomeTypes: ['salary', 'investment'], rents: true },
    income: { salary: 6_000_000 },
    claims: { tw_interest: 300_000, tw_dividends: 1_500_000, tw_rent: 180_000 },
  });
  expect(estimate).toMatchObject({ tax: 1_277_300, taxPayable: 1_697_300 });
  expect(estimate.extras).toEqual([{ key: 'tw_dividends', amount: 420_000 }]);
});

it('stops the rent deduction at the 20% rate', () => {
  const answers = { rents: true };
  const claims = { tw_rent: 180_000 };
  expect(tw({ answers, claims, income: { salary: 2_024_000 } }).taxPayable).toBe(122_900);
  expect(tw({ answers, claims, income: { salary: 2_025_000 } }).taxPayable).toBe(159_100);
});

it('uses cost rates for freelance work and rent received', () => {
  expect(
    tw({
      answers: { incomeTypes: ['business', 'rental', 'investment'] },
      income: { other: 35_000 },
      claims: { business_income: 900_000, rental_income: 240_000, tw_interest: 20_000 },
    }),
  ).toMatchObject({ chargeableIncome: 654_800, taxPayable: 35_876 });
});

it('lets a couple’s two salaries be taxed apart', () => {
  const answers = { married: true };
  const couple = tw({ answers, income: { salary: 2_000_000, spouse: 2_000_000 } });
  // Joint: 3,546,000 less 202,000, 272,000 at up to 30%; apart: one salary of 1,672,000 alone.
  expect(couple.tax).toBe(
    Math.floor(1_672_000 * 0.2 - 153_100) + Math.floor(1_400_000 * 0.2 - 153_100),
  );
});

it('limits gifts by the income on the scale, without dividends taxed apart', () => {
  const estimate = tw({
    answers: { incomeTypes: ['salary', 'investment'] },
    income: { salary: 6_500_000 },
    claims: { tw_dividends: 2_000_000, tw_charity: 1_500_000 },
  });
  expect(estimate.taxPayable).toBe(1_605_120);
});

it('gives a couple of 70 their own exemption when one income is taxed apart', () => {
  const estimate = tw({
    answers: { married: true, seniors: '2', inCare: 1 },
    income: { salary: 1_750_000, spouse: 1_750_000 },
  });
  expect(estimate.taxPayable).toBe(189_520);
});

it('shows no rent once an income is taxed at 20%', () => {
  const rent = (salary: number) =>
    tw({ answers: { rents: true }, income: { salary }, claims: { tw_rent: 180_000 } }).line(
      'tw_rent',
    ).allowed;
  expect(rent(1_200_000)).toBe(180_000);
  expect(rent(2_025_000)).toBe(0);
});

it('taxes the one of 70 apart when that is the only one', () => {
  const tax = (inCare: number) =>
    tw({
      answers: { married: true, seniors: '1', inCare },
      income: { salary: 1_750_000, spouse: 1_750_000 },
    }).taxPayable;
  expect(tax(0)).toBe(217_180);
  expect(tax(1)).toBe(195_580);
});

// Every claim checked against the law once more, 27 December 2026.
it('limits gifts by the income without dividends, on the line as in the sum', () => {
  const estimate = tw({
    answers: { incomeTypes: ['salary', 'investment'] },
    income: { salary: 6_500_000 },
    claims: { tw_dividends: 2_000_000, tw_charity: 1_500_000 },
  });
  expect(estimate.line('tw_charity').allowed).toBe(1_254_600);
  expect(estimate.taxPayable).toBe(1_605_120);
});

it('gives nobody a deduction for more people than there are', () => {
  const tax = (inCare: number) =>
    tw({ answers: { inCare }, income: { salary: 900_000 } }).taxPayable;
  expect(tax(1)).toBe(12_800);
  expect(tax(2)).toBe(12_800);
});
