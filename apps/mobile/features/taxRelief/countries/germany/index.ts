import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  between,
  defineCountry,
  donation,
  expense,
  floorTo,
  incomeLines,
  incomeQuestion,
  instalment,
  OTHER_INCOME_APART,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
} from '../../lib/standard';

/** What changes between German tax years, in euro. */
interface GermanyFigures extends TaxYearFigures {
  /** Yearly pay contributions stop at: pension, then health and care. */
  ceilings: readonly [pension: number, health: number];
  /** Old-age provision that counts, employer's part included (§ 10(3)). */
  provision: number;
  /** Energy renovation: this year's share of the cost (§ 35c). */
  energy: number;
}

const LAW = 'https://www.gesetze-im-internet.de/estg';
const Y2026: GermanyFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Income Tax Act (EStG), scale § 32a: ${LAW}/__32a.html`,
    'Changes for 2026: https://www.recht.bund.de/bgbl/1/2025/363/VO.html',
    'Contribution ceilings: https://www.gesetze-im-internet.de/svbezgrv_2026/',
    'Scale and solidarity surcharge checked on the ministry’s calculator: https://www.bmf-steuerrechner.de',
  ],
  opens: '2027-01-01',
  // 31 July 2027 is a Saturday.
  due: '2027-08-02',
  ceilings: [101_400, 69_750],
  provision: 30_826,
  energy: 0.07,
};

/** 2027 as enacted; the reform of the scale was still in parliament in December 2026. */
const Y2027: GermanyFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  sources: [
    ...Y2026.sources,
    'Ceilings 2027: https://www.recht.bund.de/bgbl/1/2026/387/VO',
    'Energy renovation from 2027: https://www.recht.bund.de/bgbl/1/2026/408/VO.html',
  ],
  opens: '2028-01-01',
  due: '2028-07-31',
  ceilings: [106_200, 76_500],
  provision: 32_308,
  energy: 0.05,
};

const LUMP = 1_230;
const PARTY = 3_300;
/** Child allowance with the one for care, and the child benefit it is weighed against. */
const CHILD = { allowance: 9_756, benefit: 3_108 };
const DISABILITY = {
  none: 0,
  '20': 384,
  '30': 620,
  '40': 860,
  '50': 1_140,
  '60': 1_440,
  '70': 1_780,
  '80': 2_120,
  '90': 2_460,
  '100': 2_840,
  helpless: 7_400,
};
const CARER = { none: 0, '2': 600, '3': 1_100, '4': 1_800 };

/** § 32a: the tax on a whole amount of taxable income, for one person. */
function scale(income: number): number {
  const x = Math.floor(income);
  if (x <= 12_348) return 0;
  if (x <= 17_799) {
    const part = (x - 12_348) / 10_000;
    return floorTo((914.51 * part + 1_400) * part);
  }
  if (x <= 69_878) {
    const part = (x - 17_799) / 10_000;
    return floorTo((173.1 * part + 2_397) * part + 1_034.87);
  }
  return floorTo(x <= 277_825 ? 0.42 * x - 11_135.63 : 0.45 * x - 19_470.38);
}

/** What contributions are taken from: less than the pay itself in a midi-job. */
const covered = (pay: number, ceiling: number) => {
  const month = pay / 12;
  if (month <= 603) return 0;
  return Math.min(month <= 2_000 ? (2_000 / 1_397) * (month - 603) * 12 : pay, ceiling);
};

/** Germany (Finanzamt): income tax, solidarity surcharge and church tax. */
export const germany = defineCountry({
  code: 'DE',
  currency: 'EUR',
  terms: {
    authority: 'Finanzamt',
    portal: 'ELSTER',
    login: 'ELSTER-Zertifikat',
    document: 'Lohnsteuerbescheinigung',
    salary: 'Bruttoarbeitslohn (Zeile 3)',
    withheld: 'Lohnsteuer, Soli, Kirchensteuer (Zeile 4-7)',
  },
  copy: { otherIncomeInfo: OTHER_INCOME_APART },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        {
          key: 'status',
          copy: 'de_status',
          type: 'choice',
          options: ['single', 'joint'],
          initial: 'single',
        },
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'church',
          copy: 'de_church',
          type: 'choice',
          options: ['none', 'south', 'other'],
          initial: 'none',
        },
        {
          key: 'disability',
          copy: 'de_disability',
          type: 'choice',
          options: ['none', '20', '30', '40', '50', '60', '70', '80', '90', '100', 'helpless'],
          names: {
            '20': '20',
            '30': '30',
            '40': '40',
            '50': '50',
            '60': '60',
            '70': '70',
            '80': '80',
            '90': '90',
            '100': '100',
          },
          initial: 'none',
        },
        {
          key: 'benefits',
          copy: 'de_benefits',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 100_000,
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'family',
          copy: 'de_family',
          type: 'counts',
          rows: [
            { key: 'children', copy: 'de_children' },
            { key: 'under14', copy: 'de_under_14' },
            { key: 'students', copy: 'de_students' },
            { key: 'relatives', copy: 'de_relatives' },
          ],
        },
        {
          key: 'singleParent',
          copy: 'de_single_parent',
          type: 'yes_no',
          initial: false,
          when: (a) => a.status === 'single' && Number(a.children) > 0,
        },
        {
          key: 'carer',
          copy: 'de_carer',
          type: 'choice',
          options: ['none', '2', '3', '4'],
          names: { '2': '2', '3': '3', '4': '4-5' },
          initial: 'none',
        },
      ],
    },
  ],
  rules: (y, a) => {
    const joint = a.status === 'joint';
    const two = joint ? 2 : 1;
    const employed = a.incomeTypes.includes('salary');
    const tax = { effect: 'tax' } as const;

    const work: TaxLine[] = employed
      ? [
          statement('de_commute', 'car', null, {
            beats: LUMP,
            per: { amount: 0.38, unit: 'km' },
            official: 'Entfernungspauschale (Anlage N)',
            law: '§ 9(1) Nr. 4 EStG',
          }),
          statement('de_home_office', 'laptop', 1_260, {
            beats: LUMP,
            per: { amount: 6, unit: 'day' },
            official: 'Tagespauschale (Anlage N)',
            law: '§ 4(5) Nr. 6c EStG',
          }),
          expense('de_work_costs', 'briefcase', null, {
            beats: LUMP,
            official: 'Weitere Werbungskosten (Anlage N)',
            law: '§ 9(1) EStG',
          }),
          expense('de_second_home', 'apartment', null, {
            beats: LUMP,
            official: 'Doppelte Haushaltsführung (Anlage N)',
            law: '§ 9(1) Nr. 5 EStG',
            more: true,
          }),
        ]
      : [];
    const workCosts = (c: TaxContext) => sum(work.map((line) => c.value(line.key)));
    const lump = (c: TaxContext) =>
      Math.max(0, Math.min(LUMP, c.income.salary) - workCosts(c)) + Math.min(LUMP, c.income.spouse);

    // Contributions from pay, until the certificate's own figures are added.
    const each = (c: TaxContext, part: (pay: number) => number) =>
      part(c.income.salary) + part(c.income.spouse);
    const [pensionTop, healthTop] = y.ceilings;
    const careRate = a.children === 0 ? 0.024 : 0.018 - 0.0025 * between(0, a.children - 1, 4);
    const fromPay = (rate: number, top: number) =>
      employed || joint
        ? { assumed: (c: TaxContext) => each(c, (pay) => rate * covered(pay, top)) }
        : {};
    const pension = statement('de_pension', 'retirement', null, {
      ...fromPay(0.093, pensionTop),
      // An employer pays as much again, inside the same limit.
      cap: (y.provision * two) / (employed || joint ? 2 : 1),
      official: 'Rentenversicherung, Zeile 23 (Anlage Vorsorgeaufwand)',
      law: '§ 10(1) Nr. 2 EStG',
    });
    const basis = statement('de_basisrente', 'piggy-bank', null, {
      capOf: (c) => y.provision * two - (employed || joint ? 2 : 1) * c.value('de_pension'),
      official: 'Basisrente (Anlage Vorsorgeaufwand)',
      law: '§ 10(1) Nr. 2 EStG',
      more: true,
    });
    /** What health and care leave of the limit for insurance (§ 10(4)). */
    const insuranceRoom = (c: TaxContext) =>
      Math.max(0, (employed ? 1_900 : 2_800) * two - c.value('de_health') - c.value('de_care'));
    const insurance: TaxLine[] = [
      statement('de_health', 'health-insurance', null, {
        ...fromPay(0.0875, healthTop),
        // Four percent pays for sick pay, which does not count.
        rate: employed ? 0.96 : 1,
        official: 'Krankenversicherung, Zeile 25 (Anlage Vorsorgeaufwand)',
        law: '§ 10(1) Nr. 3 EStG',
      }),
      statement('de_care', 'elderly', null, {
        ...fromPay(careRate, healthTop),
        official: 'Pflegeversicherung, Zeile 26 (Anlage Vorsorgeaufwand)',
        law: '§ 10(1) Nr. 3 EStG',
      }),
      statement('de_insurance', 'shield', null, {
        ...fromPay(0.013, pensionTop),
        capOf: insuranceRoom,
        rate: 1,
        // The part of health insurance left out above fills the same limit.
        gives: (paid, c) =>
          Math.min(insuranceRoom(c), paid + (employed ? 0.04 / 0.96 : 0) * c.value('de_health')),
        official: 'Weitere sonstige Vorsorgeaufwendungen',
        law: '§ 10(1) Nr. 3a EStG',
      }),
    ];

    const special: TaxLine[] = [
      ...(a.church === 'none'
        ? []
        : [
            statement('de_church_tax', 'community', null, {
              official: 'Kirchensteuer (Anlage Sonderausgaben)',
              law: '§ 10(1) Nr. 4 EStG',
            }),
          ]),
      ...(a.under14 > 0
        ? [
            expense('de_childcare', 'childcare', 6_000 * a.under14, {
              rate: 0.8,
              official: 'Kinderbetreuungskosten (Anlage Kind)',
              law: '§ 10(1) Nr. 5 EStG',
            }),
          ]
        : []),
      ...(a.children > 0
        ? [
            statement('de_school', 'school', Math.floor((5_000 * a.children) / 0.3), {
              rate: 0.3,
              official: 'Schulgeld (Anlage Kind)',
              law: '§ 10(1) Nr. 9 EStG',
              more: true,
            }),
          ]
        : []),
      expense('de_first_training', 'graduation-cap', 6_000 * two, {
        official: 'Berufsausbildungskosten (Anlage Sonderausgaben)',
        law: '§ 10(1) Nr. 7 EStG',
        more: true,
      }),
    ];
    const donations = donation('de_donations', null, {
      capShare: 0.2,
      official: 'Spenden und Mitgliedsbeiträge (Anlage Sonderausgaben)',
      law: '§ 10b EStG',
    });
    const party = donation('de_party', 2 * PARTY * two, {
      ...tax,
      rate: 0.5,
      gives: (paid) => 0.5 * Math.min(paid, PARTY * two),
      official: 'Zuwendungen an politische Parteien (Anlage Sonderausgaben)',
      law: '§ 34g, § 10b(2) EStG',
      more: true,
    });

    /** What small earnings beside a salary leave out (§ 46(3), § 70 EStDV). */
    const sideRelief = (c: TaxContext) => {
      const beside = c.businessNet + c.rentalNet + c.income.other;
      if (c.income.salary + c.income.spouse === 0 || beside <= 0) return 0;
      return beside <= 410 ? beside : Math.max(0, 820 - beside);
    };
    const parentRelief = a.singleParent ? 4_260 + 240 * (a.children - 1) : 0;
    /** Total income (Gesamtbetrag der Einkünfte), which the limits below look at. */
    const total = (c: TaxContext) =>
      Math.max(
        0,
        c.income.salary +
          c.income.spouse -
          workCosts(c) -
          lump(c) -
          c.value('de_union') +
          c.businessNet +
          c.rentalNet +
          c.income.other -
          parentRelief,
      );
    const burden = (c: TaxContext) => {
      const rates =
        a.children > 2
          ? [0.01, 0.01, 0.02]
          : a.children > 0
            ? [0.02, 0.03, 0.04]
            : joint
              ? [0.04, 0.05, 0.06]
              : [0.05, 0.06, 0.07];
      return throughBands(total(c), [
        [15_340, rates[0] ?? 0],
        [51_130, rates[1] ?? 0],
        [Infinity, rates[2] ?? 0],
      ]);
    };
    const hardship: TaxLine[] = [
      expense('de_medical', 'medical-bag', null, {
        floorOf: burden,
        official: 'Außergewöhnliche Belastungen',
        law: '§ 33 EStG',
      }),
      ...(a.relatives > 0
        ? [
            statement('de_support', 'family-group', 12_348 * a.relatives, {
              official: 'Anlage Unterhalt',
              law: '§ 33a(1) EStG',
              more: true,
            }),
          ]
        : []),
    ];
    const fixed: TaxLine[] = [
      ...(a.disability === 'none'
        ? []
        : [
            auto('de_disability', 'hearing-aid', DISABILITY[a.disability], {
              law: '§ 33b(3) EStG',
            }),
          ]),
      ...(a.carer === 'none'
        ? []
        : [auto('de_carer', 'community', CARER[a.carer], { law: '§ 33b(6) EStG' })]),
      ...(a.students > 0
        ? [auto('de_students', 'university', 1_200 * a.students, { law: '§ 33a(2) EStG' })]
        : []),
    ];
    const credits: TaxLine[] = [
      expense('de_household', 'house', 20_000, {
        ...tax,
        rate: 0.2,
        official: 'Haushaltsnahe Dienstleistungen (Anlage Haushaltsnahe Aufwendungen)',
        law: '§ 35a(2) EStG',
      }),
      expense('de_craftsmen', 'paint-roller', 6_000, {
        ...tax,
        rate: 0.2,
        official: 'Handwerkerleistungen (Anlage Haushaltsnahe Aufwendungen)',
        law: '§ 35a(3) EStG',
      }),
      expense('de_energy', 'solar-panel', 200_000, {
        ...tax,
        rate: y.energy,
        official: 'Anlage Energetische Maßnahmen',
        law: '§ 35c EStG',
        more: true,
      }),
    ];

    const tariff = (income: number) => two * scale(Math.max(0, income) / two);
    const allowance = (CHILD.allowance * two) / 2;
    const benefit = (CHILD.benefit * two) / 2;
    /** Each child's allowance, where it saves more than the child benefit already paid. */
    const childAllowances = (income: number) => {
      let counted = 0;
      while (
        counted < a.children &&
        tariff(income - counted * allowance) - tariff(income - (counted + 1) * allowance) > benefit
      )
        counted += 1;
      return counted;
    };
    const partyRest = (c: TaxContext) =>
      between(0, c.claimed('de_party') - PARTY * two, PARTY * two);
    const lumpSpecial = (c: TaxContext) =>
      Math.max(
        0,
        36 * two - sum([...special, donations].map((line) => c.value(line.key))) - partyRest(c),
      );
    /** Taxable income before any child allowance. */
    const taxable = (c: TaxContext) =>
      floorTo(
        Math.max(
          0,
          total(c) -
            sideRelief(c) -
            sum(
              [pension, basis, ...insurance, ...special, donations, ...hardship, ...fixed].map(
                (line) => c.value(line.key),
              ),
            ) -
            partyRest(c) -
            lumpSpecial(c),
        ),
      );

    return {
      lines: [
        ...incomeLines(a.incomeTypes),
        ...work,
        ...(employed
          ? [
              statement('de_union', 'certificate', null, {
                official: 'Beiträge zu Gewerkschaften (Anlage N)',
                law: '§ 9a EStG',
              }),
            ]
          : []),
        pension,
        basis,
        ...insurance,
        ...special,
        donations,
        ...hardship,
        ...credits,
        party,
        ...(employed || joint
          ? [auto('de_work_lump', 'taxes', LUMP, { autoOf: lump, law: '§ 9a EStG' })]
          : []),
        auto('de_special_lump', 'receipt', 36 * two, {
          autoOf: lumpSpecial,
          law: '§ 10c EStG',
        }),
        ...(a.singleParent
          ? [auto('de_single_parent', 'pram', parentRelief, { law: '§ 24b EStG' })]
          : []),
        ...fixed,
        ...(a.children > 0
          ? [
              auto('de_children', 'children', (c) => childAllowances(taxable(c)) * allowance, {
                law: '§ 31, § 32(6) EStG',
              }),
            ]
          : []),
      ],
      joint,
      base: total,
      compute: (c) => {
        const income = taxable(c);
        const counted = childAllowances(income);
        const chargeable = Math.max(0, income - counted * allowance);
        /** Tax-free benefits raise the rate on everything else (§ 32b). */
        const benefits = Math.max(0, a.benefits - Math.max(0, LUMP - c.income.salary));
        const onScale = (amount: number) =>
          benefits > 0 && amount > 0
            ? floorTo((amount * tariff(amount + benefits)) / (amount + benefits))
            : tariff(amount);
        const gross = onScale(chargeable);
        const given = sum([...credits, party].map((line) => c.value(line.key)));
        const used = Math.min(gross, given);

        // Surcharge and church tax are on the tax with every child's allowance.
        const measure = Math.max(0, onScale(income - a.children * allowance) - given);
        const limit = 20_350 * two;
        const surcharge =
          measure <= limit ? 0 : Math.min(0.055 * measure, 0.119 * (measure - limit));
        const churchRate = { none: 0, south: 0.08, other: 0.09 }[a.church];
        const extras = [
          { key: 'de_child_benefit', amount: counted * benefit },
          { key: 'surcharge', amount: floorTo(surcharge, 0.01) },
          { key: 'church', amount: floorTo(churchRate * measure, 0.01) },
        ];
        return {
          deductions: Math.max(0, c.total - chargeable),
          chargeable,
          tax: gross,
          credits: used,
          extras,
          payable: gross - used + sum(extras.map(({ amount }) => amount)),
        };
      },
    };
  },
  filing: (y, a) => {
    const selfAssessed = a.incomeTypes.some((type) => type !== 'salary');
    return {
      form: 'Einkommensteuererklärung (ESt 1 A)',
      url: 'https://www.elster.de',
      payBy: 'bill',
      keep: selfAssessed ? 10 : 2,
      schedule: selfAssessed
        ? [
            instalment(`${y.year}-03-10`, 1, 4),
            instalment(`${y.year}-06-10`, 2, 4),
            instalment(`${y.year}-09-10`, 3, 4),
            instalment(`${y.year}-12-10`, 4, 4),
          ]
        : [],
    };
  },
});
