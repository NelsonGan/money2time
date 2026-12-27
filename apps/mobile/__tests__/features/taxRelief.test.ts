import {
  DEFAULT_MALAYSIA_ANSWERS,
  type MalaysiaAnswers,
  parseMalaysiaAnswers,
} from '~/features/taxRelief/countries/malaysia/answers';
import { malaysiaCore } from '~/features/taxRelief/countries/malaysia/core';
import { malaysiaFiling } from '~/features/taxRelief/countries/malaysia/filing';
import { childReliefAmount, malaysiaRules } from '~/features/taxRelief/countries/malaysia/rules';
import { YA2026 } from '~/features/taxRelief/countries/malaysia/years/ya2026';
import { YA2027 } from '~/features/taxRelief/countries/malaysia/years/ya2027';
import {
  DEFAULT_SINGAPORE_ANSWERS,
  parseSingaporeAnswers,
  type SingaporeAnswers,
} from '~/features/taxRelief/countries/singapore/answers';
import { singaporeCore } from '~/features/taxRelief/countries/singapore/core';
import { singaporeFiling } from '~/features/taxRelief/countries/singapore/filing';
import {
  sgChildReliefAmount,
  sgNsmanReliefAmount,
  sgParentReliefAmount,
  sgWmcrAmount,
  singaporeRules,
} from '~/features/taxRelief/countries/singapore/rules';
import { YA2027 as SG_YA2027 } from '~/features/taxRelief/countries/singapore/years/ya2027';
import { YA2028 as SG_YA2028 } from '~/features/taxRelief/countries/singapore/years/ya2028';
import { claimValue, transactionValueIn } from '~/features/taxRelief/lib/claimMath';
import { salaryPrefill } from '~/features/taxRelief/lib/entries';
import {
  allocateLines,
  EMPTY_INCOME,
  estimateTax,
  parseIncome,
  type TaxIncomeFigures,
  taxSavingFor,
} from '~/features/taxRelief/lib/estimate';
import { needsRow, parseTaxAmount, parseTaxPercent } from '~/features/taxRelief/lib/format';
import { filedTaxProfiles, taxHistoryFigure } from '~/features/taxRelief/lib/history';
import { incomeRows, overviewEntries } from '~/features/taxRelief/lib/overview';
import { taxPeriod } from '~/features/taxRelief/lib/period';
import { taxReminders } from '~/features/taxRelief/lib/reminders';
import { linesDropped, taxOnIncome } from '~/features/taxRelief/lib/rules';
import type { TaxProfile } from '~/features/taxRelief/types';
import en from '~/lib/i18n/locales/en';

const answers = (patch: Partial<MalaysiaAnswers> = {}): MalaysiaAnswers => ({
  ...DEFAULT_MALAYSIA_ANSWERS,
  ...patch,
});
const income = (patch: Partial<TaxIncomeFigures>): TaxIncomeFigures => ({
  ...EMPTY_INCOME,
  ...patch,
});
const keys = (a: MalaysiaAnswers, table = YA2026) =>
  malaysiaRules(table, a).lines.map((line) => line.key);

describe('Malaysian rate bands', () => {
  it('matches LHDN cumulative tax at each band top (YA2026)', () => {
    expect(taxOnIncome(5_000, YA2026.bands)).toBe(0);
    expect(taxOnIncome(35_000, YA2026.bands)).toBe(600);
    expect(taxOnIncome(70_000, YA2026.bands)).toBe(3_700);
    expect(taxOnIncome(100_000, YA2026.bands)).toBe(9_400);
    expect(taxOnIncome(400_000, YA2026.bands)).toBe(84_400);
    expect(taxOnIncome(2_000_000, YA2026.bands)).toBe(528_400);
  });

  it('applies the Budget 2027 cuts (YA2027)', () => {
    expect(taxOnIncome(100_000, YA2027.bands)).toBe(9_100);
    expect(taxOnIncome(150_000, YA2027.bands)).toBe(21_100);
    expect(taxOnIncome(2_000_000, YA2027.bands)).toBe(547_600);
  });

  it('reproduces the worked example: RM100k income, RM20k (YA2026) / RM23k (YA2027) reliefs', () => {
    expect(taxOnIncome(80_000, YA2026.bands)).toBe(5_600);
    expect(taxOnIncome(77_000, YA2027.bands)).toBe(4_960);
  });
});

describe('which lines a profile gets', () => {
  it('gives a single salaried person the individual relief and the common lines', () => {
    const lineKeys = keys(answers());
    expect(lineKeys).toContain('individual');
    expect(lineKeys).toEqual(
      expect.arrayContaining(['lifestyle', 'sports', 'medical_serious', 'epf', 'donations']),
    );
    expect(lineKeys).not.toEqual(
      expect.arrayContaining(['spouse', 'children', 'childcare', 'business_income', 'zakat']),
    );
  });

  it('claims a spouse with no income, or under joint assessment, but not a working one', () => {
    expect(keys(answers({ marital: 'married', spouseIncome: 'none' }))).toContain('spouse');
    expect(
      keys(
        answers({
          marital: 'married',
          spouseIncome: 'has_income',
          assessment: 'joint',
        }),
      ),
    ).toContain('spouse');
    expect(keys(answers({ marital: 'married', spouseIncome: 'has_income' }))).not.toContain(
      'spouse',
    );
  });

  it('adds childcare for a child of 12 or under, and breastfeeding for one of 2 or under', () => {
    const toddler = answers({
      children: { ...DEFAULT_MALAYSIA_ANSWERS.children, under18: 1 },
      youngestChild: 'upTo2',
    });
    expect(keys(toddler)).toEqual(expect.arrayContaining(['childcare', 'breastfeeding']));
    const tween = answers({
      children: { ...DEFAULT_MALAYSIA_ANSWERS.children, under18: 1 },
      youngestChild: 'upTo12',
    });
    expect(keys(tween)).toContain('childcare');
    expect(keys(tween)).not.toContain('breastfeeding');
  });

  it('tracks business and rental lines, and files Form B only with business income', () => {
    const rules = malaysiaRules(YA2026, answers({ incomeTypes: ['salary', 'business', 'rental'] }));
    expect(rules.form).toBe('B');
    expect(rules.lines.map((line) => line.key)).toEqual(
      expect.arrayContaining([
        'business_income',
        'business_expense',
        'rental_income',
        'rental_expense',
      ]),
    );
    expect(malaysiaRules(YA2026, answers({ incomeTypes: ['salary', 'rental'] })).form).toBe('BE');
  });

  it('follows Budget 2027 in YA2027', () => {
    const rules = malaysiaRules(YA2027, answers());
    expect(rules.status).toBe('proposed');
    expect(rules.lines.find((line) => line.key === 'individual')?.autoAmount).toBe(12_000);
    const lineKeys = rules.lines.map((line) => line.key);
    expect(lineKeys).toEqual(
      expect.arrayContaining(['lindung', 'sports_shoes', 'education_tvet', 'education_course']),
    );
    expect(lineKeys).not.toContain('upskilling');
    expect(malaysiaRules(YA2026, answers()).status).toBe('enacted');
  });
});

