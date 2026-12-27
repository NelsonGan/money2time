import type { TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  defineCountry,
  donation,
  expense,
  incomeLines,
  incomeQuestion,
  instalment,
  lossOf,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
  workday,
} from '../../lib/standard';

/** What changes between Vietnam's tax years, in dong. */
interface VietnamFigures extends TaxYearFigures {
  bands: Bands;
  self: number;
  /** A dependant for the whole year (6.2m a month). */
  dependant: number;
  /** The base salary of each month's insurance ceiling (20 times it), with how many months it holds. */
  insuranceBase: readonly (readonly [months: number, base: number])[];
  /** Monthly pay up to which unemployment insurance is paid, by wage region. */
  unemploymentCeiling: Record<'I' | 'II' | 'III' | 'IV', number>;
  medical: number;
  tuition: number;
  pensionLife: number;
  /** Business and rental revenue free of tax, and the revenue up to which a rate on revenue is allowed. */
  revenueFree: number;
  revenueMethodUpTo: number;
}

const Y2026: VietnamFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    'Law 109/2025/QH15 on personal income tax, for the whole 2026 tax year (Art. 9, 10, 29): https://lawplayer.com/vn/act/vn-vbpl-187045',
    'Decree 253/2026 (dependants Art. 47, medical and tuition costs Art. 49): https://lawplayer.com/vn/act/vn-congbao-469959',
    'Base salary, Decree 161/2026; unemployment insurance, Decree 374/2025; wages by region, Decree 293/2025',
    'Business and rent: Law 109/2025 Art. 7, Decree 68/2026, and the 30% cut of Resolution 43/2026/QH16',
  ],
  opens: '2027-01-01',
  due: '2027-04-30',
  bands: [
    [120_000_000, 0.05],
    [360_000_000, 0.1],
    [720_000_000, 0.2],
    [1_200_000_000, 0.3],
    [Infinity, 0.35],
  ],
  self: 186_000_000,
  dependant: 74_400_000,
  insuranceBase: [
    [6, 2_340_000],
    [6, 2_530_000],
  ],
  unemploymentCeiling: { I: 106_200_000, II: 94_600_000, III: 82_800_000, IV: 74_000_000 },
  medical: 23_000_000,
  tuition: 24_000_000,
  pensionLife: 36_000_000,
  revenueFree: 1_000_000_000,
  revenueMethodUpTo: 3_000_000_000,
};

const Y2027: VietnamFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  sources: [
    ...Y2026.sources,
    'Law 33/2026/QH16 (a rate on revenue up to 10bn) and Decree 399/2026 (wages by region)',
    'Not set yet, so as in 2026: a new base salary, and the health insurance rate a draft would raise',
  ],
  opens: '2028-01-01',
  due: '2028-04-30',
  insuranceBase: [[12, 2_530_000]],
  unemploymentCeiling: { I: 114_000_000, II: 101_600_000, III: 89_000_000, IV: 80_800_000 },
  revenueMethodUpTo: 10_000_000_000,
};

/** Tax on business revenue, by trade (Law 109/2025 Art. 7). */
const REVENUE_RATES = {
  goods: 0.005,
  production: 0.015,
  services: 0.02,
  digital: 0.05,
  other: 0.01,
};
/** Or on business profit, by what the business took in. */
const profitRate = (revenue: number) =>
  revenue > 50_000_000_000 ? 0.2 : revenue > 3_000_000_000 ? 0.17 : 0.15;
/** A date of the year, by the name of what is due. */
const filed = (key: string, date: string) => ({ date, copy: { key: `tax_country.${key}` } });

