import type { TaxContext, TaxLine, TaxWorkings } from '../../lib/rules';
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
  investment,
  lossOf,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
} from '../../lib/standard';

/** What changes between Taiwan's tax years, in New Taiwan dollars. */
interface TaiwanFigures extends TaxYearFigures {
  bands: Bands;
  exemption: number;
  /** From 70, and for one's own minor children. */
  higherExemption: number;
  standard: number;
  salary: number;
  savings: number;
  disability: number;
  preschool: readonly [first: number, more: number];
  care: number;
  rent: number;
  tuition: number;
  basicLiving: number;
  /** Care and rent stop once any income is taxed at 20%. */
  careLimit: number;
}

const Y2026: TaiwanFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    '所得稅法 15, 17: https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0340003',
    '115年度 amounts: https://gazette.nat.gov.tw/EG_FileManager/eguploadpub/eg031224/ch04/type3/gov30/num12/Eg.htm',
    'Minor children at 151,500 and uncapped social insurance, law of 11 September 2026: https://www.dot.gov.tw/singlehtml/ch26?cntId=6277e10fca6c4e78897165a6a892eb4e',
    'The steps match the ministry calculator with 2025 figures; it has no 2026 ones yet: https://www.etax.nat.gov.tw/etwmain/etw158w/15',
    'Cost rates without books (rent 43%, freelance by trade) are those of 2025: the 2026 ones are not issued',
  ],
  opens: '2027-05-01',
  due: '2027-05-31',
  bands: [
    [610_000, 0.05],
    [1_380_000, 0.12],
    [2_770_000, 0.2],
    [5_190_000, 0.3],
    [Infinity, 0.4],
  ],
  exemption: 101_000,
  higherExemption: 151_500,
  standard: 136_000,
  salary: 227_000,
  savings: 270_000,
  disability: 227_000,
  preschool: [150_000, 225_000],
  care: 180_000,
  rent: 180_000,
  tuition: 25_000,
  basicLiving: 220_000,
  careLimit: 1_380_000,
};

/** 116年度: the ministry's notice keeps every amount, but the basic living figure comes in December 2027. */
const Y2027: TaiwanFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  sources: [
    ...Y2026.sources,
    '116年度 notice: https://www.mof.gov.tw/singlehtml/384fb3077bb349ea973e7fc6f13b6974?cntId=96d53b8c8d8b4d16954e5d2ffb460107',
  ],
  opens: '2028-05-01',
  due: '2028-05-31',
};