describe('child relief', () => {
  const children = {
    under18: 2,
    preUniversity: 0,
    higherEducation: 1,
    disabled: 0,
    disabledStudying: 1,
  };
  it('adds RM2,000 / RM8,000 / RM16,000 per child by tier', () => {
    expect(childReliefAmount(YA2026, answers({ children }))).toBe(2 * 2_000 + 8_000 + 16_000);
  });
  it('halves it when the costs are shared with someone the user does not live with', () => {
    expect(childReliefAmount(YA2026, answers({ children, childHalfShare: true }))).toBe(14_000);
  });
});

describe('caps', () => {
  it('shares the RM10,000 medical cap, with each line also held to its own limit', () => {
    const rules = malaysiaRules(YA2026, answers());
    const results = allocateLines(
      rules,
      new Map([
        ['medical_serious', 9_000],
        ['dental', 1_500],
        ['checkup', 800],
      ]),
    );
    const byKey = new Map(results.map((result) => [result.line.key, result]));
    expect(byKey.get('medical_serious')?.allowed).toBe(9_000);
    expect(byKey.get('dental')?.allowed).toBe(1_000);
    expect(byKey.get('checkup')?.allowed).toBe(0);
    expect(byKey.get('checkup')?.remaining).toBe(0);
    expect(byKey.get('vaccination')?.limit).toBe(0);
  });

  it('caps EPF at RM4,000 and EPF with life insurance at RM7,000', () => {
    const rules = malaysiaRules(YA2026, answers());
    const results = allocateLines(
      rules,
      new Map([
        ['epf', 6_000],
        ['life_insurance', 3_500],
      ]),
    );
    const byKey = new Map(results.map((result) => [result.line.key, result.allowed]));
    expect(byKey.get('epf')).toBe(4_000);
    expect(byKey.get('life_insurance')).toBe(3_000);
  });
});

describe('estimate', () => {
  it('turns income, reliefs and PCB into a refund', () => {
    const rules = malaysiaRules(YA2026, answers());
    const estimate = estimateTax(
      rules,
      new Map([
        ['epf', 4_000],
        ['lifestyle', 2_000],
      ]),
      income({ salary: 100_000, withheld: 9_000 }),
    );
    expect(estimate.reliefs).toBe(15_000);
    expect(estimate.chargeableIncome).toBe(85_000);
    expect(estimate.tax).toBe(3_700 + 0.19 * 15_000);
    expect(estimate.balance).toBe(estimate.tax - 9_000);
    expect(estimate.balance).toBeLessThan(0);
    // Without the RM6,000 claimed: chargeable RM91,000.
    expect(estimate.taxSaved).toBe(taxOnIncome(91_000, YA2026.bands) - estimate.tax);
  });

  it('gives the RM400 rebate at or under RM35,000 chargeable income, twice with a spouse claimed', () => {
    const single = estimateTax(
      malaysiaRules(YA2026, answers()),
      new Map(),
      income({ salary: 44_000 }),
    );
    expect(single.chargeableIncome).toBe(35_000);
    expect(single.taxPayable).toBe(200);
    const married = estimateTax(
      malaysiaRules(YA2026, answers({ marital: 'married', spouseIncome: 'none' })),
      new Map(),
      income({ salary: 48_000 }),
    );
    expect(married.chargeableIncome).toBe(35_000);
    expect(married.taxPayable).toBe(0);
  });

  it('caps donations at 10% of income and zakat at the tax', () => {
    const rules = malaysiaRules(YA2026, answers({ zakat: true }));
    const estimate = estimateTax(
      rules,
      new Map([
        ['donations', 9_000],
        ['zakat', 50_000],
      ]),
      income({ salary: 60_000 }),
    );
    expect(estimate.donations).toBe(6_000);
    expect(estimate.taxPayable).toBe(0);
  });

  it('nets business and rental expenses off their income', () => {
    const rules = malaysiaRules(YA2026, answers({ incomeTypes: ['business', 'rental'] }));
    const estimate = estimateTax(
      rules,
      new Map([
        ['business_income', 18_400],
        ['business_expense', 4_250],
        ['rental_income', 12_000],
        ['rental_expense', 15_000],
      ]),
      EMPTY_INCOME,
    );
    expect(estimate.businessNet).toBe(14_150);
    expect(estimate.rentalNet).toBe(0);
    expect(estimate.aggregateIncome).toBe(14_150);
  });

  it("sets a business loss off against the year's other income (ITA 1967 s44(2))", () => {
    const rules = malaysiaRules(YA2026, answers({ incomeTypes: ['salary', 'business'] }));
    const estimate = estimateTax(
      rules,
      new Map([
        ['business_income', 10_000],
        ['business_expense', 25_000],
      ]),
      { ...EMPTY_INCOME, salary: 60_000 },
    );
    expect(estimate.businessNet).toBe(-15_000);
    expect(estimate.aggregateIncome).toBe(45_000);
    // Less the RM9,000 individual relief.
    expect(estimate.chargeableIncome).toBe(36_000);
    // A loss larger than everything else leaves nothing to tax, not less.
    const wiped = estimateTax(rules, new Map([['business_expense', 80_000]]), {
      ...EMPTY_INCOME,
      salary: 60_000,
    });
    expect(wiped.aggregateIncome).toBe(0);
    expect(wiped.tax).toBe(0);
    // Still an estimate: the PCB withheld from the salary comes back.
    const refund = estimateTax(rules, new Map([['business_expense', 80_000]]), {
      ...EMPTY_INCOME,
      salary: 60_000,
      withheld: 3_000,
    });
    expect(refund.hasIncome).toBe(true);
    expect(refund.balance).toBe(-3_000);
  });

  it('says there is nothing to estimate from without income', () => {
    expect(estimateTax(malaysiaRules(YA2026, answers()), new Map(), EMPTY_INCOME).hasIncome).toBe(
      false,
    );
  });
});

describe('filing', () => {
  it('files Form BE by 30 April and Form B by 30 June the next year', () => {
    expect(malaysiaFiling(2026, answers())).toMatchObject({
      form: 'BE',
      dueDate: '2027-04-30',
      graceDate: '2027-05-15',
      schedule: [],
    });
    expect(malaysiaFiling(2026, answers({ incomeTypes: ['business'] }))).toMatchObject({
      form: 'B',
      dueDate: '2027-06-30',
      graceDate: '2027-07-15',
    });
  });

  it('lists CP500 instalments and CP502 revisions for rental or business income', () => {
    const { schedule } = malaysiaFiling(2026, answers({ incomeTypes: ['rental'] }));
    expect(schedule.map((deadline) => deadline.date)).toEqual([
      '2026-03-01',
      '2026-05-01',
      '2026-06-30',
      '2026-07-01',
      '2026-09-01',
      '2026-10-31',
      '2026-11-01',
      '2027-01-01',
    ]);
  });
});

