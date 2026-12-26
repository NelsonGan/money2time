import { japan } from '~/features/taxRelief/countries/japan';

import { taxExample } from '../../helpers/taxExample';

/**
 * Income tax for 令和8年分 (2026). A to E equal the formulas of the National Tax
 * Agency's own 2026 workbook, and its sample return is the last case
 * (nta.go.jp tebiki/2026/03/3_01.htm).
 */
const jp = (example: Parameters<typeof taxExample>[2]) => taxExample(japan, 2026, example);

const A = { income: { salary: 4_200_000 }, claims: { jp_social: 620_000 } };

it('A: an employee with only social insurance', () => {
  expect(jp(A)).toMatchObject({ chargeableIncome: 1_260_000, tax: 63_000, taxPayable: 64_323 });
});

it('B: iDeCo, life insurance, medical costs and furusato gifts', () => {
  const estimate = jp({
    ...A,
    claims: {
      ...A.claims,
      jp_ideco: 276_000,
      jp_life: 60_000,
      jp_medical: 180_000,
      jp_donations: 50_000,
    },
  });
  expect(estimate.line('jp_life').value).toBe(35_000);
  expect(estimate.line('jp_medical').value).toBe(80_000);
  expect(estimate.line('jp_donations').value).toBe(48_000);
  expect(estimate).toMatchObject({ chargeableIncome: 821_000, taxPayable: 41_912 });
});

it('C: a family with a working spouse and student, and a home loan', () => {
  const estimate = jp({
    answers: {
      marital: 'married',
      spousePay: 1_500_000,
      under16: 1,
      teens: 1,
      studentPay: 1_700_000,
      homeLoan: 'since2022',
      loanLimit: 45_000_000,
    },
    income: { salary: 7_000_000 },
    claims: {
      jp_social: 1_050_000,
      jp_life: 130_000,
      jp_earthquake: 40_000,
      jp_home_loan: 15_000_000,
    },
  });
  expect(estimate.line('jp_life').value).toBe(60_000);
  expect(estimate.line('jp_spouse').allowed).toBe(380_000);
  expect(estimate.line('jp_relatives').allowed).toBe(790_000);
  expect(estimate).toMatchObject({
    chargeableIncome: 2_210_000,
    tax: 123_500,
    rebates: 105_000,
    taxPayable: 18_888,
  });
});

it('D: high pay with a child, where the spouse amount shrinks', () => {
  const estimate = jp({
    answers: { marital: 'married', under16: 1 },
    income: { salary: 12_000_000 },
    claims: { jp_social: 1_600_000, jp_donations: 150_000 },
  });
  expect(estimate.line('jp_spouse').allowed).toBe(130_000);
  expect(estimate.line('jp_basic').allowed).toBe(620_000);
  expect(estimate).toMatchObject({ chargeableIncome: 7_402_000, taxPayable: 1_088_855 });
});

it('E: low pay', () => {
  expect(jp({ income: { salary: 1_900_000 }, claims: { jp_social: 100_000 } })).toMatchObject({
    chargeableIncome: 20_000,
    taxPayable: 1_021,
  });
});

it('F: a freelancer on a blue return', () => {
  expect(
    jp({
      answers: { incomeTypes: ['business'], blue: 'full', pension: 'selfEmployed' },
      income: { withheld: 306_300 },
      claims: {
        business_income: 6_000_000,
        business_expense: 1_800_000,
        jp_social: 780_000,
        jp_mutual_aid: 360_000,
      },
    }),
  ).toMatchObject({ chargeableIncome: 1_370_000, taxPayable: 69_938, balance: -236_362 });
});

it('counts medical costs above ¥100,000 or 5% of income, or medicines above ¥12,000, not both', () => {
  const low = jp({
    income: { salary: 1_900_000 },
    claims: { jp_medical: 100_000, jp_self_medication: 50_000 },
  });
  expect(low.line('jp_medical').value).toBe(100_000 - 58_000);
  expect(low.line('jp_self_medication').value).toBe(38_000);
  const alone = jp({ income: { salary: 1_900_000 }, claims: { jp_medical: 100_000 } });
  expect(low.taxPayable).toBe(alone.taxPayable);
});

it('files from 1 January for a refund, by 15 March', () => {
  expect(japan.filing(2026, {})).toMatchObject({ form: '確定申告書', dueDate: '2027-03-15' });
  expect(japan.filingOpens(2026)).toBe('2027-01-01');
});
