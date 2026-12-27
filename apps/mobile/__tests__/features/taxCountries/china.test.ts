import { china } from '~/features/taxRelief/countries/china';

import { taxExample } from '../../helpers/taxExample';

/**
 * Tax for 2026. The mixed case is an official published example, and the
 * scale matches a provincial government's calculator (27 December 2026).
 */
const cn = (example: Parameters<typeof taxExample>[2], year = 2026) =>
  taxExample(china, year, example);

it('takes the basic deduction and contributions off pay', () => {
  const estimate = cn({ income: { salary: 129_600 }, claims: { cn_contributions: 22_680 } });
  expect(estimate).toMatchObject({ chargeableIncome: 46_920, taxPayable: 2_172 });
});

it('counts rent by city, a pension, health cover and a gift', () => {
  const estimate = cn({
    answers: { rent: 'big' },
    income: { salary: 129_600 },
    claims: {
      cn_contributions: 22_680,
      cn_pension: 12_000,
      cn_health_insurance: 2_400,
      cn_donations: 5_000,
    },
  });
  expect(estimate.line('cn_donations').allowed).toBe(4_356);
  expect(estimate.taxPayable).toBe(304.92);
});

it('taxes a year-end bonus the cheaper way', () => {
  const family = {
    answers: { loan: 'full', whole: 1, shared: 1, elders: true },
    income: { salary: 240_000 },
    claims: { cn_contributions: 54_000, cn_bonus: 48_000 },
  };
  const estimate = cn(family);
  expect(estimate).toMatchObject({ chargeableIncome: 42_000, taxPayable: 6_270 });
  expect(estimate.extras).toEqual([{ key: 'cn_bonus', amount: 4_590 }]);
  // One yuan more than 36,000 costs over 2,000 more.
  const bonus = (cn_bonus: number) =>
    cn({ income: { salary: 300_000 }, claims: { cn_contributions: 1, cn_bonus } }).extras[0]
      ?.amount;
  expect(bonus(36_000)).toBe(1_080);
  expect(bonus(36_001)).toBe(3_390.1);
});

it('limits serious illness and a pension on high pay', () => {
  const estimate = cn({
    answers: { elders: true, siblings: 1 },
    income: { salary: 960_000 },
    claims: { cn_contributions: 79_233.12, cn_pension: 15_000, cn_illness: 120_000 },
  });
  expect(estimate.line('cn_illness').allowed).toBe(80_000);
  expect(estimate).toMatchObject({ chargeableIncome: 710_766.88, taxPayable: 162_848.41 });
});

it('settles fees and royalties with pay, and refunds what was withheld', () => {
  const estimate = cn({
    answers: { incomeTypes: ['salary', 'business'], trade: 'fees' },
    // 56% of 5,000 in author's fees and 80% of 20,000 in royalties.
    income: { salary: 144_000, other: 18_800, withheld: 7_608 },
    claims: { business_income: 20_000, cn_contributions: 62_400 },
  });
  expect(estimate).toMatchObject({
    chargeableIncome: 56_400,
    taxPayable: 3_120,
    balance: -4_488,
  });
});

it('waives a small balance on little income', () => {
  const pay = { claims: { cn_contributions: 11_160 } };
  expect(cn({ ...pay, income: { salary: 72_000 } }).taxPayable).toBe(25.2);
  expect(cn({ ...pay, income: { salary: 72_000, withheld: 5 } }).balance).toBe(0);
});

it('halves a sole trader’s tax', () => {
  const estimate = cn({
    answers: { incomeTypes: ['business'], trade: 'trader', whole: 1 },
    claims: {
      business_income: 500_000,
      business_expense: 300_000,
      cn_contributions: 20_000,
      cn_pension: 12_000,
    },
  });
  expect(estimate.taxPayable).toBe(3_450);
  const trader = china.filing(2026, { incomeTypes: ['business'], trade: 'trader' });
  expect(trader.schedule.map(({ date }) => date).at(-1)).toBe('2027-03-31');
  expect(trader.dueDate).toBe('2027-03-31');
});