describe('stored values', () => {
  it('reads unknown or missing answers as defaults', () => {
    expect(parseMalaysiaAnswers({})).toEqual(DEFAULT_MALAYSIA_ANSWERS);
    expect(
      parseMalaysiaAnswers({
        marital: 'complicated',
        children: { under18: -2, preUniversity: 3 },
      }),
    ).toMatchObject({
      marital: 'single',
      children: { under18: 0, preUniversity: 3 },
    });
    expect(parseIncome({ salary: 5_000, withheld: 'x', confirmed: true })).toEqual({
      ...EMPTY_INCOME,
      salary: 5_000,
      confirmed: true,
    });
  });

  it('values an entry in the profile currency from its own or frozen amounts', () => {
    const base = {
      amount: 50,
      currency: 'MYR',
      reportingCurrency: null,
      reportingAmount: null,
      accountAmount: null,
    };
    expect(transactionValueIn(base, 'MYR')).toBe(50);
    expect(
      transactionValueIn(
        {
          ...base,
          currency: 'SGD',
          reportingCurrency: 'MYR',
          reportingAmount: 170,
        },
        'MYR',
      ),
    ).toBe(170);
    expect(transactionValueIn({ ...base, currency: 'SGD', accountAmount: 165 }, 'MYR', 'MYR')).toBe(
      165,
    );
    expect(transactionValueIn({ ...base, currency: 'SGD' }, 'MYR')).toBeNull();
    expect(claimValue({ amount: 20, transactionId: 't' }, () => 50)).toBe(20);
    expect(claimValue({ amount: null, transactionId: 't' }, () => 50)).toBe(50);
    expect(claimValue({ amount: null, transactionId: 'gone' }, () => undefined)).toBeNull();
  });
});

describe('review fixes', () => {
  it('counts the tax a relief saves after rebates (crossing the RM400 rebate threshold)', () => {
    const rules = malaysiaRules(YA2026, answers());
    const income45k = income({ salary: 45_000 });
    const estimate = estimateTax(rules, new Map(), income45k);
    expect(estimate.chargeableIncome).toBe(36_000);
    // RM1,000 more relief takes chargeable income to RM35,000: the rebate applies.
    expect(taxSavingFor(rules, estimate, income45k, 'lifestyle', 1_000)).toBe(
      estimate.taxPayable - 200,
    );
    // Already wiped out by the rebate: nothing more to save.
    const income30k = income({ salary: 30_000 });
    expect(
      taxSavingFor(rules, estimateTax(rules, new Map(), income30k), income30k, 'lifestyle', 1_000),
    ).toBe(0);
  });

  it('prices an edited claim against the line without it, within the line’s cap', () => {
    const rules = malaysiaRules(YA2026, answers());
    const income100k = income({ salary: 100_000 });
    // RM2,000 of the RM2,500 lifestyle cap already claimed, all in the claim being edited.
    const estimate = estimateTax(rules, new Map([['lifestyle', 2_000]]), income100k);
    const fresh = estimateTax(rules, new Map(), income100k);
    // Editing it to RM1,500 saves what RM1,500 saves on an empty line.
    expect(taxSavingFor(rules, estimate, income100k, 'lifestyle', 1_500, 2_000)).toBe(
      taxSavingFor(rules, fresh, income100k, 'lifestyle', 1_500),
    );
    // Past the cap, only the cap counts.
    expect(taxSavingFor(rules, estimate, income100k, 'lifestyle', 9_000, 2_000)).toBe(
      taxSavingFor(rules, fresh, income100k, 'lifestyle', 2_500),
    );
    // A new claim on top has only RM500 of the cap left.
    expect(taxSavingFor(rules, estimate, income100k, 'lifestyle', 9_000)).toBe(
      taxSavingFor(rules, estimate, income100k, 'lifestyle', 500),
    );
    expect(taxSavingFor(rules, fresh, income100k, 'lifestyle', 1_500)).toBeGreaterThan(0);
    // No income: no estimate to save from.
    expect(
      taxSavingFor(
        rules,
        estimateTax(rules, new Map(), EMPTY_INCOME),
        EMPTY_INCOME,
        'lifestyle',
        1_000,
      ),
    ).toBe(0);
  });

  it('halves child relief when someone else claims the child, and adds a disabled spouse’s equipment only when married', () => {
    const children = { ...DEFAULT_MALAYSIA_ANSWERS.children, under18: 2 };
    // s48(4): a married parent whose former spouse claims the same children.
    expect(
      childReliefAmount(YA2026, answers({ marital: 'married', children, childHalfShare: true })),
    ).toBe(2_000);
    expect(childReliefAmount(YA2026, answers({ marital: 'married', children }))).toBe(4_000);
    expect(keys(answers({ marital: 'single', spouseDisabled: true }))).not.toContain(
      'disability_equipment',
    );
  });

  it('adds the spouse’s income under joint assessment only', () => {
    const joint = malaysiaRules(
      YA2026,
      answers({
        marital: 'married',
        spouseIncome: 'has_income',
        assessment: 'joint',
      }),
    );
    const separate = malaysiaRules(YA2026, answers({ marital: 'married' }));
    const figures = income({ salary: 50_000, spouse: 30_000 });
    expect(estimateTax(joint, new Map(), figures).aggregateIncome).toBe(80_000);
    expect(estimateTax(separate, new Map(), figures).aggregateIncome).toBe(50_000);
  });

  it('reads typed amounts with a decimal comma or thousands separators', () => {
    expect(parseTaxAmount('5000,50', 'MYR')).toBe(5000.5);
    expect(parseTaxAmount('84,000', 'MYR')).toBe(84_000);
    expect(parseTaxAmount('84,000.25', 'MYR')).toBe(84_000.25);
    expect(parseTaxAmount('1.234,5', 'MYR')).toBe(1234.5);
    expect(parseTaxAmount('abc', 'MYR')).toBe(0);
  });

  it('reads a typed percentage, never in the thousands', () => {
    expect(parseTaxPercent('32,38')).toBe(32.38);
    expect(parseTaxPercent('1,025')).toBe(1.025);
    expect(parseTaxPercent('32.380')).toBe(32.38);
    expect(parseTaxPercent('')).toBe(0);
    expect(parseTaxPercent('-3')).toBe(0);
    expect(parseTaxPercent('3x', { text: '3', value: 3 })).toBe(3);
  });

  it('counts an amount as typed, whatever its tagged entry is worth now', () => {
    expect(claimValue({ amount: 500, transactionId: 't' }, () => 120)).toBe(500);
    expect(claimValue({ amount: 80, transactionId: null }, () => 120)).toBe(80);
  });
});

