import {
  answersWithPay,
  claimsOf,
  claimToFill,
  EMPTY_INCOME,
  estimateTax,
  type TaxIncomeFigures,
  taxSavingFor,
} from '~/features/taxRelief/lib/estimate';
import { overviewEntries } from '~/features/taxRelief/lib/overview';
import { isCalendarYear, shiftDay, taxPeriod } from '~/features/taxRelief/lib/period';
import { askedQuestions, readAnswers } from '~/features/taxRelief/lib/questions';
import type { TaxLine, TaxYearRules } from '~/features/taxRelief/lib/rules';
import {
  auto,
  donation,
  expense,
  floorTo,
  incomeLines,
  statement,
  throughBands,
} from '~/features/taxRelief/lib/standard';

/** A made-up country: 10% to 20,000, 30% above, 500 off for everyone. */
const country = (lines: TaxLine[], extra: Partial<TaxYearRules> = {}): TaxYearRules => {
  const all = [...incomeLines(['salary', 'business', 'rental']), ...lines];
  const reliefs = all.filter((line) => ['auto', 'statement', 'expense'].includes(line.kind));
  return {
    country: 'XX',
    year: 2026,
    currency: 'EUR',
    status: 'enacted',
    bands: [],
    lines: all,
    groups: [],
    form: 'X',
    donationShare: 1,
    rebate: { threshold: 0, amount: 0, spouseLines: [] },
    joint: false,
    compute: (c) => {
      const off = (effect: 'income' | 'tax') =>
        reliefs
          .filter((line) => (line.effect ?? 'income') === effect)
          .reduce((total, line) => total + c.value(line.key), 0);
      const deductions = off('income');
      const chargeable = Math.max(0, c.total - deductions);
      const tax = throughBands(chargeable, [
        [20_000, 0.1],
        [Infinity, 0.3],
      ]);
      const credits = Math.min(tax, 500 + off('tax'));
      return { chargeable, tax, credits, payable: tax - credits };
    },
    ...extra,
  };
};
const income = (patch: Partial<TaxIncomeFigures>): TaxIncomeFigures => ({
  ...EMPTY_INCOME,
  ...patch,
});
const lineOf = (rules: TaxYearRules, claims: [string, number][], salary = 0) => {
  const estimate = estimateTax(rules, new Map(claims), income({ salary }));
  return (key: string) => estimate.lines.find((result) => result.line.key === key);
};

