import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  between,
  defineCountry,
  donation,
  incomeLines,
  incomeQuestion,
  instalment,
  RESIDENT,
  statement,
  type TaxYearFigures,
  throughBands,
} from '../../lib/standard';

const Y2026: TaxYearFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    'Tax Code s. 24, 32, 34 as amended by TRAIN (RA 10963): https://www.bir.gov.ph/tax-code',
    'Regimes for the self-employed: RR 8-2018',
    'PERA: RA 9505, RR 7-2023, RMC 94-2026',
    'Contributions: SSS Circular 2024-006, PhilHealth PA2026-0042',
    'Five cases match the BIR withholding calculator: https://web-services.bir.gov.ph/tax_calculator/wt_calculator.html',
  ],
  opens: '2027-01-01',
  due: '2027-04-15',
};
/** 2027: the same law; a bill to free the first ₱350,000 was before the House in December 2026. */
const Y2027: TaxYearFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  opens: '2028-01-01',
  due: '2028-04-17',
};

const FREE = 250_000;
/** Sales above this rule the flat 8% out. */
const FLAT_LIMIT = 3_000_000;
const BANDS: Bands = [
  [FREE, 0],
  [400_000, 0.15],
  [800_000, 0.2],
  [2_000_000, 0.25],
  [8_000_000, 0.3],
  [Infinity, 0.35],
];

/** A month's compulsory contributions from pay of `month`. */
function contributions(month: number, government: boolean): number {
  const pension = government
    ? 0.09 * month
    : 0.05 * between(5_000, Math.floor((month + 250) / 500) * 500, 35_000);
  const health = 0.025 * between(10_000, month, 100_000);
  const housing = month <= 1_500 ? 0.01 * month : 0.02 * Math.min(month, 10_000);
  return pension + health + housing;
}

/**
 * Philippines (BIR). Since TRAIN an employee has little to claim but a PERA;
 * the self-employed choose how they are taxed.
 */
