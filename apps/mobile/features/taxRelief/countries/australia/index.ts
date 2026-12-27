import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  defineCountry,
  donation,
  expense,
  floorTo,
  incomeLines,
  incomeQuestion,
  instalment,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
  workday,
} from '../../lib/standard';

/** What changes between Australian income years, in dollars. */
interface AustraliaFigures extends TaxYearFigures {
  bands: Bands;
  /** Working Australians Tax Offset, from 2027-28. */
  worker: number;
  /** Seniors and pensioners tax offset: single, then each of a couple. */
  senior: readonly [Senior, Senior];
  /** Where each surcharge tier starts, for one person. */
  tiers: readonly [number, number, number];
  /** Study loan repayments: where they start, and the second rate. */
  loan: { from: number; next: number; all: number };
  superCap: number;
  /** A kilometre by car, and an hour of work at home. */
  km: number;
  hour: number;
  /** A loss on a home bought after 12 May 2026 only comes off rent. */
  newRentalLosses: boolean;
}

interface Senior {
  most: number;
  from: number;
  /** Half of a couple's joint income has to stay under this. */
  out: number;
}

const ACT = 'https://www.legislation.gov.au';
const TOP = [
  [135_000, 0.3],
  [190_000, 0.37],
  [Infinity, 0.45],
] as const;

