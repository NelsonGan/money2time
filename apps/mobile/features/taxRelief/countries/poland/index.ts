import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  between,
  defineCountry,
  donation,
  eachOf,
  expense,
  incomeLines,
  incomeQuestion,
  lossOf,
  monthlyPayments,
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
  copy: { otherIncomeInfo: 'tax_country.pensions_income' },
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
          key: 'severalJobs',
          copy: 'pl_several_jobs',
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
          key: 'married',
          copy: 'pl_married',
          type: 'yes_no',
          initial: false,
          when: (a) => a.filing === 'single',
        },
        {
          key: 'spouseIncome',
          copy: 'pl_partner_pay',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 10_000_000,
          // A business taxed apart files alone, so the partner's income is not on the return.
          when: (a) =>
            a.filing === 'single'
              ? a.married === true
              : a.filing === 'joint' && a.regime !== 'scale',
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
    /** Whose limits count: each spouse's own on a joint return. */
    const persons = joint ? 2 : 1;
    const children = Math.max(a.children, a.disabledChildren);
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
    const lumpCosts = (a.severalJobs ? 4_500 : 3_000) * (a.commutes ? 1.2 : 1);
    /** Pay of a spouse, after costs and contributions. */
    const afterCosts = (pay: number) => Math.max(0, pay - 3_000 - socialOn(pay));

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
          // A loss waits for later profits of the business (art. 9).
          (business && a.regime === 'scale' ? Math.max(0, c.businessNet - freeBusiness(c)) : 0) +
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
          statement('pl_union', 'certificate', 840 * persons, {
            ...eachOf('person', persons),
            official: 'Składki na rzecz związków zawodowych (PIT/O)',
            law: 'art. 26 ust. 1 pkt 2c ustawy o PIT',
          }),
        ]
      : [];
    const reliefs: TaxLine[] = [
      statement('pl_ikze', 'retirement', y.ikze[business ? 1 : 0] + (joint ? y.ikze[0] : 0), {
        ...eachOf('person', persons),
        official: 'Wpłaty na IKZE (PIT/O)',
        law: 'art. 26 ust. 1 pkt 2b ustawy o PIT',
      }),
      expense('pl_internet', 'wifi-router', 760 * persons, {
        ...eachOf('person', persons),
        // In 2027 only for someone who first claimed it in 2026.
        copyKey: y.internet ? undefined : 'pl_internet_last',
        official: 'Wydatki na internet (PIT/O)',
        law: 'art. 26 ust. 1 pkt 6a ustawy o PIT',
        more: !y.internet,
      }),
      expense('pl_thermo', 'home-insurance', 53_000 * persons, {
        ...eachOf('person', persons),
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

    const spouseIncome = (c: TaxContext) => (joint ? afterCosts(c.income.spouse) : 0);
    /** Income on the scale after reliefs, and what of them it left. */
    const onScale = (c: TaxContext) => {
      // A couple's reliefs come off what each earned, so off both together.
      const earned =
        Math.max(0, income(c) - c.value('pl_social') - (apart ? 0 : c.value('pl_own_social'))) +
        spouseIncome(c);
      return {
        base: Math.max(0, earned - reliefTotal(c)),
        left: Math.max(0, reliefTotal(c) - earned),
      };
    };
    const chargeable = (c: TaxContext) => onScale(c).base;
    const scale = (base: number) =>
      base <= 120_000 ? Math.max(0, 0.12 * base - 3_600) : 10_800 + 0.32 * (base - 120_000);
    const gross = (c: TaxContext) => two * scale(Math.round(chargeable(c) / two));

    /** By month and child; with one child only up to an income limit. */
    const childRelief = (c: TaxContext) => {
      if (children === 0) return 0;
      // Ryczałt does not count, nor do the contributions taken off it (art. 27f, 2a).
      const earned =
        income(c) -
        c.value('pl_social') -
        (a.regime === 'lump' ? 0 : c.value('pl_own_social')) +
        // Of a business at 19% its health contributions come off as well (art. 30c, 2).
        (a.regime === 'flat'
          ? Math.max(0, c.businessNet - freeBusiness(c)) - c.value('pl_own_health')
          : 0) +
        spouseIncome(c) +
        afterCosts(a.spouseIncome);
      // A couple married all year and a lone parent have the higher limit, however they file.
      const limit = a.filing === 'single' && !a.married ? 56_000 : 112_000;
      if (children === 1 && a.disabledChildren === 0 && earned > limit) return 0;
      return (
        1_112.04 * Math.min(children, 2) +
        (children > 2 ? 2_000.04 : 0) +
        2_700 * Math.max(0, children - 3)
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
              auto('pl_free_pay', 'salary', (c) => free(c) + freeBusiness(c), {
                law: {
                  youth: 'art. 21 ust. 1 pkt 148 ustawy o PIT',
                  return: 'art. 21 ust. 1 pkt 152 ustawy o PIT',
                  large: 'art. 21 ust. 1 pkt 153 ustawy o PIT',
                  senior: 'art. 21 ust. 1 pkt 154 ustawy o PIT',
                }[a.relief],
              }),
            ]),
        ...(children > 0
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
      // Ryczałt measures donations against its revenue, a couple against what both earn.
      base: (c) =>
        income(c) +
        (joint ? Math.max(0, c.income.spouse - 3_000) : 0) +
        (business && a.regime === 'lump' ? c.claimed('business_income') : 0) +
        c.claimed('rental_income'),
      compute: (c) => {
        const due = gross(c);
        const relief = childRelief(c);
        const after = Math.round(Math.max(0, due - relief));
        // The rest of the child relief is paid out, up to what was paid in contributions.
        const paidIn =
          [c.income.salary, c.income.spouse]
            .map((pay) => socialOn(pay) + 0.09 * (pay - socialOn(pay)))
            .reduce((total, paid) => total + paid, 0) +
          // A pension bears the health contribution alone.
          0.09 * c.income.other +
          (business && !apart
            ? c.value('pl_own_social') +
              0.09 * Math.max(0, c.businessNet - c.value('pl_own_social'))
            : 0);
        const back = Math.min(Math.max(0, relief - due), paidIn);

        const { left } = onScale(c);
        const received = c.claimed('business_income') - (apart ? freeBusiness(c) : 0);
        const contributions = c.value('pl_own_social') + c.value('pl_own_health');
        // What the scale left of the reliefs comes off the business, and the rest off rent.
        const room =
          a.regime === 'flat'
            ? c.businessNet - (apart ? freeBusiness(c) : 0) - contributions
            : a.regime === 'lump'
              ? received - contributions
              : 0;
        // The 19% tax takes only a pension account and energy works; ryczałt takes them all.
        const fits =
          a.regime === 'flat' ? Math.min(left, c.value('pl_ikze') + c.value('pl_thermo')) : left;
        const onBusiness = business ? between(0, fits, Math.max(0, room)) : 0;
        const own = contributions + onBusiness;
        const profit = Math.max(0, c.businessNet - (apart ? freeBusiness(c) : 0) - own);
        const businessTax =
          a.regime === 'flat'
            ? 0.19 * profit
            : a.regime === 'lump'
              ? (a.lumpRate / 100) * Math.max(0, received - own)
              : 0;
        const rent = throughBands(Math.max(0, c.claimed('rental_income') - (left - onBusiness)), [
          [joint ? 200_000 : 100_000, 0.085],
          [Infinity, 0.125],
        ]);
        // The levy is each person's own, before any relief but contributions.
        const levied = [
          income(c) -
            c.value('pl_social') -
            (apart ? 0 : c.value('pl_own_social')) +
            (business && a.regime === 'flat'
              ? Math.max(0, c.businessNet - freeBusiness(c) - contributions)
              : 0),
          spouseIncome(c),
        ].reduce((total, earned) => total + Math.max(0, earned - 1_000_000), 0);
        const extras = [
          { key: 'business_tax', amount: Math.round(business ? businessTax : 0) },
          { key: 'rental_tax', amount: Math.round(rent) },
          { key: 'pl_solidarity', amount: Math.round(0.04 * levied) },
        ];
        return {
          apart: (apart ? Math.max(0, c.businessNet) : 0) + Math.max(0, c.rentalNet),
          waits: lossOf(c.businessNet),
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
        ? // By the month; a small business may ask for quarters.
          monthlyPayments(y.year, 20)
        : [],
    };
  },
});