export const philippines = defineCountry({
  code: 'PH',
  currency: 'PHP',
  terms: {
    authority: 'BIR',
    portal: 'eBIRForms',
    login: 'TIN',
    document: 'BIR Form 2316',
    salary: 'Gross Compensation Income',
    withheld: 'Total Taxes Withheld',
  },
  copy: { otherIncomeInfo: 'tax_country.ph_other_income' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'job',
          copy: 'ph_job',
          type: 'choice',
          options: ['private', 'government', 'minimum'],
          initial: 'private',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary'),
        },
        {
          key: 'regime',
          copy: 'ph_regime',
          type: 'choice',
          options: ['eight', 'standard', 'itemised'],
          initial: 'eight',
          when: (a) =>
            Array.isArray(a.incomeTypes) &&
            (a.incomeTypes.includes('business') || a.incomeTypes.includes('rental')),
        },
      ],
    },
  ],
  rules: (_y, a) => {
    const employed = a.incomeTypes.includes('salary');
    const trading = a.incomeTypes.some((type) => type !== 'salary');
    const itemised = trading && a.regime === 'itemised';
    // A year's pay is twelve months and the 13th month pay, two bonuses in government.
    const bonuses = a.job === 'government' ? 2 : 1;
    const month = (c: TaxContext) => c.income.salary / (12 + bonuses);

    // Left out of taxable pay by the employer. At the minimum wage all of it is.
    const byEmployer = { rule: 'ph_payroll' } as const;
    const pay: TaxLine[] =
      employed && a.job !== 'minimum'
        ? [
            statement('ph_bonus', 'bonus', 90_000, {
              ...byEmployer,
              assumed: (c) => bonuses * month(c),
              official: '13th month pay and other benefits (Form 2316)',
              law: 'Tax Code s. 32(B)(7)(e)',
            }),
            statement('ph_contributions', 'globe-shield', null, {
              ...byEmployer,
              assumed: (c) =>
                Math.min(c.income.salary, 12 * contributions(month(c), a.job === 'government')),
              official: 'SSS, GSIS, PHIC and Pag-IBIG contributions (Form 2316)',
              law: 'Tax Code s. 32(B)(7)(f)',
            }),
            statement('ph_union', 'certificate', null, {
              ...byEmployer,
              official: 'Union dues (Form 2316)',
              law: 'Tax Code s. 32(B)(7)(f)',
              more: true,
            }),
            statement('ph_small_benefits', 'tip-jar', null, {
              ...byEmployer,
              official: 'De minimis benefits (Form 2316)',
              law: 'RR 29-2025',
              more: true,
            }),
          ]
        : [];
    const taxedPay = (c: TaxContext) =>
      a.job === 'minimum'
        ? 0
        : Math.max(0, c.income.salary - pay.reduce((total, line) => total + c.value(line.key), 0));

    const sales = (c: TaxContext) => c.claimed('business_income') + c.claimed('rental_income');
    const costs = (c: TaxContext) => c.claimed('business_expense') + c.claimed('rental_expense');
    const eight = (c: TaxContext) =>
      trading && a.regime === 'eight' && sales(c) + c.income.other <= FLAT_LIMIT;
    /** Two fifths of sales instead of costs, for someone who chose that. */
    const standard = (c: TaxContext) => (a.regime === 'standard' ? 0.4 * sales(c) : 0);
    // Above the limit of the flat 8%, costs come off: the 40% has to be chosen in the first
    // quarter's return (RR 8-2018, s. 8).
    const profit = (c: TaxContext) =>
      a.regime === 'standard'
        ? sales(c) - standard(c)
        : Math.max(0, sales(c) - costs(c) - c.value('ph_donations') - c.value('ph_donations_full'));
    const taxable = (c: TaxContext) => taxedPay(c) + (eight(c) ? 0 : profit(c) + c.income.other);
    /** The flat 8% on sales; only without a salary does it leave the first 250,000 out. */
    const flat = (c: TaxContext) => {
      if (!eight(c)) return 0;
      const all = sales(c) + c.income.other;
      return 0.08 * (c.income.salary > 0 ? all : Math.max(0, all - FREE));
    };

    const pera = statement('ph_pera', 'piggy-bank', 200_000, {
      effect: 'tax',
      rate: 0.05,
      official: '5% PERA TCC',
      law: 'RA 9505 s. 8',
    });
    return {
      lines: [
        ...incomeLines(a.incomeTypes)
          .filter((line) => a.regime !== 'standard' || line.entryType === 'income')
          .map((line) =>
            a.regime === 'eight' && line.entryType === 'expense'
              ? { ...line, copyKey: `ph_${line.key}` }
              : line,
          ),
        pera,
        ...pay,
        ...(itemised
          ? [
              donation('ph_donations', null, {
                capOf: (c) => 0.1 * Math.max(0, sales(c) - costs(c)),
                official: 'Charitable and Other Contributions (Schedule 4)',
                law: 'Tax Code s. 34(H)(1)',
              }),
              donation('ph_donations_full', null, {
                official: 'Charitable and Other Contributions (Schedule 4)',
                law: 'Tax Code s. 34(H)(2)',
                more: true,
              }),
            ]
          : []),
        ...(trading && a.regime === 'standard'
          ? [auto('ph_standard', 'taxes', 0, { autoOf: standard, law: 'Tax Code s. 34(L)' })]
          : []),
        ...(trading && a.regime === 'eight' && !employed
          ? [
              auto('ph_flat_free', 'savings-jar', FREE, {
                autoOf: (c) => (eight(c) ? FREE : 0),
                law: 'Tax Code s. 24(A)(2)(b)',
              }),
            ]
          : []),
      ],
      compute: (c) => {
        const chargeable = taxable(c);
        const tax = Math.round(throughBands(chargeable, BANDS));
        const business = Math.round(flat(c));
        const credit = Math.min(tax + business, c.value('ph_pera'));
        return {
          apart: eight(c) ? sales(c) + c.income.other : 0,
          chargeable,
          tax,
          credits: credit,
          extras: [{ key: 'business_tax', amount: business }],
          payable: tax + business - credit,
        };
      },
    };
  },
  filing: (y, a) => {
    const trading = a.incomeTypes.some((type) => type !== 'salary');
    const employed = a.incomeTypes.includes('salary');
    return {
      form: !trading
        ? 'BIR Form 1700'
        : employed || a.regime === 'itemised'
          ? 'BIR Form 1701'
          : 'BIR Form 1701A',
      url: 'https://www.bir.gov.ph/bir-forms',
      keep: 5,
      guide: [
        ...(trading ? [] : ['ph_substituted']),
        'ph_open',
        ...(employed ? ['check_pay'] : []),
        ...(trading ? ['add_income'] : []),
        'claims',
        'submit',
        'pay',
        'ph_half',
        'keep',
      ],
      schedule: trading
        ? [
            instalment(`${y.year}-05-15`, 1, 3),
            instalment(`${y.year}-08-15`, 2, 3),
            instalment(`${y.year}-11-15`, 3, 3),
          ]
        : [],
    };
  },
});
