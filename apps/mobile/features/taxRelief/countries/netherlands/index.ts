import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  defineCountry,
  donation,
  expense,
  floorTo,
  incomeLines,
  incomeQuestion,
  lossOf,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
} from '../../lib/standard';

/** An amount for people under state pension age, then for those over it. */
type ByAge = readonly [under: number, over: number];

/** What changes between Dutch tax years, in euro. */
interface NetherlandsFigures extends TaxYearFigures {
  /** Where the second and third rate start, and the tax up to there. */
  bands: { first: number; second: number; rates: readonly [number, number]; upTo: ByAge };
  /** The longer first band of people born before 1946. */
  bornBefore1946: { first: number; upTo: ByAge };
  /** The rate deductions stop at, below the top one. */
  adjustment: number;
  general: { most: ByAge; fall: ByAge; from: number };
  /** Labour credit: what it is built up from, by age, and the incomes where each part starts. */
  labour: {
    first: readonly [ByAge, ByAge];
    second: readonly [ByAge, ByAge];
    third: readonly [ByAge, ByAge];
    fall: ByAge;
    from: readonly [number, number, number];
  };
  parent: { most: ByAge; rate: ByAge; from: number };
  elderly: { most: number; from: number };
  singleElderly: number;
  /** Small business: for the self-employed, and more in the first years. */
  selfEmployed: number;
  starter: number;
  health: { rate: number; ceiling: number };
  /** Own home: the value above which its notional rent climbs, that rent, and the part taxed when the loan is paid off. */
  home: { top: number; atTop: number; paidOff: number };
  medical: {
    raisedUpTo: number;
    least: readonly [upTo: number, floor: number];
    upTo: number;
    atTop: number;
  };
  annuity: number;
  /** Income that builds up no annuity room. */
  annuityFree: number;
  travel: number;
  weekend: number;
}

