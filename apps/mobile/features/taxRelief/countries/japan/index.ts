import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  defineCountry,
  donation,
  expense,
  floorTo,
  incomeLines,
  incomeQuestion,
  instalment,
  MARITAL,
  RESIDENT,
  statement,
  sum,
  throughBands,
} from '../../lib/standard';
import { JAPAN_YEARS, SPOUSE_SPECIAL, type Steps, STUDENT_SPECIAL } from './figures';

const step = (steps: Steps, income: number) => steps.find(([upTo]) => income <= upTo)?.[1] ?? 0;

/** Income from a year's pay, after the employment deduction (所法28, 別表第五). */
function salaryIncome(pay: number): number {
  const rounded = Math.floor(pay / 4_000) * 4_000;
  if (pay < 741_000) return 0;
  if (pay < 2_191_000) return pay - 740_000;
  if (pay < 2_193_000) return 1_451_000;
  if (pay < 2_196_000) return 1_453_000;
  if (pay < 2_200_000) return 1_456_000;
  if (pay < 3_600_000) return floorTo(rounded * 0.7) - 80_000;
  if (pay < 6_600_000) return floorTo(rounded * 0.8) - 440_000;
  if (pay < 8_500_000) return floorTo(pay * 0.9) - 1_100_000;
  return pay - 1_950_000;
}

const BANDS: Bands = [
  [1_950_000, 0.05],
  [3_300_000, 0.1],
  [6_950_000, 0.2],
  [9_000_000, 0.23],
  [18_000_000, 0.33],
  [40_000_000, 0.4],
  [Infinity, 0.45],
];

/** 生命保険料控除 on one group of contracts from 2012 on, rounded up to a yen (所法76). */
const lifeScale = (paid: number, unit: number) =>
  Math.ceil(
    throughBands(paid, [
      [unit, 1],
      [2 * unit, 0.5],
      [4 * unit, 0.25],
      [Infinity, 0],
    ]) - 1e-6,
  );

