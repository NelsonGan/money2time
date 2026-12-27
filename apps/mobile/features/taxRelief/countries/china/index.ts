import type { TaxAnswers } from '../../lib/questions';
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
  lossOf,
  monthlyPayments,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
  workday,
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
const DEGREE = 400;
const CERTIFICATE = 3_600;
/** Monthly returns due in 2026 months with long holidays (税务总局办公厅 2026 征期日历). */
const MOVED: Partial<Record<string, string>> = {
  '2026-02-16': '2026-02-24',
  '2026-04-15': '2026-04-20',
  '2026-05-15': '2026-05-22',
  '2026-10-15': '2026-10-26',
};
const cents = (amount: number) => Math.round(amount * 100 + 1e-6) / 100;

const bonusApart = (bonus: number) => {
  const [, rate, quick] = BONUS.find(([upTo]) => bonus / 12 <= upTo) ?? BONUS[6];
  return Math.max(0, cents(bonus * rate - quick));
};

const hasHomeCost = (a: TaxAnswers) => a.rent !== 'none' || a.loan !== 'none';
const takesDegree = (a: TaxAnswers) => a.study === 'degree' || a.study === 'both';
const hasChildren = (a: TaxAnswers) => Number(a.whole) + Number(a.shared) > 0;

/** Mainland China (国家税务总局): the yearly settlement of pay and fees. */
export const china = defineCountry({
  code: 'CN',
  currency: 'CNY',
  terms: {
    authority: '税务局',
    // Its name since 26 December 2026; 个人所得税 before.
    portal: '个人税费 App',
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
          key: 'let',
          copy: 'cn_let',
          type: 'choice',
          options: ['home', 'shop'],
          initial: 'home',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('rental'),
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
        {
          key: 'months',
          copy: 'cn_months',
          type: 'counts',
          rows: [
            { key: 'homeOff', copy: 'cn_months_home', max: 11, when: hasHomeCost },
            { key: 'studyOff', copy: 'cn_months_study', max: 11, when: takesDegree },
            { key: 'childOff', copy: 'cn_months_child', max: 11, when: hasChildren },
            { key: 'elderOff', copy: 'cn_months_elder', max: 11, when: (a) => a.elders === true },
          ],
          when: (a) => hasHomeCost(a) || takesDegree(a) || hasChildren(a) || a.elders === true,
        },
      ],
    },
  ],
  rules: (_y, a) => {
    const employed = a.incomeTypes.includes('salary');
    const trader = a.incomeTypes.includes('business') && a.trade === 'trader';
    const fees = a.incomeTypes.includes('business') && a.trade === 'fees';

    // Rent alone is taxed by the month, with none of the deductions below.
    const onlyLets = a.incomeTypes.length === 1 && a.incomeTypes[0] === 'rental';

    // Special deductions: flat amounts by month, whatever was spent. The months
    // before a birth are those of one child, claimed in full or by half.
    const child = 2_000 * (12 * (a.whole + a.shared / 2) - a.childOff * (a.whole > 0 ? 1 : 0.5));
    const elderMonth = a.siblings === 0 ? 3_000 : Math.min(1_500, 3_000 / (a.siblings + 1));
    const elder = a.elders ? elderMonth * (12 - a.elderOff) : 0;
    const homeMonths = 12 - a.homeOff;
    const study =
      (takesDegree(a) ? DEGREE * (12 - a.studyOff) : 0) +
      (a.study === 'certificate' || a.study === 'both' ? CERTIFICATE : 0);
    const special: TaxLine[] = [];
    const give = (key: string, icon: string, amount: number, law: string) => {
      if (amount > 0) special.push(auto(key, icon, amount, { law }));
    };
    give('cn_children', 'children', child, '国发〔2023〕13号');
    give('cn_elders', 'elderly', elder, '国发〔2023〕13号');
    give('cn_rent', 'apartment', RENT[a.rent] * homeMonths, '国发〔2018〕41号 第17-20条');
    give('cn_loan', 'house', LOAN[a.loan] * homeMonths, '国发〔2018〕41号 第14-16条');
    give('cn_study', 'online-course', study, '国发〔2018〕41号 第8-10条');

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
        each: 'person',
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
              // Of no more than three average wages of the city.
              capOf: (c) => 0.04 * Math.min(c.income.salary, 452_772),
              official: '年金',
              law: '财税〔2013〕103号',
              more: true,
            }),
          ]
        : []),
    ];
    const repairs = expense('cn_repairs', 'hammer', 9_600, {
      rule: 'cn_repairs',
      official: '财产租赁所得：修缮费用',
      law: '个人所得税法实施条例 第十四条',
      more: true,
    });
    const deductions = (c: TaxContext) =>
      BASIC +
      // A landlord has no lines for these, but they count against any fees typed in.
      (onlyLets
        ? sum(special.map((line) => line.autoAmount ?? 0))
        : sum([...claims, ...special].map((line) => c.value(line.key))));

    const service = (c: TaxContext) => (fees ? 0.8 * c.claimed('business_income') : 0);
    /** Income of the yearly settlement, without a bonus taxed apart. */
    const settled = (c: TaxContext) => c.income.salary + service(c) + c.income.other;
    const bonus = (c: TaxContext) => c.claimed('cn_bonus');
    const profit = (c: TaxContext) => (trader ? Math.max(0, c.businessNet) : 0);
    // Someone with a business and pay may take the deductions on one side only.
    const sides: readonly ('pay' | 'trader')[] = trader ? ['pay', 'trader'] : ['pay'];
    /** A gift counts up to 30% of what it comes off, a bonus taxed with the pay included. */
    const giftOff = (c: TaxContext, amount: number) =>
      Math.min(c.claimed('cn_donations'), 0.3 * Math.max(0, amount));
    const base = (c: TaxContext) =>
      Math.max(0, settled(c) - deductions(c), profit(c) - deductions(c));
    const gifts = donation('cn_donations', null, {
      gives: (_, c) => settle(c).given,
      capOf: (c) => 0.3 * (base(c) + (settle(c).merged ? bonus(c) : 0)),
      rate: 1,
      official: '公益慈善事业捐赠',
      law: '个人所得税法 第六条',
    });

    /** Half of a sole trader's tax on the first 2,000,000 comes off, to the end of 2027. */
    const traderTax = (earned: number) =>
      throughBands(earned, TRADER) - 0.5 * throughBands(Math.min(earned, 2_000_000), TRADER);
    /** The bonus apart or with the pay, the deductions here or on the business: the cheapest. */
    function settle(c: TaxContext) {
      const options = sides.flatMap((side) =>
        [false, true].map((merged) => {
          const off = deductions(c);
          const all = Math.max(
            0,
            settled(c) + (merged ? bonus(c) : 0) - (side === 'pay' ? off : 0),
          );
          const earned = Math.max(0, profit(c) - (side === 'trader' ? off : 0));
          const given = giftOff(c, side === 'pay' ? all : earned);
          const taxable = all - (side === 'pay' ? given : 0);
          const tax = cents(throughBands(taxable, SCALE));
          const apart = merged ? 0 : bonusApart(bonus(c));
          const business = cents(traderTax(earned - (side === 'trader' ? given : 0)));
          return { taxable, tax, apart, business, merged, given, all: tax + apart + business };
        }),
      );
      return options.reduce((best, option) => (option.all < best.all ? option : best));
    }

    return {
      lines: [
        ...incomeLines(a.incomeTypes)
          .filter(({ key }) => key !== 'rental_expense' && !(key === 'business_expense' && !trader))
          .map((line) =>
            line.key === 'rental_income' ? { ...line, copyKey: 'cn_rental_income' } : line,
          ),
        ...(employed ? [investment('cn_bonus', 'bonus', 'salary')] : []),
        ...(a.incomeTypes.includes('rental') ? [repairs] : []),
        ...(onlyLets
          ? []
          : [
              ...claims,
              ...special,
              gifts,
              auto('cn_basic', 'taxes', BASIC, { law: '个人所得税法 第六条' }),
            ]),
      ],
      base,
      compute: (c) => {
        const { taxable, tax, apart, business, merged } = settle(c);
        // Little income, or little to pay, needs no payment when tax was withheld.
        // What a trader prepaid is for the business, not for the pay.
        const paid = c.income.withheld + (fees ? c.income.instalments : 0);
        const gross =
          c.income.salary +
          (fees ? c.claimed('business_income') : 0) +
          c.income.other +
          (merged ? bonus(c) : 0);
        // Only for the yearly settlement, not for a bonus or a business taxed apart.
        const owed = tax - Math.max(0, paid - apart);
        const waived = paid > 0 && owed > 0 && (gross <= 120_000 || owed <= 400);
        // By the month: repairs of up to 800, then 800 or a fifth. A home pays half the rate.
        const month = c.claimed('rental_income') / 12;
        const afterRepairs = Math.max(0, month - c.value('cn_repairs') / 12);
        const letTax =
          (a.let === 'home' ? 0.1 : 0.2) *
          (month <= 4_000 ? Math.max(0, afterRepairs - 800) : 0.8 * afterRepairs);
        const extras = [
          { key: 'cn_bonus', amount: apart },
          { key: 'business_tax', amount: business },
          { key: 'rental_tax', amount: cents(12 * letTax) },
        ];
        return {
          apart:
            (merged ? 0 : bonus(c)) +
            (fees ? 0 : Math.max(0, c.businessNet)) +
            Math.max(0, c.rentalNet),
          waits: lossOf(c.businessNet),
          chargeable: taxable,
          tax,
          credits: waived ? owed : 0,
          extras,
          payable: tax - (waived ? owed : 0) + sum(extras.map(({ amount }) => amount)),
        };
      },
    };
  },
  filing: (y, a) => {
    const trader = a.trade === 'trader' && a.incomeTypes.includes('business');
    const settles =
      a.incomeTypes.includes('salary') || (a.incomeTypes.includes('business') && !trader);
    const lets = a.incomeTypes.includes('rental');
    const next = y.year + 1;
    // Rent is declared by the month, and never in the yearly settlement (law art. 12, 13).
    const onlyRent = lets && !settles && !trader;
    return {
      form: settles
        ? '年度自行纳税申报表'
        : trader
          ? '经营所得纳税申报表（B表）'
          : '财产租赁所得申报',
      url: 'https://etax.chinatax.gov.cn',
      due: settles ? undefined : trader ? `${next}-03-31` : workday(`${next}-01-15`),
      keep: 5,
      schedule: [
        // A trader prepays within 15 days of each quarter, and settles by March.
        ...(trader
          ? [
              ...[`${y.year}-04-15`, `${y.year}-07-15`, `${y.year}-10-15`, `${next}-01-15`].map(
                (date, index) => instalment(MOVED[date] ?? date, index + 1, 4),
              ),
              { date: `${next}-03-31`, copy: { key: 'tax_country.cn_business_return' } },
            ]
          : []),
        // Beside pay too; a trader's own dates are what is listed otherwise.
        ...(lets && !trader
          ? monthlyPayments(y.year, 15).map((payment) => ({
              ...payment,
              date: MOVED[payment.date] ?? payment.date,
            }))
          : []),
      ],
      guide:
        lets && !onlyRent
          ? [
              'sign_in',
              'open',
              ...(a.incomeTypes.includes('salary') ? ['check_pay'] : []),
              'claims',
              'submit',
              'pay',
              'cn_rent_monthly',
              'keep',
            ]
          : undefined,
    };
  },
});