describe('overview rows', () => {
  const activity = (items: Record<string, number> = {}) => ({
    items: (key: string) => items[key] ?? 0,
    missingReceipt: () => false,
  });

  it('shows lines sharing a limit as one row, and keeps rarely used ones for later', () => {
    const rules = malaysiaRules(YA2026, answers());
    const { main, more } = overviewEntries(
      allocateLines(rules, new Map([['dental', 300]])),
      rules.groups,
      activity({ dental: 1 }),
    );
    const medical = main.find((entry) => entry.key === 'medical');
    expect(medical).toMatchObject({
      kind: 'group',
      used: 300,
      cap: 10_000,
      items: 1,
    });
    expect(main.some((entry) => entry.key === 'dental')).toBe(false);
    expect(more.map((entry) => entry.key)).toEqual(expect.arrayContaining(['prs', 'sspn']));
    // The automatic section comes last; business lives on the income page.
    expect(main[main.length - 1]?.section).toBe('automatic');
    expect(main.some((entry) => entry.section === 'business')).toBe(false);
  });

  it('brings a rarely used line forward once it has a claim', () => {
    const rules = malaysiaRules(YA2026, answers());
    const { main, more } = overviewEntries(
      allocateLines(rules, new Map([['tourism', 85]])),
      rules.groups,
      activity({ tourism: 1 }),
    );
    expect(main.find((entry) => entry.key === 'tourism')?.used).toBe(85);
    expect(more.some((entry) => entry.key === 'tourism')).toBe(false);
  });
});

describe('overview income rows', () => {
  const rowKeys = (a: MalaysiaAnswers, figures = income({})) => {
    const rules = malaysiaRules(YA2026, a);
    return incomeRows(
      malaysiaCore.incomeTypes({ ...a }),
      allocateLines(rules, new Map()),
      figures,
      0,
      rules.joint,
    ).map((row) => row.key);
  };

  it('follows the income types picked, in the question’s order', () => {
    expect(rowKeys(answers({ incomeTypes: ['salary'] }))).toEqual(['salary', 'paid']);
    expect(
      rowKeys(answers({ incomeTypes: ['investment', 'rental', 'business', 'salary'] })),
    ).toEqual([
      'salary',
      'business_income',
      'business_expense',
      'rental_income',
      'rental_expense',
      'other',
      'paid',
    ]);
  });

  it('keeps a typed figure in sight after its income type is unpicked', () => {
    expect(
      rowKeys(answers({ incomeTypes: ['business'] }), income({ salary: 50_000, other: 800 })),
    ).toEqual(['salary', 'business_income', 'business_expense', 'other', 'paid']);
  });

  it('shows spouse income only on a joint return, where it counts', () => {
    const married = { marital: 'married', spouseIncome: 'has_income' } as const;
    expect(
      rowKeys(answers({ ...married, assessment: 'joint' }), income({ spouse: 40_000 })),
    ).toEqual(['salary', 'spouse', 'paid']);
    expect(
      rowKeys(answers({ ...married, assessment: 'separate' }), income({ spouse: 40_000 })),
    ).toEqual(['salary', 'paid']);
  });

  it('names the claimed lines that new answers would drop', () => {
    const before = malaysiaRules(YA2026, answers({ incomeTypes: ['salary', 'business'] }));
    const after = malaysiaRules(YA2026, answers({ incomeTypes: ['salary'] }));
    const claimed = new Set(['business_expense', 'lifestyle']);
    expect(linesDropped(before, after, (key) => claimed.has(key)).map((line) => line.key)).toEqual([
      'business_expense',
    ]);
    expect(linesDropped(before, before, (key) => claimed.has(key))).toEqual([]);
  });

  it('reads Singapore’s income types too', () => {
    expect(
      singaporeCore.incomeTypes({
        ...DEFAULT_SINGAPORE_ANSWERS,
        incomeTypes: ['business', 'salary'],
      }),
    ).toEqual(['salary', 'business']);
  });
});

describe('filing history', () => {
  const profile = (id: string, year: number, filedAt: string | null): TaxProfile => ({
    id,
    country: 'MY',
    year,
    name: 'Me',
    answers: {},
    income: {},
    filedAt,
    sortOrder: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  });

  it('lists only filed returns, newest year first, then the latest filed', () => {
    const list = filedTaxProfiles([
      profile('old', 2025, '2026-04-20T00:00:00.000Z'),
      profile('open', 2027, null),
      profile('early', 2026, '2027-03-02T00:00:00.000Z'),
      profile('late', 2026, '2027-04-10T00:00:00.000Z'),
    ]);
    expect(list.map((entry) => entry.id)).toEqual(['late', 'early', 'old']);
  });

  it('shows the refund or tax due with Pro, else the reliefs claimed', () => {
    const estimate = { balance: -1885, hasIncome: true, claimedReliefs: 8500 };
    expect(taxHistoryFigure(estimate, true)).toEqual({ kind: 'refund', amount: 1885 });
    expect(taxHistoryFigure({ ...estimate, balance: 320 }, true)).toEqual({
      kind: 'due',
      amount: 320,
    });
    expect(taxHistoryFigure({ ...estimate, balance: 0 }, true)).toEqual({
      kind: 'even',
      amount: 0,
    });
    expect(taxHistoryFigure(estimate, false)).toEqual({ kind: 'claimed', amount: 8500 });
    expect(taxHistoryFigure({ ...estimate, hasIncome: false }, true)).toEqual({
      kind: 'claimed',
      amount: 8500,
    });
  });
});

