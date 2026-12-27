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
  investment,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
} from '../../lib/standard';

/** What changes between Norwegian income years, in kroner. */
interface NorwayFigures extends TaxYearFigures {
  allowance: number;
  /** The most the flat deduction for work gives: 46% of wages, 40% of a pension. */
  wageMost: number;
  pensionMost: number;
  /** General income: municipality, county and State, and the State's share in the far north. */
  general: readonly [municipality: number, county: number, state: number, north: number];
  bracket: Bands;
  /** National insurance on wages and on a business. */
  insurance: readonly [wages: number, business: number];
  union: number;
  /** Trial deduction for the young: the most, and the pay it shrinks from. */
  young: readonly [most: number, from: number];
  pensionCredit: readonly [most: number, first: number, second: number];
}

const LOV = 'https://lovdata.no/dokument';
const Y2026: NorwayFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Tax Act (sections on each line): ${LOV}/NL/lov/1999-03-26-14`,
    `Rates 2026: ${LOV}/STV/forskrift/2025-12-18-2747 and 2748`,
    '51 of 52 cases match the tax agency’s calculator to the krone: https://skattekalkulator.formueinntekt.skatt.skatteetaten.no',
  ],
  opens: '2027-03-10',
  due: '2027-04-30',
  ends: '2027-05-31',
  allowance: 114_540,
  wageMost: 95_700,
  pensionMost: 75_400,
  general: [0.1135, 0.024, 0.0825, 0.0475],
  bracket: [
    [226_100, 0],
    [318_300, 0.017],
    [725_050, 0.04],
    [980_100, 0.137],
    [1_467_200, 0.168],
    [Infinity, 0.178],
  ],
  insurance: [0.076, 0.108],
  union: 8_700,
  young: [125_000, 345_000],
  pensionCredit: [39_100, 294_200, 437_100],
};

const Y2027: NorwayFigures = {
  ...Y2026,
  year: 2027,
  sources: [
    `Tax Act: ${LOV}/NL/lov/1999-03-26-14`,
    `Rates 2027: ${LOV}/STV/forskrift/2026-12-14-2922 and 2923`,
    `Law changes: ${LOV}/LTI/lov/2026-12-21-95`,
  ],
  opens: '2028-03-10',
  due: '2028-05-02',
  ends: '2028-05-31',
  allowance: 121_155,
  wageMost: 99_550,
  pensionMost: 77_950,
  general: [0.134, 0.0285, 0.0575, 0.0225],
  bracket: [
    [235_150, 0],
    [331_050, 0.017],
    [754_050, 0.04],
    [1_019_300, 0.137],
    [1_525_900, 0.169],
    [Infinity, 0.179],
  ],
  insurance: [0.075, 0.107],
  union: 8_950,
  young: [130_000, 358_800],
  pensionCredit: [40_750, 306_250, 457_550],
};

const PENSION_INSURANCE = 0.051;
const INSURANCE_FLOOR = 99_650;
/** Dividends count for more, so that they are taxed at 37.84%. */
const DIVIDENDS = 1.72;

/** Norway (Skatteetaten): the pre-filled return, each person alone. */
export const norway = defineCountry({
  code: 'NO',
  currency: 'NOK',
  terms: {
    authority: 'Skatteetaten',
    portal: 'Sjekk skatten',
    login: 'BankID',
    document: 'årsoppgave',
    salary: 'Lønn',
    withheld: 'Forskuddstrekk',
  },
  copy: { otherIncomeInfo: 'tax_country.no_other_income' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        { ...RESIDENT, copy: 'no_resident' },
        { key: 'north', copy: 'no_north', type: 'yes_no', initial: false },
        {
          key: 'age',
          copy: 'age',
          type: 'choice',
          options: ['under34', '34to69', '70plus'],
          names: { under34: '< 34', '34to69': '34-69', '70plus': '70+' },
          initial: 'under34',
        },
        {
          key: 'drawn',
          copy: 'no_drawn',
          type: 'yes_no',
          initial: false,
          when: (a) => a.age !== '70plus',
        },
        incomeQuestion(['salary', 'business', 'rental', 'investment']),
        { key: 'statePension', copy: 'no_state_pension', type: 'yes_no', initial: false },
        {
          key: 'drawing',
          copy: 'no_drawing',
          type: 'choice',
          options: ['100', '80', '60', '50', '40', '20'],
          names: { 100: '100%', 80: '80%', 60: '60%', 50: '50%', 40: '40%', 20: '20%' },
          initial: '100',
          when: (a) => a.statePension === true,
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'family',
          copy: 'no_family',
          type: 'counts',
          rows: [
            { key: 'children', copy: 'child_under', params: { age: 12 } },
            { key: 'special', copy: 'no_special' },
          ],
        },
        {
          key: 'halves',
          copy: 'no_halves',
          type: 'yes_no',
          initial: false,
          when: (a) => Number(a.children) + Number(a.special) > 0,
        },
      ],
    },
  ],
  rules: (y, a) => {
    const employed = a.incomeTypes.includes('salary');
    const pension = (c: TaxContext) => c.income.other;
    const profit = (c: TaxContext) => c.businessNet;
    const tax = { effect: 'tax' } as const;

    // Someone in business travels to work too.
    const travel: TaxLine[] =
      employed || a.incomeTypes.includes('business')
        ? [
            statement('no_travel', 'car', 108_000, {
              floor: 12_000,
              per: { amount: 1.9, unit: 'km' },
              official: 'Arbeids- og pendlerreiser',
              law: 'skatteloven § 6-44',
            }),
            expense('no_lodging', 'bed', null, {
              official: 'Merkostnader ved arbeidsopphold med overnatting',
              law: 'skatteloven § 6-13',
              more: true,
            }),
          ]
        : [];
    const job: TaxLine[] = employed
      ? [
          expense('no_work_costs', 'toolbox', null, {
            beats: y.wageMost,
            official: 'Faktiske kostnader knyttet til arbeid',
            law: 'skatteloven § 6-30',
            more: true,
          }),
          statement('no_union', 'certificate', y.union, {
            official: 'Fagforeningskontingent',
            law: 'skatteloven § 6-20',
          }),
          statement('no_work_pension', 'retirement', null, {
            official: 'Premie til pensjonsordning',
            law: 'skatteloven § 6-47 a-b',
          }),
        ]
      : [];
    const work = [...job, ...travel];
    const childcareCap =
      (a.special > 0
        ? 25_000 + 15_000 * (a.special - 1) + 10_000 * a.children
        : 15_000 + 10_000 * (a.children - 1)) * (a.halves ? 0.5 : 1);
    const others: TaxLine[] = [
      statement('no_interest', 'house', null, {
        official: 'Gjeldsrenter',
        law: 'skatteloven § 6-40',
      }),
      ...(a.children + a.special > 0
        ? [
            expense('no_childcare', 'childcare', childcareCap, {
              official: 'Kostnader til barnepass',
              law: 'skatteloven § 6-48',
            }),
          ]
        : []),
      statement('no_ips', 'piggy-bank', 25_000, {
        official: 'Individuell sparing til pensjon (IPS)',
        law: 'skatteloven § 6-47 d',
      }),
      donation('no_donations', 25_000, {
        // Nothing below 500 to one organisation.
        gives: (given) => (given >= 500 ? given : 0),
        rate: 1,
        official: 'Gave til frivillige organisasjoner',
        law: 'skatteloven § 6-50',
      }),
    ];
    const bsu =
      a.age === 'under34'
        ? [
            statement('no_bsu', 'savings-jar', 27_500, {
              ...tax,
              rate: 0.1,
              official: 'Boligsparing for ungdom (BSU)',
              law: 'skatteloven § 16-10',
            }),
          ]
        : [];

    /** The flat deduction for wages and a pension, or the real costs of work. */
    const flat = (c: TaxContext) => {
      const wages = Math.min(y.wageMost, 0.46 * c.income.salary);
      const drawn = Math.min(y.pensionMost, 0.4 * pension(c));
      return Math.max(Math.min(y.wageMost, wages + drawn), c.value('no_work_costs'));
    };
    const young = (c: TaxContext) => {
      const earned = c.income.salary + Math.max(0, profit(c));
      const [most, from] = y.young;
      return Math.min(earned, Math.max(0, most - 0.4 * Math.max(0, earned - from)));
    };
    /** The credit and the pensions it shrinks from follow the share of the pension drawn. */
    const pensionCredit = (c: TaxContext) => {
      const drawing = Number(a.drawing) / 100;
      const [most = 0, first = 0, second = 0] = y.pensionCredit.map((part) => part * drawing);
      if (pension(c) === 0) return 0;
      return Math.max(
        0,
        most -
          0.191 * Math.max(0, Math.min(pension(c), second) - first) -
          0.06 * Math.max(0, pension(c) - second),
      );
    };
    /** Everything together, a dividend with its raise. */
    const gathered = (c: TaxContext) =>
      c.income.salary +
      pension(c) +
      profit(c) +
      c.rentalNet +
      c.claimed('no_savings') +
      DIVIDENDS * c.claimed('no_dividends');
    /** General income: everything less every deduction, before the personal allowance. */
    const general = (c: TaxContext) =>
      gathered(c) -
      flat(c) -
      sum(
        [...work, ...others]
          .filter(({ key }) => key !== 'no_work_costs')
          .map((line) => c.value(line.key)),
      ) -
      (a.drawn ? young(c) : 0);

    return {
      lines: [
        ...incomeLines(a.incomeTypes).map((line) =>
          line.key === 'rental_income' ? { ...line, copyKey: 'no_rental_income' } : line,
        ),
        ...(a.incomeTypes.includes('investment')
          ? [investment('no_savings', 'bank'), investment('no_dividends', 'stocks')]
          : []),
        ...others,
        ...work,
        ...bsu,
        auto('no_allowance', 'taxes', y.allowance, { law: 'skatteloven § 15-4' }),
        auto('no_flat', 'briefcase', 0, {
          autoOf: (c) => (c.value('no_work_costs') >= flat(c) ? 0 : flat(c)),
          law: 'skatteloven § 6-32',
        }),
        ...(a.north
          ? [auto('no_north', 'globe-shield', 45_000, { law: 'skatteloven § 15-5' })]
          : []),
        ...(a.drawn ? [auto('no_young', 'work-bag', young, { law: 'skatteloven § 6-86' })] : []),
        ...(a.statePension
          ? [auto('no_pension', 'elderly', pensionCredit, { ...tax, law: 'skatteloven § 16-1' })]
          : []),
      ],
      compute: (c) => {
        const base = Math.max(0, general(c) - y.allowance - (a.north ? 45_000 : 0));
        const [municipality, county, state, north] = y.general;
        const incomeTax = [municipality, county, a.north ? north : state]
          .map((rate) => Math.round(rate * base))
          .reduce((total, part) => total + part, 0);

        const earned = c.income.salary + pension(c) + Math.max(0, profit(c));
        const bracket = Math.round(throughBands(earned, y.bracket));
        const [wages, business] = a.age === '70plus' ? [0.051, 0.051] : y.insurance;
        const insurance =
          earned <= INSURANCE_FLOOR
            ? 0
            : Math.round(
                Math.min(
                  wages * c.income.salary +
                    business * Math.max(0, profit(c)) +
                    PENSION_INSURANCE * pension(c),
                  0.25 * (earned - INSURANCE_FLOOR),
                ),
              );
        const credits = Math.min(
          incomeTax + bracket + insurance,
          Math.round(c.value('no_bsu') + (a.statePension ? pensionCredit(c) : 0)),
        );
        const extras = [
          { key: 'no_bracket', amount: bracket },
          { key: 'no_insurance', amount: insurance },
        ];
        return {
          total: Math.max(0, gathered(c)),
          chargeable: base,
          tax: incomeTax,
          credits,
          extras,
          payable: incomeTax + bracket + insurance - credits,
        };
      },
    };
  },
  filing: (y, a) => {
    const business = a.incomeTypes.includes('business');
    return {
      form: 'Skattemelding',
      url: 'https://www.skatteetaten.no/person/skatt/skattemelding/',
      due: business ? y.ends : undefined,
      payBy: 'bill',
      keep: 5,
      schedule: a.incomeTypes.some((type) => type !== 'salary')
        ? [
            instalment(`${y.year}-03-15`, 1, 4),
            instalment(`${y.year}-06-15`, 2, 4),
            instalment(`${y.year}-09-15`, 3, 4),
            instalment(`${y.year}-12-15`, 4, 4),
          ]
        : [],
    };
  },
});