/** Taiwan (財政部): one return for the household, on whichever way of adding it up costs least. */
export const taiwan = defineCountry({
  code: 'TW',
  currency: 'TWD',
  terms: {
    authority: '財政部',
    portal: '綜合所得稅電子結算申報繳稅系統',
    login: '健保卡',
    document: '扣繳憑單',
    salary: '給付總額',
    withheld: '扣繳稅額',
  },
  copy: { otherIncomeInfo: 'tax_country.tw_other_income' },
  years: [Y2026, Y2027],
  yearLabel: (year) => `${year} (${year - 1911}年度)`,
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        { key: 'married', copy: 'tw_married', type: 'yes_no', initial: false },
        {
          key: 'seniors',
          copy: 'tw_seniors',
          type: 'choice',
          options: ['0', '1', '2'],
          names: { '0': '0', '1': '1', '2': '2' },
          initial: '0',
        },
        incomeQuestion(['salary', 'business', 'rental', 'investment']),
        {
          key: 'costRate',
          copy: 'tw_cost_rate',
          type: 'number',
          unit: 'percent',
          initial: 20,
          max: 90,
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
        { key: 'rents', copy: 'tw_rents', type: 'yes_no', initial: false },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'children',
          type: 'counts',
          rows: [
            { key: 'preschool', copy: 'tw_preschool' },
            { key: 'minors', copy: 'tw_minors' },
            { key: 'students', copy: 'tw_students' },
          ],
        },
        {
          key: 'dependants',
          copy: 'tw_dependants',
          type: 'counts',
          rows: [
            { key: 'others', copy: 'tw_others' },
            { key: 'over70', copy: 'tw_over70' },
            { key: 'disabledPeople', copy: 'tw_disabled' },
            { key: 'inCare', copy: 'tw_in_care' },
          ],
        },
      ],
    },
  ],
  rules: (y, a) => {
    const people = 1 + (a.married ? 1 : 0) + a.preschool + a.minors + a.students + a.others;
    /** You and your spouse, 70 or older. */
    const seniors = Math.min(Number(a.seniors), a.married ? 2 : 1);
    const higher = a.preschool + a.minors + seniors + Math.min(a.others, a.over70);
    const exemptions = people * y.exemption + higher * (y.higherExemption - y.exemption);
    const standard = y.standard * (a.married ? 2 : 1);
    const preschool = a.preschool > 0 ? y.preschool[0] + (a.preschool - 1) * y.preschool[1] : 0;
    const care = Math.min(people, a.inCare) * y.care;
    const disability = Math.min(people, a.disabledPeople) * y.disability;

    const payIncome = (salary: number) => Math.max(0, salary - y.salary);
    const interest = (c: TaxContext) => c.claimed('tw_interest');
    const savings = (c: TaxContext) => Math.min(interest(c), y.savings);
    const business = (c: TaxContext) => {
      const revenue = c.claimed('business_income');
      return revenue - Math.max(c.claimed('business_expense'), (revenue * a.costRate) / 100);
    };
    const rental = (c: TaxContext) => {
      const received = c.claimed('rental_income');
      return received - Math.max(c.claimed('rental_expense'), received * 0.43);
    };
    /** The household's income, with dividends when they join it. */
    const income = (c: TaxContext, dividends: number) =>
      payIncome(c.income.salary) +
      payIncome(c.income.spouse) +
      Math.max(0, business(c)) +
      Math.max(0, rental(c)) +
      interest(c) +
      c.income.other +
      dividends;

    const itemised: TaxLine[] = [
      statement('tw_social', 'globe-shield', null, {
        beats: standard,
        official: '全民健保費、勞保費 (列舉扣除額)',
        law: '所得稅法 17',
      }),
      statement('tw_insurance', 'shield', 24_000 * people, {
        ...eachOf('person', people),
        beats: standard,
        official: '人身保險費 (列舉扣除額)',
        law: '所得稅法 17',
      }),
      expense('tw_medical', 'medical-bag', null, {
        beats: standard,
        official: '醫藥及生育費 (列舉扣除額)',
        law: '所得稅法 17',
      }),
      statement('tw_mortgage', 'house', 300_000, {
        beats: standard,
        floorOf: savings,
        official: '自用住宅購屋借款利息 (列舉扣除額)',
        law: '所得稅法 17',
      }),
      expense('tw_disaster', 'emergency-fund', null, {
        beats: standard,
        official: '災害損失 (列舉扣除額)',
        law: '所得稅法 17',
        more: true,
      }),
      donation('tw_government', null, {
        beats: standard,
        official: '對政府之捐獻 (列舉扣除額)',
        law: '所得稅法 17',
        more: true,
      }),
    ];
    // Limited by income, which is known once everything above them is.
    const gifts: TaxLine[] = [
      donation('tw_charity', null, {
        beats: standard,
        capShare: 0.2,
        official: '一般捐贈 (列舉扣除額)',
        law: '所得稅法 17',
      }),
      donation('tw_political', 200_000, {
        beats: standard,
        capShare: 0.2,
        official: '政治獻金 (列舉扣除額)',
        law: '政治獻金法 19',
        more: true,
      }),
    ];
    const tuition: TaxLine[] =
      a.students > 0
        ? [
            expense('tw_tuition', 'university', y.tuition * a.students, {
              ...eachOf('child', a.students),
              official: '教育學費特別扣除額',
              law: '所得稅法 17',
            }),
          ]
        : [];
    const rented = (c: TaxContext) => (a.rents ? Math.min(c.claimed('tw_rent'), y.rent) : 0);
    const rent: TaxLine[] = a.rents
      ? [
          expense('tw_rent', 'apartment', y.rent, {
            // Nothing once any income is taxed at 20%, or dividends apart.
            capOf: (c) => (rented(c) > 0 && settle(c).rent === 0 ? 0 : y.rent),
            official: '房屋租金支出特別扣除額',
            law: '所得稅法 17',
          }),
        ]
      : [];
    /** Everything itemised but the gifts, which are limited by the income on the scale. */
    const itemisedTotal = (c: TaxContext) => sum(itemised.map((line) => c.value(line.key)));
    const taxOn = (net: number) => floorTo(throughBands(Math.max(0, net), y.bands));

    /** The exemption of the one of a couple who is taxed apart: more from 70. */
    const alone = seniors > 0 ? y.higherExemption : y.exemption;

    const settle = (
      c: TaxContext,
    ): TaxWorkings & { all: number; living: number; care: number; rent: number } => {
      const dividends = c.claimed('tw_dividends');
      /** Itemised or standard. */
      const mainOf = (all: number) =>
        Math.max(
          standard,
          itemisedTotal(c) +
            Math.min(c.claimed('tw_charity'), 0.2 * all) +
            Math.min(c.claimed('tw_political'), 200_000, 0.2 * all),
        );
      const always = savings(c) + disability + preschool + c.value('tw_tuition');
      const tested = care + rented(c);
      const own = payIncome(c.income.salary);
      const spouse = payIncome(c.income.spouse);

      const options = (['combined', 'apart'] as const).flatMap((dividendWay) => {
        const all = income(c, dividendWay === 'combined' ? dividends : 0);
        const main = mainOf(all);
        const work = (extra: number) => {
          const living = Math.max(0, y.basicLiving * people - exemptions - main - always - extra);
          const off = exemptions + main + always + extra + living;
          const net = Math.max(0, all - off);
          // All together, or one person's pay (or all of your own income) apart.
          const mine = all - spouse;
          const splits = [
            [net],
            ...(a.married
              ? [own, spouse].map((pay) => {
                  const single = Math.max(0, pay - alone);
                  return [single, Math.max(0, net - single)];
                })
              : []),
            ...(a.married
              ? [
                  [
                    Math.max(0, mine - alone - savings(c)),
                    Math.max(0, spouse - (off - alone - savings(c))),
                  ],
                ]
              : []),
          ];
          return splits.map((parts) => ({ parts, living, off, net, extra }));
        };
        const credit = dividendWay === 'combined' ? Math.min(dividends * 0.085, 80_000) : 0;
        const flat = dividendWay === 'apart' ? floorTo(dividends * 0.28) : 0;
        // Care and rent go once anything is taxed at 20%, or dividends are taxed apart.
        const withCare =
          tested > 0 && flat === 0
            ? work(tested).filter(({ parts }) => parts.every((part) => part <= y.careLimit))
            : [];
        return [...withCare, ...work(0)].map((option) => {
          const tax = sum(option.parts.map(taxOn));
          return { ...option, tax, credit, flat, all, payable: tax + flat - Math.round(credit) };
        });
      });
      const best = options.reduce((low, option) => (option.payable < low.payable ? option : low));
      return {
        apart: best.flat > 0 ? dividends : 0,
        waits: lossOf(c.businessNet) + lossOf(c.rentalNet),
        chargeable: best.net,
        tax: best.tax,
        credits: Math.round(best.credit),
        extras: [{ key: 'tw_dividends', amount: best.flat }],
        payable: best.payable,
        all: best.all,
        living: best.all > best.off - best.living ? best.living : 0,
        care: best.extra > 0 ? care : 0,
        rent: best.extra > 0 ? rented(c) : 0,
      };
    };

    return {
      lines: [
        ...incomeLines(a.incomeTypes),
        ...(a.incomeTypes.includes('investment')
          ? [investment('tw_interest', 'bank'), investment('tw_dividends', 'stocks')]
          : []),
        ...itemised,
        ...tuition,
        ...gifts,
        ...rent,
        auto('tw_exemption', 'family-group', exemptions, { law: '所得稅法 17' }),
        auto('tw_standard', 'taxes', standard, {
          autoOf: (c) =>
            itemisedTotal(c) + sum(gifts.map((line) => c.value(line.key))) > standard
              ? 0
              : standard,
          law: '所得稅法 17',
        }),
        ...(a.incomeTypes.includes('salary') || a.married
          ? [
              auto(
                'tw_salary',
                'salary',
                (c) => Math.min(c.income.salary, y.salary) + Math.min(c.income.spouse, y.salary),
                { law: '所得稅法 17' },
              ),
            ]
          : []),
        ...(a.incomeTypes.includes('investment')
          ? [auto('tw_savings', 'savings-jar', savings, { law: '所得稅法 17' })]
          : []),
        ...(disability > 0
          ? [auto('tw_disability', 'heart', disability, { law: '所得稅法 17' })]
          : []),
        ...(preschool > 0
          ? [auto('tw_preschool', 'childcare', preschool, { law: '所得稅法 17' })]
          : []),
        ...(care > 0
          ? [
              auto('tw_care', 'elderly', care, {
                autoOf: (c) => settle(c).care,
                law: '所得稅法 17',
              }),
            ]
          : []),
        auto('tw_living', 'house', (c) => settle(c).living, { law: '納稅者權利保護法 4' }),
      ],
      joint: a.married,
      // Dividends taxed apart are no income to take a share of (art. 15).
      base: (c) => settle(c).all,
      compute: (c) => settle(c),
    };
  },
  filing: () => ({
    form: '綜合所得稅結算申報書',
    url: 'https://tax.nat.gov.tw',
    keep: 5,
  }),
});
