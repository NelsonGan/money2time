import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  defineCountry,
  donation,
  expense,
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

/** What changes between Polish tax years, in złoty. */
interface PolandFigures extends TaxYearFigures {
  /** Yearly pay pension contributions stop at. */
  ceiling: number;
  /** IKZE payments: an employee's, and a business owner's. */
  ikze: readonly [number, number];
  /** Health contributions a 19% business may take off. */
  health: number;
  internet: boolean;
  /** For a litre of donated blood. */
  litre: number;
}

const PIT = 'https://api.sejm.gov.pl/eli/acts/DU/2026/592/text.pdf';
const Y2026: PolandFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Personal Income Tax Act (articles on each line): ${PIT}`,
    'Ministry of Finance, reliefs one by one: https://podatki.gov.pl/ulgi-i-odliczenia',
    'Contribution ceiling: MP 2025 item 1206; IKZE limits: MP 2025 item 1156',
    'The joint and single parent returns match the ministry’s examples',
  ],
  opens: '2027-02-15',
  due: '2027-04-30',
  ceiling: 282_600,
  ikze: [11_304, 16_956],
  health: 14_100,
  internet: true,
  litre: 130,
};

const Y2027: PolandFigures = {
  ...Y2026,
  year: 2027,
  sources: [
    ...Y2026.sources,
    'Internet relief ends, blood donations double: DU 2026 item 1541',
    'Contribution ceiling: MP 2026 item 1098; IKZE limits: MP 2026 item 1062',
  ],
  opens: '2028-02-15',
  due: '2028-05-02',
  ceiling: 300_990,
  ikze: [12_039.6, 18_059.4],
  health: 15_100,
  internet: false,
  litre: 260,
};

/** The most pay the reliefs for the young, returners, large families and seniors leave untaxed. */
const FREE_PAY = 85_528;

/** Poland (KAS): the scale with its joint returns, and business and rent taxed apart. */
export const poland = defineCountry({
  code: 'PL',
  currency: 'PLN',
  terms: {
    authority: 'KAS',
    portal: 'Twój e-PIT',
    login: 'login.gov.pl',
    document: 'PIT-11',
    salary: 'Przychód ze stosunku pracy',
    withheld: 'Zaliczka pobrana przez płatnika',
  },
  copy: { otherIncomeInfo: OTHER_INCOME_APART },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        {
          key: 'relief',
          copy: 'pl_relief',
          type: 'choice',
          options: ['none', 'youth', 'return', 'large', 'senior'],
          initial: 'none',
        },
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'commutes',
          copy: 'pl_commutes',
          type: 'yes_no',
          initial: false,
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary'),
        },
        {
          key: 'regime',
          copy: 'pl_regime',
          type: 'choice',
          options: ['scale', 'flat', 'lump'],
          initial: 'scale',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
        {
          key: 'lumpRate',
          copy: 'pl_lump_rate',
          type: 'number',
          unit: 'percent',
          initial: 8.5,
          max: 17,
          when: (a) => a.regime === 'lump',
        },
        { key: 'disabled', copy: 'pl_disabled', type: 'yes_no', initial: false },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'filing',
          copy: 'pl_filing',
          type: 'choice',
          options: ['single', 'joint', 'parent'],
          initial: 'single',
        },
        {
          key: 'children',
          copy: 'pl_children',
          type: 'counts',
          rows: [
            { key: 'children', copy: 'pl_children' },
            { key: 'disabledChildren', copy: 'child_disabled' },
          ],
        },
      ],
    },
  ],
  rules: (y, a) => {
    const employed = a.incomeTypes.includes('salary');
    const business = a.incomeTypes.includes('business');
    const apart = business && a.regime !== 'scale';
    // A business at 19% or by ryczałt closes both joint returns.
    const joint = a.filing === 'joint' && !apart;
    const two = a.filing === 'single' || apart ? 1 : 2;
    const tax = { effect: 'tax' } as const;

    const socialOn = (pay: number) =>
      Math.round((0.1126 * Math.min(pay, y.ceiling) + 0.0245 * pay) * 100) / 100;
    const free = (c: TaxContext) => (a.relief === 'none' ? 0 : Math.min(FREE_PAY, c.income.salary));
    /** What the pay left of the relief frees a business, for all but the young. */
    const freeBusiness = (c: TaxContext) =>
      a.relief === 'none' || a.relief === 'youth'
        ? 0
        : Math.min(FREE_PAY - free(c), c.claimed('business_income'));
    /** The part of the pay that is taxed, whose contributions alone count. */
    const taxedShare = (c: TaxContext) => (c.income.salary > 0 ? 1 - free(c) / c.income.salary : 1);
    const lumpCosts = a.commutes ? 3_600 : 3_000;

    const social = statement('pl_social', 'globe-shield', null, {
      assumed: (c) => socialOn(c.income.salary),
      gives: (paid, c) => paid * taxedShare(c),
      rate: 1,
      official: 'Składki na ubezpieczenia społeczne (PIT-11)',
      law: 'art. 26 ust. 1 pkt 2 ustawy o PIT',
    });
    const ownSocial = statement('pl_own_social', 'globe-shield', null, {
      official: 'Składki na ubezpieczenia społeczne',
      law: 'art. 26 ust. 1 pkt 2 ustawy o PIT',
    });
    const ownHealth = statement(
      'pl_own_health',
      'health-insurance',
      a.regime === 'flat' ? y.health : null,
      {
        rate: a.regime === 'flat' ? 1 : 0.5,
        official: 'Składki na ubezpieczenie zdrowotne',
        law:
          a.regime === 'flat'
            ? 'art. 30c ust. 2 ustawy o PIT'
            : 'art. 11 ust. 1a ustawy o ryczałcie',
      },
    );
    const costs = (c: TaxContext) =>
      Math.min(
        c.income.salary - free(c),
        Math.max(lumpCosts, c.claimed('pl_tickets')) + c.value('pl_author'),
      );
    /** Income after costs, which the limit on donations is a share of. */
    const income = (c: TaxContext) =>
      Math.max(
        0,
        c.income.salary -
          free(c) -
          costs(c) +
          (business && a.regime === 'scale' ? c.businessNet - freeBusiness(c) : 0) +
          c.income.other,
      );

    const work: TaxLine[] = employed
      ? [
          social,
          statement('pl_author', 'pencil', 120_000, {
            // One limit with the pay left free of tax.
            capOf: (c) => 120_000 - free(c),
            official: 'Koszty uzyskania przychodów, prawa autorskie 50% (PIT-11)',
            law: 'art. 22 ust. 9 ustawy o PIT',
            more: true,
          }),
          statement('pl_tickets', 'bus', null, {
            beats: lumpCosts,
            official: 'Koszty uzyskania przychodów, bilety okresowe (PIT-37)',
            law: 'art. 22 ust. 11 ustawy o PIT',
          }),
          statement('pl_union', 'certificate', 840, {
            official: 'Składki na rzecz związków zawodowych (PIT/O)',
            law: 'art. 26 ust. 1 pkt 2c ustawy o PIT',
          }),
        ]
      : [];
    const reliefs: TaxLine[] = [
      statement('pl_ikze', 'retirement', business ? y.ikze[1] : y.ikze[0], {
        official: 'Wpłaty na IKZE (PIT/O)',
        law: 'art. 26 ust. 1 pkt 2b ustawy o PIT',
      }),
      expense('pl_internet', 'wifi-router', 760, {
        // In 2027 only for someone who first claimed it in 2026.
        copyKey: y.internet ? undefined : 'pl_internet_last',
        official: 'Wydatki na internet (PIT/O)',
        law: 'art. 26 ust. 1 pkt 6a ustawy o PIT',
        more: !y.internet,
      }),
      expense('pl_thermo', 'home-insurance', 53_000, {
        official: 'Ulga termomodernizacyjna (PIT/O)',
        law: 'art. 26h ustawy o PIT',
      }),
      ...(a.disabled || a.disabledChildren > 0
        ? [
            expense('pl_rehab', 'therapy', null, {
              official: 'Wydatki na cele rehabilitacyjne (PIT/O)',
              law: 'art. 26 ust. 7a ustawy o PIT',
            }),
            expense('pl_medicines', 'medicine', null, {
              // 100 zł of every month does not count.
              floor: 1_200,
              official: 'Wydatki na cele rehabilitacyjne, leki (PIT/O)',
              law: 'art. 26 ust. 7a pkt 12 ustawy o PIT',
            }),
          ]
        : []),
      statement('pl_mortgage', 'house', null, {
        official: 'Odliczenia mieszkaniowe (PIT/D)',
        law: 'art. 9 ustawy z 16.11.2006 (Dz.U. 2006 poz. 1588)',
        more: true,
      }),
      donation('pl_donations', null, {
        capShare: 0.06,
        official: 'Darowizny: pożytek publiczny, kult religijny, krwiodawstwo (PIT/O)',
        law: 'art. 26 ust. 1 pkt 9 ustawy o PIT',
      }),
      donation('pl_church_care', null, {
        official: 'Darowizny wynikające z odrębnych ustaw (PIT/O)',
        law: 'art. 26 ust. 1 ustawy o PIT, ustawy kościelne',
        more: true,
      }),
    ];
    const reliefTotal = (c: TaxContext) =>
      c.value('pl_union') + sum(reliefs.map((line) => c.value(line.key)));

    /** What is left of the reliefs once pay and other income on the scale have used them. */
    const onScale = (c: TaxContext) => {
      const own = Math.max(
        0,
        income(c) - c.value('pl_social') - (apart ? 0 : c.value('pl_own_social')),
      );
      const left = Math.max(0, reliefTotal(c) - own);
      // The 19% tax takes only a pension account and energy works; ryczałt takes them all.
      const flat = c.value('pl_ikze') + c.value('pl_thermo');
      return {
        own: Math.max(0, own - reliefTotal(c)),
        left: a.regime === 'flat' ? Math.min(left, flat) : left,
      };
    };
    const chargeable = (c: TaxContext) => {
      const spouse = joint ? Math.max(0, c.income.spouse - 3_000 - socialOn(c.income.spouse)) : 0;
      return onScale(c).own + spouse;
    };
    const scale = (base: number) =>
      base <= 120_000 ? Math.max(0, 0.12 * base - 3_600) : 10_800 + 0.32 * (base - 120_000);
    const gross = (c: TaxContext) => two * scale(Math.round(chargeable(c) / two));

    /** By month and child; with one child only up to an income limit. */
    const childRelief = (c: TaxContext) => {
      if (a.children === 0) return 0;
      const earned =
        income(c) -
        c.value('pl_social') -
        c.value('pl_own_social') +
        (business && a.regime === 'flat' ? Math.max(0, c.businessNet) : 0) +
        (joint ? Math.max(0, c.income.spouse - 3_000 - socialOn(c.income.spouse)) : 0);
      if (a.children === 1 && a.disabledChildren === 0 && earned > (two === 2 ? 112_000 : 56_000))
        return 0;
      return (
        1_112.04 * Math.min(a.children, 2) +
        (a.children > 2 ? 2_000.04 : 0) +
        2_700 * Math.max(0, a.children - 3)
      );
    };

    return {
      lines: [
        ...incomeLines(a.incomeTypes).filter(
          ({ key }) =>
            key !== 'rental_expense' && !(key === 'business_expense' && a.regime === 'lump'),
        ),
        ...work,
        ...(business ? [ownSocial, ...(apart ? [ownHealth] : [])] : []),
        ...reliefs,
        ...(employed
          ? [
              auto('pl_costs', 'briefcase', lumpCosts, {
                autoOf: (c) =>
                  c.claimed('pl_tickets') > lumpCosts
                    ? 0
                    : Math.min(lumpCosts, c.income.salary - free(c)),
                law: 'art. 22 ust. 2 ustawy o PIT',
              }),
            ]
          : []),
        ...(a.relief === 'none'
          ? []
          : [
              auto('pl_free_pay', 'salary', free, {
                law: {
                  youth: 'art. 21 ust. 1 pkt 148 ustawy o PIT',
                  return: 'art. 21 ust. 1 pkt 152 ustawy o PIT',
                  large: 'art. 21 ust. 1 pkt 153 ustawy o PIT',
                  senior: 'art. 21 ust. 1 pkt 154 ustawy o PIT',
                }[a.relief],
              }),
            ]),
        ...(a.children > 0
          ? [
              auto('pl_child_relief', 'children', childRelief, {
                ...tax,
                refundable: true,
                law: 'art. 27f ustawy o PIT',
              }),
            ]
          : []),
      ],
      joint,
      // Ryczałt measures donations against its revenue.
      base: (c) => income(c) + (business && a.regime === 'lump' ? c.claimed('business_income') : 0),
      compute: (c) => {
        const due = gross(c);
        const relief = childRelief(c);
        const after = Math.round(Math.max(0, due - relief));
        // The rest of the child relief is paid out, up to what was paid in contributions.
        const paidIn =
          [c.income.salary, c.income.spouse]
            .map((pay) => socialOn(pay) + 0.09 * (pay - socialOn(pay)))
            .reduce((total, paid) => total + paid, 0) +
          (business && !apart
            ? c.value('pl_own_social') * 1.09 +
              0.09 * Math.max(0, c.businessNet - c.value('pl_own_social'))
            : 0);
        const back = Math.min(Math.max(0, relief - due), paidIn);

        const { left } = onScale(c);
        const received = c.claimed('business_income') - (apart ? freeBusiness(c) : 0);
        const contributions = c.value('pl_own_social') + c.value('pl_own_health');
        const own = contributions + left;
        const profit = Math.max(0, c.businessNet - (apart ? freeBusiness(c) : 0) - own);
        const businessTax =
          a.regime === 'flat'
            ? 0.19 * profit
            : a.regime === 'lump'
              ? (a.lumpRate / 100) * Math.max(0, received - own)
              : 0;
        const rent = throughBands(c.claimed('rental_income'), [
          [joint ? 200_000 : 100_000, 0.085],
          [Infinity, 0.125],
        ]);
        // The levy is each person's own, before any relief but contributions.
        const levied = [
          income(c) -
            c.value('pl_social') -
            (apart ? 0 : c.value('pl_own_social')) +
            (business && a.regime === 'flat' ? Math.max(0, c.businessNet - contributions) : 0),
          joint ? c.income.spouse - 3_000 - socialOn(c.income.spouse) : 0,
        ].reduce((total, earned) => total + Math.max(0, earned - 1_000_000), 0);
        const extras = [
          { key: 'business_tax', amount: Math.round(business ? businessTax : 0) },
          { key: 'rental_tax', amount: Math.round(rent) },
          { key: 'pl_solidarity', amount: Math.round(0.04 * levied) },
        ];
        return {
          deductions: Math.max(0, c.total - chargeable(c)),
          chargeable: Math.round(chargeable(c)),
          tax: due,
          credits: due - after + back,
          extras,
          payable: after - back + sum(extras.map(({ amount }) => amount)),
        };
      },
    };
  },
  filing: (y, a) => {
    const business = a.incomeTypes.includes('business');
    const others = a.incomeTypes.some((type) => type !== 'salary');
    // A return for each way of being taxed.
    const forms = [
      business && a.regime === 'scale' ? 'PIT-36' : '',
      business && a.regime === 'flat' ? 'PIT-36L' : '',
      a.incomeTypes.includes('salary') && !(business && a.regime === 'scale') ? 'PIT-37' : '',
      a.incomeTypes.includes('rental') || (business && a.regime === 'lump') ? 'PIT-28' : '',
    ].filter(Boolean);
    return {
      form: forms.join(' + ') || 'PIT-37',
      url: 'https://podatki.gov.pl/twoj-e-pit-rozlicz-roczny-pit-online',
      keep: 5,
      schedule: others
        ? [
            instalment(`${y.year}-04-20`, 1, 4),
            instalment(`${y.year}-07-20`, 2, 4),
            instalment(`${y.year}-10-20`, 3, 4),
            instalment(`${y.year + 1}-01-20`, 4, 4),
          ]
        : [],
    };
  },
});
