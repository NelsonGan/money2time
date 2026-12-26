import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  between,
  defineCountry,
  donation,
  expense,
  incomeLines,
  incomeQuestion,
  investment,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
} from '../../lib/standard';

const Y2026: TaxYearFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    '个人所得税法 and its scales: https://shanghai.chinatax.gov.cn/zcfw/zcfgk/grsds/201809/t441789.html',
    '专项附加扣除 since 2023: https://www.gov.cn/zhengce/content/202308/content_6901206.htm',
    'Year-end bonus and the filing waiver, to 2027: 公告2023年第30号, 第32号',
    'Personal pension: https://www.gov.cn/zhengce/zhengceku/202412/content_6992498.htm',
    'Matches the tax office’s published example and bonus results',
  ],
  opens: '2027-03-01',
  due: '2027-06-30',
};
const Y2027: TaxYearFigures = {
  ...Y2026,
  year: 2027,
  opens: '2028-03-01',
  due: '2028-06-30',
};

const YUAN = 12;
/** Wages, service fees, author's fees and royalties (综合所得), a year. */
const SCALE: Bands = [
  [36_000, 0.03],
  [144_000, 0.1],
  [300_000, 0.2],
  [420_000, 0.25],
  [660_000, 0.3],
  [960_000, 0.35],
  [Infinity, 0.45],
];
/** A year-end bonus taxed apart: by a twelfth of it, with one month's quick deduction. */
const BONUS = [
  [3_000, 0.03, 0],
  [12_000, 0.1, 210],
  [25_000, 0.2, 1_410],
  [35_000, 0.25, 2_660],
  [55_000, 0.3, 4_410],
  [80_000, 0.35, 7_160],
  [Infinity, 0.45, 15_160],
] as const;
/** A sole trader's own scale (经营所得). */
const TRADER: Bands = [
  [30_000, 0.05],
  [90_000, 0.1],
  [300_000, 0.2],
  [500_000, 0.3],
  [Infinity, 0.35],
];
const BASIC = 60_000;
const RENT = { none: 0, big: 1_500, middle: 1_100, small: 800 };
const LOAN = { none: 0, full: 1_000, half: 500 };
const STUDY = { none: 0, degree: 400 * YUAN, certificate: 3_600, both: 400 * YUAN + 3_600 };
const cents = (amount: number) => Math.round(amount * 100 + 1e-6) / 100;

const bonusApart = (bonus: number) => {
  const [, rate, quick] = BONUS.find(([upTo]) => bonus / 12 <= upTo) ?? BONUS[6];
  return Math.max(0, cents(bonus * rate - quick));
};

