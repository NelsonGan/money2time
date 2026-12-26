import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  defineCountry,
  donation,
  expense,
  incomeLines,
  incomeQuestion,
  MARITAL,
  OTHER_INCOME_APART,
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
  ends: '2027-04-08',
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
  ends: '2028-04-08',
  thaiEsg: 100_000,
  flood: null,
};

/** Costs taken off without receipts, by kind of business (s. 43, 45, 46). */
const FLAT_COSTS = { shop: 0.6, medicine: 0.6, profession: 0.3, other: 0 };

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
  copy: { otherIncomeInfo: OTHER_INCOME_APART },
  years: [Y2026, Y2027],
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
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'trade',
          copy: 'th_trade',
          type: 'choice',
          options: ['shop', 'profession', 'medicine', 'other'],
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
    const spouseCounts = a.marital === 'married' && a.spouse !== 'separate';
    const socialOn = (salary: number) => Math.min(salary * 0.05, y.socialCeiling * 12 * 0.05);
    const socialCap = y.socialCeiling * 12 * 0.05 * (joint ? 2 : 1);

    const family: TaxLine[] = [auto('th_self', 'taxes', y.person, { law: 'ป.รัษฎากร ม.47(1)(ก)' })];
    const allow = (key: string, icon: string, amount: number, law: string) => {
      if (amount > 0) family.push(auto(key, icon, amount, { law }));
    };
    allow('th_spouse', 'couple', spouseCounts ? y.person : 0, 'ป.รัษฎากร ม.47(1)(ข)');
    allow(
      'th_children',
      'children',
      a.children * y.child + a.laterChildren * y.laterChild,
      'ป.รัษฎากร ม.47(1)(ค)',
    );
    allow('th_parents', 'elderly', a.parents * y.parent, 'ป.รัษฎากร ม.47(1)(ญ)');
    allow('th_disabled', 'heart', a.disabledPeople * y.disabled, 'ป.รัษฎากร ม.47(1)(ฎ)');
    const familyTotal = sum(family.map((line) => line.autoAmount ?? 0));

    const provident = statement('th_provident_fund', 'retirement', 500_000, {
      capOf: (c) => 0.15 * (c.income.salary + c.income.spouse),
      group: 'th_retirement',
      official: 'เงินสะสมกองทุนสำรองเลี้ยงชีพ',
      law: 'ป.รัษฎากร ม.47(1)(ช)',
    });
    const life = statement('th_life', 'shield', 100_000, {
      group: 'th_life',
      official: 'เบี้ยประกันชีวิต',
      law: 'ป.รัษฎากร ม.47(1)(ง)',
    });
    const health = statement('th_health', 'health-insurance', 25_000, {
      group: 'th_life',
      official: 'เบี้ยประกันสุขภาพ',
      law: 'กฎกระทรวง 126 ข้อ 2(97)',
    });
    const claims: TaxLine[] = [
      statement('th_social', 'globe-shield', socialCap, {
        assumed: (c) => socialOn(c.income.salary) + (joint ? socialOn(c.income.spouse) : 0),
        official: 'เงินสมทบกองทุนประกันสังคม',
        law: 'ป.รัษฎากร ม.47(1)(ฌ)',
      }),
      life,
      health,
      statement('th_parents_health', 'elderly', 15_000, {
        official: 'เบี้ยประกันสุขภาพบิดามารดา',
        law: 'กฎกระทรวง 126 ข้อ 2(76)',
      }),
      statement('th_rmf', 'investment-chart', 500_000, {
        capShare: 0.3,
        group: 'th_retirement',
        official: 'ค่าซื้อหน่วยลงทุน RMF',
        law: 'กฎกระทรวง 126 ข้อ 2(55)',
      }),
      statement('th_annuity', 'piggy-bank', 200_000, {
        capShare: 0.15,
        group: 'th_retirement',
        official: 'เบี้ยประกันชีวิตแบบบำนาญ',
        law: 'กฎกระทรวง 126 ข้อ 2(61)',
      }),
      statement('th_nsf', 'savings-jar', 30_000, {
        group: 'th_retirement',
        official: 'กองทุนการออมแห่งชาติ (กอช.)',
        law: 'กฎกระทรวง 126 ข้อ 2(90)',
      }),
      statement('th_thai_esg', 'stocks', y.thaiEsg, {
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
      expense('th_solar', 'solar-panel', 200_000, {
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

    /** Pay after the exempt part: provident fund above 10,000, and 190,000 at 65. */
    const exempt = (c: TaxContext) => Math.max(0, c.value('th_provident_fund') - 10_000);
    const halfOf = (pay: number) => Math.min(pay * 0.5, 100_000);
    const work = (c: TaxContext) => {
      const own = Math.max(0, c.income.salary - exempt(c) - (a.senior ? y.senior : 0));
      return { own, costs: halfOf(own) + (joint ? halfOf(c.income.spouse) : 0) };
    };
    const otherCosts = (c: TaxContext) => {
      const cost = (kind: 'business' | 'rental', flat: number) =>
        Math.min(
          c.claimed(`${kind}_income`),
          Math.max(c.claimed(`${kind}_income`) * flat, c.claimed(`${kind}_expense`)),
        );
      return cost('business', FLAT_COSTS[a.trade]) + cost('rental', 0.3);
    };
    const gross = (c: TaxContext) =>
      c.claimed('business_income') + c.claimed('rental_income') + c.income.other;
    const income = (c: TaxContext) => work(c).own + (joint ? c.income.spouse : 0) + gross(c);
    /** Income after costs and allowances, before gifts: what the 10% limits are of. */
    const beforeGifts = (c: TaxContext) => {
      const fund = Math.min(c.value('th_provident_fund'), 10_000);
      // An annuity first fills what life insurance left of its 100,000.
      const spare = Math.max(0, 100_000 - c.value('th_life') - c.value('th_health'));
      const annuity = Math.min(spare, Math.max(0, c.claimed('th_annuity') - c.value('th_annuity')));
      return Math.max(
        0,
        income(c) -
          work(c).costs -
          otherCosts(c) -
          familyTotal -
          fund -
          annuity -
          sum(claims.map((line) => c.value(line.key))),
      );
    };
    const doubled = donation('th_donations_double', null, {
      rate: 2,
      capOf: (c) => (0.1 * beforeGifts(c)) / 2,
      official: 'เงินบริจาคที่หักได้ 2 เท่า (e-Donation)',
      law: 'พ.ร.ฎ. 806, 809, 810',
    });
    const plain = donation('th_donations', null, {
      capOf: (c) => 0.1 * (beforeGifts(c) - c.value('th_donations_double')),
      official: 'เงินบริจาค (e-Donation)',
      law: 'ป.รัษฎากร ม.47(7)',
    });

    return {
      lines: [
        ...incomeLines(a.incomeTypes),
        provident,
        ...claims,
        doubled,
        plain,
        ...(a.incomeTypes.includes('salary')
          ? [auto('th_expenses', 'salary', (c) => work(c).costs, { law: 'ป.รัษฎากร ม.42 ทวิ' })]
          : []),
        ...(a.senior
          ? [
              auto('th_senior', 'elderly', y.senior, {
                autoOf: (c) => Math.min(y.senior, c.income.salary),
                law: 'กฎกระทรวง 126 ข้อ 2(72), (81)',
              }),
            ]
          : []),
        ...family,
      ],
      groups: [
        { key: 'th_retirement', cap: 500_000, icon: 'retirement' },
        { key: 'th_life', cap: 100_000, icon: 'shield' },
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
        const others = gross(c);
        const minimum = others >= 120_000 && others * 0.005 > 5_000 ? others * 0.005 : 0;
        const tax = Math.max(scale, minimum);
        const all = c.income.salary + (joint ? c.income.spouse : 0) + others;
        return { deductions: all - chargeable, chargeable, tax, credits: 0, payable: tax };
      },
    };
  },
  filing: (y, a) => {
    const onlyPay = a.incomeTypes.every((type) => type === 'salary');
    return {
      form: onlyPay ? 'ภ.ง.ด.91' : 'ภ.ง.ด.90',
      url: 'https://efiling.rd.go.th',
      grace: y.ends,
      keep: 5,
      schedule: onlyPay
        ? []
        : [{ date: `${y.year}-09-30`, copy: { key: 'tax_country.th_half_year' } }],
    };
  },
});
