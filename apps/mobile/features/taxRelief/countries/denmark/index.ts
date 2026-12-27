import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  defineCountry,
  donation,
  expense,
  floorTo,
  incomeLines,
  incomeQuestion,
  instalment,
  investment,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
} from '../../lib/standard';

/** What changes between Danish income years, in kroner. */
interface DenmarkFigures extends TaxYearFigures {
  personal: number;
  /** Personal income after AM from which each higher State tax is taken. */
  middle: number;
  top: number;
  highest: number;
  /** Capital income the middle tax leaves out. */
  capital: number;
  shares: number;
  employment: number;
  job: { from: number; most: number };
  parent: number;
  senior: { most: number; born: readonly string[] };
  pensionExtra: number;
  commute: { km: number; most: number; from: number };
  green: { low: number; taper: number };
  services: number;
  renovation: number;
  exercise: number;
  charity: number;
  /** Child support that does not count, a month. */
  support: number;
  travel: number;
  workCosts: number;
  plan: number;
  letting: { platform: number; private: number };
}

const RATES = 'https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen';
const Y2026: DenmarkFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Personal Tax Act amounts: ${RATES}/personskatteloven`,
    `Assessment Act amounts: ${RATES}/ligningsloven`,
    'Bands: https://www.retsinformation.dk/eli/lta/2024/482',
    'Exercise deduction and senior amounts: https://www.retsinformation.dk/eli/lta/2026/1000',
    'All 44 cases match the tax agency’s calculator: https://www.tastselv.skat.dk/borger/beregn2026/profil.do',
  ],
  opens: '2027-03-15',
  // 1 May 2027 is a Saturday.
  due: '2027-05-03',
  ends: '2027-07-01',
  personal: 54_100,
  middle: 641_200,
  top: 777_900,
  highest: 2_592_700,
  capital: 55_000,
  shares: 79_400,
  employment: 63_300,
  job: { from: 235_200, most: 3_100 },
  parent: 50_600,
  senior: { most: 37_000, born: ['1960', '1961to1963'] },
  pensionExtra: 87_800,
  commute: { km: 3.17, most: 30_800, from: 341_500 },
  green: { low: 291_100, taper: 498_200 },
  services: 18_300,
  renovation: 9_000,
  exercise: 1_750,
  charity: 20_000,
  support: 192,
  travel: 34_400,
  workCosts: 7_600,
  plan: 68_700,
  letting: { platform: 35_100, private: 13_800 },
};

const Y2027: DenmarkFigures = {
  ...Y2026,
  year: 2027,
  opens: '2028-03-15',
  due: '2028-05-01',
  // 1 July 2028 is a Saturday.
  ends: '2028-07-03',
  personal: 55_700,
  middle: 659_900,
  top: 800_500,
  highest: 2_668_200,
  capital: 56_600,
  shares: 89_600,
  employment: 65_200,
  job: { from: 242_100, most: 3_200 },
  parent: 52_000,
  senior: { most: 38_100, born: ['1961to1963', '1964'] },
  pensionExtra: 90_300,
  commute: { km: 2.44, most: 15_400, from: 351_500 },
  green: { low: 299_600, taper: 512_700 },
  services: 18_800,
  renovation: 9_200,
  exercise: 1_800,
  charity: 20_500,
  support: 197,
  travel: 35_400,
  workCosts: 7_800,
  plan: 70_700,
  letting: { platform: 36_200, private: 14_200 },
};

const BOTTOM = 0.1201;
/** Deductions are rounded up to a whole krone. */
const up = (amount: number) => Math.ceil(Math.round(amount * 1e6) / 1e6);
const above = (amount: number, from: number) => Math.max(0, amount - from);

/** Denmark (Skattestyrelsen): the årsopgørelse, with State, municipal and church tax. */
export const denmark = defineCountry({
  code: 'DK',
  currency: 'DKK',
  terms: {
    authority: 'Skattestyrelsen',
    portal: 'TastSelv',
    login: 'MitID',
    document: 'lønseddel',
    salary: 'A-indkomst før AM-bidrag',
    withheld: 'A-skat + AM-bidrag',
  },
  copy: { otherIncomeInfo: 'tax_country.dk_other_income', instalments: 'tax_country.bank_tax' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        {
          key: 'townRate',
          copy: 'dk_town_rate',
          type: 'number',
          unit: 'percent',
          initial: 25.05,
          max: 30,
        },
        {
          key: 'churchRate',
          copy: 'dk_church_rate',
          type: 'number',
          unit: 'percent',
          initial: 0,
          max: 2,
        },
        incomeQuestion(['salary', 'business', 'rental', 'investment']),
        {
          key: 'letting',
          copy: 'dk_letting',
          type: 'choice',
          options: ['platform', 'private', 'other'],
          initial: 'platform',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('rental'),
        },
        {
          key: 'workPension',
          copy: 'dk_work_pension',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 2_000_000,
        },
        { key: 'nearPension', copy: 'dk_near_pension', type: 'yes_no', initial: false },
        {
          key: 'born',
          copy: 'dk_born',
          type: 'choice',
          options: ['other', '1960', '1961to1963', '1964'],
          names: { '1960': '1960', '1961to1963': '1961-1963', '1964': '1964' },
          initial: 'other',
        },
        { key: 'pensioner', copy: 'dk_pensioner', type: 'yes_no', initial: false },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'family',
          copy: 'dk_family',
          type: 'counts',
          rows: [
            { key: 'children', copy: 'child_under', params: { age: 18 } },
            { key: 'supported', copy: 'dk_supported' },
          ],
        },
        {
          key: 'singleParent',
          copy: 'dk_single_parent',
          type: 'yes_no',
          initial: false,
          when: (a) => Number(a.children) > 0,
        },
      ],
    },
  ],
  rules: (y, a) => {
    const employed = a.incomeTypes.includes('salary');
    const business = a.incomeTypes.includes('business');
    const local = (a.townRate + a.churchRate) / 100;
    const tax = { effect: 'tax' } as const;
    const offLocal = { rule: 'dk_local' } as const;
    /** A business, and a property let as one: a loss comes off other income. */
    const profit = (c: TaxContext) =>
      c.businessNet + (a.incomeTypes.includes('rental') && a.letting === 'other' ? c.rentalNet : 0);
    const work = (c: TaxContext) => c.income.salary + Math.max(0, profit(c));
    const market = (c: TaxContext) => 0.08 * work(c);
    /** Pay with what the job pays into a pension, which the work deductions look at. */
    const earned = (c: TaxContext) => (work(c) > 0 ? work(c) + a.workPension : 0);

    const plan = statement('dk_pension', 'retirement', y.plan, {
      official: 'Ratepension (rubrik 21)',
      law: 'pensionsbeskatningsloven § 18',
    });
    const claims: TaxLine[] = [
      statement('dk_commuting', 'car', null, {
        ...offLocal,
        per: { amount: y.commute.km, unit: 'km' },
        official: 'Befordring (rubrik 51)',
        law: 'ligningsloven § 9 C',
      }),
      // Someone in business has no limit (§ 13, 1).
      statement('dk_union', 'certificate', business && !employed ? null : 7_000, {
        ...offLocal,
        official: 'Fagligt kontingent (rubrik 50)',
        law: 'ligningsloven § 13',
      }),
      statement('dk_akasse', 'emergency-fund', null, {
        ...offLocal,
        official: 'A-kasse og efterløn (rubrik 52)',
        law: 'pensionsbeskatningsloven § 49',
      }),
      expense('dk_services', 'house', y.services, {
        ...offLocal,
        official: 'Servicefradrag (rubrik 461)',
        law: 'ligningsloven § 8 V',
      }),
      expense('dk_renovation', 'home-insurance', y.renovation, {
        ...offLocal,
        official: 'Håndværkerfradrag (rubrik 460)',
        law: 'ligningsloven § 8 V',
      }),
      expense('dk_exercise', 'dumbbell', y.exercise, {
        ...offLocal,
        official: 'Motion og musikundervisning (rubrik 60)',
        law: 'ligningsloven § 8 Z',
      }),
      ...(employed
        ? [
            expense('dk_work_costs', 'briefcase', null, {
              ...offLocal,
              floor: y.workCosts,
              official: 'Øvrige lønmodtagerudgifter (rubrik 58)',
              law: 'ligningsloven § 9',
              more: true,
            }),
          ]
        : []),
      statement('dk_travel', 'business-trip', y.travel, {
        ...offLocal,
        official: 'Rejseudgifter og dobbelt husførelse (rubrik 53)',
        law: 'ligningsloven § 9 A',
        more: true,
      }),
      ...(a.supported > 0
        ? [
            statement('dk_child_support', 'children', null, {
              ...offLocal,
              floor: 12 * y.support * a.supported,
              official: 'Børnebidrag (rubrik 56)',
              law: 'ligningsloven § 10-11',
            }),
          ]
        : []),
      statement('dk_spouse_support', 'money-transfer', null, {
        ...offLocal,
        official: 'Ægtefællebidrag (rubrik 56)',
        law: 'ligningsloven § 10',
        more: true,
      }),
      donation('dk_charity', y.charity, {
        ...offLocal,
        official: 'Gaver til godkendte foreninger (rubrik 55)',
        law: 'ligningsloven § 8 A',
      }),
    ];
    const interest = statement('dk_interest', 'personal-loan', null, {
      rule: 'dk_interest',
      official: 'Renteudgifter (rubrik 41, 42, 44)',
      law: 'ligningsloven § 5',
    });

    const personalIncome = (c: TaxContext) =>
      Math.max(0, c.income.salary + profit(c) - market(c) + c.income.other - c.value('dk_pension'));
    /** Your own home let for a while: part of the rent above a free amount. */
    const rent = (c: TaxContext) =>
      a.letting === 'other' ? 0 : 0.6 * above(c.claimed('rental_income'), y.letting[a.letting]);
    /** Interest and rent received, less interest paid. */
    const capital = (c: TaxContext) => c.claimed('dk_savings') + rent(c) - c.value('dk_interest');

    // Deductions worked out from pay, all off the municipal base.
    const employment = (c: TaxContext) => up(Math.min(y.employment, 0.1275 * earned(c)));
    const job = (c: TaxContext) => up(Math.min(y.job.most, 0.045 * above(earned(c), y.job.from)));
    const parent = (c: TaxContext) => up(Math.min(y.parent, 0.115 * earned(c)));
    const senior = (c: TaxContext) => up(Math.min(y.senior.most, 0.085 * earned(c)));
    const pensionExtra = (c: TaxContext) =>
      up(
        (a.nearPension ? 0.32 : 0.12) *
          Math.min(y.pensionExtra, 0.92 * a.workPension + c.value('dk_pension')),
      );
    const commuteExtra = (c: TaxContext) => {
      // Pay, profit and benefits count here; pensions and interest do not (LL 9 C, 4).
      const looked = work(c) + (a.pensioner ? 0 : c.income.other);
      const steps = Math.floor(above(looked, y.commute.from) / 1_000);
      return up(
        Math.max(
          0,
          Math.min(
            (0.64 - 0.0128 * steps) * c.value('dk_commuting'),
            y.commute.most * (1 - 0.02 * steps),
          ),
        ),
      );
    };
    const isSenior = y.senior.born.includes(a.born);
    const automatic: TaxLine[] = [
      auto('dk_employment', 'briefcase', employment, { law: 'ligningsloven § 9 J' }),
      auto('dk_job', 'salary', job, { law: 'ligningsloven § 9 K' }),
      ...(a.singleParent
        ? [auto('dk_single_parent', 'pram', parent, { law: 'ligningsloven § 9 J' })]
        : []),
      ...(isSenior ? [auto('dk_senior', 'elderly', senior, { law: 'ligningsloven § 9 J' })] : []),
      auto('dk_pension_extra', 'savings-jar', pensionExtra, { law: 'ligningsloven § 9 L' }),
      auto('dk_commute_extra', 'train', commuteExtra, { law: 'ligningsloven § 9 C' }),
    ];

    const personalAllowance = (BOTTOM + local) * y.personal;
    const relief = (c: TaxContext) => 0.08 * Math.min(50_000, Math.max(0, -capital(c)));
    const green = (c: TaxContext) => {
      const income = personalIncome(c) + above(capital(c), y.capital);
      // Parents who share custody, as couples do, have half of a child's each.
      const child = a.singleParent ? 240 : 120;
      const amount =
        (a.pensioner ? 875 + (income < y.green.low ? 280 : 0) : 0) +
        child * Math.min(2, a.children);
      return Math.max(0, amount - 0.075 * above(income, y.green.taper));
    };

    return {
      lines: [
        ...incomeLines(a.incomeTypes).filter(
          ({ key }) => key !== 'rental_expense' || a.letting === 'other',
        ),
        ...(a.incomeTypes.includes('investment')
          ? [investment('dk_savings', 'bank'), investment('dk_dividends', 'stocks')]
          : []),
        plan,
        interest,
        ...claims,
        ...automatic,
        auto('dk_personal', 'taxes', personalAllowance, {
          ...tax,
          law: 'personskatteloven § 10',
        }),
        auto('dk_interest_relief', 'house', relief, {
          ...tax,
          law: 'personskatteloven § 11',
        }),
        ...(a.pensioner || a.children > 0
          ? [
              auto('dk_green', 'recycling-bin', green, {
                ...tax,
                refundable: true,
                law: 'lov om skattefri kompensation',
              }),
            ]
          : []),
      ],
      compute: (c) => {
        const personal = personalIncome(c);
        const net = capital(c);
        const off = sum([...claims, ...automatic].map((line) => c.value(line.key)));
        const taxable = personal + net - off;

        const bottom = BOTTOM * (personal + Math.max(0, net));
        const first = above(personal, y.middle);
        const second = above(personal + above(net, y.capital), y.middle) - first;
        const middle = 0.075 * (first + second);
        const top = 0.075 * above(personal, y.top) + 0.05 * above(personal, y.highest);
        // Tax on the last krone has a ceiling, by municipality.
        const ceiling =
          (above(19.51 + a.townRate, 44.57) / 100) * first +
          (above(19.51 + a.townRate, 42) / 100) * second;
        const state = bottom + middle + top - ceiling;
        const town = local * Math.max(0, taxable);

        const given = personalAllowance + relief(c) + local * Math.max(0, -taxable);
        // The green cheque is paid out when there is no tax to set it against.
        const used = Math.min(state + town, given) + green(c);
        const dividends = c.claimed('dk_dividends');
        const onShares = 0.27 * Math.min(dividends, y.shares) + 0.42 * above(dividends, y.shares);
        const am = market(c);
        const payable = floorTo(state + town - used + am + onShares);
        return {
          apart: dividends,
          chargeable: Math.max(0, taxable),
          tax: state + town,
          credits: used,
          extras: [
            { key: 'dk_am', amount: am },
            { key: 'dk_shares', amount: onShares },
          ],
          payable,
        };
      },
    };
  },
  filing: (y, a) => {
    // A home you let while living in it goes on the årsopgørelse itself (rubrik 37).
    const longer =
      a.incomeTypes.includes('business') ||
      (a.incomeTypes.includes('rental') && a.letting === 'other');
    return {
      form: longer ? 'Oplysningsskema' : 'Årsopgørelse',
      url: 'https://www.tastselv.skat.dk',
      due: longer ? y.ends : undefined,
      payBy: y.ends,
      keep: 5,
      // B-skat: ten payments, none in June or December.
      schedule: longer
        ? ['01', '02', '03', '04', '05', '07', '08', '09', '10', '11'].map((month, index) =>
            instalment(`${y.year}-${month}-20`, index + 1, 10),
          )
        : [],
    };
  },
});
