import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  defineCountry,
  eachOf,
  expense,
  incomeLines,
  incomeQuestion,
  interim,
  investment,
  lossOf,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
} from '../../lib/standard';

/** What changes between Irish tax years, in euro. */
interface IrelandFigures extends TaxYearFigures {
  /** The standard rate band: single, with a single parent's credit, and a couple's. */
  band: { single: number; parent: number; joint: number; second: number };
  personal: number;
  /** Employee and Earned Income credits. */
  work: number;
  homeCarer: number;
  /** Universal Social Charge. */
  usc: Bands;
  prsi: number;
  /** Rent that counts, for one person. */
  rent: number;
  /** Interest above 2022's that counts, at half; null once the relief has ended. */
  mortgage: number | null;
}

const REV = 'https://www.revenue.ie/en';
const Y2026: IrelandFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Tax relief charts 2026: ${REV}/personal-tax-credits-reliefs-and-exemptions/tax-relief-charts/index.aspx`,
    'Finance Act 2025, Taxes Consolidation Act 1997 (sections on each line)',
    'Checked against all 52 rows of the Department of Finance 2026 tables: https://assets.gov.ie/static/documents/15569ee3/Budget_2026_Tax_Policy_Changes_Book.pdf',
  ],
  opens: '2027-01-01',
  due: '2027-10-31',
  band: { single: 44_000, parent: 48_000, joint: 53_000, second: 35_000 },
  personal: 2_000,
  work: 2_000,
  homeCarer: 1_950,
  usc: [
    [12_012, 0.005],
    [28_700, 0.02],
    [70_044, 0.03],
    [Infinity, 0.08],
  ],
  prsi: 0.042375,
  rent: 5_000,
  mortgage: 6_250,
};

/** 2027: Finance Act 2026. Mortgage interest relief has ended. */
const Y2027: IrelandFigures = {
  ...Y2026,
  year: 2027,
  sources: [...Y2026.sources, 'Finance Act 2026 s. 2 to 4 (bands, credits, USC, rent)'],
  opens: '2028-01-01',
  due: '2028-10-31',
  band: { single: 46_500, parent: 50_500, joint: 55_500, second: 37_500 },
  personal: 2_125,
  work: 2_125,
  homeCarer: 2_050,
  usc: [
    [12_012, 0.005],
    [30_300, 0.02],
    [70_044, 0.03],
    [Infinity, 0.08],
  ],
  prsi: 0.043875,
  rent: 5_750,
  mortgage: null,
};

/** The share of earnings a pension payment may be, by age (s. 774, 787). */
const PENSION_SHARE = {
  under30: 0.15,
  '30s': 0.2,
  '40s': 0.25,
  '50to54': 0.3,
  '55to59': 0.35,
  '60to64': 0.4,
  '65to69': 0.4,
  '70plus': 0.4,
};
/** What no fees count for, once a claim: full-time, or part-time courses only. */
const TUITION_OFF = { full: 2_350, part: 1_175 };
/** A widowed parent's extra credit, by the years since (s. 463). */
const BEREAVED = {
  longer: 0,
  same: 0,
  one: 3_600,
  two: 3_150,
  three: 2_700,
  four: 2_250,
  five: 1_800,
};

/** Ireland (Revenue): income tax and USC, with credits that never pay out. */
export const ireland = defineCountry({
  code: 'IE',
  currency: 'EUR',
  // Revenue wants it in by the day itself, weekend or not.
  paysOnMonday: false,
  terms: {
    authority: 'Revenue',
    portal: 'myAccount',
    login: 'MyGovID',
    document: 'Employment Detail Summary',
    salary: 'Gross pay',
    withheld: 'Income tax + USC',
  },
  copy: { otherIncomeInfo: 'tax_country.ie_other_income' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        {
          key: 'status',
          copy: 'ie_status',
          type: 'choice',
          options: ['single', 'joint', 'widowed'],
          initial: 'single',
        },
        {
          key: 'age',
          copy: 'age',
          type: 'choice',
          options: ['under30', '30s', '40s', '50to54', '55to59', '60to64', '65to69', '70plus'],
          names: {
            under30: '< 30',
            '30s': '30-39',
            '40s': '40-49',
            '50to54': '50-54',
            '55to59': '55-59',
            '60to64': '60-64',
            '65to69': '65-69',
            '70plus': '70+',
          },
          initial: '30s',
        },
        {
          key: 'spouse65',
          copy: 'ie_spouse_65',
          type: 'yes_no',
          initial: false,
          when: (a) => a.status === 'joint' && a.age !== '65to69' && a.age !== '70plus',
        },
        incomeQuestion(['salary', 'business', 'rental', 'investment']),
        {
          key: 'landlord',
          copy: 'ie_landlord',
          type: 'yes_no',
          initial: false,
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('rental'),
        },
        {
          key: 'sideIncome',
          copy: 'ie_side_income',
          type: 'yes_no',
          initial: true,
          when: (a) =>
            Array.isArray(a.incomeTypes) &&
            !a.incomeTypes.includes('business') &&
            (a.incomeTypes.includes('rental') || a.incomeTypes.includes('investment')),
        },
        {
          key: 'welfare',
          copy: 'ie_welfare',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 100_000,
        },
        {
          key: 'spouseWelfare',
          copy: 'ie_spouse_welfare',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 100_000,
          when: (a) => a.status === 'joint',
        },
        {
          key: 'medicalCard',
          copy: 'ie_medical_card',
          type: 'yes_no',
          initial: false,
          // The lower charge is everyone's from 70.
          when: (a) => a.age !== '70plus',
        },
        {
          key: 'spouseCard',
          copy: 'ie_spouse_card',
          type: 'yes_no',
          initial: false,
          when: (a) => a.status === 'joint',
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'homeCarer',
          copy: 'ie_home_carer',
          type: 'yes_no',
          initial: false,
          when: (a) => a.status === 'joint',
        },
        {
          key: 'bereaved',
          copy: 'ie_bereaved',
          type: 'choice',
          options: ['longer', 'same', 'one', 'two', 'three', 'four', 'five'],
          initial: 'longer',
          when: (a) => a.status === 'widowed',
        },
        {
          key: 'singleParent',
          copy: 'ie_single_parent',
          type: 'yes_no',
          initial: false,
          // In the year of the death the credit is still a couple's.
          when: (a) => a.status !== 'joint' && !(a.status === 'widowed' && a.bereaved === 'same'),
        },
        {
          key: 'people',
          copy: 'ie_people',
          type: 'counts',
          rows: [
            { key: 'courses', copy: 'ie_courses' },
            { key: 'incapacitated', copy: 'ie_incapacitated' },
            { key: 'relatives', copy: 'ie_relatives' },
            { key: 'insuredChildren', copy: 'ie_insured_children' },
            { key: 'blind', copy: 'ie_blind', max: 2 },
          ],
        },
        {
          key: 'partTime',
          copy: 'ie_part_time',
          type: 'yes_no',
          initial: false,
          when: (a) => Number(a.courses) > 0,
        },
      ],
    },
  ],
  rules: (y, a) => {
    const joint = a.status === 'joint';
    const over65 = a.age === '65to69' || a.age === '70plus' || a.spouse65;
    const employed = a.incomeTypes.includes('salary');
    const earnings = (c: TaxContext) => c.income.salary + Math.max(0, c.businessNet);
    /** The State pension and other taxed welfare: no USC or PRSI on it, but the employee credit. */
    const welfare = (_: TaxContext) => a.welfare;
    /** The spouse's pay and welfare: USC is on the pay alone. */
    const theirs = (c: TaxContext) => (joint ? c.income.spouse + a.spouseWelfare : 0);
    const tuitionOff = a.partTime ? TUITION_OFF.part : TUITION_OFF.full;
    const dividends = (c: TaxContext) => c.claimed('ie_dividends');
    const unearned = (c: TaxContext) => Math.max(0, c.rentalNet) + dividends(c) + c.income.other;

    const income: TaxLine[] = [
      statement('ie_pension', 'retirement', null, {
        capOf: (c) => PENSION_SHARE[a.age] * Math.min(earnings(c), 115_000),
        official: 'AVC, PRSA or RAC contributions (Job tab)',
        law: 'TCA 1997 s. 774, 787',
      }),
      statement('ie_flat_rate', 'work-bag', null, {
        official: 'Flat rate expenses (Job tab)',
        law: 'TCA 1997 s. 114',
      }),
      expense('ie_remote', 'laptop', null, {
        rate: 0.3,
        official: 'Remote working relief (Job tab)',
        law: 'TCA 1997 s. 114A',
      }),
      expense('ie_work_costs', 'briefcase', null, {
        official: 'Other PAYE expenses (Job tab)',
        law: 'TCA 1997 s. 114',
        more: true,
      }),
      expense('ie_nursing_home', 'elderly', null, {
        official: 'Nursing home expenses (Health tab)',
        law: 'TCA 1997 s. 469',
        more: true,
      }),
      expense('ie_carer', 'community', 75_000, {
        official: 'Employing a carer (Family tab)',
        law: 'TCA 1997 s. 467',
        more: true,
      }),
      statement('ie_income_protection', 'shield', null, {
        capShare: 0.1,
        official: 'Income protection (Health tab)',
        law: 'TCA 1997 s. 471',
        more: true,
      }),
      statement('ie_maintenance', 'family-group', null, {
        official: 'Maintenance payments',
        law: 'TCA 1997 s. 1025',
        more: true,
      }),
    ];
    // 1,000 for each adult on the policy, 500 for each child.
    const insured = (joint ? 2_000 : 1_000) + 500 * a.insuredChildren;
    const credits: TaxLine[] = [
      expense('ie_health', 'medical-bag', null, {
        effect: 'tax',
        rate: 0.2,
        official: 'Health expenses (Health tab)',
        law: 'TCA 1997 s. 469',
      }),
      expense('ie_rent', 'apartment', y.rent * (joint ? 2 : 1), {
        effect: 'tax',
        rate: 0.2,
        official: 'Rent Tax Credit (Family tab)',
        law: 'TCA 1997 s. 473B',
      }),
      ...(a.courses > 0
        ? [
            expense('ie_tuition', 'graduation-cap', 7_000 * a.courses - tuitionOff, {
              ...eachOf('person', a.courses),
              effect: 'tax',
              rate: 0.2,
              floor: tuitionOff,
              official: 'Third Level Fees (Family tab)',
              law: 'TCA 1997 s. 473A',
            }),
          ]
        : []),
      ...(y.mortgage
        ? [
            statement('ie_mortgage', 'house', y.mortgage, {
              effect: 'tax',
              rate: 0.1,
              official: 'Mortgage Interest Tax Credit (Family tab)',
              law: 'TCA 1997 s. 473C',
            }),
          ]
        : []),
      statement('ie_employer_insurance', 'health-insurance', insured, {
        ...eachOf('person', (joint ? 2 : 1) + a.insuredChildren),
        effect: 'tax',
        rate: 0.2,
        official: 'Employer paid health insurance (Health tab)',
        law: 'TCA 1997 s. 470',
        more: true,
      }),
    ];

    const tax = { effect: 'tax' } as const;
    // In the year a spouse dies, the credit is still a couple's.
    const newlyWidowed = a.status === 'widowed' && a.bereaved === 'same';
    const fixed: TaxLine[] = [
      auto('ie_personal', 'taxes', y.personal * (joint || newlyWidowed ? 2 : 1), {
        ...tax,
        law: 'TCA 1997 s. 461',
      }),
    ];
    const give = (key: string, icon: string, amount: number, section: string) => {
      if (amount > 0)
        fixed.push(auto(key, icon, amount, { ...tax, law: `TCA 1997 s. ${section}` }));
    };
    give(
      'ie_widowed',
      'heart',
      a.status === 'widowed' && !a.singleParent && !newlyWidowed ? 540 : 0,
      '461A',
    );
    give('ie_single_parent', 'children', a.singleParent && !newlyWidowed ? 1_900 : 0, '462B');
    give('ie_widowed_parent', 'heart', a.singleParent ? BEREAVED[a.bereaved] : 0, '463');
    give('ie_incapacitated', 'hearing-aid', a.incapacitated * 3_800, '465');
    give('ie_relatives', 'family-group', a.relatives * 305, '466');
    give('ie_age', 'elderly', over65 ? (joint ? 490 : 245) : 0, '464');
    give('ie_blind', 'eye-care', Math.min(a.blind, joint ? 2 : 1) * 1_950, '468');

    const workCredit = (c: TaxContext) =>
      Math.min(y.work, 0.2 * (earnings(c) + welfare(c))) +
      (joint ? Math.min(y.work, 0.2 * theirs(c)) : 0);
    /** Half of what a home carer, the one who earns less, makes above 7,200 comes off the credit. */
    const carerCredit = (c: TaxContext) => {
      const carer = Math.min(earnings(c) + unearned(c), c.income.spouse);
      return a.homeCarer ? Math.max(0, y.homeCarer - Math.max(0, carer - 7_200) / 2) : 0;
    };
    const landlord = (c: TaxContext) =>
      a.landlord ? Math.min(1_000, 0.2 * Math.max(0, c.rentalNet)) : 0;

    /** One person's USC. */
    const uscOn = (base: number, reduced: boolean) =>
      base <= 13_000
        ? 0
        : throughBands(
            base,
            reduced && base <= 60_000
              ? [
                  [12_012, 0.005],
                  [Infinity, 0.02],
                ]
              : y.usc,
          );

    return {
      lines: [
        ...incomeLines(a.incomeTypes).map((line) =>
          line.key === 'rental_expense' ? { ...line, copyKey: 'ie_rental_expense' } : line,
        ),
        ...(a.incomeTypes.includes('investment') ? [investment('ie_dividends', 'stocks')] : []),
        ...credits,
        ...income,
        ...(employed || a.incomeTypes.includes('business') || joint || a.welfare > 0
          ? [auto('ie_work_credit', 'briefcase', workCredit, { ...tax, law: 'TCA 1997 s. 472' })]
          : []),
        ...fixed,
        ...(a.homeCarer
          ? [auto('ie_home_carer', 'house', carerCredit, { ...tax, law: 'TCA 1997 s. 466A' })]
          : []),
        ...(a.landlord
          ? [auto('ie_landlord', 'keys', landlord, { ...tax, law: 'TCA 1997 s. 480C' })]
          : []),
      ],
      joint,
      answered: a.welfare + a.spouseWelfare,
      base: (c) => c.total + a.welfare + a.spouseWelfare,
      compute: (c) => {
        const off = sum(income.map((line) => c.value(line.key)));
        // A trading loss comes off the year's other income, then off the spouse's (s. 381).
        const loss = lossOf(c.businessNet);
        // Costs of the user's own work come off that income; the rest comes off a couple's
        // together, and does not narrow their wider band (s. 15(4), 1017).
        const forWork = ['ie_pension', 'ie_flat_rate', 'ie_remote', 'ie_work_costs'];
        const ofWork = sum(forWork.map((key) => c.value(key)));
        const mine = Math.max(0, earnings(c) + welfare(c) + unearned(c) - ofWork);
        const own = Math.max(0, mine - loss);
        const chargeable = Math.max(0, mine + theirs(c) - loss - (off - ofWork));
        const given =
          sum([...credits, ...fixed].map((line) => c.value(line.key))) +
          workCredit(c) +
          landlord(c);
        const lower = Math.min(own, theirs(c));
        const settle = (band: number, more: number) => {
          const gross = throughBands(chargeable, [
            [band, 0.2],
            [Infinity, 0.4],
          ]);
          return { gross, used: Math.min(gross, given + more) };
        };
        const single = a.singleParent && !newlyWidowed ? y.band.parent : y.band.single;
        const usual = settle(joint ? y.band.joint + Math.min(y.band.second, lower) : single, 0);
        // A home carer's credit, or the wider band for a second income, not both.
        const carer = a.homeCarer ? settle(y.band.joint, carerCredit(c)) : usual;
        let best = carer.gross - carer.used < usual.gross - usual.used ? carer : usual;

        // From 65: nothing up to a limit, then at most 40% of what is above it.
        const total = earnings(c) + welfare(c) + unearned(c) + theirs(c);
        const measured = total - loss - ofWork - c.value('ie_maintenance');
        const limit = joint ? 36_000 : 18_000;
        if (over65 && measured < limit * 2) {
          const most = Math.max(0, 0.4 * (measured - limit));
          if (best.gross - best.used > most) best = { gross: best.gross, used: best.gross - most };
        }

        const uscBase = earnings(c) + unearned(c) - c.value('ie_maintenance');
        const usc =
          uscOn(uscBase, a.age === '70plus' || a.medicalCard) +
          0.03 * Math.max(0, uscBase - c.income.salary - 100_000) +
          (joint ? uscOn(c.income.spouse, a.spouseCard) : 0);
        // A PAYE worker's PRSI is final in payroll; Form 11 charges it on the
        // rest: with a least of 650 for the self-employed (class S), without
        // one on an employee's other income (class K), and never on a pensioner.
        const selfAssessed = Math.max(0, c.businessNet) + unearned(c);
        const pensioner = a.age === '70plus' || (a.age === '65to69' && a.welfare > 0);
        const classS = a.incomeTypes.includes('business') || c.income.salary === 0;
        const prsi =
          pensioner || selfAssessed < 5_000 || (!classS && selfAssessed === 5_000)
            ? 0
            : Math.max(classS ? 650 : 0, y.prsi * selfAssessed);
        // The 25% a company held back counts as tax paid, back to nothing and beyond.
        const heldBack = 0.25 * dividends(c);
        const extras = [
          { key: 'ie_usc', amount: usc },
          { key: 'ie_prsi', amount: prsi },
        ];
        return {
          waits: lossOf(c.rentalNet),
          chargeable,
          tax: best.gross,
          credits: best.used + heldBack,
          extras,
          payable: best.gross - best.used + usc + prsi - heldBack,
        };
      },
    };
  },
  filing: (y, a) => {
    // A little beside pay goes on the PAYE return, with the tax taken through credits.
    const selfAssessed =
      a.incomeTypes.includes('business') ||
      (a.sideIncome && a.incomeTypes.some((type) => type !== 'salary'));
    return {
      form: selfAssessed ? 'Form 11' : 'PAYE Income Tax Return',
      url: selfAssessed ? 'https://www.ros.ie' : 'https://www.revenue.ie/myaccount',
      // An employee may claim for four years.
      due: selfAssessed ? y.due : `${y.year + 4}-12-31`,
      // What an employee still owes, Revenue takes from later pay.
      payBy: selfAssessed ? undefined : 'bill',
      keep: 6,
      // Preliminary tax for the year itself.
      schedule: selfAssessed ? [interim(`${y.year}-10-31`)] : [],
    };
  },
});