describe('reminders', () => {
  const profile = (patch: Partial<TaxProfile> = {}): TaxProfile => ({
    id: 'p1',
    country: 'MY',
    year: 2026,
    name: 'Me',
    answers: { ...DEFAULT_MALAYSIA_ANSWERS },
    income: {},
    filedAt: null,
    sortOrder: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...patch,
  });

  it('plans the year-end nudge, filing season and due reminders for a return still to file', () => {
    const plan = taxReminders([profile()], '2026-11-15');
    expect(plan.map((reminder) => [reminder.kind, reminder.day])).toEqual([
      ['year_end', '2026-12-01'],
      ['season', '2027-03-01'],
      ['due', '2027-04-16'],
      ['due', '2027-04-27'],
    ]);
    expect(plan[0]?.params).toMatchObject({ year: 'YA2026', name: 'Me' });
  });

  it('adds instalment reminders for business or rental income, and none once filed', () => {
    const rental = profile({
      answers: { ...DEFAULT_MALAYSIA_ANSWERS, incomeTypes: ['rental'] },
    });
    expect(
      taxReminders([rental], '2026-01-01').filter((reminder) => reminder.kind === 'deadline'),
    ).toHaveLength(8);
    expect(taxReminders([profile({ filedAt: '2027-04-01T00:00:00.000Z' })], '2026-01-01')).toEqual(
      [],
    );
  });

  it('reminds of the return the page shows once pay is typed in beside other income', () => {
    const landlord = profile({
      country: 'CN',
      answers: { incomeTypes: ['rental'] },
      income: { salary: 200_000 },
    });
    const due = taxReminders([landlord], '2027-01-01').filter(({ kind }) => kind === 'due');
    expect(due.map(({ day, params }) => [day, params.form, params.date])).toEqual([
      ['2027-06-16', '年度自行纳税申报表', '2027-06-30'],
      ['2027-06-27', '年度自行纳税申报表', '2027-06-30'],
    ]);
    // Rent is still declared every month.
    const rent = taxReminders([landlord], '2026-01-01', 99).filter(
      ({ kind }) => kind === 'deadline',
    );
    expect(rent).toHaveLength(12);
  });

  it('knows which dates have nothing to pay', () => {
    const unpaid = (country: string, year: number, incomeTypes: string[]) =>
      taxReminders([profile({ country, year, answers: { incomeTypes } })], '2026-01-01', 99)
        .filter(({ kind, params }) => kind === 'deadline' && params.pays === 0)
        .map(({ params }) => params.copyKey);
    expect(unpaid('GB', 2026, ['business'])).toEqual(['tax_country.gb_register']);
    expect(unpaid('VN', 2026, ['salary', 'business'])).toEqual(['tax_country.vn_employer']);
    expect(unpaid('US', 2026, ['business'])).toEqual([]);
  });

  it('keeps only future dates, soonest first, and at most the limit', () => {
    const plan = taxReminders([profile(), profile({ id: 'p2', year: 2027 })], '2027-03-02', 3);
    expect(plan).toHaveLength(3);
    expect(plan.every((reminder) => reminder.day > '2027-03-02')).toBe(true);
    expect(plan[0]?.id).toBe('m2t-tax-p1-due-14');
  });
});

describe('checked against LHDN (ITA 1967, PR 5/2026, Finance Bill 2026)', () => {
  const lineOf = (a: MalaysiaAnswers, key: string, table = YA2026) =>
    malaysiaRules(table, a).lines.find((line) => line.key === key);

  it('gives disabled spouse relief only with spouse relief (s47(1)(b), s47(4))', () => {
    const separate = answers({ marital: 'married', spouseDisabled: true });
    expect(keys(separate)).not.toContain('disabled_spouse');
    expect(keys(separate)).toContain('disability_equipment');
    expect(keys({ ...separate, spouseIncome: 'none' })).toContain('disabled_spouse');
    expect(keys({ ...separate, spouseIncome: 'has_income', assessment: 'joint' })).toContain(
      'disabled_spouse',
    );
  });

  it('counts alimony paid, within RM4,000, only without spouse relief (s47(2)-(3))', () => {
    const alimony = lineOf(answers({ marital: 'divorced', alimony: true }), 'alimony');
    expect(alimony).toMatchObject({ kind: 'statement', cap: 4_000 });
    expect(keys(answers({ marital: 'married', alimony: true }))).toContain('alimony');
    expect(
      keys(answers({ marital: 'married', spouseIncome: 'none', alimony: true })),
    ).not.toContain('alimony');
    const rules = malaysiaRules(YA2026, answers({ marital: 'divorced', alimony: true }));
    const estimate = estimateTax(rules, new Map([['alimony', 6_000]]), income({ salary: 50_000 }));
    expect(estimate.lines.find((r) => r.line.key === 'alimony')?.allowed).toBe(4_000);
  });

  it('gives the second RM400 rebate for alimony too (s6A(2)(b))', () => {
    const rules = malaysiaRules(YA2026, answers({ marital: 'divorced', alimony: true }));
    // 46,000 - 9,000 individual - 2,000 alimony = 35,000 chargeable: RM600 tax.
    const estimate = estimateTax(rules, new Map([['alimony', 2_000]]), income({ salary: 46_000 }));
    expect(estimate.chargeableIncome).toBe(35_000);
    expect(estimate.tax).toBe(600);
    expect(estimate.taxPayable).toBe(0);
    const single = malaysiaRules(YA2026, answers());
    const alone = estimateTax(single, new Map([['lifestyle', 2_000]]), income({ salary: 46_000 }));
    expect(alone.taxPayable).toBe(200);
  });

  it('counts gifts to the government in full, approved bodies up to 10% (s44)', () => {
    const rules = malaysiaRules(YA2026, answers());
    const estimate = estimateTax(
      rules,
      new Map([
        ['donations', 20_000],
        ['donations_government', 5_000],
      ]),
      income({ salary: 100_000 }),
    );
    expect(estimate.donations).toBe(15_000);
  });

  it('caps parents’ check-ups at RM1,000 within the RM8,000 (s46(1)(c))', () => {
    const rules = malaysiaRules(YA2026, answers({ parents: true }));
    expect(rules.groups).toContainEqual(expect.objectContaining({ key: 'parents', cap: 8_000 }));
    const estimate = estimateTax(
      rules,
      new Map([
        ['parents_medical', 7_500],
        ['parents_checkup', 3_000],
      ]),
      income({ salary: 80_000 }),
    );
    const allowed = (key: string) => estimate.lines.find((r) => r.line.key === key)?.allowed;
    expect(allowed('parents_medical')).toBe(7_500);
    expect(allowed('parents_checkup')).toBe(500);
    // YA2027: carer costs need no certification, so the copy differs.
    expect(lineOf(answers({ parents: true }), 'parents_medical', YA2027)?.copyKey).toBe(
      'parents_medical_2027',
    );
  });

  it('says PCB can be final tax only under separate assessment', () => {
    const keysOf = (a: MalaysiaAnswers) =>
      malaysiaFiling(2026, a).checklist.map((item) => item.key);
    expect(keysOf(answers())).toContain('tax_relief.checklist.mtd_final');
    expect(
      keysOf(answers({ marital: 'married', spouseIncome: 'has_income', assessment: 'joint' })),
    ).not.toContain('tax_relief.checklist.mtd_final');
  });

  it('does not treat a joint answer as joint once the spouse has no income', () => {
    const rules = malaysiaRules(
      YA2026,
      answers({ marital: 'married', spouseIncome: 'none', assessment: 'joint' }),
    );
    expect(rules.joint).toBe(false);
  });
});