const ACT = 'https://wetten.overheid.nl/BWBR0011353';
const Y2026: NetherlandsFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Wet inkomstenbelasting 2001 (articles on each line): ${ACT}/2026-01-01`,
    'Official guide 2026: https://www.belastingdienst.nl/wps/wcm/connect/fisin/fisin2026/',
    'Checked against the official payroll tables: 2,432 pay levels, every age',
  ],
  opens: '2027-03-01',
  // The return has to arrive before 1 May.
  due: '2027-04-30',
  bands: { first: 38_883, second: 78_426, rates: [0.081, 0.3756], upTo: [3_149, 18_001] },
  bornBefore1946: { first: 41_123, upTo: [3_330, 17_341] },
  adjustment: 0.1194,
  general: { most: [3_115, 1_556], fall: [0.06398, 0.03195], from: 29_736 },
  labour: {
    first: [
      [996, 498],
      [0.08324, 0.04156],
    ],
    second: [
      [5_300, 2_647],
      [0.31009, 0.15483],
    ],
    third: [
      [5_685, 2_840],
      [0.0195, 0.00974],
    ],
    fall: [0.0651, 0.0325],
    from: [11_965, 25_845, 45_592],
  },
  parent: { most: [3_032, 1_514], rate: [0.1145, 0.05717], from: 6_239 },
  elderly: { most: 2_067, from: 46_002 },
  singleElderly: 540,
  selfEmployed: 1_200,
  starter: 2_123,
  health: { rate: 0.0485, ceiling: 79_409 },
  home: { top: 1_350_000, atTop: 4_725, paidOff: 0.71867 },
  medical: { raisedUpTo: 41_123, least: [9_680, 166], upTo: 51_411, atTop: 848 },
  annuity: 35_589,
  annuityFree: 19_172,
  travel: 2_649,
  weekend: 13,
};

const Y2027: NetherlandsFigures = {
  ...Y2026,
  year: 2027,
  sources: [
    `Wet inkomstenbelasting 2001: ${ACT}/2026-01-01`,
    'Tax plan 2027: https://zoek.officielebekendmakingen.nl/stb-2026-484.html',
    'Indexed amounts 2027: https://zoek.officielebekendmakingen.nl/stcrt-2026-43889.html',
    'Checked against the official payroll tables for 2027: 2,501 pay levels',
  ],
  opens: '2028-03-01',
  due: '2028-04-30',
  bands: { first: 39_337, second: 80_819, rates: [0.0819, 0.3802], upTo: [3_221, 18_992] },
  bornBefore1946: { first: 41_763, upTo: [3_420, 18_269] },
  adjustment: 0.1148,
  general: { most: [3_164, 1_585], fall: [0.0634, 0.03174], from: 30_910 },
  labour: {
    first: [
      [1_029, 516],
      [0.08273, 0.04142],
    ],
    second: [
      [5_400, 2_705],
      [0.30297, 0.15165],
    ],
    third: [
      [5_791, 2_900],
      [0.01869, 0.00935],
    ],
    fall: [0.0651, 0.03259],
    from: [12_438, 26_865, 47_784],
  },
  parent: { most: [2_927, 1_465], rate: [0.1145, 0.05732], from: 6_336 },
  elderly: { most: 2_100, from: 46_718 },
  singleElderly: 549,
  selfEmployed: 900,
  starter: 10,
  health: { rate: 0.0502, ceiling: 82_543 },
  home: { top: 1_370_000, atTop: 4_795, paidOff: 0.67067 },
  medical: { raisedUpTo: 41_763, least: [9_831, 168], upTo: 52_211, atTop: 861 },
  annuity: 35_373,
  annuityFree: 19_892,
  travel: 2_691,
  weekend: 14,
};

const TOP_RATE = 0.495;
/** National insurance on the first band: with the state pension part, and without. */
const INSURANCE: ByAge = [0.2765, 0.0975];

const above = (amount: number, from: number) => Math.max(0, amount - from);
/** Deductions and credits are rounded up, tax and thresholds down. */
const up = (amount: number) => Math.ceil(Math.round(amount * 1e6) / 1e6);

/** Netherlands (Belastingdienst): box 1, work and home. Savings (box 3) are taxed apart. */
export const netherlands = defineCountry({
  code: 'NL',
  currency: 'EUR',
  terms: {
    authority: 'Belastingdienst',
    portal: 'Mijn Belastingdienst',
    login: 'DigiD',
    document: 'jaaropgaaf',
    salary: 'Loon loonbelasting/volksverzekeringen',
    withheld: 'Ingehouden loonheffing',
  },
  copy: { otherIncomeInfo: 'tax_country.nl_other_income' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        { key: 'pensioner', copy: 'nl_pensioner', type: 'yes_no', initial: false },
        {
          key: 'born1945',
          copy: 'nl_born_1945',
          type: 'yes_no',
          initial: false,
          when: (a) => a.pensioner === true,
        },
        incomeQuestion(['salary', 'business']),
        {
          key: 'hours',
          copy: 'nl_hours',
          type: 'choice',
          options: ['no', 'yes', 'starter'],
          initial: 'no',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
        {
          key: 'homeValue',
          copy: 'nl_home_value',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 20_000_000,
        },
        {
          key: 'annuityRoom',
          copy: 'nl_annuity_room',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 80_000,
        },
      ],
    },
    {
      key: 'family',
      questions: [
        { key: 'partner', copy: 'nl_partner', type: 'yes_no', initial: false },
        {
          key: 'partnerIncome',
          copy: 'nl_partner_income',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 10_000_000,
          when: (a) => a.partner === true,
        },
        {
          key: 'partnerPensioner',
          copy: 'nl_partner_pensioner',
          type: 'yes_no',
          initial: false,
          when: (a) => a.partner === true && a.pensioner !== true,
        },
        { key: 'youngChild', copy: 'nl_young_child', type: 'yes_no', initial: false },
        {
          key: 'lowerEarner',
          copy: 'nl_lower_earner',
          type: 'yes_no',
          initial: false,
          when: (a) => a.partner === true && a.youngChild === true,
        },
      ],
    },
  ],
  rules: (y, a) => {
    const age = a.pensioner ? 1 : 0;
    const business = a.incomeTypes.includes('business');
    /** A loss comes off other income in box 1. */
    const profit = (c: TaxContext) => c.businessNet;
    const work = (c: TaxContext) => Math.max(0, c.income.salary + profit(c));
    /** What the self-employed take off first, half of it from pension age; a starter below nothing too. */
    const ownDeduction = (c: TaxContext) => {
      if (a.hours === 'no') return 0;
      const starts = a.hours === 'starter';
      const most = up((y.selfEmployed + (starts ? y.starter : 0)) / (age ? 2 : 1));
      return starts ? most : Math.min(most, Math.max(0, profit(c)));
    };
    /** The exempt part of the profit; of a loss, that part does not count either. */
    const exemption = (c: TaxContext) => up(0.127 * (profit(c) - ownDeduction(c)));

    /** The notional rent of your own home. */
    const rentValue = () => {
      const value = a.homeValue;
      if (value > y.home.top) return floorTo(y.home.atTop + 0.0235 * (value - y.home.top));
      const rate =
        value <= 12_500
          ? 0
          : value <= 25_000
            ? 0.001
            : value <= 50_000
              ? 0.002
              : value <= 75_000
                ? 0.0025
                : 0.0035;
      return floorTo(rate * value);
    };
    const home = (c: TaxContext) => {
      // Nothing is taxed in a year without any income.
      const any =
        c.total > 0 || c.claimed('business_income') > 0 || c.claimed('business_expense') > 0;
      const net = (any ? rentValue() : 0) - c.value('nl_mortgage');
      return net > 0 ? net - up(y.home.paidOff * net) : net;
    };

    const early: TaxLine[] = [
      ...(a.homeValue > 0
        ? [
            statement('nl_mortgage', 'house', null, {
              official: 'Hypotheken en andere schulden',
              law: 'Wet IB 2001 art. 3.120',
            }),
          ]
        : []),
      ...(a.incomeTypes.includes('salary')
        ? [
            statement('nl_commute', 'train', y.travel, {
              official: 'Reisaftrek openbaar vervoer',
              law: 'Wet IB 2001 art. 3.87',
            }),
          ]
        : []),
      statement('nl_annuity', 'retirement', a.annuityRoom || y.annuity, {
        // Without the room from the calculator, at most what the income builds up.
        ...(a.annuityRoom
          ? {}
          : { capOf: (c: TaxContext) => 0.3 * above(work(c) + c.income.other, y.annuityFree) }),
        official: 'Uitgaven voor inkomensvoorzieningen: lijfrente',
        law: 'Wet IB 2001 art. 3.127',
      }),
      statement('nl_disability', 'shield', null, {
        official: 'Uitgaven voor inkomensvoorzieningen: arbeidsongeschiktheid',
        law: 'Wet IB 2001 art. 3.124',
      }),
    ];
    /** Box 1 before personal deductions. */
    const income = (c: TaxContext) =>
      c.income.salary +
      profit(c) -
      ownDeduction(c) -
      exemption(c) +
      c.income.other +
      home(c) -
      c.value('nl_commute') -
      c.value('nl_annuity') -
      c.value('nl_disability');
    /** What thresholds look at, a partner's income with it. */
    const base = (c: TaxContext) => Math.max(0, income(c)) + (a.partner ? a.partnerIncome : 0);

    const medicalFloor = (c: TaxContext) => {
      const { least, upTo, atTop } = y.medical;
      const two = a.partner ? 2 : 1;
      const income_ = base(c);
      if (income_ <= least[0] * two) return least[1] * two;
      return floorTo(income_ <= upTo ? 0.0165 * income_ : atTop + 0.0575 * (income_ - upTo));
    };
    /** Medicine and aids count for more on a modest income. */
    const raised = (c: TaxContext) =>
      base(c) > y.medical.raisedUpTo ? 1 : a.pensioner || a.partnerPensioner ? 2.13 : 1.4;
    const personal: TaxLine[] = [
      expense('nl_medical', 'medical-bag', null, {
        floorOf: medicalFloor,
        gives: (counted) => up(counted),
        rate: 1,
        official: 'Specifieke zorgkosten',
        law: 'Wet IB 2001 art. 6.17',
      }),
      expense('nl_medicine', 'medicine', null, {
        // What doctors and dentists left of the same threshold.
        gives: (paid, c) =>
          up(above(up(paid * raised(c)), above(medicalFloor(c), c.claimed('nl_medical')))),
        official: 'Specifieke zorgkosten, met verhoging',
        law: 'Wet IB 2001 art. 6.17, 6.19',
      }),
      donation('nl_gifts', null, {
        floorOf: (c) => Math.max(60, floorTo(0.01 * base(c), 0.01)),
        capOf: (c) => 0.1 * base(c),
        gives: (counted) => up(counted),
        rate: 1,
        official: 'Gewone giften',
        law: 'Wet IB 2001 art. 6.39',
      }),
      donation('nl_gifts_periodic', 1_500_000, {
        official: 'Periodieke giften',
        law: 'Wet IB 2001 art. 6.38',
      }),
      statement('nl_alimony', 'money-transfer', null, {
        official: 'Betaalde partneralimentatie',
        law: 'Wet IB 2001 art. 6.3',
        more: true,
      }),
      statement('nl_weekend_care', 'community', null, {
        per: { amount: y.weekend, unit: 'day' },
        official: 'Tijdelijk verblijf thuis van ernstig gehandicapten',
        law: 'Wet IB 2001 art. 6.25',
        more: true,
      }),
    ];
    const personalTotal = (c: TaxContext) => sum(personal.map((line) => c.value(line.key)));
    const taxable = (c: TaxContext) => floorTo(Math.max(0, income(c) - personalTotal(c)));

    const credit = (amount: number, most: number) => Math.min(most, up(Math.max(0, amount)));
    const general = (c: TaxContext) =>
      taxable(c) >= y.bands.second
        ? 0
        : credit(
            y.general.most[age] - y.general.fall[age] * above(taxable(c), y.general.from),
            y.general.most[age],
          );
    const labour = (c: TaxContext) => {
      const { first, second, third, fall, from } = y.labour;
      const earned = work(c);
      const one = Math.min(first[0][age], first[1][age] * earned);
      const two = Math.min(second[0][age], one + second[1][age] * above(earned, from[0]));
      const three = Math.min(third[0][age], two + third[1][age] * above(earned, from[1]));
      return credit(three - fall[age] * above(earned, from[2]), third[0][age]);
    };
    const parent = (c: TaxContext) =>
      a.partner && !a.lowerEarner
        ? 0
        : credit(y.parent.rate[age] * above(work(c), y.parent.from), y.parent.most[age]);
    const elderly = (c: TaxContext) =>
      credit(y.elderly.most - 0.15 * above(taxable(c), y.elderly.from), y.elderly.most);

    const tax = { effect: 'tax' } as const;
    const credits: TaxLine[] = [
      auto('nl_general', 'taxes', y.general.most[age], {
        ...tax,
        autoOf: general,
        law: 'Wet IB 2001 art. 8.10',
      }),
      auto('nl_labour', 'briefcase', labour, { ...tax, law: 'Wet IB 2001 art. 8.11' }),
      ...(a.youngChild
        ? [auto('nl_parent', 'children', parent, { ...tax, law: 'Wet IB 2001 art. 8.14a' })]
        : []),
      ...(a.pensioner
        ? [
            auto('nl_elderly', 'elderly', elderly, { ...tax, law: 'Wet IB 2001 art. 8.17' }),
            ...(a.partner
              ? []
              : [
                  auto('nl_elderly_single', 'heart', y.singleElderly, {
                    ...tax,
                    law: 'Wet IB 2001 art. 8.18',
                  }),
                ]),
          ]
        : []),
    ];

    return {
      lines: [
        ...incomeLines(a.incomeTypes),
        ...early,
        ...personal,
        ...(business
          ? [
              ...(a.hours === 'no'
                ? []
                : [
                    auto('nl_self_employed', 'freelance', ownDeduction, {
                      law: 'Wet IB 2001 art. 3.76',
                    }),
                  ]),
              auto('nl_small_business', 'office-building', (c) => Math.max(0, exemption(c)), {
                law: 'Wet IB 2001 art. 3.79a',
              }),
            ]
          : []),
        ...credits,
      ],
      compute: (c) => {
        const due = taxable(c);
        const { second, rates } = y.bands;
        const { first, upTo } = a.born1945 ? y.bornBefore1946 : y.bands;
        const incomeTax =
          due <= first
            ? rates[0] * due
            : due <= second
              ? upTo[0] + rates[1] * (due - first)
              : upTo[1] + TOP_RATE * (due - second);
        const gross = floorTo(incomeTax) + floorTo(INSURANCE[age] * Math.min(due, first));
        // Interest, gifts and the rest save no more than the middle rate.
        const limited =
          c.value('nl_mortgage') + personalTotal(c) + ownDeduction(c) + Math.max(0, exemption(c));
        // Only what they take off above the top band's start, and no more than there was.
        const before =
          income(c) + c.value('nl_mortgage') + ownDeduction(c) + Math.max(0, exemption(c));
        const adjustment = floorTo(
          y.adjustment * Math.min(limited, above(before, second) - above(due, second)),
        );
        // Part of the tax itself, so credits go against it too (art. 2.10, 8.8).
        const used = Math.min(gross + adjustment, sum(credits.map((line) => c.value(line.key))));
        // Pay, pensions and benefits have had this contribution taken already.
        const covered = Math.max(0, y.health.ceiling - c.income.salary - c.income.other);
        const health = floorTo(
          y.health.rate *
            Math.min(covered, Math.max(0, profit(c) - ownDeduction(c) - exemption(c))),
        );
        const extras = [
          { key: 'nl_adjustment', amount: adjustment },
          { key: 'nl_health', amount: health },
        ];
        return {
          // The small-business exemption takes its share of a loss too (art. 3.79a).
          waits: up(0.127 * lossOf(c.businessNet)),
          chargeable: due,
          tax: gross,
          credits: used,
          extras,
          payable: gross - used + adjustment + health,
        };
      },
    };
  },
  filing: (_y, a) => ({
    form: 'Aangifte inkomstenbelasting',
    url: 'https://mijn.belastingdienst.nl',
    payBy: 'bill',
    keep: a.incomeTypes.includes('business') ? 7 : 5,
  }),
});