/** Mainland China (国家税务总局): the yearly settlement of pay and fees. */
export const china = defineCountry({
  code: 'CN',
  currency: 'CNY',
  terms: {
    authority: '税务局',
    portal: '个人所得税 App',
    login: '实名账号',
    document: '收入纳税明细',
    salary: '工资薪金收入',
    withheld: '已申报税额',
  },
  copy: { otherIncomeInfo: 'tax_country.cn_other_income' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'trade',
          copy: 'cn_trade',
          type: 'choice',
          options: ['fees', 'trader'],
          initial: 'fees',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
        {
          key: 'rent',
          copy: 'cn_rent',
          type: 'choice',
          options: ['none', 'big', 'middle', 'small'],
          initial: 'none',
        },
        {
          key: 'loan',
          copy: 'cn_loan',
          type: 'choice',
          options: ['none', 'full', 'half'],
          initial: 'none',
          when: (a) => a.rent === 'none',
        },
        {
          key: 'study',
          copy: 'cn_study',
          type: 'choice',
          options: ['none', 'degree', 'certificate', 'both'],
          initial: 'none',
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'children',
          copy: 'cn_children',
          type: 'counts',
          rows: [
            { key: 'whole', copy: 'cn_whole' },
            { key: 'shared', copy: 'cn_shared' },
          ],
        },
        { key: 'elders', copy: 'cn_elders', type: 'yes_no', initial: false },
        {
          key: 'siblings',
          copy: 'cn_siblings_question',
          type: 'counts',
          rows: [{ key: 'siblings', copy: 'cn_siblings' }],
          when: (a) => a.elders === true,
        },
      ],
    },
  ],
  rules: (_y, a) => {
    const employed = a.incomeTypes.includes('salary');
    const trader = a.incomeTypes.includes('business') && a.trade === 'trader';
    const fees = a.incomeTypes.includes('business') && a.trade === 'fees';

    // Special deductions: flat amounts by month, whatever was spent.
    const child = 2_000 * YUAN * (a.whole + a.shared / 2);
    const elder = !a.elders
      ? 0
      : a.siblings === 0
        ? 3_000 * YUAN
        : Math.min(1_500, 3_000 / (a.siblings + 1)) * YUAN;
    const special: TaxLine[] = [];
    const give = (key: string, icon: string, amount: number, law: string) => {
      if (amount > 0) special.push(auto(key, icon, amount, { law }));
    };
    give('cn_children', 'children', child, '国发〔2023〕13号');
    give('cn_elders', 'elderly', elder, '国发〔2023〕13号');
    give('cn_rent', 'apartment', RENT[a.rent] * YUAN, '国发〔2018〕41号 第17-20条');
    give('cn_loan', 'house', LOAN[a.loan] * YUAN, '国发〔2018〕41号 第14-16条');
    give('cn_study', 'online-course', STUDY[a.study], '国发〔2018〕41号 第8-10条');

    const claims: TaxLine[] = [
      statement('cn_contributions', 'globe-shield', null, {
        // Pension, medical, unemployment and a 7% housing fund, up to three average wages.
        ...(employed
          ? { assumed: (c: TaxContext) => 0.175 * Math.min(c.income.salary, 452_772) }
          : {}),
        official: '专项扣除：三险一金',
        law: '个人所得税法 第六条',
      }),
      statement('cn_pension', 'retirement', 12_000, {
        official: '个人养老金',
        law: '公告2024年第21号',
      }),
      expense('cn_illness', 'hospital', 80_000, {
        floor: 15_000,
        official: '大病医疗',
        law: '国发〔2018〕41号 第11-13条',
      }),
      statement('cn_health_insurance', 'health-insurance', 2_400, {
        official: '商业健康保险',
        law: '财税〔2017〕39号',
      }),
      ...(employed
        ? [
            statement('cn_annuity', 'piggy-bank', null, {
              capOf: (c) => 0.04 * c.income.salary,
              official: '年金',
              law: '财税〔2013〕103号',
              more: true,
            }),
          ]
        : []),
    ];
    const deductions = (c: TaxContext) =>
      BASIC + sum([...claims, ...special].map((line) => c.value(line.key)));

    const service = (c: TaxContext) => (fees ? 0.8 * c.claimed('business_income') : 0);
    /** Income of the yearly settlement, without a bonus taxed apart. */
    const settled = (c: TaxContext) => c.income.salary + service(c) + c.income.other;
    const bonus = (c: TaxContext) => c.claimed('cn_bonus');
    const profit = (c: TaxContext) => (trader ? Math.max(0, c.businessNet) : 0);
    // Someone with no pay or fees takes the deductions off the business instead.
    const onTrader = (c: TaxContext) => trader && settled(c) === 0;
    const base = (c: TaxContext) =>
      Math.max(0, (onTrader(c) ? profit(c) : settled(c)) - deductions(c));
    const gifts = donation('cn_donations', null, {
      capShare: 0.3,
      official: '公益慈善事业捐赠',
      law: '个人所得税法 第六条',
    });

    /** The bonus apart, or with the pay: whichever costs less. */
    const settle = (c: TaxContext) => {
      if (onTrader(c)) return { taxable: 0, tax: 0, apart: bonusApart(bonus(c)) };
      const given = c.value('cn_donations');
      const alone = Math.max(0, base(c) - given);
      const together = Math.max(0, settled(c) + bonus(c) - deductions(c) - given);
      const one = {
        taxable: alone,
        tax: cents(throughBands(alone, SCALE)),
        apart: bonusApart(bonus(c)),
      };
      const two = { taxable: together, tax: cents(throughBands(together, SCALE)), apart: 0 };
      return two.tax < one.tax + one.apart ? two : one;
    };

    return {
      lines: [
        ...incomeLines(a.incomeTypes).filter(
          ({ key }) => key !== 'rental_expense' && !(key === 'business_expense' && !trader),
        ),
        ...(employed ? [investment('cn_bonus', 'bonus')] : []),
        ...claims,
        ...special,
        gifts,
        auto('cn_basic', 'taxes', BASIC, { law: '个人所得税法 第六条' }),
      ],
      base,
      compute: (c) => {
        const { taxable, tax, apart } = settle(c);
        const due = tax + apart;
        // Little income, or little to pay, needs no payment when tax was withheld.
        const paid = c.income.withheld + c.income.instalments;
        const gross = c.income.salary + (fees ? c.claimed('business_income') : 0) + c.income.other;
        const waived = paid > 0 && due > paid && (gross <= 120_000 || due - paid <= 400);

        const earned = Math.max(0, onTrader(c) ? base(c) - c.value('cn_donations') : profit(c));
        const full = throughBands(earned, TRADER);
        // Half of a sole trader's tax on the first 2,000,000, to the end of 2027.
        const half = 0.5 * throughBands(Math.min(earned, 2_000_000), TRADER);
        const month = c.claimed('rental_income') / 12;
        const extras = [
          { key: 'cn_bonus', amount: apart },
          { key: 'business_tax', amount: cents(full - half) },
          {
            key: 'rental_tax',
            amount: cents(
              12 * 0.1 * (month <= 4_000 ? between(0, month - 800, month) : 0.8 * month),
            ),
          },
        ];
        const others = sum(extras.map(({ amount }) => amount)) - apart;
        return {
          deductions: Math.max(0, c.total - taxable),
          chargeable: taxable,
          tax,
          credits: waived ? due - paid : 0,
          extras,
          payable: (waived ? paid : due) + others,
        };
      },
    };
  },
  filing: (y, a) => {
    const onlyTrader =
      a.trade === 'trader' &&
      a.incomeTypes.includes('business') &&
      !a.incomeTypes.includes('salary');
    return {
      form: onlyTrader ? '经营所得纳税申报表（B表）' : '年度自行纳税申报表',
      url: 'https://etax.chinatax.gov.cn',
      due: onlyTrader ? `${y.year + 1}-03-31` : undefined,
      keep: 5,
    };
  },
});
