import type { TaxAnswers } from '../../lib/questions';
import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  between,
  defineCountry,
  donation,
  expense,
  incomeLines,
  incomeQuestion,
  instalment,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
} from '../../lib/standard';

const ACT =
  'https://www.incometaxindia.gov.in/documents/d/guest/income_tax_act_2025_as_amended_by_fa_act_2026-pdf';
const Y2026: TaxYearFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Income-tax Act 2025 (sections on each line; old 1961 numbers in brackets): ${ACT}`,
    'Finance Act 2026, First Schedule: https://www.incometaxindia.gov.in/documents/d/guest/finance-act-2026-pdf-1',
    'Income-tax Rules 2026: https://www.incometaxindia.gov.in/documents/d/guest/en-notified-it-rules-2026-20-03-2026-pdf',
    'All 14 cases match both official calculators',
  ],
  opens: '2027-04-01',
  due: '2027-07-31',
  ends: '2027-08-31',
};
/** 2027-28: the new regime's bands stand by law; the old one's are set by each Finance Act. */
const Y2027: TaxYearFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  opens: '2028-04-01',
  due: '2028-07-31',
  ends: '2028-08-31',
};

const NEW: Bands = [
  [400_000, 0],
  [800_000, 0.05],
  [1_200_000, 0.1],
  [1_600_000, 0.15],
  [2_000_000, 0.2],
  [2_400_000, 0.25],
  [Infinity, 0.3],
];
const OLD_FREE = { under60: 250_000, '60to79': 300_000, '80plus': 500_000 };
/** Surcharge on the tax, from each income on; the last one only in the old regime. */
const SURCHARGE = [
  [50_000_000, 0.37, 0.25],
  [20_000_000, 0.25, 0.15],
  [10_000_000, 0.15, 0.1],
  [5_000_000, 0.1, 0],
] as const;
/** The part of a small business's receipts taken as profit (s. 58). */
const PRESUMED = { profession: 0.5, online: 0.06, cash: 0.08, books: null };
const DISABILITY = { none: 0, some: 75_000, severe: 125_000 };

const toTen = (amount: number) => Math.round(Math.floor(amount + 1e-6) / 10 + 1e-9) * 10;

type Regime = 'new' | 'old';
/** The new regime takes almost no claims, so nothing about them is asked with it. */
const canBeOld = (a: TaxAnswers) => a.regime !== 'new';

/** India (Income Tax Department): both regimes worked out, and the cheaper one used. */
export const india = defineCountry({
  code: 'IN',
  currency: 'INR',
  terms: {
    authority: 'Income Tax Department',
    portal: 'e-Filing',
    login: 'PAN',
    document: 'Form 130',
    salary: 'Gross salary',
    withheld: 'TDS',
  },
  copy: { otherIncomeInfo: 'tax_country.in_other_income' },
  years: [Y2026, Y2027],
  period: (year) => ({ start: `${year}-04-01`, end: `${year + 1}-03-31` }),
  yearLabel: (year) => `${year}-${String(year + 1).slice(2)}`,
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        {
          key: 'regime',
          copy: 'in_regime',
          type: 'choice',
          options: ['best', 'new', 'old'],
          initial: 'best',
        },
        {
          key: 'age',
          copy: 'in_age',
          type: 'choice',
          options: ['under60', '60to79', '80plus'],
          names: { under60: '< 60', '60to79': '60-79', '80plus': '80+' },
          initial: 'under60',
        },
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'trade',
          copy: 'in_trade',
          type: 'choice',
          options: ['profession', 'online', 'cash', 'books'],
          initial: 'profession',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
        {
          key: 'disability',
          copy: 'in_disability',
          type: 'choice',
          options: ['none', 'some', 'severe'],
          initial: 'none',
          when: canBeOld,
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'seniorSpouse',
          copy: 'in_senior_spouse',
          type: 'yes_no',
          initial: false,
          // From 60 one's own age raises the same limits.
          when: (a) => canBeOld(a) && a.age === 'under60',
        },
        {
          key: 'seniorParents',
          copy: 'in_senior_parents',
          type: 'yes_no',
          initial: false,
          when: canBeOld,
        },
        {
          key: 'dependant',
          copy: 'in_dependant',
          type: 'choice',
          options: ['none', 'some', 'severe'],
          initial: 'none',
          when: canBeOld,
        },
      ],
    },
    {
      key: 'more',
      questions: [
        {
          key: 'basic',
          copy: 'in_basic',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 1_000_000_000,
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary'),
        },
        {
          key: 'hra',
          copy: 'in_hra',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 1_000_000_000,
          when: (a) =>
            canBeOld(a) && Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary'),
        },
        {
          key: 'metro',
          copy: 'in_metro',
          type: 'yes_no',
          initial: false,
          when: (a) => Number(a.hra) > 0,
        },
        {
          key: 'government',
          copy: 'in_government',
          type: 'yes_no',
          initial: false,
          when: (a) =>
            canBeOld(a) && Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary'),
        },
      ],
    },
  ],
  rules: (_y, a) => {
    const employed = a.incomeTypes.includes('salary');
    const letting = a.incomeTypes.includes('rental');
    const senior = a.age !== 'under60';
    /** Lines of the old regime, said so while either may win and left out of the new one. */
    const oldOnly = a.regime === 'best' ? ({ rule: 'in_old' } as const) : {};
    const inOld = (lines: TaxLine[]) => (a.regime === 'new' ? [] : lines);

    /** Basic pay with dearness allowance; half of the salary until it is entered. */
    const basic = (c: TaxContext) => a.basic || 0.5 * c.income.salary;
    const presumed = PRESUMED[a.trade];
    const business = (c: TaxContext) =>
      presumed === null ? c.businessNet : presumed * c.claimed('business_income');
    const standard = (c: TaxContext, regime: Regime) =>
      Math.min(regime === 'new' ? 75_000 : 50_000, c.income.salary);

    // Off the salary, in the old regime.
    const rentPaid = (c: TaxContext) => c.claimed('in_rent');
    const rentExempt = (c: TaxContext) =>
      a.hra > 0
        ? between(
            0,
            rentPaid(c) - 0.1 * basic(c),
            Math.min(a.hra, (a.metro ? 0.5 : 0.4) * basic(c)),
          )
        : 0;
    const professional = employed
      ? [
          statement('in_professional_tax', 'taxes', 2_500, {
            ...oldOnly,
            official: 'Tax on employment u/s 19(1)',
            law: 's. 19(1) (16(iii))',
            more: true,
          }),
          statement('in_child_allowance', 'children', 288_000, {
            ...oldOnly,
            official: 'Children education and hostel allowance',
            law: 'Sch. III (10(14))',
            more: true,
          }),
        ]
      : [];

    // Homes: a let one, less municipal tax, 30% and its interest; one's own.
    const homeLoan = statement('in_home_loan', 'house', 200_000, {
      ...oldOnly,
      official: 'Interest on borrowed capital, self-occupied house',
      law: 's. 22 (24(b))',
    });
    const letLines: TaxLine[] = letting
      ? [
          expense('in_municipal_tax', 'property-tax', null, {
            gives: (paid, c) => Math.min(paid, c.claimed('rental_income')),
            rate: 1,
            official: 'Tax paid to local authorities',
            law: 's. 21 (23)',
          }),
          statement('in_let_interest', 'personal-loan', null, {
            official: 'Interest on borrowed capital, let house',
            law: 's. 22 (24(b))',
          }),
        ]
      : [];
    const repairs = (c: TaxContext) =>
      0.3 * Math.max(0, c.claimed('rental_income') - c.value('in_municipal_tax'));
    const house = (c: TaxContext, regime: Regime) => {
      const let_ =
        c.claimed('rental_income') -
        c.value('in_municipal_tax') -
        repairs(c) -
        c.value('in_let_interest');
      return regime === 'new'
        ? Math.max(0, let_)
        : Math.max(-200_000, let_ - c.value('in_home_loan'));
    };
    /** A loss in the books comes off rent and other income, never off pay (s. 109). */
    const besidePay = (c: TaxContext, regime: Regime) => {
      const all = house(c, regime) + business(c) + c.income.other;
      return business(c) < 0 ? Math.max(Math.min(0, house(c, regime)), all) : all;
    };
    /** Gross total income. */
    const total = (c: TaxContext, regime: Regime) =>
      Math.max(
        0,
        c.income.salary -
          standard(c, regime) -
          (regime === 'old'
            ? rentExempt(c) + sum(professional.map((line) => c.value(line.key)))
            : 0) +
          besidePay(c, regime),
      );

    const employerPension = employed
      ? [
          statement('in_nps_employer', 'office-building', null, {
            capOf: (c) => (a.regime === 'old' && !a.government ? 0.1 : 0.14) * basic(c),
            official: '80CCD(2): employer’s contribution to NPS',
            law: 's. 124(1) (80CCD(2))',
          }),
        ]
      : [];
    /** The employer's NPS part counts in both regimes, for less in the old one. */
    const pensionPart = (c: TaxContext, regime: Regime) =>
      Math.min(
        c.value('in_nps_employer'),
        (regime === 'new' || a.government ? 0.14 : 0.1) * basic(c),
      );
    const chapter: TaxLine[] = [
      statement('in_savings', 'savings-jar', 150_000, {
        ...oldOnly,
        official: '80C: life insurance, provident fund and others',
        law: 's. 123 (80C)',
      }),
      statement('in_nps', 'retirement', 50_000, {
        ...oldOnly,
        official: '80CCD(1B): contribution to NPS',
        law: 's. 124(3) (80CCD(1B))',
      }),
      statement('in_health', 'health-insurance', senior || a.seniorSpouse ? 50_000 : 25_000, {
        ...oldOnly,
        official: '80D: health insurance, self and family',
        law: 's. 126 (80D)',
      }),
      statement('in_health_parents', 'elderly', a.seniorParents ? 50_000 : 25_000, {
        ...oldOnly,
        official: '80D: health insurance, parents',
        law: 's. 126 (80D)',
      }),
      statement('in_education_loan', 'graduation-cap', null, {
        ...oldOnly,
        official: '80E: interest on education loan',
        law: 's. 129 (80E)',
      }),
      statement('in_deposit_interest', 'bank', senior ? 50_000 : 10_000, {
        ...oldOnly,
        // Of interest that was declared (s. 153, 1).
        capOf: (c) => c.income.other,
        official: senior ? '80TTB: interest on deposits' : '80TTA: interest on savings account',
        law: senior ? 's. 153 (80TTB)' : 's. 153 (80TTA)',
      }),
      // By the patient's age, who may be a spouse or a parent.
      expense(
        'in_illness',
        'hospital',
        senior || a.seniorSpouse || a.seniorParents ? 100_000 : 40_000,
        {
          ...oldOnly,
          official: '80DDB: medical treatment of a specified disease',
          law: 's. 128 (80DDB)',
          more: true,
        },
      ),
      ...(a.dependant === 'none'
        ? []
        : [
            // Only what was spent on them, unlike one's own disability (s. 127, 1).
            expense('in_dependant_care', 'hearing-aid', DISABILITY[a.dependant], {
              ...oldOnly,
              official: '80DD: maintenance and treatment of a dependant with a disability',
              law: 's. 127 (80DD)',
            }),
          ]),
      statement('in_first_home_loan', 'home-insurance', 150_000, {
        ...oldOnly,
        official: '80EEA: interest on loan for a first house property',
        law: 's. 131 (80EEA)',
        more: true,
      }),
      statement('in_vehicle_loan', 'ev-charger', 150_000, {
        ...oldOnly,
        official: '80EEB: interest on loan for an electric vehicle',
        law: 's. 132 (80EEB)',
        more: true,
      }),
    ];
    const fullGifts = donation('in_donations_full', null, {
      ...oldOnly,
      official: '80G: donations, 100% without a limit',
      law: 's. 133 (80G)',
      more: true,
    });
    const fixed = DISABILITY[a.disability];
    const beforeGifts = (c: TaxContext) =>
      Math.max(
        0,
        total(c, 'old') -
          pensionPart(c, 'old') -
          fixed -
          sum(chapter.map((line) => c.value(line.key))),
      );
    const allGifts = (c: TaxContext) => c.value('in_donations') + c.value('in_donations_full');
    const gifts = donation('in_donations', null, {
      ...oldOnly,
      rate: 0.5,
      capOf: (c) => 0.1 * beforeGifts(c),
      official: '80G: donations, 50% with a limit',
      law: 's. 133 (80G)',
    });
    /** Rent without a house rent allowance (80GG). */
    const rentDeduction = (c: TaxContext) => {
      // Nor for someone who lives in a home of their own, whatever its interest (s. 134, 4).
      if (a.hra > 0 || c.claimed('in_home_loan') > 0) return 0;
      const income = beforeGifts(c) - allGifts(c);
      return between(0, rentPaid(c) - 0.1 * income, Math.min(60_000, 0.25 * income));
    };
    const rent = expense('in_rent', 'apartment', null, {
      rule: 'in_rent',
      gives: (_, c) => (a.hra > 0 ? rentExempt(c) : rentDeduction(c)),
      official: a.hra > 0 ? 'House rent allowance, exempt' : '80GG: rent paid (Form 31)',
      law: a.hra > 0 ? 'Sch. III (10(13A))' : 's. 134 (80GG)',
    });

    const taxable = (c: TaxContext, regime: Regime) =>
      toTen(
        Math.max(
          0,
          regime === 'new'
            ? total(c, 'new') - pensionPart(c, 'new')
            : beforeGifts(c) - allGifts(c) - rentDeduction(c),
        ),
      );
    const bands = (regime: Regime): Bands => {
      if (regime === 'new') return NEW;
      const free = OLD_FREE[a.age];
      return [
        [free, 0],
        [500_000, free < 500_000 ? 0.05 : 0],
        [1_000_000, 0.2],
        [Infinity, 0.3],
      ];
    };
    const settle = (c: TaxContext, regime: Regime) => {
      const income = taxable(c, regime);
      const on = (amount: number) => throughBands(amount, bands(regime));
      const gross = on(income);
      // Nothing to pay up to a limit, and just above it no more than what is above.
      const rebate =
        regime === 'old'
          ? income <= 500_000
            ? Math.min(gross, 12_500)
            : 0
          : income <= 1_200_000
            ? Math.min(gross, 60_000)
            : Math.max(0, gross - (income - 1_200_000));
      const step = SURCHARGE.find(([from]) => income > from);
      let surcharge = 0;
      if (step) {
        const [from, rate, below] = step;
        const most = regime === 'new' ? Math.min(rate, 0.25) : rate;
        const relieved = on(from) * (1 + below) + income - from - gross;
        surcharge = Math.min(most * gross, Math.max(0, relieved));
      }
      const cess = Math.round(0.04 * (gross - rebate + surcharge));
      return {
        regime,
        income,
        gross,
        rebate,
        surcharge,
        cess,
        payable: toTen(gross - rebate + surcharge + cess),
      };
    };
    const best = (c: TaxContext) => {
      if (a.regime !== 'best') return settle(c, a.regime);
      const old = settle(c, 'old');
      const now = settle(c, 'new');
      return old.payable < now.payable ? old : now;
    };

    return {
      lines: [
        ...incomeLines(a.incomeTypes).filter(
          ({ key }) =>
            key !== 'rental_expense' && !(key === 'business_expense' && a.trade !== 'books'),
        ),
        ...letLines,
        ...inOld([...professional, homeLoan]),
        ...employerPension,
        ...inOld([...chapter, fullGifts, gifts, rent]),
        ...(employed
          ? [
              auto('in_standard', 'briefcase', 75_000, {
                autoOf: (c) => standard(c, best(c).regime),
                law: 's. 19(1) (16(ia))',
              }),
            ]
          : []),
        ...(letting ? [auto('in_repairs', 'keys', repairs, { law: 's. 22 (24(a))' })] : []),
        ...(fixed > 0
          ? [
              auto('in_disability', 'hearing-aid', fixed, {
                autoOf: (c) => (best(c).regime === 'old' ? fixed : 0),
                law: 's. 154 (80U)',
              }),
            ]
          : []),
        auto('in_rebate', 'taxes', 0, {
          effect: 'tax',
          autoOf: (c) => best(c).rebate,
          law: 's. 156 (87A)',
        }),
      ],
      compute: (c) => {
        const result = best(c);
        return {
          waits:
            besidePay(c, result.regime) - (house(c, result.regime) + business(c) + c.income.other),
          chargeable: result.income,
          tax: result.gross,
          credits: result.rebate,
          extras: [
            { key: 'surcharge', amount: result.surcharge },
            { key: 'in_cess', amount: result.cess },
          ],
          payable: result.payable,
        };
      },
    };
  },
  filing: (y, a) => {
    const business = a.incomeTypes.includes('business');
    const others = a.incomeTypes.some((type) => type !== 'salary');
    const last = instalment(`${y.year + 1}-03-15`, 4, 4);
    return {
      // ITR-3 as well for a set share when all income is above 50 lakh.
      form: business ? (a.trade === 'books' ? 'ITR-3' : 'ITR-4 / ITR-3') : 'ITR-1 / ITR-2',
      url: 'https://www.incometax.gov.in',
      due: business ? y.ends : undefined,
      keep: 7,
      // None from 60 without a business; one payment for a business taxed on a set share.
      schedule:
        !others || (!business && a.age !== 'under60')
          ? []
          : business && a.trade !== 'books'
            ? [instalment(last.date, 1, 1)]
            : [
                instalment(`${y.year}-06-15`, 1, 4),
                instalment(`${y.year}-09-15`, 2, 4),
                instalment(`${y.year}-12-15`, 3, 4),
                last,
              ],
    };
  },
});