const Y2026: AustraliaFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Rates: Income Tax Rates Act 1986 Sch 7: ${ACT}/C2004A03348/latest`,
    `Deductions and offsets: ITAA 1997: ${ACT}/C2004A05138/latest`,
    `$1,000 standard deduction: Act 49 of 2026: ${ACT}/C2026A00049/latest`,
    `Medicare levy: ${ACT}/C2004A03351/latest`,
    `Study loans: HESA 2003 s 154-1: ${ACT}/C2004A01234/latest`,
    'Checked against the Treasury’s 2026 tax cut tables (88 figures)',
  ],
  opens: '2027-07-01',
  // 31 October is a Sunday.
  due: '2027-11-01',
  bands: [[18_200, 0], [45_000, 0.15], ...TOP],
  worker: 0,
  senior: [
    { most: 2_230, from: 36_034, out: 53_874 },
    { most: 1_602, from: 31_847, out: 44_663 },
  ],
  tiers: [105_000, 123_000, 164_000],
  loan: { from: 69_528, next: 129_717, all: 186_051 },
  superCap: 32_500,
  km: 0.91,
  hour: 0.7,
  newRentalLosses: false,
};

/** 2027-28: rates are law; surcharge tiers, study loan limits and the super cap are 2026-27's. */
const Y2027: AustraliaFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  opens: '2028-07-01',
  due: '2028-10-31',
  bands: [[18_200, 0], [45_000, 0.14], ...TOP],
  worker: 250,
  senior: [
    { most: 2_230, from: 37_137, out: 54_977 },
    { most: 1_602, from: 32_822, out: 45_638 },
  ],
  newRentalLosses: true,
};

/** Medicare levy (Medicare Levy Act 1986 s 3 to 8), the same amounts in every year here. */
const LEVY = {
  from: 28_011,
  seniorFrom: 44_268,
  family: 47_238,
  seniorFamily: 61_623,
  child: 4_338,
};
const STANDARD = 1_000;
/** Zone tax offset (ITAA 1936 s 79A), before any part for dependants. */
const ZONE = { none: 0, b: 57, a: 338, special: 1_173 };
/**
 * Private health insurance rebate, by age and tier. From 1 April 2027 the
 * higher rates by age are only for policies that cover a pensioner.
 */
const REBATE = {
  under65: [0.24118, 0.16079, 0.08038, 0],
  '65to66': [0.28139, 0.20098, 0.12058, 0],
  '67to69': [0.28139, 0.20098, 0.12058, 0],
  '70plus': [0.32158, 0.24118, 0.16079, 0],
} as const;

const levyOn = (income: number, from: number) =>
  Math.min(0.02 * income, 0.1 * Math.max(0, income - from));

/** Australia (ATO): the individual return for 1 July to 30 June. */
export const australia = defineCountry({
  code: 'AU',
  currency: 'AUD',
  terms: {
    authority: 'ATO',
    portal: 'myTax',
    login: 'myGov',
    document: 'income statement',
    salary: 'Gross payments',
    withheld: 'PAYG withholding',
  },
  copy: { otherIncomeInfo: 'tax_country.au_other_income' },
  years: [Y2026, Y2027],
  period: (year) => ({ start: `${year}-07-01`, end: `${year + 1}-06-30` }),
  yearLabel: (year) => `${year}-${String(year + 1).slice(2)}`,
  questions: [
    {
      key: 'about',
      questions: [
        { ...RESIDENT, copy: 'au_resident' },
        {
          key: 'age',
          copy: 'au_age',
          type: 'choice',
          options: ['under65', '65to66', '67to69', '70plus'],
          names: { under65: '< 65', '65to66': '65-66', '67to69': '67-69', '70plus': '70+' },
          initial: 'under65',
        },
        {
          key: 'pension',
          copy: 'au_pension',
          type: 'choice',
          options: ['paid', 'qualify', 'no'],
          initial: 'qualify',
          when: (a) => a.age === '67to69' || a.age === '70plus',
        },
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'newRental',
          copy: 'au_new_rental',
          type: 'yes_no',
          initial: false,
          years: [2027],
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('rental'),
        },
        { key: 'medicare', copy: 'au_medicare', type: 'yes_no', initial: true },
        {
          key: 'studyLoan',
          copy: 'au_study_loan',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 500_000,
        },
      ],
    },
    {
      key: 'family',
      questions: [
        { key: 'partner', copy: 'au_partner', type: 'yes_no', initial: false },
        {
          key: 'partnerIncome',
          copy: 'au_partner_income',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 10_000_000,
          when: (a) => a.partner === true,
        },
        {
          key: 'partnerSenior',
          copy: 'au_partner_senior',
          type: 'yes_no',
          initial: false,
          when: (a) =>
            a.partner === true && (a.age === '67to69' || a.age === '70plus') && a.pension !== 'no',
        },
        {
          key: 'family',
          copy: 'au_family',
          type: 'counts',
          rows: [
            { key: 'children', copy: 'au_children' },
            {
              key: 'uncovered',
              copy: 'au_uncovered',
              max: 12,
              when: (a) => a.medicare === true,
            },
          ],
        },
      ],
    },
    {
      key: 'more',
      questions: [
        {
          key: 'unusedSuper',
          copy: 'au_unused_super',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 200_000,
        },
        {
          key: 'zone',
          copy: 'au_zone',
          type: 'choice',
          options: ['none', 'a', 'b', 'special'],
          initial: 'none',
        },
      ],
    },
  ],
  rules: (y, a) => {
    const family = a.partner || a.children > 0;
    const senior = (a.age === '67to69' || a.age === '70plus') && a.pension !== 'no';
    const job = a.incomeTypes.includes('salary');

    const work: TaxLine[] = job
      ? [
          statement('au_home', 'laptop', null, {
            beats: STANDARD,
            per: { amount: y.hour, unit: 'hour' },
            official: 'D5 Other work-related expenses',
            law: 'ITAA 1997 s 8-1, PCG 2023/1',
          }),
          statement('au_car', 'car', null, {
            beats: STANDARD,
            per: { amount: y.km, unit: 'km' },
            official: 'D1 Work-related car expenses',
            law: 'ITAA 1997 s 28-25',
          }),
          expense('au_travel', 'plane', null, {
            beats: STANDARD,
            official: 'D2 Work-related travel expenses',
            law: 'ITAA 1997 s 8-1',
          }),
          expense('au_clothing', 'work-bag', null, {
            beats: STANDARD,
            official: 'D3 Work-related clothing, laundry and dry-cleaning expenses',
            law: 'ITAA 1997 s 8-1',
          }),
          expense('au_study', 'graduation-cap', null, {
            beats: STANDARD,
            official: 'D4 Work-related self-education expenses',
            law: 'ITAA 1997 s 8-1',
          }),
          expense('au_tools', 'toolbox', null, {
            beats: STANDARD,
            official: 'D5 Other work-related expenses',
            law: 'ITAA 1997 s 8-1',
          }),
        ]
      : [];
    const workCosts = (c: TaxContext) => sum(work.map((line) => c.value(line.key)));
    const standard = (c: TaxContext) =>
      job ? Math.max(0, Math.min(STANDARD, c.income.salary) - workCosts(c)) : 0;

    const others: TaxLine[] = [
      ...(job
        ? [
            statement('au_union', 'certificate', null, {
              official: 'D5 Other work-related expenses',
              law: 'ITAA 1997 s 25-130(3)',
            }),
          ]
        : []),
      expense('au_tax_agent', 'calculator', null, {
        official: 'D10 Cost of managing tax affairs',
        law: 'ITAA 1997 s 25-5',
      }),
      statement('au_super', 'retirement', null, {
        // The cap also holds the 12% an employer pays.
        capOf: (c) => a.unusedSuper + Math.max(0, y.superCap - 0.12 * c.income.salary),
        official: 'D12 Personal superannuation contributions',
        law: 'ITAA 1997 s 290-150, 291-20',
      }),
      statement('au_income_protection', 'shield', null, {
        official: 'D15 Other deductions',
        law: 'ITAA 1997 s 8-1',
      }),
      statement('au_investment_costs', 'investment-chart', null, {
        official: 'D7 and D8 Interest and dividend deductions',
        law: 'ITAA 1997 s 8-1',
        more: true,
      }),
    ];
    const gifts: TaxLine[] = [
      donation('au_donations', null, {
        official: 'D9 Gifts or donations',
        law: 'ITAA 1997 s 30-15',
      }),
      // 1,500 to parties and as much again to independents.
      donation('au_political', 3_000, {
        official: 'D9 Gifts or donations',
        law: 'ITAA 1997 s 30-242, 30-243',
        more: true,
      }),
    ];

    /** A business loss waits for later profits unless the business is large enough (Div 35). */
    const business = (c: TaxContext) =>
      c.businessNet >= 0 ||
      (c.claimed('business_income') >= 20_000 && c.income.salary + c.income.other < 250_000)
        ? c.businessNet
        : 0;
    const rent = (c: TaxContext) =>
      y.newRentalLosses && a.newRental ? Math.max(0, c.rentalNet) : c.rentalNet;
    const taxable = (c: TaxContext) =>
      floorTo(
        Math.max(
          0,
          c.income.salary +
            business(c) +
            rent(c) +
            c.income.other -
            workCosts(c) -
            standard(c) -
            sum([...others, ...gifts].map((line) => c.value(line.key))),
        ),
      );
    /** What the surcharge, loan and seniors tests look at: losses and super go back in. */
    const tested = (c: TaxContext) => taxable(c) + Math.max(0, -rent(c)) + c.value('au_super');

    const basic = (c: TaxContext) => throughBands(taxable(c), y.bands);
    const tier = (c: TaxContext) => {
      const income = tested(c) + (a.partner ? a.partnerIncome : 0);
      const more = Math.max(0, a.children - 1) * 1_500;
      return y.tiers.filter((from) => income > (family ? 2 * from + more : from)).length;
    };

    const tax = { effect: 'tax' } as const;
    const lowIncome = (c: TaxContext) => {
      const income = taxable(c);
      return income <= 45_000
        ? 700 - 0.05 * Math.max(0, income - 37_500)
        : Math.max(0, 325 - 0.015 * (income - 45_000));
    };
    /** What a partner's own offset leaves over once it has met the partner's tax. */
    const partnerOffset = () => {
      if (!a.partnerSenior) return { own: 0, spare: 0 };
      const { most, from } = y.senior[1];
      const own = Math.ceil(Math.max(0, most - 0.125 * Math.max(0, a.partnerIncome - from)));
      return { own, spare: Math.max(0, own - throughBands(a.partnerIncome, y.bands)) };
    };
    const seniorOffset = (c: TaxContext) => {
      const { most, from, out } = y.senior[a.partner ? 1 : 0];
      const income = tested(c);
      if (a.partner && (income + a.partnerIncome) / 2 >= out) return 0;
      const all = most + partnerOffset().spare;
      return Math.ceil(Math.max(0, all - 0.125 * Math.max(0, income - from)));
    };
    const smallBusiness = (c: TaxContext) =>
      taxable(c) > 0
        ? Math.min(1_000, 0.16 * basic(c) * Math.min(1, Math.max(0, c.businessNet) / taxable(c)))
        : 0;
    const worker = (c: TaxContext) =>
      Math.min(
        y.worker,
        throughBands(
          Math.max(0, c.income.salary - workCosts(c) - standard(c) + business(c)),
          y.bands,
        ),
      );
    const offsets: TaxLine[] = [
      auto('au_low_income', 'savings-jar', 700, {
        ...tax,
        autoOf: lowIncome,
        law: 'ITAA 1997 s 61-115',
      }),
      ...(y.worker > 0
        ? [
            auto('au_worker', 'briefcase', y.worker, {
              ...tax,
              autoOf: worker,
              law: 'ITAA 1997 s 61-155',
            }),
          ]
        : []),
      ...(senior
        ? [auto('au_senior', 'elderly', seniorOffset, { ...tax, law: 'ITAA 1936 s 160AAAA' })]
        : []),
      ...(a.incomeTypes.includes('business')
        ? [
            auto('au_small_business', 'freelance', smallBusiness, {
              ...tax,
              law: 'ITAA 1997 s 328-360',
            }),
          ]
        : []),
      ...(a.zone === 'none'
        ? []
        : [auto('au_zone', 'globe-shield', ZONE[a.zone], { ...tax, law: 'ITAA 1936 s 79A' })]),
    ];
    const claims: TaxLine[] = [
      // Less and less from a partner's income of 37,000, nothing from 40,000.
      ...(a.partner && a.partnerIncome < 40_000
        ? [
            statement('au_spouse_super', 'couple', Math.min(3_000, 40_000 - a.partnerIncome), {
              ...tax,
              rate: 0.18,
              official: 'T3 Superannuation contributions on behalf of your spouse',
              law: 'ITAA 1997 s 290-230',
              more: true,
            }),
          ]
        : []),
      ...(senior
        ? []
        : [
            statement('au_benefits', 'cash', null, {
              ...tax,
              // The regulation's own rate, whatever the lowest band is, and again above 45,000.
              rate: 0.15,
              gives: (above) => 0.15 * above + 0.15 * Math.max(0, above - 39_000),
              floor: 6_000,
              official: 'Beneficiary tax offset',
              law: 'ITAA 1936 s 160AAA',
              more: true,
            }),
          ]),
    ];
    const paidOut: TaxLine[] = [
      statement('au_private_health', 'health-insurance', null, {
        ...tax,
        refundable: true,
        // The return asks for the policy whatever the rebate comes to.
        reported: true,
        gives: (paid, c) => {
          const byAge = REBATE[a.age][tier(c)] ?? 0;
          const plain = REBATE.under65[tier(c)] ?? 0;
          // Nine months of 2026-27 are still on the old rates.
          const old = senior && a.pension === 'paid' ? 1 : y.year === 2026 ? 0.75 : 0;
          return paid * (old * byAge + (1 - old) * plain);
        },
        official: 'Private health insurance policy details',
        law: 'Private Health Insurance Act 2007 s 22-15',
      }),
      statement('au_franking', 'stocks', null, {
        ...tax,
        refundable: true,
        official: 'Franking credit, question 11',
        law: 'ITAA 1997 s 207-20',
      }),
    ];

    return {
      lines: [
        ...incomeLines(a.incomeTypes),
        ...work,
        ...others,
        ...gifts,
        ...claims,
        ...paidOut,
        ...(job
          ? [
              auto('au_standard', 'taxes', STANDARD, {
                autoOf: standard,
                law: 'ITAA 1997 s 25-130',
              }),
            ]
          : []),
        ...offsets,
      ],
      compute: (c) => {
        const income = taxable(c);
        const due = basic(c);
        const used = Math.min(due, sum([...offsets, ...claims].map((line) => c.value(line.key))));

        // The levy, less for a family on a low joint income.
        const isSenior = c.value('au_senior') > 0;
        const partnerIsSenior = partnerOffset().own > 0;
        const from = isSenior ? LEVY.seniorFrom : LEVY.from;
        const partnerIncome = a.partner ? a.partnerIncome : 0;
        const together = income + partnerIncome;
        const limit =
          (isSenior || partnerIsSenior ? LEVY.seniorFamily : LEVY.family) + LEVY.child * a.children;
        const own = levyOn(income, from);
        const partnerLevy = levyOn(partnerIncome, partnerIsSenior ? LEVY.seniorFrom : LEVY.from);
        const reduction = family
          ? Math.max(0, 0.02 * limit - 0.08 * Math.max(0, together - limit))
          : 0;
        const theirs = partnerLevy > 0 && together > 0 ? (reduction * partnerIncome) / together : 0;
        const less =
          family && together <= limit
            ? own
            : Math.min(own, reduction - theirs + Math.max(0, theirs - partnerLevy));
        const levy = a.medicare ? own - less : 0;

        const test = tested(c);
        const surcharge =
          a.medicare && test > LEVY.from
            ? (income * ([0, 0.01, 0.0125, 0.015][tier(c)] ?? 0) * a.uncovered) / 12
            : 0;
        const { from: start, next, all } = y.loan;
        const repayment =
          less > 0 || test <= start
            ? 0
            : test >= all
              ? 0.1 * test
              : 0.15 * (Math.min(test, next) - start) + 0.17 * Math.max(0, test - next);
        const extras = [
          { key: 'au_medicare', amount: levy },
          { key: 'au_surcharge', amount: surcharge },
          { key: 'au_study_loan', amount: Math.min(a.studyLoan, repayment) },
        ];
        const back = sum(paidOut.map((line) => c.value(line.key)));
        return {
          // Losses that may not come off other income (ITAA 1997 div. 35, and new rentals).
          waits: business(c) - c.businessNet + rent(c) - c.rentalNet,
          chargeable: income,
          tax: due,
          credits: used + back,
          extras,
          payable: due - used - back + sum(extras.map(({ amount }) => amount)),
        };
      },
    };
  },
  filing: (y, a) => ({
    form: 'Individual tax return',
    url: 'https://my.gov.au',
    payBy: workday(`${y.year + 1}-11-21`),
    keep: 5,
    schedule: a.incomeTypes.some((type) => type !== 'salary')
      ? [
          instalment(`${y.year}-10-28`, 1, 4),
          instalment(`${y.year + 1}-02-28`, 2, 4),
          instalment(`${y.year + 1}-04-28`, 3, 4),
          instalment(`${y.year + 1}-07-28`, 4, 4),
        ]
      : [],
  }),
});