describe('a country with its own arithmetic', () => {
  it('works out income, deductions, credits and the balance', () => {
    const rules = country([
      expense('course', 'pencil', 2_000),
      donation('gifts', null, { effect: 'tax', rate: 0.2 }),
    ]);
    const estimate = estimateTax(
      rules,
      new Map([
        ['course', 5_000],
        ['gifts', 1_000],
        ['business_income', 8_000],
        ['business_expense', 3_000],
      ]),
      income({ salary: 30_000, withheld: 6_000 }),
    );
    expect(estimate).toMatchObject({
      aggregateIncome: 35_000,
      reliefs: 2_000,
      chargeableIncome: 33_000,
      tax: 5_900,
      rebates: 700,
      taxPayable: 5_200,
      balance: -800,
      claimedReliefs: 3_000,
      // 2,000 off income at 30%, and 200 off the tax.
      taxSaved: 800,
      hasIncome: true,
    });
  });

  it('counts a share, above a floor, up to a limit', () => {
    const rules = country([
      expense('care', 'childcare', 4_000, { rate: 0.8, floor: 500 }),
      expense('medical', 'medical-bag', null, { floor: 1_000, floorShare: 0.05 }),
      statement('pension', 'retirement', 9_000, { capShare: 0.1 }),
    ]);
    const line = lineOf(
      rules,
      [
        ['care', 5_500],
        ['medical', 1_200],
        ['pension', 9_000],
      ],
      10_000,
    );
    expect(line('care')).toMatchObject({ allowed: 4_000, value: 3_200, remaining: 0, floor: 500 });
    // 5% of 10,000 is less than 1,000.
    expect(line('medical')).toMatchObject({ allowed: 700, floor: 500, cap: null });
    expect(line('pension')).toMatchObject({ allowed: 1_000, cap: 1_000 });
  });

  it('shows whole limits until there is income to take a share of', () => {
    const line = lineOf(
      country([statement('pension', 'retirement', 9_000, { capShare: 0.1 })]),
      [],
    );
    expect(line('pension')).toMatchObject({ cap: 9_000, limit: 9_000, remaining: 9_000 });
  });

  it('shares a limit that follows income between lines, first come first served', () => {
    const rules = country(
      [
        statement('fund', 'piggy-bank', 5_000, { group: 'retirement' }),
        statement('plan', 'retirement', 5_000, { group: 'retirement' }),
      ],
      { groups: [{ key: 'retirement', cap: 50_000, capShare: 0.2, icon: 'retirement' }] },
    );
    const estimate = estimateTax(
      rules,
      new Map([
        ['fund', 4_000],
        ['plan', 4_000],
      ]),
      income({ salary: 30_000 }),
    );
    expect(estimate.groups).toEqual([expect.objectContaining({ key: 'retirement', cap: 6_000 })]);
    expect(estimate.lines.filter(({ line }) => line.group).map(({ allowed }) => allowed)).toEqual([
      4_000, 2_000,
    ]);
  });

  it('works compulsory contributions out from pay until the real figure is added', () => {
    const rules = country([
      statement('social', 'globe-shield', null, { assumed: (c) => c.income.salary * 0.1 }),
    ]);
    const figures = income({ salary: 40_000 });
    const guessed = estimateTax(rules, new Map(), figures);
    expect(guessed.lines.find(({ line }) => line.key === 'social')).toMatchObject({
      claimed: 4_000,
      assumed: true,
    });
    expect(guessed.chargeableIncome).toBe(36_000);
    // Not a claim of the person's, and it saves nothing they did.
    expect(guessed.claimedReliefs).toBe(0);
    expect(guessed.taxSaved).toBe(0);
    expect(claimsOf(guessed.lines).has('social')).toBe(false);
    const known = estimateTax(rules, new Map([['social', 3_500]]), figures);
    expect(known.chargeableIncome).toBe(36_500);
    expect(known.lines.find(({ line }) => line.key === 'social')?.assumed).toBe(false);
    // Adding a first figure replaces the guess rather than stacking on it.
    expect(taxSavingFor(rules, guessed, figures, 'social', 4_000)).toBe(0);
  });

  it('knows what is still to claim for a limit to be full', () => {
    const rules = country([
      statement('social', 'globe-shield', 10_000, { assumed: (c) => c.income.salary * 0.1 }),
      expense('vet', 'paw', 550, { floor: 130 }),
      expense('open', 'receipt', null),
    ]);
    const figures = income({ salary: 40_000 });
    const estimate = estimateTax(rules, new Map([['vet', 30]]), figures);
    const still = (key: string) => {
      const line = estimate.lines.find((result) => result.line.key === key);
      return line ? claimToFill(line) : NaN;
    };
    // 6,000 are left, and an own figure stands in for the 4,000 worked out from pay.
    expect(still('social')).toBe(10_000);
    expect(taxSavingFor(rules, estimate, figures, 'social', still('social'))).toBe(6_000 * 0.3);
    // The other 100 to the floor, then the 550.
    expect(still('vet')).toBe(650);
    expect(taxSavingFor(rules, estimate, figures, 'vet', still('vet'))).toBe(550 * 0.3);
    expect(still('open')).toBe(0);
  });

  it('adds the income up as the law counts it', () => {
    const rules = country([]);
    const compute = rules.compute;
    if (!compute) throw new Error('no arithmetic');
    const of = (more: Partial<ReturnType<typeof compute>>, claims: [string, number][] = []) => {
      const { aggregateIncome, apart, reliefs, chargeableIncome } = estimateTax(
        { ...rules, compute: (c) => ({ ...compute(c), ...more }) },
        new Map(claims),
        income({ salary: 30_000, other: 5_000 }),
      );
      return [aggregateIncome, apart, reliefs, chargeableIncome];
    };
    expect(of({ chargeable: 28_000 })).toEqual([35_000, 0, 7_000, 28_000]);
    // Interest taxed on its own scale, a dividend with its company's tax.
    expect(of({ chargeable: 28_000, apart: 5_000 })).toEqual([35_000, 5_000, 2_000, 28_000]);
    expect(of({ chargeable: 28_000, total: 37_000 })).toEqual([37_000, 0, 9_000, 28_000]);
    // A business loss that may not come off pay, whether the deductions are smaller or larger.
    const loss: [string, number][] = [['business_expense', 9_000]];
    expect(of({ chargeable: 33_000 }, loss)).toEqual([35_000, 0, 2_000, 33_000]);
    expect(of({ chargeable: 20_000 }, loss)).toEqual([35_000, 0, 15_000, 20_000]);
  });

  it('takes a loss off the total only as far as the law lets it count', () => {
    const rules = country([]);
    const total = (limit: number) =>
      estimateTax(
        {
          ...rules,
          compute: (c) => {
            const counts = Math.min(limit, Math.max(0, -c.rentalNet));
            return { chargeable: 40_000 - 5_000 - counts, tax: 0, credits: 0, payable: 0 };
          },
        },
        new Map([['rental_expense', 9_000]]),
        income({ salary: 40_000 }),
      );
    expect(total(0)).toMatchObject({ aggregateIncome: 40_000, reliefs: 5_000 });
    expect(total(3_000)).toMatchObject({ aggregateIncome: 37_000, reliefs: 5_000 });
    expect(total(9_000)).toMatchObject({ aggregateIncome: 31_000, reliefs: 5_000 });
  });

  it('counts a loss whole when allowances take what it leaves, and each of two by itself', () => {
    const allowance = 12_000;
    const estimate = (salary: number, claims: [string, number][]) =>
      estimateTax(
        {
          ...country([auto('allowance', 'taxes', allowance)]),
          // A business loss comes off pay, one on rent waits.
          compute: (c) => ({
            chargeable: Math.max(0, c.income.salary + c.income.other + c.businessNet - allowance),
            tax: 0,
            credits: 0,
            payable: 0,
          }),
        },
        new Map(claims),
        income({ salary }),
      );
    const small = estimate(15_000, [['business_expense', 10_000]]);
    expect(small).toMatchObject({ aggregateIncome: 5_000, reliefs: 5_000, chargeableIncome: 0 });
    const both = estimate(40_000, [
      ['business_expense', 10_000],
      ['rental_expense', 4_000],
    ]);
    expect(both).toMatchObject({ aggregateIncome: 30_000, chargeableIncome: 18_000 });
  });

  it('gives an automatic amount that follows income, and hides one that comes to nothing', () => {
    const rules = country([
      auto('basic', 'taxes', (c) => Math.max(0, 5_000 - c.total / 10)),
      auto('credit', 'heart', 300, { effect: 'tax' }),
    ]);
    expect(lineOf(rules, [], 20_000)('basic')?.allowed).toBe(3_000);
    const rich = estimateTax(rules, new Map(), income({ salary: 80_000 }));
    const activity = { items: () => 0, missingReceipt: () => false };
    expect(overviewEntries(rich.lines, rich.groups, activity).main.map(({ key }) => key)).toEqual([
      'credit',
    ]);
    // Nor does a claim with no room at this income, until something is on it.
    const closed = country([expense('care', 'x', 8_000, { capOf: () => 0 })]);
    const shown = (items: number) => {
      const { lines, groups } = estimateTax(closed, new Map(), income({ salary: 80_000 }));
      const entries = overviewEntries(lines, groups, { ...activity, items: () => items });
      return [entries.main, entries.more].map((rows) => rows.map(({ key }) => key));
    };
    expect(shown(0)).toEqual([[], ['care']]);
    expect(shown(1)).toEqual([['care'], []]);
    // Credits are not deductions.
    expect(estimateTax(rules, new Map(), income({ salary: 20_000 })).automaticReliefs).toBe(3_000);
  });

  it('lets a loss come off pay, and still refunds the tax withheld', () => {
    const estimate = estimateTax(
      country([]),
      new Map([['business_expense', 50_000]]),
      income({ salary: 40_000, withheld: 4_000 }),
    );
    expect(estimate).toMatchObject({ aggregateIncome: 0, balance: -4_000, hasIncome: true });
  });
});

