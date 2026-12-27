import { norway } from '~/features/taxRelief/countries/norway';

import { taxExample } from '../../helpers/taxExample';

/** Tax for 2026: every case is what the tax agency's own calculator gives (27 December 2026). */
const no = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(norway, year, example);

it('adds bracket tax and national insurance to tax on general income', () => {
  const estimate = no({ income: { salary: 650_000 } });
  expect(estimate).toMatchObject({ chargeableIncome: 439_760, tax: 96_747, taxPayable: 160_982 });
  expect(estimate.extras).toEqual([
    { key: 'no_bracket', amount: 14_835 },
    { key: 'no_insurance', amount: 49_400 },
  ]);
});

it('counts dues, travel above its floor, interest and gifts', () => {
  const estimate = no({
    income: { salary: 650_000 },
    claims: {
      no_union: 12_000,
      // 230 days of 80 km at 1.90.
      no_travel: 34_960,
      no_interest: 80_000,
      no_donations: 5_000,
    },
  });
  expect(estimate.line('no_union').allowed).toBe(8_700);
  expect(estimate.line('no_travel').allowed).toBe(22_960);
  expect(estimate.taxPayable).toBe(135_317);
});

it('splits the childcare limit between parents', () => {
  const parent = (salary: number) =>
    no({
      answers: { children: 2, halves: true },
      income: { salary },
      claims: { no_interest: 60_000, no_childcare: 20_000 },
    });
  expect(parent(700_000).line('no_childcare').allowed).toBe(12_500);
  expect(parent(700_000).taxPayable).toBe(161_832);
  expect(parent(450_000).taxPayable).toBe(77_832);
});

it('climbs the bracket tax, and holds insurance to a quarter of low pay', () => {
  expect(no({ income: { salary: 1_600_000 } }).taxPayable).toBe(585_597);
  expect(no({ income: { salary: 120_000 } }).taxPayable).toBe(5_088);
});

it('gives a pensioner the credit and the lower insurance', () => {
  const estimate = no({
    answers: { age: '70plus', statePension: true },
    income: { other: 480_000 },
  });
  expect(estimate.line('no_pension').value).toBeCloseTo(9_232, 0);
  expect(estimate.taxPayable).toBe(87_096);
});

it('charges a business the higher insurance', () => {
  const estimate = no({
    answers: { incomeTypes: ['business'] },
    claims: { business_income: 650_000, business_expense: 150_000 },
  });
  expect(estimate.taxPayable).toBe(147_636);
  expect(norway.filing(2026, { incomeTypes: ['business'] }).dueDate).toBe('2027-05-31');
});

it('counts the trial for the young, and a tenth of BSU', () => {
  const estimate = no({
    answers: { drawn: true },
    income: { salary: 400_000 },
    claims: { no_bsu: 27_500 },
  });
  expect(estimate.line('no_young').allowed).toBe(103_000);
  expect(estimate.taxPayable).toBe(51_572);
});

it('leaves a small state pension free of the bracket tax too', () => {
  const tax = (pension: number, year = 2026) =>
    no({ answers: { age: '70plus', statePension: true }, income: { other: pension } }, year)
      .taxPayable;
  expect(tax(294_200)).toBe(0);
  expect(tax(306_250, 2027)).toBe(0);
});

it('scales the pension credit to the share drawn', () => {
  const estimate = no({
    answers: { statePension: true, drawing: '40' },
    income: { salary: 600_000, other: 120_000 },
  });
  expect(estimate.line('no_pension').value).toBeCloseTo(15_197, 0);
});

it('counts travel to work for someone in business', () => {
  const estimate = no({
    answers: { incomeTypes: ['business'] },
    claims: { business_income: 600_000, no_travel: 50_000 },
  });
  expect(estimate.line('no_travel').allowed).toBe(38_000);
  expect(estimate.taxPayable).toBe(176_076);
});

it('adds the raise on dividends to the year’s total, and has its own words for rent', () => {
  const estimate = no({
    answers: { incomeTypes: ['salary', 'investment'] },
    income: { salary: 500_000 },
    claims: { no_dividends: 100_000 },
  });
  expect(estimate.aggregateIncome).toBe(672_000);
  const rent = norway
    .rules(2026, { incomeTypes: ['rental'] })
    ?.lines.find(({ key }) => key === 'rental_income');
  expect(rent?.copyKey).toBe('no_rental_income');
});

it('adds the year up before it stops at nothing', () => {
  const estimate = no({
    answers: { incomeTypes: ['business', 'investment'] },
    claims: { business_expense: 300_000, no_dividends: 200_000 },
  });
  // 1.72 times the dividend, less the loss.
  expect(estimate).toMatchObject({ aggregateIncome: 44_000, reliefs: 44_000, taxPayable: 0 });
});