// Found by an independent review of the law, 27 December 2026.
it('counts a bonus taxed with pay toward the waiver and the limit on gifts', () => {
  expect(
    cn({
      income: { salary: 80_000, withheld: 1_000 },
      claims: { cn_contributions: 14_000, cn_bonus: 60_000 },
    }).taxPayable,
  ).toBe(4_080);
  expect(
    cn({
      income: { salary: 60_000 },
      claims: { cn_contributions: 10_500, cn_bonus: 100_000, cn_donations: 15_000 },
    }).taxPayable,
  ).toBe(4_930);
});

it('takes deductions off a business when they do more there', () => {
  expect(
    cn({
      answers: { incomeTypes: ['salary', 'business'], trade: 'trader', whole: 3 },
      income: { salary: 20_000 },
      claims: { business_income: 200_000, cn_contributions: 1 },
    }).taxPayable,
  ).toBe(3_249.95);
});

it('limits a workplace pension to four percent of three average wages', () => {
  expect(
    cn({
      answers: { elders: true, siblings: 2 },
      income: { salary: 1_200_000 },
      claims: {
        cn_contributions: 79_233.12,
        cn_illness: 120_000,
        cn_pension: 12_000,
        cn_annuity: 48_000,
      },
    }).line('cn_annuity').allowed,
  ).toBe(18_110.88);
});

it('keeps a trader’s prepayments apart from the waiver on pay', () => {
  const estimate = cn({
    answers: { incomeTypes: ['salary', 'business'], trade: 'trader' },
    income: { salary: 110_000, withheld: 100, instalments: 500 },
    claims: { cn_contributions: 15_000, business_income: 20_000 },
  });
  expect(estimate.balance).toBe(0);
});

it('counts the flat amounts for the months they run', () => {
  const tax = (answers: Record<string, unknown>) =>
    cn({ answers, income: { salary: 200_000 }, claims: { cn_contributions: 35_000 } }).taxPayable;
  expect(tax({ rent: 'big', homeOff: 6 })).toBe(7_080);
  expect(tax({ elders: true, elderOff: 11 })).toBe(7_680);
  expect(tax({ whole: 1, childOff: 11 })).toBe(7_780);
  // Months left from an answer no longer given count for nothing.
  expect(tax({ rent: 'none', homeOff: 6 })).toBe(tax({}));
});

it('taxes a home let at 10% and a shop at 20%, after repairs, with nothing else to claim', () => {
  const rent = (answers: Record<string, unknown>, claims = {}) =>
    cn({
      answers: { incomeTypes: ['rental'], ...answers },
      claims: { rental_income: 60_000, ...claims },
    });
  expect(rent({}).taxPayable).toBe(4_800);
  expect(rent({ let: 'shop' }).taxPayable).toBe(9_600);
  expect(rent({}, { cn_repairs: 9_600 }).taxPayable).toBe(4_032);
  expect(rent({}).lines.map(({ line }) => line.key)).toEqual(['rental_income', 'cn_repairs']);
});

it('moves the monthly dates of long holidays', () => {
  const dates = china.filing(2026, { incomeTypes: ['rental'] }).schedule.map(({ date }) => date);
  expect(dates[0]).toBe('2026-02-24');
  expect(dates).toContain('2026-10-26');
  expect(china.filing(2027, { incomeTypes: ['rental'] }).dueDate).toBe('2028-01-17');
});

it('counts a landlord’s parents against fees typed in as other income', () => {
  const tax = (elders: boolean) =>
    cn({
      answers: { incomeTypes: ['rental'], elders },
      income: { other: 80_000 },
    }).taxPayable;
  // 3% of what is above 60,000; a parent takes another 36,000 off.
  expect(tax(false)).toBe(600);
  expect(tax(true)).toBe(0);
});