describe('Singapore (IRAS YA2027 / YA2028)', () => {
  const sgAnswers = (patch: Partial<SingaporeAnswers> = {}): SingaporeAnswers => ({
    ...DEFAULT_SINGAPORE_ANSWERS,
    ...patch,
  });
  const sgKeys = (a: SingaporeAnswers, table = SG_YA2027) =>
    singaporeRules(table, a).lines.map((line) => line.key);

  it('sets a trade loss off against other income of the same YA', () => {
    const rules = singaporeRules(SG_YA2027, sgAnswers({ incomeTypes: ['salary', 'business'] }));
    const estimate = estimateTax(
      rules,
      new Map([
        ['business_income', 10_000],
        ['business_expense', 25_000],
      ]),
      { ...EMPTY_INCOME, salary: 60_000 },
    );
    // S$45,000 assessable, less the S$1,000 earned income relief.
    expect(estimate.chargeableIncome).toBe(44_000);
  });

  it('matches IRAS cumulative tax at every resident band top (YA2024 onwards)', () => {
    expect(taxOnIncome(20_000, SG_YA2027.bands)).toBe(0);
    expect(taxOnIncome(30_000, SG_YA2027.bands)).toBe(200);
    expect(taxOnIncome(40_000, SG_YA2027.bands)).toBe(550);
    expect(taxOnIncome(80_000, SG_YA2027.bands)).toBe(3_350);
    expect(taxOnIncome(120_000, SG_YA2027.bands)).toBe(7_950);
    expect(taxOnIncome(160_000, SG_YA2027.bands)).toBe(13_950);
    expect(taxOnIncome(200_000, SG_YA2027.bands)).toBe(21_150);
    expect(taxOnIncome(240_000, SG_YA2027.bands)).toBe(28_750);
    expect(taxOnIncome(280_000, SG_YA2027.bands)).toBe(36_550);
    expect(taxOnIncome(320_000, SG_YA2027.bands)).toBe(44_550);
    expect(taxOnIncome(500_000, SG_YA2027.bands)).toBe(84_150);
    expect(taxOnIncome(1_000_000, SG_YA2027.bands)).toBe(199_150);
    expect(taxOnIncome(1_100_000, SG_YA2027.bands)).toBe(223_150);
  });

  it('uses preceding-year basis for YA labels and filing windows', () => {
    expect(singaporeCore.yearLabel(2026)).toBe('YA2027');
    expect(singaporeCore.yearLabel(2027)).toBe('YA2028');
    expect(singaporeCore.filingOpens(2026)).toBe('2027-03-01');
    expect(singaporeCore.filingSeasonEnds(2026)).toBe('2027-04-18');
    expect(singaporeCore.withholdsFromPay).toBe(false);
    expect(singaporeCore.blocker({ resident: false })).toBe('tax_relief.setup.sg_non_resident');
    expect(singaporeRules(SG_YA2028, sgAnswers()).status).toBe('enacted');
  });

  it('gives Earned Income Relief by age and disability, only with earned income, capped at earned income', () => {
    const young = singaporeRules(SG_YA2027, sgAnswers({ ageBand: 'under55' }));
    expect(young.lines.find((l) => l.key === 'sg_earned_income')?.autoAmount).toBe(1_000);
    const mid = singaporeRules(SG_YA2027, sgAnswers({ ageBand: '55to59', disabled: true }));
    expect(mid.lines.find((l) => l.key === 'sg_earned_income')?.autoAmount).toBe(10_000);
    const senior = singaporeRules(SG_YA2027, sgAnswers({ ageBand: '60plus' }));
    expect(senior.lines.find((l) => l.key === 'sg_earned_income')?.autoAmount).toBe(8_000);
    // Passive income only: no Earned Income Relief.
    expect(sgKeys(sgAnswers({ incomeTypes: ['rental'] }))).not.toContain('sg_earned_income');
    // Capped at actual earned income when earned income is below EIR.
    const lowEarned = estimateTax(senior, new Map(), income({ salary: 3_000, other: 20_000 }));
    expect(lowEarned.automaticReliefs).toBe(3_000);
  });

  it('differentiates Citizen/PR vs Foreigner on CPF, SRS and NSman', () => {
    const citizen = singaporeRules(SG_YA2027, sgAnswers({ citizenship: 'citizen_pr' }));
    const foreigner = singaporeRules(
      SG_YA2027,
      sgAnswers({ citizenship: 'foreigner', nsmanSelf: 'general_active' }),
    );
    expect(citizen.lines.find((l) => l.key === 'sg_srs')?.cap).toBe(15_300);
    expect(citizen.lines.some((l) => l.key === 'sg_cpf_employee')).toBe(true);
    expect(citizen.lines.find((l) => l.key === 'sg_life_insurance')?.more).toBe(true);

    expect(foreigner.lines.find((l) => l.key === 'sg_srs')?.cap).toBe(35_700);
    expect(foreigner.lines.some((l) => l.key === 'sg_cpf_employee')).toBe(false);
    expect(foreigner.lines.some((l) => l.key === 'sg_cpf_topup_self')).toBe(false);
    expect(foreigner.lines.some((l) => l.key === 'sg_nsman')).toBe(false);
    expect(foreigner.lines.find((l) => l.key === 'sg_life_insurance')?.more).toBe(false);
  });

  it('offsets Life Insurance Relief dollar-for-dollar by compulsory CPF (up to S$5,000)', () => {
    const rules = singaporeRules(SG_YA2027, sgAnswers());
    const highCpf = allocateLines(
      rules,
      new Map([
        ['sg_cpf_employee', 12_000],
        ['sg_life_insurance', 3_000],
      ]),
    );
    expect(highCpf.find((r) => r.line.key === 'sg_life_insurance')).toMatchObject({
      allowed: 0,
      limit: 0,
      remaining: 0,
    });
    const lowCpf = allocateLines(
      rules,
      new Map([
        ['sg_cpf_employee', 3_000],
        ['sg_life_insurance', 3_500],
      ]),
    );
    expect(lowCpf.find((r) => r.line.key === 'sg_life_insurance')).toMatchObject({
      allowed: 2_000,
      limit: 2_000,
      remaining: 0,
    });

    // Zero effective cap (CPF >= S$5,000) is not flagged as "full" in overview.
    const overview = overviewEntries(highCpf, rules.groups, {
      items: () => 0,
      missingReceipt: () => false,
    });
    const lifeEntry = [...overview.main, ...overview.more].find(
      (entry) => entry.key === 'sg_life_insurance',
    );
    expect(lifeEntry).toMatchObject({ used: 0, cap: 0, full: false });
  });

  it('caps combined employee and self-employed CPF at the S$37,740 CPF Annual Limit', () => {
    const rules = singaporeRules(SG_YA2027, sgAnswers({ incomeTypes: ['salary', 'business'] }));
    const results = allocateLines(
      rules,
      new Map([
        ['sg_cpf_employee', 20_400],
        ['sg_cpf_self_employed', 25_000],
      ]),
    );
    expect(results.find((r) => r.line.key === 'sg_cpf_employee')?.allowed).toBe(20_400);
    expect(results.find((r) => r.line.key === 'sg_cpf_self_employed')).toMatchObject({
      allowed: 17_340,
      limit: 17_340,
      remaining: 0,
    });
  });

  it('calculates QCR/HCR, Parent Relief (max 2 dependants) and NSman Relief (higher of Self or Wife/Parent)', () => {
    expect(
      sgChildReliefAmount(
        SG_YA2027,
        sgAnswers({ children: { qualifying: 2, disabled: 1 }, childHalfShare: false }),
      ),
    ).toBe(2 * 4_000 + 7_500);
    expect(
      sgChildReliefAmount(
        SG_YA2027,
        sgAnswers({ children: { qualifying: 2, disabled: 0 }, childHalfShare: true }),
      ),
    ).toBe(4_000);
    // Parser clamps total parents to 2, preferring disabled tiers first.
    const parsedParents = parseSingaporeAnswers({
      parents: { staying: 2, stayingDisabled: 1, notStaying: 1, notStayingDisabled: 0 },
    });
    expect(sgParentReliefAmount(SG_YA2027, parsedParents)).toBe(14_000 + 9_000);
    // IRAS grants whichever is higher between NSman Self and NSman Wife/Parent (no stacking).
    expect(
      sgNsmanReliefAmount(SG_YA2027, sgAnswers({ nsmanSelf: 'kah_active', nsmanFamily: 'parent' })),
    ).toBe(5_000);
    expect(
      sgNsmanReliefAmount(SG_YA2027, sgAnswers({ nsmanSelf: 'none', nsmanFamily: 'parent' })),
    ).toBe(750);
  });

  it('computes Working Mother Child Relief for fixed 2024+, percentage pre-2024, and mixed orders', () => {
    const fixedOnly = sgAnswers({
      marital: 'married',
      children: { qualifying: 3, disabled: 0 },
      workingMother: true,
      wmcrFrom2024: 3,
    });
    expect(sgWmcrAmount(SG_YA2027, fixedOnly, 100_000)).toBe(8_000 + 10_000 + 12_000);
    // Total WMCR (including 2024+ fixed amounts) is capped at 100% of earned income.
    expect(sgWmcrAmount(SG_YA2027, fixedOnly, 12_000)).toBe(12_000);

    // 1 pre-2024 child (1st: 15%) + 1 from-2024 child (2nd: S$10,000) on S$100k salary.
    const mixed = sgAnswers({
      marital: 'married',
      children: { qualifying: 2, disabled: 0 },
      workingMother: true,
      wmcrPre2024: 1,
      wmcrFrom2024: 1,
    });
    expect(sgWmcrAmount(SG_YA2027, mixed, 100_000)).toBe(15_000 + 10_000);
    // High earner: pre-2024 child capped at S$50,000 - S$4,000 QCR = S$46,000.
    expect(sgWmcrAmount(SG_YA2027, mixed, 400_000)).toBe(46_000 + 10_000);

    // End-to-end estimate evaluates pre-2024 WMCR from earned income.
    const estimate = estimateTax(
      singaporeRules(SG_YA2027, mixed),
      new Map(),
      income({ salary: 100_000 }),
    );
    expect(estimate.lines.find((r) => r.line.key === 'sg_wmcr')?.allowed).toBe(25_000);

    // Zero earned income with passive income only yields S$0 EIR and S$0 WMCR.
    const passiveOnly = estimateTax(
      singaporeRules(SG_YA2027, fixedOnly),
      new Map(),
      income({ other: 50_000 }),
    );
    expect(passiveOnly.lines.find((r) => r.line.key === 'sg_earned_income')?.allowed).toBe(0);
    expect(passiveOnly.lines.find((r) => r.line.key === 'sg_wmcr')?.allowed).toBe(0);
  });

  it('deducts employment expenses against salary before earned income reliefs, separate from donations', () => {
    const workingMom = sgAnswers({
      marital: 'married',
      children: { qualifying: 1, disabled: 0 },
      workingMother: true,
      wmcrPre2024: 1, // 15% of net earned income
    });
    const rules = singaporeRules(SG_YA2027, workingMom);
    const estimate = estimateTax(
      rules,
      new Map([['sg_employment_expense', 10_000]]),
      income({ salary: 100_000 }),
    );
    expect(estimate.employmentExpenses).toBe(10_000);
    expect(estimate.donations).toBe(0);
    expect(estimate.aggregateIncome).toBe(90_000);
    // Net earned income is 90,000 -> 15% WMCR is 13,500 (not 15,000).
    expect(estimate.lines.find((r) => r.line.key === 'sg_wmcr')?.allowed).toBe(13_500);
    // Claiming employment expenses reduces tax payable and counts in taxSaved.
    expect(estimate.taxSaved).toBeGreaterThan(0);

    // Employment expenses cannot exceed salary to offset passive income.
    const capped = estimateTax(
      singaporeRules(SG_YA2027, sgAnswers()),
      new Map([['sg_employment_expense', 15_000]]),
      income({ salary: 10_000, other: 50_000 }),
    );
    expect(capped.employmentExpenses).toBe(10_000);
    expect(capped.aggregateIncome).toBe(50_000);
    expect(capped.lines.find((r) => r.line.key === 'sg_earned_income')?.allowed).toBe(0);
  });

  it('enforces the S$80,000 overall personal relief cap while keeping 250% donations outside the cap', () => {
    const rules = singaporeRules(
      SG_YA2027,
      sgAnswers({
        marital: 'married',
        ageBand: '55to59',
        children: { qualifying: 2, disabled: 0 },
        workingMother: true,
        wmcrPre2024: 2, // 15% + 20% = 35% of 150k = 52,500
        grandparentCaregiver: true, // 3,000
        parents: { staying: 2, notStaying: 0, stayingDisabled: 0, notStayingDisabled: 0 }, // 18,000
        hasPtr: true,
      }),
    );
    const estimate = estimateTax(
      rules,
      new Map([
        ['sg_cpf_employee', 20_400],
        ['sg_srs', 15_300],
        ['sg_donations', 2_000], // 250% = 5,000 deduction outside the S$80,000 relief cap!
        ['sg_ptr', 1_000],
      ]),
      income({ salary: 150_000 }),
    );
    expect(estimate.reliefCapHit).toBe(true);
    expect(estimate.reliefs).toBe(80_000);
    expect(estimate.donations).toBe(5_000);
    // Chargeable: 150,000 - 5,000 (donations) - 80,000 (capped reliefs) = 65,000.
    // Tax on 65,000: 550 (first 40k) + 7% * 25,000 (1,750) = 2,300; less 1,000 PTR = 1,300.
    expect(estimate.chargeableIncome).toBe(65_000);
    expect(estimate.tax).toBe(2_300);
    expect(estimate.rebates).toBe(1_000);
    expect(estimate.taxPayable).toBe(1_300);
    expect(estimate.balance).toBe(1_300);
  });

  it('files Form B1 (salaried) or Form B (self-employed) by 18 April on myTax Portal, with reminders', () => {
    expect(singaporeFiling(2026, sgAnswers())).toMatchObject({
      form: 'B1',
      dueDate: '2027-04-18',
      graceDate: null,
      filingUrl: 'https://mytax.iras.gov.sg',
      schedule: [],
    });
    expect(singaporeFiling(2026, sgAnswers({ incomeTypes: ['business'] }))).toMatchObject({
      form: 'B',
      dueDate: '2027-04-18',
    });
    const sgProfile: TaxProfile = {
      id: 'sg1',
      country: 'SG',
      year: 2026,
      name: 'Me',
      answers: { ...DEFAULT_SINGAPORE_ANSWERS },
      income: {},
      filedAt: null,
      sortOrder: 0,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };
    const plan = taxReminders([sgProfile], '2026-11-15');
    expect(plan.map((r) => [r.kind, r.day])).toEqual([
      ['year_end', '2026-12-01'],
      ['season', '2027-03-01'],
      ['due', '2027-04-04'],
      ['due', '2027-04-15'],
    ]);
    expect(plan[0]?.params).toMatchObject({ year: 'YA2027', name: 'Me' });
  });
});