/** Vietnam (Cục Thuế): one scale for pay, with business and rent taxed on their own. */
export const vietnam = defineCountry({
  code: 'VN',
  currency: 'VND',
  terms: {
    authority: 'Cục Thuế',
    portal: 'eTax Mobile',
    login: 'VNeID',
    document: 'Chứng từ khấu trừ thuế TNCN',
    salary: 'Tổng thu nhập chịu thuế đã trả',
    withheld: 'Số thuế TNCN đã khấu trừ',
  },
  copy: {
    otherIncomeInfo: 'tax_country.pension_free_income',
    deadlinesSection: 'tax_country.other_dates',
  },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'region',
          copy: 'vn_region',
          type: 'choice',
          options: ['I', 'II', 'III', 'IV'],
          initial: 'I',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary'),
          names: { I: 'I', II: 'II', III: 'III', IV: 'IV' },
        },
        {
          key: 'trade',
          copy: 'vn_trade',
          type: 'choice',
          options: ['services', 'goods', 'production', 'digital', 'other'],
          initial: 'services',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'family',
          copy: 'vn_dependants',
          type: 'counts',
          rows: [{ key: 'dependants', copy: 'dependants' }],
        },
      ],
    },
  ],
  rules: (y, a) => {
    /** Every deduction is from pay: a business or rent alone has none (law 109/2025, art. 10, 11). */
    const paid =
      a.incomeTypes.includes('salary') ||
      !(a.incomeTypes.includes('business') || a.incomeTypes.includes('rental'));
    /** What an employee pays for social (8%), health (1.5%) and unemployment (1%) insurance. */
    const insurance = (salary: number) => {
      const monthly = salary / 12;
      if (monthly <= 0) return 0;
      const social = sum(
        y.insuranceBase.map(
          ([months, base]) => months * Math.min(Math.max(monthly, base), 20 * base) * 0.095,
        ),
      );
      return social + 12 * Math.min(monthly, y.unemploymentCeiling[a.region]) * 0.01;
    };
    const reliefs: TaxLine[] = [
      auto('vn_self', 'taxes', y.self, { law: 'Luật 109/2025/QH15 Điều 10' }),
      ...(a.dependants > 0
        ? [
            auto('vn_dependants', 'family-group', a.dependants * y.dependant, {
              law: 'Luật 109/2025/QH15 Điều 10',
            }),
          ]
        : []),
    ];
    const claims: TaxLine[] = [
      expense('vn_medical', 'medical-bag', y.medical, {
        official: 'Chi khám bệnh, chữa bệnh [34]',
        law: 'Nghị định 253/2026 Điều 49',
      }),
      expense('vn_tuition', 'graduation-cap', y.tuition, {
        official: 'Chi giáo dục - đào tạo [35]',
        law: 'Nghị định 253/2026 Điều 49',
      }),
      statement('vn_insurance', 'globe-shield', null, {
        assumed: (c) => insurance(c.income.salary),
        official: 'Các khoản đóng bảo hiểm bắt buộc [32]',
        law: 'Luật 41/2024/QH15 Điều 33',
      }),
      statement('vn_pension_life', 'retirement', y.pensionLife, {
        official: 'Bảo hiểm hưu trí bổ sung, nhân thọ [33]',
        law: 'Nghị định 253/2026 Điều 46',
      }),
      statement('vn_voluntary_insurance', 'health-insurance', null, {
        official: 'BHXH, BHYT tự nguyện [32]',
        law: 'Nghị định 253/2026 Điều 46',
        more: true,
      }),
      donation('vn_charity', null, {
        official: 'Từ thiện, nhân đạo, khuyến học [31]',
        law: 'Nghị định 253/2026 Điều 49',
      }),
    ];
    const hardship = expense('vn_hardship', 'emergency-fund', null, {
      effect: 'tax',
      official: 'Giảm thuế do thiên tai, hỏa hoạn, tai nạn, bệnh hiểm nghèo [47]',
      law: 'Nghị định 253/2026 Điều 40',
      more: true,
    });
    return {
      lines: [
        // Rent is taxed on what is received: its costs do not count.
        ...incomeLines(a.incomeTypes)
          .filter((line) => line.key !== 'rental_expense')
          .map((line) =>
            line.key === 'rental_income' ? { ...line, copyKey: 'vn_rental_income' } : line,
          ),
        ...(paid ? claims : []),
        hardship,
        ...(paid ? reliefs : []),
      ],
      compute: (c) => {
        // Other income on this scale is wages too, so the two allowances still come off it.
        const deductions = paid
          ? sum([...claims, ...reliefs].map((line) => c.value(line.key)))
          : y.self + a.dependants * y.dependant;
        const chargeable = Math.max(0, c.income.salary + c.income.other - deductions);
        const tax = throughBands(chargeable, y.bands);

        // Business: a rate on revenue above the free part, or on the profit, whichever is less.
        const revenue = c.claimed('business_income');
        const rent = c.claimed('rental_income');
        const profitTax = Math.max(0, c.businessNet) * profitRate(revenue);
        // Rent has a free part of its own (Decree 68/2026, art. 4, 3 and 4).
        const revenueTax = Math.max(0, revenue - y.revenueFree) * REVENUE_RATES[a.trade];
        const business =
          revenue > y.revenueMethodUpTo ? profitTax : Math.min(profitTax, revenueTax);
        // Resolution 43/2026: 30% off for revenue up to 10bn, in 2026 and 2027.
        const cut = revenue + rent > 10_000_000_000 ? 1 : 0.7;
        const extras = [
          { key: 'business_tax', amount: cut * business },
          { key: 'rental_tax', amount: cut * 0.05 * Math.max(0, rent - y.revenueFree) },
        ];
        // Off all of the year's income tax (Decree 253/2026, art. 40).
        const due = tax + sum(extras.map(({ amount }) => amount));
        const credits = Math.min(due, c.value('vn_hardship'));
        return {
          apart: Math.max(0, c.businessNet) + Math.max(0, c.rentalNet),
          waits: lossOf(c.businessNet),
          chargeable,
          tax,
          credits,
          extras,
          payable: due - credits,
        };
      },
    };
  },
  filing: (y, a) => {
    const [salary, business, rental] = (['salary', 'business', 'rental'] as const).map((type) =>
      a.incomeTypes.includes(type),
    );
    const next = y.year + 1;
    return {
      form:
        salary || !(business || rental) ? '02/QTT-TNCN' : business ? '02/CNKD-TNCN-QTT' : '01/BĐS',
      url: 'https://dichvucong.gdt.gov.vn',
      due:
        salary || !(business || rental)
          ? undefined
          : business
            ? `${next}-03-31`
            : workday(`${next}-01-31`),
      keep: 10,
      guide:
        business || rental
          ? [
              'sign_in',
              'open',
              ...(salary ? ['check_pay'] : []),
              'add_income',
              'claims',
              'submit',
              'pay',
              'vn_vat',
              'keep',
            ]
          : undefined,
      // Pay, a business and rent each have a return and a day of their own.
      schedule: [
        ...(rental ? [filed('vn_rent_return', `${next}-01-31`)] : []),
        ...(salary ? [{ ...filed('vn_employer', `${next}-03-31`), pays: false }] : []),
        ...(business
          ? [
              // Above the free part a business declares and pays by the quarter (art. 8, 10).
              ...[`${y.year}-04-30`, `${y.year}-07-31`, `${y.year}-10-31`, `${next}-01-31`].map(
                (date, index) => instalment(date, index + 1, 4),
              ),
              filed('vn_business_return', `${next}-03-31`),
            ]
          : []),
      ].sort((one, two) => one.date.localeCompare(two.date)),
    };
  },
});
