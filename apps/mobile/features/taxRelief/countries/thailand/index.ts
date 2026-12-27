import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  defineCountry,
  donation,
  eachOf,
  expense,
  floorTo,
  incomeLines,
  incomeQuestion,
  lossOf,
  MARITAL,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
} from '../../lib/standard';

/** What changes between Thailand's tax years, in baht. */
interface ThailandFigures extends TaxYearFigures {
  bands: Bands;
  person: number;
  child: number;
  laterChild: number;
  parent: number;
  disabled: number;
  /** Off income at 65, or with a disability. */
  senior: number;
  /** Social security: 5% of a month's pay up to here. */
  socialCeiling: number;
  thaiEsg: number;
  /** Repairs after a flood in the year, home and vehicles; null when no law gives them. */
  flood: { home: number; car: number } | null;
}

const RD = 'https://www.rd.go.th';
const Y2026: ThailandFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Revenue Code s. 42 bis, 47, 48, 57: ${RD}/5937.html`,
    `Ministerial Regulation 126 (insurance, funds, home loan): ${RD}/2502.html`,
    `PND 90 and 91 guides for 2568 and the 2569 PND 94 guide: ${RD}/fileadmin/tax_pdf/pit/2569/Ins94_160669.pdf`,
    'Social security ceiling of 17,500 a month from January 2026: https://www.sso.go.th/wpr/download/download_by_pool_file/47755',
    `New laws of 2026 (solar, flood repairs, double donations): ${RD}/21221.html`,
  ],
  opens: '2027-01-01',
  due: '2027-03-31',
  bands: [
    [150_000, 0],
    [300_000, 0.05],
    [500_000, 0.1],
    [750_000, 0.15],
    [1_000_000, 0.2],
    [2_000_000, 0.25],
    [5_000_000, 0.3],
    [Infinity, 0.35],
  ],
  person: 60_000,
  child: 30_000,
  laterChild: 60_000,
  parent: 30_000,
  disabled: 60_000,
  senior: 190_000,
  socialCeiling: 17_500,
  thaiEsg: 300_000,
  flood: { home: 100_000, car: 30_000 },
};

const Y2027: ThailandFigures = {
  ...Y2026,
  year: 2027,
  sources: [
    ...Y2026.sources,
    `Thai ESG from 2027, Ministerial Regulations 390 and 395: ${RD}/fileadmin/user_upload/kormor/newlaw/mr395.pdf`,
    'A new savings account (TISA) is proposed and may change the RMF and Thai ESG limits',
  ],
  opens: '2028-01-01',
  due: '2028-03-31',
  thaiEsg: 100_000,
  flood: null,
};

/** Costs taken off without receipts, by kind of business (s. 43, 45, 46). */
const FLAT_COSTS = { freelance: 0, shop: 0.6, medicine: 0.6, profession: 0.3, other: 0 };

/** Thailand (กรมสรรพากร): pay less half of it, allowances and gifts, on one scale. */
export const thailand = defineCountry({
  code: 'TH',
  currency: 'THB',
  terms: {
    authority: 'กรมสรรพากร',
    portal: 'e-Filing (D-MyTax)',
    login: 'ThaID',
    document: '50 ทวิ',
    salary: 'จำนวนเงินที่จ่าย',
    withheld: 'ภาษีหัก ณ ที่จ่าย',
  },
  copy: { otherIncomeInfo: 'tax_country.th_other_income' },
  years: [Y2026, Y2027],
  // The Revenue Department counts tax years in the Buddhist era.
  yearLabel: (year) => `${year} (พ.ศ. ${year + 543})`,
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        MARITAL,
        {
          key: 'spouse',
          copy: 'th_spouse',
          type: 'choice',
          options: ['none', 'separate', 'joint'],
          initial: 'separate',
          when: (a) => a.marital === 'married',
        },
        { key: 'senior', copy: 'th_senior', type: 'yes_no', initial: false },
        {
          key: 'spouseSenior',
          copy: 'th_spouse_senior',
          type: 'yes_no',
          initial: false,
          when: (a) => a.marital === 'married' && a.spouse === 'joint',
        },
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'pensioner',
          copy: 'pension_as_pay',
          type: 'yes_no',
          initial: false,
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary'),
        },
        {
          key: 'trade',
          copy: 'th_trade',
          type: 'choice',
          options: ['shop', 'freelance', 'profession', 'medicine', 'other'],
          initial: 'shop',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'children',
          copy: 'th_children',
          type: 'counts',
          rows: [
            { key: 'children', copy: 'th_children_first' },
            { key: 'laterChildren', copy: 'th_children_later' },
          ],
        },
        {
          key: 'dependants',
          copy: 'th_dependants',
          type: 'counts',
          rows: [
            { key: 'parents', copy: 'th_parents', max: 4 },
            { key: 'disabledPeople', copy: 'th_disabled_people' },
          ],
        },
      ],
    },
  ],
  rules: (y, a) => {
    const joint = a.marital === 'married' && a.spouse === 'joint';
    // Two who both earn keep a limit each on one return, and each claims the children.
    const two = joint ? 2 : 1;
    const pair = (c: TaxContext) => (joint && c.income.spouse > 0 ? 2 : 1);
    /** A limit of each: the other's only once their income is there. */
    const ofEach = (amount: number): Partial<TaxLine> => ({
      ...eachOf('person', two),
      capOf: (c) => amount * pair(c),
      capWith: null,
    });
    const parents = Math.min(a.parents, a.marital === 'married' && a.spouse !== 'separate' ? 4 : 2);
    const spouseCounts = a.marital === 'married' && a.spouse !== 'separate';
    const spouseSenior = joint && a.spouseSenior;
    // Fees for work done share the costs of pay (s. 42 bis, 40(2)): no others count.
    const fees = a.incomeTypes.includes('business') && a.trade === 'freelance';
    const socialOn = (salary: number) => Math.min(salary * 0.05, y.socialCeiling * 12 * 0.05);
    const socialCap = y.socialCeiling * 12 * 0.05;

    const family: TaxLine[] = [auto('th_self', 'taxes', y.person, { law: 'ป.รัษฎากร ม.47(1)(ก)' })];
    const allow = (key: string, icon: string, amount: number, law: string) => {
      if (amount > 0) family.push(auto(key, icon, amount, { law }));
    };
    allow('th_spouse', 'couple', spouseCounts ? y.person : 0, 'ป.รัษฎากร ม.47(1)(ข)');
    const forChildren = a.children * y.child + a.laterChildren * y.laterChild;
    if (forChildren > 0)
      family.push(
        auto('th_children', 'children', forChildren * two, {
          autoOf: (c) => forChildren * pair(c),
          law: 'ป.รัษฎากร ม.47(1)(ค)',
        }),
      );
    allow('th_parents', 'elderly', parents * y.parent, 'ป.รัษฎากร ม.47(1)(ญ)');
    allow('th_disabled', 'heart', a.disabledPeople * y.disabled, 'ป.รัษฎากร ม.47(1)(ฎ)');
    const familyTotal = (c: TaxContext) =>
      sum(family.map((line) => line.autoOf?.(c) ?? line.autoAmount ?? 0));

    const retirementCap = (c: TaxContext) => 500_000 * pair(c);
    const lifeCap = (c: TaxContext) => 100_000 * pair(c);
    const provident = statement('th_provident_fund', 'retirement', 500_000 * two, {
      ...eachOf('person', two),
      capOf: (c) => Math.min(retirementCap(c), 0.15 * (c.income.salary + c.income.spouse)),
      group: 'th_retirement',
      official: 'เงินสะสมกองทุนสำรองเลี้ยงชีพ',
      law: 'ป.รัษฎากร ม.47(1)(ช)',
    });
    const government = statement('th_gpf', 'office-building', 500_000 * two, {
      ...eachOf('person', two),
      capOf: (c) => Math.min(retirementCap(c), 0.3 * (c.income.salary + c.income.spouse)),
      group: 'th_retirement',
      official: 'เงินสะสม กบข.',
      law: 'กฎกระทรวง 126 ข้อ 2(43)',
      more: true,
    });
    const life = statement('th_life', 'shield', 100_000 * two, {
      ...ofEach(100_000),
      group: 'th_life',
      official: 'เบี้ยประกันชีวิต',
      law: 'ป.รัษฎากร ม.47(1)(ง)',
    });
    const health = statement('th_health', 'health-insurance', 25_000 * two, {
      ...ofEach(25_000),
      group: 'th_life',
      official: 'เบี้ยประกันสุขภาพ',
      law: 'กฎกระทรวง 126 ข้อ 2(97)',
    });
    const claims: TaxLine[] = [
      statement('th_social', 'globe-shield', socialCap * two, {
        capOf: (c) => socialCap * pair(c),
        capWith: null,
        both: joint,
        assumed: (c) =>
          (a.pensioner ? 0 : socialOn(c.income.salary)) + (joint ? socialOn(c.income.spouse) : 0),
        official: 'เงินสมทบกองทุนประกันสังคม',
        law: 'ป.รัษฎากร ม.47(1)(ฌ)',
      }),
      life,
      health,
      ...(a.marital === 'married' && a.spouse === 'none'
        ? [
            statement('th_spouse_life', 'couple', 10_000, {
              official: 'เบี้ยประกันชีวิตคู่สมรสที่ไม่มีเงินได้',
              law: 'ป.รัษฎากร ม.47(1)(ง)',
            }),
          ]
        : []),
      statement('th_parents_health', 'elderly', 15_000 * two, {
        ...ofEach(15_000),
        official: 'เบี้ยประกันสุขภาพบิดามารดา',
        law: 'กฎกระทรวง 126 ข้อ 2(76)',
      }),
      statement('th_rmf', 'investment-chart', 500_000 * two, {
        ...eachOf('person', two),
        capOf: retirementCap,
        capShare: 0.3,
        group: 'th_retirement',
        official: 'ค่าซื้อหน่วยลงทุน RMF',
        law: 'กฎกระทรวง 126 ข้อ 2(55)',
      }),
      statement('th_nsf', 'savings-jar', 30_000 * two, {
        ...ofEach(30_000),
        group: 'th_retirement',
        official: 'กองทุนการออมแห่งชาติ (กอช.)',
        law: 'กฎกระทรวง 126 ข้อ 2(90)',
      }),
      statement('th_annuity', 'piggy-bank', null, {
        // First what life insurance left of its limit, then what the retirement limit has left.
        capOf: (c) =>
          Math.max(0, lifeCap(c) - c.value('th_life') - c.value('th_health')) +
          Math.max(
            0,
            Math.min(
              0.15 * income(c),
              200_000 * pair(c),
              retirementCap(c) -
                sum(['th_provident_fund', 'th_gpf', 'th_rmf', 'th_nsf'].map((key) => c.value(key))),
            ),
          ),
        official: 'เบี้ยประกันชีวิตแบบบำนาญ',
        law: 'กฎกระทรวง 126 ข้อ 2(61)',
      }),
      statement('th_thai_esg', 'stocks', y.thaiEsg * two, {
        ...eachOf('person', two),
        capOf: (c) => y.thaiEsg * pair(c),
        capShare: 0.3,
        official: 'ค่าซื้อหน่วยลงทุน Thai ESG',
        law: 'กฎกระทรวง 390, 395',
      }),
      statement('th_mortgage', 'house', 100_000, {
        official: 'ดอกเบี้ยเงินกู้ยืมเพื่อที่อยู่อาศัย',
        law: 'ป.รัษฎากร ม.47(1)(ซ)',
      }),
      expense('th_maternity', 'pram', 60_000, {
        official: 'ค่าฝากครรภ์และค่าคลอดบุตร',
        law: 'กฎกระทรวง 126 ข้อ 2(99)',
      }),
      expense('th_solar', 'solar-panel', 200_000 * two, {
        ...ofEach(200_000),
        official: 'ค่าติดตั้ง Solar Rooftop',
        law: 'พ.ร.ฎ. 805',
        more: true,
      }),
      ...(y.flood
        ? [
            expense('th_flood_home', 'wrench', y.flood.home, {
              official: 'ค่าซ่อมแซมบ้านจากอุทกภัย',
              law: 'กฎกระทรวง 405',
              more: true,
            }),
            expense('th_flood_car', 'car', y.flood.car, {
              official: 'ค่าซ่อมแซมรถจากอุทกภัย',
              law: 'กฎกระทรวง 405',
              more: true,
            }),
          ]
        : []),
      expense('th_new_home', 'moving-boxes', 10_000_000, {
        rate: 0.01,
        // By whole millions only.
        gives: (paid) => 0.01 * floorTo(paid, 1_000_000),
        official: 'ค่าก่อสร้างบ้านใหม่',
        law: 'กฎกระทรวง 393',
        more: true,
      }),
      expense('th_art', 'painting', 100_000, {
        official: 'ค่าซื้องานศิลปะ',
        law: 'กฎกระทรวง 400',
        more: true,
      }),
      donation('th_political', 10_000, {
        official: 'เงินบริจาคแก่พรรคการเมือง',
        law: 'ป.รัษฎากร ม.47(1)(ฏ)',
        more: true,
      }),
    ];

    /** A provident or pension fund above 10,000 is exempt pay rather than an allowance. */
    const exempt = (c: TaxContext) =>
      Math.max(0, c.value('th_provident_fund') - 10_000 * pair(c)) + c.value('th_gpf');
    const halfOf = (pay: number) => Math.min(pay * 0.5, 100_000);
    const gross = (c: TaxContext) =>
      c.claimed('business_income') + c.claimed('rental_income') + c.income.other;
    /** All income, which the limits by share look at. */
    const income = (c: TaxContext) =>
      Math.max(0, c.income.salary + (joint ? c.income.spouse : 0) - exempt(c)) + gross(c);
    /**
     * Each kind of income with its costs, after the 190,000 a senior leaves
     * out of any of them: first where it takes no costs away with it.
     */
    const split = (c: TaxContext) => {
      let left = a.senior ? y.senior : 0;
      const spare = (amount: number) => {
        const used = Math.min(left, Math.max(0, amount));
        left -= used;
        return used;
      };
      const flat = FLAT_COSTS[a.trade];
      const other = c.income.other - spare(c.income.other);
      let pay = Math.max(0, c.income.salary - exempt(c));
      pay -= spare(pay - 200_000);
      let trade = c.claimed('business_income');
      if (flat <= 0.3) trade -= spare(trade);
      const rent = c.claimed('rental_income') - spare(c.claimed('rental_income'));
      pay -= spare(pay);
      trade -= spare(trade);
      const cost = (amount: number, share: number, real: number) =>
        Math.min(amount, Math.max(amount * share, real));
      // What the funds have beyond your own pay was paid from your spouse's.
      const theirs = joint
        ? Math.max(0, c.income.spouse - Math.max(0, exempt(c) - c.income.salary))
        : 0;
      const sparedThem = spouseSenior ? Math.min(y.senior, theirs) : 0;
      const spouse = theirs - sparedThem;
      return {
        kept: other + pay + trade + rent + spouse,
        workCosts: halfOf(pay + (fees ? trade : 0)) + halfOf(spouse),
        otherCosts:
          (fees ? 0 : cost(trade, flat, c.claimed('business_expense'))) +
          cost(rent, 0.3, c.claimed('rental_expense')),
        /** What is not pay, without what a senior leaves out of it. */
        others: other + trade + rent,
        spared: (a.senior ? y.senior : 0) - left + sparedThem,
      };
    };
    /** Income after costs and allowances, before gifts: what the 10% limits are of. */
    const beforeGifts = (c: TaxContext) => {
      const fund = Math.min(c.value('th_provident_fund'), 10_000 * pair(c));
      const { kept, workCosts, otherCosts } = split(c);
      return Math.max(
        0,
        kept -
          workCosts -
          otherCosts -
          familyTotal(c) -
          fund -
          sum(claims.map((line) => c.value(line.key))),
      );
    };
    const doubled = donation('th_donations_double', null, {
      rate: 2,
      capOf: (c) => (0.1 * beforeGifts(c)) / 2,
      official: 'เงินบริจาคที่หักได้ 2 เท่า (e-Donation)',
      law: 'พ.ร.ฎ. 663, 795, 809, 810',
    });
    const plain = donation('th_donations', null, {
      capOf: (c) => 0.1 * (beforeGifts(c) - c.value('th_donations_double')),
      official: 'เงินบริจาค (e-Donation)',
      law: 'ป.รัษฎากร ม.47(7)',
    });

    return {
      lines: [
        ...incomeLines(a.incomeTypes).filter(({ key }) => !(fees && key === 'business_expense')),
        provident,
        government,
        ...claims,
        doubled,
        plain,
        ...(a.incomeTypes.includes('salary') || joint || fees
          ? [
              auto('th_expenses', 'salary', (c) => split(c).workCosts, {
                law: 'ป.รัษฎากร ม.42 ทวิ',
              }),
            ]
          : []),
        ...(a.senior || spouseSenior
          ? [
              auto('th_senior', 'elderly', y.senior * (a.senior && spouseSenior ? 2 : 1), {
                autoOf: (c) => split(c).spared,
                law: 'กฎกระทรวง 126 ข้อ 2(72), (81)',
              }),
            ]
          : []),
        ...family,
      ],
      groups: [
        { key: 'th_retirement', cap: 500_000 * two, capOf: retirementCap, icon: 'retirement' },
        { key: 'th_life', cap: 100_000 * two, capOf: lifeCap, icon: 'shield' },
      ],
      joint,
      base: income,
      compute: (c) => {
        const chargeable = Math.max(
          0,
          beforeGifts(c) - c.value('th_donations_double') - c.value('th_donations'),
        );
        const scale = throughBands(chargeable, y.bands);
        // At least 0.5% of what is not pay, once that comes to more than 5,000.
        const { others } = split(c);
        const minimum = others >= 120_000 && others * 0.005 > 5_000 ? others * 0.005 : 0;
        const tax = Math.max(scale, minimum);
        return {
          waits: lossOf(c.businessNet) + lossOf(c.rentalNet),
          chargeable,
          tax,
          credits: 0,
          payable: tax,
        };
      },
    };
  },
  filing: (y, a) => {
    const onlyPay = a.incomeTypes.every((type) => type === 'salary');
    // The half-year return is for shops, professions and rent, not for fees.
    const half =
      a.incomeTypes.includes('rental') ||
      (a.incomeTypes.includes('business') && a.trade !== 'freelance');
    return {
      form: onlyPay ? 'ภ.ง.ด.91' : 'ภ.ง.ด.90',
      url: 'https://efiling.rd.go.th',
      keep: 5,
      schedule: !half
        ? []
        : [{ date: `${y.year}-09-30`, copy: { key: 'tax_country.th_half_year' } }],
    };
  },
});