describe('tax relief allowed and not-allowed notes', () => {
  it('provides non-empty allowed and not_allowed examples for every MY and SG line, group, and section', () => {
    const myAll = answers({
      marital: 'married',
      spouseIncome: 'none',
      spouseDisabled: true,
      disabled: true,
      incomeTypes: ['salary', 'business', 'rental', 'investment'],
      children: {
        under18: 1,
        preUniversity: 0,
        higherEducation: 0,
        disabled: 0,
        disabledStudying: 0,
      },
      youngestChild: 'upTo2',
      parents: true,
      firstHome: 'upTo500k',
      zakat: true,
    });
    const linesCatalog = en.tax_relief.lines as Record<
      string,
      { allowed?: string; not_allowed?: string }
    >;
    const groupsCatalog = en.tax_relief.groups as Record<
      string,
      { allowed?: string; not_allowed?: string }
    >;

    for (const table of [YA2026, YA2027]) {
      const rules = malaysiaRules(table, myAll);
      for (const line of rules.lines) {
        const copy = linesCatalog[line.copyKey ?? line.key];
        expect(copy?.allowed?.trim().length).toBeGreaterThan(0);
        expect(copy?.not_allowed?.trim().length).toBeGreaterThan(0);
      }
      for (const group of rules.groups) {
        const copy = groupsCatalog[group.key];
        expect(copy?.allowed?.trim().length).toBeGreaterThan(0);
        expect(copy?.not_allowed?.trim().length).toBeGreaterThan(0);
      }
    }

    const sgAll: SingaporeAnswers = {
      ...DEFAULT_SINGAPORE_ANSWERS,
      marital: 'married',
      disabled: true,
      incomeTypes: ['salary', 'business', 'rental', 'investment'],
      spouseSupport: 'disabled_spouse',
      children: { qualifying: 2, disabled: 1 },
      workingMother: true,
      wmcrPre2024: 1,
      wmcrFrom2024: 1,
      grandparentCaregiver: true,
      hasPtr: true,
      parents: { staying: 1, notStaying: 1, stayingDisabled: 0, notStayingDisabled: 0 },
      disabledSiblings: 1,
      nsmanSelf: 'general_active',
      nsmanFamily: 'parent',
    };
    for (const table of [SG_YA2027, SG_YA2028]) {
      const rules = singaporeRules(table, sgAll);
      for (const line of rules.lines) {
        const copy = linesCatalog[line.copyKey ?? line.key];
        expect(copy?.allowed?.trim().length).toBeGreaterThan(0);
        expect(copy?.not_allowed?.trim().length).toBeGreaterThan(0);
      }
    }

    for (const sectionKey of [
      'spending',
      'statements',
      'business',
      'adjustments',
      'sg_adjustments',
      'automatic',
    ] as const) {
      expect(en.tax_relief.section_note[sectionKey].trim().length).toBeGreaterThan(0);
    }
  });
});