it('brings what goes with pay once pay is typed, ticked or not', () => {
  const answers = { incomeTypes: ['business'] };
  const pay = { salary: 1 };
  expect(answersWithPay({ questions: [] }, answers, pay)).toEqual({
    incomeTypes: ['salary', 'business'],
  });
  // The same object while there is nothing to add.
  expect(answersWithPay({ questions: [] }, answers, { salary: 0 })).toBe(answers);
  expect(answersWithPay({}, answers, pay)).toBe(answers);
  const both = { incomeTypes: ['salary', 'business'] };
  expect(answersWithPay({ questions: [] }, both, pay)).toBe(both);
});

describe('tax periods', () => {
  it('is the calendar year unless the country says otherwise', () => {
    expect(taxPeriod(null, 2026)).toEqual({ start: '2026-01-01', end: '2026-12-31' });
    const april = {
      period: (year: number) => ({ start: `${year}-04-06`, end: `${year + 1}-04-05` }),
    };
    expect(isCalendarYear(taxPeriod(april, 2026))).toBe(false);
    expect(shiftDay(taxPeriod(april, 2026).end, -30)).toBe('2027-03-06');
  });
});

describe('questions as data', () => {
  const steps = [
    {
      key: 'about',
      questions: [
        { key: 'marital', type: 'choice', options: ['single', 'married'], initial: 'single' },
        {
          key: 'joint',
          type: 'yes_no',
          initial: false,
          when: (answers) => answers.marital === 'married',
        },
        { key: 'rate', type: 'number', unit: 'percent', initial: 25, max: 40 },
        { key: 'kids', type: 'counts', rows: [{ key: 'young' }, { key: 'older', max: 2 }] },
      ],
    },
  ] as const satisfies Parameters<typeof readAnswers>[0];

  it('fills in what is missing or makes no sense', () => {
    expect(
      readAnswers(steps, { marital: 'it is complicated', rate: 90, young: 1.7, older: 9 }),
    ).toEqual({ marital: 'single', joint: false, rate: 40, young: 1, older: 2 });
  });

  it('forgets an answer no longer asked for', () => {
    const answers = readAnswers(steps, { marital: 'single', joint: true });
    expect(answers.joint).toBe(false);
    expect(askedQuestions(steps[0], answers, 2026).map(({ key }) => key)).toEqual([
      'marital',
      'rate',
      'kids',
    ]);
    expect(readAnswers(steps, { marital: 'married', joint: true }).joint).toBe(true);
  });
});

it('rounds down to whole units without losing one to a float', () => {
  expect(floorTo(1_999.99)).toBe(1_999);
  expect(floorTo(0.1 * 3 * 10)).toBe(3);
  expect(floorTo(123_456, 1_000)).toBe(123_000);
  expect(floorTo((30_000_000 * 64.1) / 100)).toBe(19_230_000);
  expect(floorTo(9_999_999_999.4)).toBe(9_999_999_999);
});
