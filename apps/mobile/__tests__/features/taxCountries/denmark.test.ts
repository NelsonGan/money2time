import { denmark } from '~/features/taxRelief/countries/denmark';

import { taxExample } from '../../helpers/taxExample';

/** Tax for 2026: every total is what the tax agency's own calculator gives (27 December 2026). */
const dk = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(denmark, year, {
    ...example,
    answers: { townRate: 24.52, ...example.answers },
  });

it('taxes pay for the State, the municipality and AM-bidrag', () => {
  const estimate = dk({ income: { salary: 500_000 } });
  expect(estimate.line('dk_employment').allowed).toBe(63_300);
  expect(estimate.line('dk_job').allowed).toBe(3_100);
  expect(estimate.extras).toContainEqual({ key: 'dk_am', amount: 40_000 });
  expect(estimate).toMatchObject({ chargeableIncome: 393_600, taxPayable: 171_993 });
});

it('takes claims off the municipal base, with relief for interest', () => {
  expect(
    dk({
      answers: { churchRate: 0.74 },
      income: { salary: 500_000 },
      claims: {
        dk_union: 6_000,
        dk_akasse: 6_500,
        dk_commuting: 20_000,
        dk_services: 10_000,
        dk_interest: 30_000,
      },
    }).taxPayable,
  ).toBe(153_792);
});

it('counts each parent’s interest, with the green cheque for children', () => {
  const parent = (salary: number, children = 0) =>
    dk({ answers: { children }, income: { salary }, claims: { dk_interest: 35_000 } }).taxPayable;
  expect(parent(520_000)).toBe(168_933);
  expect(parent(400_000)).toBe(122_020);
  // 120 for the child: the other parent has the other half.
  expect(parent(400_000, 1)).toBe(121_900);
});

it('adds the middle and top taxes, under the ceiling', () => {
  expect(
    dk({ answers: { townRate: 26.3, churchRate: 1.02 }, income: { salary: 1_200_000 } }).taxPayable,
  ).toBe(544_213);
});

it('leaves low pay little tax', () => {
  expect(dk({ income: { salary: 90_000 } }).taxPayable).toBe(14_870);
});

it('taxes a business, a let home and dividends', () => {
  expect(
    dk({
      answers: { incomeTypes: ['business'] },
      claims: { business_income: 500_000, business_expense: 100_000 },
    }).taxPayable,
  ).toBe(133_402);
  expect(
    dk({
      answers: { incomeTypes: ['salary', 'rental'] },
      income: { salary: 400_000 },
      claims: { rental_income: 55_100 },
    }).taxPayable,
  ).toBe(137_785);
  expect(
    dk({
      answers: { incomeTypes: ['salary', 'investment'] },
      income: { salary: 400_000 },
      claims: { dk_dividends: 100_000 },
    }).taxPayable,
  ).toBe(163_492);
});

it('taxes a property let as a business, and takes its loss off other income', () => {
  const landlord = (rent: number, costs: number) =>
    dk({
      answers: { incomeTypes: ['salary', 'rental'], letting: 'other' },
      income: { salary: 500_000 },
      claims: { rental_income: rent, rental_expense: costs },
    });
  const am = (estimate: ReturnType<typeof dk>) =>
    estimate.extras.find(({ key }) => key === 'dk_am')?.amount;
  expect(am(landlord(80_000, 30_000))).toBe(44_000);
  expect(am(landlord(20_000, 50_000))).toBe(40_000);
  expect(landlord(20_000, 50_000).taxPayable).toBeLessThan(landlord(0, 0).taxPayable);
  expect(denmark.filing(2026, { incomeTypes: ['business'] }).schedule).toHaveLength(10);
});

it('keeps the May deadline for letting your own home, and gives July to a property', () => {
  const filing = (letting: string) => denmark.filing(2026, { incomeTypes: ['rental'], letting });
  // 1 May 2027 is a Saturday.
  expect(filing('platform')).toMatchObject({ dueDate: '2027-05-03', schedule: [] });
  expect(filing('other').dueDate).toBe('2027-07-01');
});

it('pays the green cheque out to a pensioner without tax', () => {
  expect(dk({ answers: { pensioner: true }, income: { other: 50_000 } }).taxPayable).toBe(-1_155);
});

it('looks at benefits too for the extra commuting deduction', () => {
  const extra = (other: number) =>
    dk({ income: { salary: 280_000, other }, claims: { dk_commuting: 8_000 } }).line(
      'dk_commute_extra',
    ).allowed;
  expect(extra(0)).toBeGreaterThan(0);
  expect(extra(120_000)).toBe(0);
});

// Every claim checked against the law once more, 27 December 2026.
it('looks at pay and benefits for the extra commuting deduction, not at pensions or interest', () => {
  const extra = (answers: object, income: object, claims = {}) =>
    dk({
      answers: { townRate: 24.52, ...answers },
      income: { salary: 300_000, ...income },
      claims: { dk_commuting: 20_000, ...claims },
    });
  const investor = extra({ incomeTypes: ['salary', 'investment'] }, {}, { dk_savings: 60_000 });
  expect(investor.line('dk_commute_extra').allowed).toBe(12_800);
  const pensioner = extra({ pensioner: true }, { other: 100_000 });
  expect(pensioner.line('dk_commute_extra').allowed).toBe(12_800);
  expect(pensioner.taxPayable).toBe(122_578);
  // Unemployment benefit does count.
  expect(extra({}, { other: 100_000 }).line('dk_commute_extra').allowed).toBe(0);
});

it('gives a business its union dues in full, and no costs of a job', () => {
  const estimate = dk({
    answers: { townRate: 24.52, incomeTypes: ['business'] },
    claims: { business_income: 400_000, dk_union: 10_000 },
  });
  expect(estimate.taxPayable).toBe(130_950);
  expect(estimate.lines.some(({ line }) => line.key === 'dk_work_costs')).toBe(false);
});