describe('salary prefill', () => {
  const entry = (id: string, patch: Record<string, unknown> = {}) => ({
    id,
    type: 'income' as const,
    date: '2026-05-05',
    amount: 3_000,
    currency: 'MYR',
    reportingCurrency: null,
    reportingAmount: null,
    accountAmount: null,
    accountId: null,
    note: null,
    details: null,
    categoryName: 'Salary',
    categoryIcon: null,
    categoryParentName: null,
    ...patch,
  });
  const noAccount = () => null;

  it("adds up the year's salary entries in the profile's currency", () => {
    const entries = [
      entry('may'),
      entry('jun', { date: '2026-06-05', amount: 3_000.5 }),
      entry('last-year', { date: '2025-12-05' }),
      entry('usd', { currency: 'USD', amount: 100 }),
      entry('gift', { categoryName: 'Gift' }),
    ];
    expect(salaryPrefill(entries, taxPeriod(null, 2026), 'MYR', noAccount, new Map())).toEqual({
      salary: 6_000.5,
      count: 2,
    });
  });

  it('takes off what an entry is claimed for as business or rental income', () => {
    // One "Salary" income entry claimed on the business income line counted
    // twice: RM3,000 business income plus the same RM3,000 as salary.
    const entries = [entry('freelance'), entry('pay', { date: '2026-06-05', amount: 5_000 })];
    expect(
      salaryPrefill(
        entries,
        taxPeriod(null, 2026),
        'MYR',
        noAccount,
        new Map([['freelance', 3_000]]),
      ),
    ).toEqual({ salary: 5_000, count: 1 });
    // Claimed in part: the rest is still salary.
    expect(
      salaryPrefill(
        entries,
        taxPeriod(null, 2026),
        'MYR',
        noAccount,
        new Map([['freelance', 1_000]]),
      ),
    ).toEqual({ salary: 7_000, count: 2 });
    // Claimed for more than it is: nothing left, never negative.
    expect(
      salaryPrefill(
        [entry('freelance')],
        taxPeriod(null, 2026),
        'MYR',
        noAccount,
        new Map([['freelance', 4_000]]),
      ),
    ).toEqual({ salary: 0, count: 0 });
  });
});

it('gives an answer a full row when half of one would cut it', () => {
  expect(['Yes', 'Trade paid by bank, 6%', 'Married, separately'].some(needsRow)).toBe(false);
  // Too long, or with a word that would break in the middle.
  expect(needsRow('Other city with over a million registered residents')).toBe(true);
  expect(needsRow('Dienstleistungshonorare')).toBe(true);
  // A wide script fills the half sooner, but breaks anywhere.
  expect(needsRow('常住人口超过一百万的其他城市或地区')).toBe(true);
  expect(needsRow('个体工商户')).toBe(false);
});
