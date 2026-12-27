import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  defineCountry,
  donation,
  expense,
  incomeLines,
  incomeQuestion,
  instalment,
  lossOf,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
} from '../../lib/standard';

/** What changes between New Zealand tax years, in dollars. */
interface NewZealandFigures extends TaxYearFigures {
  /** ACC earners' levy: its rate, and the pay it stops at. */
  acc: { rate: number; ceiling: number };
  /** The most donations a credit is given for. */
  donations: number | null;
  /** Provisional tax falls due on these days. */
  provisional: readonly [string, string, string];
}

const IRD = 'https://www.ird.govt.nz';
/** The rates in force and withheld; the yearly Act confirming them had not passed by December 2026. */
const Y2026: NewZealandFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    'Income Tax Act 2007 (sections on each line)',
    `Rates and PAYE tables: ${IRD}/-/media/project/ir/home/documents/forms-and-guides/ir300---ir399/ir340/ir340-apr-2026.pdf`,
    `FamilyBoost: ${IRD}/familyboost/how-much-familyboost-can-you-claim`,
    'Matches all 14,871 rows of the 2026-27 PAYE tables to the cent',
  ],
  opens: '2027-04-01',
  due: '2027-07-07',
  acc: { rate: 0.0175, ceiling: 156_641 },
  donations: null,
  provisional: ['2026-08-28', '2027-01-15', '2027-05-07'],
};

/** 2027-28: levy and donation limit are law; family amounts were still to be confirmed. */
const Y2027: NewZealandFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  sources: [
    ...Y2026.sources,
    `ACC levy: ${IRD}/acclevy`,
    'Donation limit of $100,000: https://www.taxpolicy.ird.govt.nz/-/media/project/ir/tp/publications/2026/ac-taxation-budget-measures.pdf',
  ],
  opens: '2028-04-01',
  due: '2028-07-07',
  acc: { rate: 0.0183, ceiling: 160_244 },
  donations: 100_000,
  provisional: ['2027-08-30', '2028-01-17', '2028-05-08'],
};

const BANDS: Bands = [
  [15_600, 0.105],
  [53_500, 0.175],
  [78_100, 0.3],
  [180_000, 0.33],
  [Infinity, 0.39],
];
const cents = (amount: number) => Math.floor(amount * 100 + 1e-6) / 100;

/** New Zealand (Inland Revenue), from 1 April to 31 March. */
export const newZealand = defineCountry({
  code: 'NZ',
  currency: 'NZD',
  terms: {
    authority: 'Inland Revenue',
    portal: 'myIR',
    login: 'myIR user ID',
    document: 'income summary',
    salary: 'Gross salary',
    withheld: 'PAYE + RWT',
  },
  copy: { otherIncomeInfo: 'tax_country.nz_other_income' },
  years: [Y2026, Y2027],
  period: (year) => ({ start: `${year}-04-01`, end: `${year + 1}-03-31` }),
  yearLabel: (year) => `${year}-${String(year + 1).slice(2)}`,
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        incomeQuestion(['salary', 'business', 'rental']),
        { key: 'supported', copy: 'nz_supported', type: 'yes_no', initial: false },
      ],
    },
    {
      key: 'family',
      questions: [
        { key: 'childcare', copy: 'nz_childcare', type: 'yes_no', initial: false },
        {
          key: 'partnerIncome',
          copy: 'nz_partner_income',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 10_000_000,
          when: (a) => a.childcare === true,
        },
      ],
    },
  ],
  rules: (y, a) => {
    const tax = { effect: 'tax' } as const;
    const costs: TaxLine[] = [
      statement('nz_income_protection', 'shield', null, {
        official: 'Other expenses (Box 29)',
        law: 'ITA 2007 s DA 1',
      }),
      expense('nz_tax_agent', 'calculator', null, {
        official: 'Other expenses (Box 29)',
        law: 'ITA 2007 s DB 3, DB 3B',
      }),
      statement('nz_investment_costs', 'investment-chart', null, {
        official: 'Other expenses (Box 29)',
        law: 'ITA 2007 s DB 6',
        more: true,
      }),
    ];
    const gross = (c: TaxContext) =>
      c.income.salary +
      c.businessNet +
      // A loss on rent waits for later rent; one on a business does not.
      Math.max(0, c.rentalNet) +
      c.income.other;
    const taxable = (c: TaxContext) =>
      Math.max(0, gross(c) - sum(costs.map((line) => c.value(line.key))));
    const earner = (c: TaxContext) => {
      const income = taxable(c);
      if (income < 24_000) return 0;
      return cents(Math.max(0, 520 - 0.13 * Math.max(0, income - 66_000)));
    };

    const gifts = donation('nz_donations', y.donations, {
      ...tax,
      refundable: true,
      rate: 1 / 3,
      gives: (given) => cents(given / 3),
      capOf: taxable,
      official: 'Donation tax credit (IR526)',
      law: 'ITA 2007 s LD 1',
    });
    const boost = a.childcare
      ? [
          expense('nz_family_boost', 'childcare', null, {
            ...tax,
            refundable: true,
            // Worked out by quarter, on what a household earns in it.
            gives: (fees, c) => {
              const quarter = (gross(c) + a.partnerIncome) / 4;
              const most = Math.max(0, 1_560 - 0.07 * Math.max(0, quarter - 35_000));
              return 4 * cents(Math.min((0.4 * fees) / 4, most));
            },
            official: 'FamilyBoost',
            law: 'ITA 2007 s MH 3',
          }),
        ]
      : [];
    const imputation = statement('nz_imputation', 'stocks', null, {
      ...tax,
      official: 'Imputation credits (IR3 Box 14)',
      law: 'ITA 2007 s LE 1',
    });

    return {
      lines: [
        ...incomeLines(a.incomeTypes),
        // Before the donations, which count up to taxable income.
        ...costs,
        gifts,
        ...boost,
        imputation,
        ...(a.supported
          ? []
          : [auto('nz_earner', 'salary', earner, { ...tax, law: 'ITA 2007 s LC 13' })]),
      ],
      compute: (c) => {
        const income = taxable(c);
        const due = cents(throughBands(income, BANDS));
        const used = Math.min(due, (a.supported ? 0 : earner(c)) + c.value('nz_imputation'));
        const back = c.value('nz_donations') + (a.childcare ? c.value('nz_family_boost') : 0);
        const levy = Math.round(y.acc.rate * Math.min(c.income.salary, y.acc.ceiling) * 100) / 100;
        return {
          waits: lossOf(c.rentalNet),
          chargeable: income,
          tax: due,
          credits: used + back,
          extras: [{ key: 'nz_acc', amount: levy }],
          payable: due - used - back + levy,
        };
      },
    };
  },
  filing: (y, a) => {
    const files = a.incomeTypes.some((type) => type !== 'salary');
    return {
      form: files ? 'IR3' : 'Income tax assessment',
      url: 'https://myir.ird.govt.nz',
      // 7 February 2028 is a holiday, after Waitangi Day on a Sunday.
      payBy: y.year === 2026 ? '2028-02-08' : `${y.year + 2}-02-07`,
      keep: 7,
      guide: files
        ? [
            'sign_in',
            'open',
            'add_income',
            'claims',
            'submit',
            'nz_separate',
            'pay',
            ...(a.incomeTypes.includes('business') ? ['nz_acc'] : []),
            'keep',
          ]
        : ['nz_automatic', 'nz_other_costs', 'nz_separate', 'pay', 'keep'],
      schedule: files ? y.provisional.map((date, index) => instalment(date, index + 1, 3)) : [],
    };
  },
});