/** Japan (国税庁): the return, or the employer's year-end settlement, for income tax. */
export const japan = defineCountry({
  code: 'JP',
  currency: 'JPY',
  terms: {
    authority: '国税庁',
    portal: 'e-Tax (確定申告書等作成コーナー)',
    login: 'マイナンバーカード',
    document: '源泉徴収票',
    salary: '支払金額',
    withheld: '源泉徴収税額',
  },
  copy: { otherIncomeInfo: 'tax_country.jp_other_income' },
  years: JAPAN_YEARS,
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        {
          key: 'age',
          copy: 'jp_age',
          type: 'choice',
          options: ['under40', '40to64', '65plus'],
          names: { under40: '~39', '40to64': '40~64', '65plus': '65~' },
          initial: 'under40',
        },
        MARITAL,
        {
          key: 'spousePay',
          copy: 'jp_spouse_pay',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 100_000_000,
          when: (a) => a.marital === 'married',
        },
        {
          key: 'spouse70',
          copy: 'jp_spouse_70',
          type: 'yes_no',
          initial: false,
          when: (a) => a.marital === 'married' && Number(a.spousePay) <= 1_360_000,
        },
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'blue',
          copy: 'jp_blue',
          type: 'choice',
          options: ['white', 'simple', 'books', 'full', 'ebooks'],
          initial: 'white',
          when: (a) =>
            Array.isArray(a.incomeTypes) &&
            (a.incomeTypes.includes('business') || a.incomeTypes.includes('rental')),
        },
        {
          key: 'pension',
          copy: 'jp_pension',
          type: 'choice',
          options: ['employee', 'companyPension', 'selfEmployed', 'spouse'],
          initial: 'employee',
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'children',
          copy: 'jp_family',
          type: 'counts',
          rows: [
            { key: 'under16', copy: 'child_under', params: { age: 16 } },
            { key: 'teens', copy: 'child_between', params: { from: 16, to: 18 } },
            { key: 'students', copy: 'child_between', params: { from: 19, to: 22 } },
            { key: 'adults', copy: 'child_between', params: { from: 23, to: 69 } },
            { key: 'elders', copy: 'jp_elders' },
            { key: 'eldersHome', copy: 'jp_elders_home' },
          ],
        },
        {
          key: 'studentPay',
          copy: 'jp_student_pay',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 10_000_000,
        },
        {
          key: 'disability',
          copy: 'jp_disability',
          type: 'counts',
          rows: [
            { key: 'disabled', copy: 'jp_disabled' },
            { key: 'severe', copy: 'jp_severe' },
            { key: 'severeHome', copy: 'jp_severe_home' },
          ],
        },
        {
          key: 'singleParent',
          copy: 'jp_single_parent',
          type: 'yes_no',
          initial: false,
          when: (a) => a.marital !== 'married',
        },
        {
          key: 'widow',
          copy: 'jp_widow',
          type: 'yes_no',
          initial: false,
          when: (a) => (a.marital === 'widowed' || a.marital === 'divorced') && !a.singleParent,
        },
        { key: 'workingStudent', copy: 'jp_working_student', type: 'yes_no', initial: false },
      ],
    },
    {
      key: 'more',
      questions: [
        {
          key: 'homeLoan',
          copy: 'jp_home_loan',
          type: 'choice',
          options: ['none', 'since2022', 'before2022'],
          initial: 'none',
        },
        {
          key: 'loanLimit',
          copy: 'jp_loan_limit',
          type: 'number',
          unit: 'money',
          initial: 45_000_000,
          max: 50_000_000,
          when: (a) => a.homeLoan !== 'none',
        },
      ],
    },
  ],
  rules: (y, a) => {
    const studentIncome = salaryIncome(a.studentPay);
    // A dependant, so not a student who earns more than that.
    const hasUnder23 =
      a.under16 + a.teens + a.students > 0 || (a.studentPay > 0 && studentIncome <= 620_000);
    const business = a.incomeTypes.includes('business');
    const books = business || a.incomeTypes.includes('rental');
    const blue = a.blue === 'white' ? 0 : y.blue[a.blue];

    const payIncome = (c: TaxContext) => {
      const income = salaryIncome(c.income.salary);
      // 所得金額調整控除: high pay with a child under 23, or a severe disability at home.
      const raised = c.income.salary > 8_500_000 && (hasUnder23 || a.severe + a.severeHome > 0);
      return raised
        ? income - Math.ceil((Math.min(c.income.salary, 10_000_000) - 8_500_000) / 10)
        : income;
    };
    /** 合計所得金額, what every limit by income looks at. */
    const total = (c: TaxContext) => {
      const own = Math.max(0, c.businessNet) + Math.max(0, c.rentalNet);
      const losses = Math.min(0, c.businessNet) + Math.min(0, c.rentalNet);
      return Math.max(
        0,
        payIncome(c) + own - Math.min(own, books ? blue : 0) + losses + c.income.other,
      );
    };

    const spouseIncome = salaryIncome(a.spousePay);
    const spouse = (c: TaxContext) => {
      const income = total(c);
      const tier = income <= 9_000_000 ? 0 : income <= 9_500_000 ? 1 : income <= 10_000_000 ? 2 : 3;
      if (a.marital !== 'married' || tier === 3) return 0;
      if (spouseIncome <= 620_000)
        return (a.spouse70 ? [480_000, 320_000, 160_000] : [380_000, 260_000, 130_000])[tier] ?? 0;
      return SPOUSE_SPECIAL.find(([upTo]) => spouseIncome <= upTo)?.[1][tier] ?? 0;
    };
    const relatives =
      (a.teens + a.adults) * 380_000 +
      a.students * 630_000 +
      a.elders * 480_000 +
      a.eldersHome * 580_000 +
      (a.studentPay > 0
        ? studentIncome <= 620_000
          ? 630_000
          : step(STUDENT_SPECIAL, studentIncome)
        : 0);
    const disability = a.disabled * 270_000 + a.severe * 400_000 + a.severeHome * 750_000;
    const alone = (c: TaxContext) =>
      total(c) > 5_000_000 ? 0 : a.singleParent ? y.singleParent : a.widow ? 270_000 : 0;

    const given: TaxLine[] = [
      auto('jp_basic', 'taxes', (c) => step(y.basic, total(c)), { law: '所法86' }),
      ...(a.marital === 'married'
        ? [auto('jp_spouse', 'couple', spouse, { law: '所法83, 83の2' })]
        : []),
      ...(relatives > 0
        ? [auto('jp_relatives', 'family-group', relatives, { law: '所法84, 84の2' })]
        : []),
      ...(disability > 0 ? [auto('jp_disability', 'heart', disability, { law: '所法79' })] : []),
      ...(a.singleParent || a.widow
        ? [auto('jp_alone', 'children', alone, { law: '所法80, 81' })]
        : []),
      ...(a.workingStudent
        ? [
            auto(
              'jp_working_student',
              'school-backpack',
              (c) => (total(c) <= 890_000 ? 270_000 : 0),
              { law: '所法82' },
            ),
          ]
        : []),
    ];

    /** An employee's share of pension, health, care, child support and employment insurance. */
    const insurance = (pay: number) =>
      Math.min(pay, 7_800_000) * 0.0915 +
      Math.min(pay, 16_680_000) * (0.0495 + 0.00086 + (a.age === '40to64' ? 0.0081 : 0)) +
      pay * 0.0051;
    const lifeUnit = hasUnder23 ? 30_000 : 20_000;
    const life = (key: string, icon: string, unit: number, official: string) =>
      statement(key, icon, 4 * unit, {
        gives: (counted) => lifeScale(counted, unit),
        official: `生命保険料控除 (${official})`,
        law: '所法76',
      });
    const lives = [
      life('jp_life', 'shield', lifeUnit, '一般'),
      life('jp_life_medical', 'health-insurance', 20_000, '介護医療'),
      life('jp_life_pension', 'piggy-bank', 20_000, '個人年金'),
    ];
    const savings = [
      statement('jp_social', 'globe-shield', null, {
        assumed: (c) => insurance(c.income.salary),
        official: '社会保険料控除 ⑬',
        law: '所法74',
      }),
      statement('jp_ideco', 'retirement', y.ideco[a.pension], {
        official: '小規模企業共済等掛金控除 ⑭',
        law: '所法75',
      }),
      ...(business
        ? [
            statement('jp_mutual_aid', 'savings-jar', 840_000, {
              official: '小規模企業共済等掛金控除 ⑭',
              law: '所法75',
            }),
          ]
        : []),
    ];
    const earthquake = statement('jp_earthquake', 'home-insurance', 50_000, {
      official: '地震保険料控除 ⑯',
      law: '所法77',
    });
    const medical = expense('jp_medical', 'medical-bag', 2_000_000, {
      floor: 100_000,
      floorShare: 0.05,
      official: '医療費控除 ㉘',
      law: '所法73',
    });
    const selfMedication = expense('jp_self_medication', 'pharmacy', 88_000, {
      floor: 12_000,
      official: 'セルフメディケーション税制 ㉘',
      law: '措法41の17',
      more: true,
    });
    const casualty = expense('jp_casualty', 'emergency-fund', null, {
      floorShare: 0.1,
      official: '雑損控除 ㉗',
      law: '所法72',
      more: true,
    });
    // Clearing up counts above 50,000, when that is more than the tenth gives.
    const cleanUp = expense('jp_disaster', 'house', null, {
      floor: 50_000,
      gives: (_, c) => {
        const paid = c.claimed('jp_disaster');
        const together = Math.max(0, c.claimed('jp_casualty') + paid - 0.1 * total(c));
        return Math.max(together, paid - 50_000, c.value('jp_casualty')) - c.value('jp_casualty');
      },
      rate: 1,
      official: '雑損控除 ㉗ (災害関連支出)',
      law: '所法72',
      more: true,
    });
    const gifts = donation('jp_donations', null, {
      floor: 2_000,
      capOf: (c) => Math.max(0, 0.4 * total(c) - 2_000),
      official: '寄附金控除 (ふるさと納税) ㉙',
      law: '所法78',
    });
    const npo = donation('jp_npo', null, {
      effect: 'tax',
      rate: 0.4,
      floorOf: (c) => Math.max(0, 2_000 - c.claimed('jp_donations')),
      capOf: (c) => Math.max(0, 0.4 * total(c) - c.claimed('jp_donations')),
      official: '認定NPO法人等寄附金特別控除 ㊲',
      law: '措法41の18の2',
      more: true,
    });
    const loanRate = a.homeLoan === 'before2022' ? 0.01 : 0.007;
    /** Income above which the credit is lost, by when the home was moved into. */
    const loanIncome = a.homeLoan === 'before2022' ? 30_000_000 : 20_000_000;
    const homeLoan =
      a.homeLoan === 'none'
        ? []
        : [
            statement('jp_home_loan', 'house', a.loanLimit, {
              effect: 'tax',
              rate: loanRate,
              gives: (counted, c) => (total(c) > loanIncome ? 0 : floorTo(counted * loanRate, 100)),
              official: '住宅借入金等特別控除 ㉟',
              law: '措法41',
            }),
          ];

    return {
      lines: [
        ...incomeLines(a.incomeTypes),
        medical,
        selfMedication,
        casualty,
        cleanUp,
        ...savings,
        ...lives,
        earthquake,
        ...homeLoan,
        gifts,
        npo,
        ...(a.incomeTypes.includes('salary')
          ? [
              auto('jp_employment', 'salary', (c) => c.income.salary - payIncome(c), {
                law: '所法28',
              }),
            ]
          : []),
        ...given,
      ],
      base: total,
      compute: (c) => {
        const value = (lines: readonly TaxLine[]) => sum(lines.map((line) => c.value(line.key)));
        const income = total(c);
        const off =
          value(given) +
          value(savings) +
          Math.min(120_000, value(lives)) +
          c.value('jp_earthquake') +
          // One or the other, never both.
          Math.max(c.value('jp_medical'), c.value('jp_self_medication')) +
          c.value('jp_casualty') +
          c.value('jp_disaster') +
          c.value('jp_donations');
        const chargeable = floorTo(Math.max(0, income - off), 1_000);
        const tax = floorTo(throughBands(chargeable, BANDS));
        const loan = Math.min(tax, c.value('jp_home_loan'));
        const gift = Math.min(tax - loan, floorTo(Math.min(c.value('jp_npo'), tax * 0.25), 100));
        const due = tax - loan - gift;
        const surtax = floorTo(due * 0.021);
        const all = c.income.salary + Math.max(0, c.businessNet + c.rentalNet) + c.income.other;
        return {
          deductions: Math.max(0, all - chargeable),
          chargeable,
          tax,
          credits: loan + gift,
          extras: [{ key: y.defence ? 'jp_surtax_defence' : 'jp_surtax', amount: surtax }],
          payable: due + surtax,
        };
      },
    };
  },
  filing: (y, a) => ({
    form: '確定申告書',
    url: 'https://www.keisan.nta.go.jp',
    keep: a.incomeTypes.some((type) => type !== 'salary') ? 7 : 5,
    schedule: a.incomeTypes.some((type) => type !== 'salary')
      ? [
          // 31 July 2027 is a Saturday.
          instalment(y.year === 2027 ? '2027-08-02' : `${y.year}-07-31`, 1, 2),
          instalment(`${y.year}-11-30`, 2, 2),
        ]
      : [],
  }),
});
