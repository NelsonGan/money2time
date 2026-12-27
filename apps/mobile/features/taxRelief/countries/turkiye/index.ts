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
  interim,
  lossOf,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
} from '../../lib/standard';

/** What changes between Turkish tax years, in lira. */
interface TurkiyeFigures extends TaxYearFigures {
  /** Wages have a wider third band than other income. */
  wages: Bands;
  others: Bands;
  /** A year of pay contributions are taken from, at most. */
  ceiling: number;
  /** A year of the minimum wage after contributions, whose tax nobody with a wage pays. */
  minimumWage: number;
  /** Insurance premiums that count, at most. */
  insurance: number;
  disability: Record<'none' | 'first' | 'second' | 'third', number>;
  rentFree: number;
  /** The most five percent for filing and paying on time takes off. */
  punctual: number;
  /** The second half of the tax falls due. */
  second: string;
}

const LAW = 'https://www.mevzuat.gov.tr/mevzuatmetin/1.4.193.pdf';
const Y2026: TurkiyeFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Income Tax Law 193 (articles on each line): ${LAW}`,
    'Amounts for 2026: https://www.resmigazete.gov.tr/eskiler/2025/12/20251231M5-30.pdf',
    'Minimum wage exemption: https://www.resmigazete.gov.tr/eskiler/2022/01/20220127-5.pdf',
    'Four cases match the tax office’s calculator: https://dijital.gib.gov.tr/hesaplamalar/GelirVergisiHesaplama',
  ],
  opens: '2027-03-01',
  due: '2027-03-31',
  second: '2027-08-02',
  wages: [
    [190_000, 0.15],
    [400_000, 0.2],
    [1_500_000, 0.27],
    [5_300_000, 0.35],
    [Infinity, 0.4],
  ],
  others: [
    [190_000, 0.15],
    [400_000, 0.2],
    [1_000_000, 0.27],
    [5_300_000, 0.35],
    [Infinity, 0.4],
  ],
  ceiling: 12 * 297_270,
  minimumWage: 336_906,
  insurance: 396_360,
  disability: { none: 0, first: 144_000, second: 84_000, third: 36_000 },
  rentFree: 58_000,
  punctual: 12_000_000,
};

/** 2027's own amounts were due on 31 December: these are 2026's raised by the enacted 27.83%. */
const Y2027: TurkiyeFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  sources: [
    ...Y2026.sources,
    'Revaluation rate: https://www.resmigazete.gov.tr/eskiler/2026/11/20261124-3.htm',
    'Minimum wage 2027: https://www.resmigazete.gov.tr/eskiler/2026/12/20261225-6-1.pdf',
  ],
  opens: '2028-03-01',
  due: '2028-03-31',
  second: '2028-07-31',
  wages: [
    [242_000, 0.15],
    [511_000, 0.2],
    [1_917_000, 0.27],
    [6_774_000, 0.35],
    [Infinity, 0.4],
  ],
  others: [
    [242_000, 0.15],
    [511_000, 0.2],
    [1_278_000, 0.27],
    [6_774_000, 0.35],
    [Infinity, 0.4],
  ],
  ceiling: 12 * 386_694,
  minimumWage: 438_253.2,
  insurance: 515_592,
  disability: { none: 0, first: 180_000, second: 106_800, third: 45_600 },
  rentFree: 74_000,
  punctual: 15_300_000,
};

const cents = (amount: number) => Math.round(amount * 100 + 1e-6) / 100;

/**
 * Türkiye (GİB). Wages from one employer are settled in payroll, where only
 * insurance, union dues and a disability count; spending on school, health
 * and gifts needs a return.
 */
export const turkiye = defineCountry({
  code: 'TR',
  currency: 'TRY',
  terms: {
    authority: 'GİB',
    portal: 'Hazır Beyan',
    login: 'e-Devlet',
    document: 'ücret bordrosu',
    salary: 'Brüt ücret',
    withheld: 'Gelir vergisi stopajı',
  },
  copy: { otherIncomeInfo: 'tax_country.tr_other_income' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'declared',
          copy: 'tr_declared',
          type: 'yes_no',
          initial: false,
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary'),
        },
        {
          key: 'abroad',
          copy: 'tr_abroad',
          type: 'yes_no',
          initial: false,
          // A business or rent goes on a return anyway.
          when: (a) =>
            !Array.isArray(a.incomeTypes) || a.incomeTypes.every((type) => type === 'salary'),
        },
        {
          key: 'trade',
          copy: 'tr_trade',
          type: 'choice',
          options: ['trader', 'freelance'],
          initial: 'trader',
          // For a disability, which comes off wages when there are any.
          when: (a) =>
            Array.isArray(a.incomeTypes) &&
            a.incomeTypes.includes('business') &&
            !a.incomeTypes.includes('salary'),
        },
        {
          key: 'disability',
          copy: 'tr_disability',
          type: 'choice',
          options: ['none', 'first', 'second', 'third'],
          initial: 'none',
          when: (a) =>
            Array.isArray(a.incomeTypes) &&
            (a.incomeTypes.includes('salary') ||
              (a.incomeTypes.includes('business') && a.trade === 'freelance')),
        },
        {
          key: 'young',
          copy: 'tr_young',
          type: 'yes_no',
          initial: false,
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
        {
          key: 'letting',
          copy: 'tr_letting',
          type: 'choice',
          options: ['flat', 'actual'],
          initial: 'flat',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('rental'),
        },
        {
          key: 'highIncome',
          copy: 'tr_high_income',
          type: 'yes_no',
          initial: false,
          // Beside a business, rent for a home is never free.
          when: (a) =>
            Array.isArray(a.incomeTypes) &&
            a.incomeTypes.includes('rental') &&
            !a.incomeTypes.includes('business'),
        },
        {
          key: 'punctual',
          copy: 'tr_punctual',
          type: 'yes_no',
          initial: false,
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
      ],
    },
  ],
  rules: (y, a) => {
    const employed = a.incomeTypes.includes('salary');
    const business = a.incomeTypes.includes('business');
    const letting = a.incomeTypes.includes('rental');
    /** Whether there is a return, which most claims need. */
    const files = a.declared || a.abroad || business || letting;
    const tax = { effect: 'tax' } as const;

    // Payroll.
    const contributions = (c: TaxContext) =>
      cents(0.14 * Math.min(c.income.salary, y.ceiling)) +
      cents(0.01 * Math.min(c.income.salary, y.ceiling));
    /** Insurance comes off wages settled in payroll, else off what the return declares. */
    const inPayroll = employed && !a.declared;
    const insuranceBase = (c: TaxContext) =>
      Math.min(y.insurance, 0.15 * (inPayroll ? c.income.salary : base(c)));
    const insurance: TaxLine[] = [
      statement('tr_insurance', 'health-insurance', null, {
        capOf: (c) => insuranceBase(c),
        official: 'Şahıs sigorta primleri',
        law: 'GVK m. 63/3, 89/1',
      }),
      statement('tr_life', 'shield', null, {
        rate: 0.5,
        capOf: (c) => 2 * (insuranceBase(c) - c.value('tr_insurance')),
        official: 'Hayat sigortası primleri',
        law: 'GVK m. 63/3, 89/1',
        more: true,
      }),
    ];
    const union = statement('tr_union', 'certificate', null, {
      official: 'Sendika aidatı',
      law: 'GVK m. 63/4',
    });
    // For wages and a freelance profession, not for a trader (m. 89/3).
    const disability = employed || a.trade === 'freelance' ? y.disability[a.disability] : 0;
    /** Taxable wages. */
    const wages = (c: TaxContext) =>
      Math.max(
        0,
        c.income.salary -
          contributions(c) -
          // As typed, for it has no limit of its own and the insurance limit above it needs it.
          c.claimed('tr_union') -
          (inPayroll ? c.value('tr_insurance') + c.value('tr_life') : 0) -
          (employed ? disability : 0),
      );
    const spared = (c: TaxContext) =>
      employed
        ? Math.min(throughBands(wages(c), y.wages), throughBands(y.minimumWage, y.wages))
        : 0;

    // The return.
    /** Profit, less what a new business of someone under 29 keeps (mük. m. 20). */
    const result = (c: TaxContext) => {
      const profit_ = c.businessNet - c.claimed('tr_bagkur');
      return a.young && profit_ > 0 ? Math.max(0, profit_ - (y.others[1]?.[0] ?? 0)) : profit_;
    };
    const profit = (c: TaxContext) => Math.max(0, result(c));
    /**
     * Rent for a home is free up to a limit. More than that loses it above the
     * wages' third band, a declared business always (m. 21).
     */
    const rentFree = (c: TaxContext) => {
      const received = c.claimed('rental_income');
      const gross = c.income.salary + received + c.income.other;
      const high = received > y.rentFree && (a.highIncome || gross > (y.wages[2]?.[0] ?? Infinity));
      return business || high ? 0 : Math.min(y.rentFree, received);
    };
    const rent = (c: TaxContext) => {
      const received = c.claimed('rental_income');
      const left = received - rentFree(c);
      if (left <= 0) return 0;
      return a.letting === 'flat'
        ? 0.85 * left
        : // Costs above the rent come off other income (m. 88).
          left - (c.claimed('rental_expense') * left) / received;
    };
    const declaredWages = (c: TaxContext) => (a.declared ? wages(c) : 0);
    /** Declared income, which the limits are shares of. */
    const base = (c: TaxContext): number =>
      Math.max(0, declaredWages(c) + result(c) + rent(c) + c.income.other);
    const spending: TaxLine[] = files
      ? [
          expense('tr_education', 'school', null, {
            group: 'tr_schooling',
            official: 'Eğitim harcamaları',
            law: 'GVK m. 89/2',
          }),
          expense('tr_health', 'medical-bag', null, {
            group: 'tr_schooling',
            official: 'Sağlık harcamaları',
            law: 'GVK m. 89/2',
          }),
          donation('tr_donations', null, {
            capShare: 0.05,
            official: 'Bağış ve yardımlar',
            law: 'GVK m. 89/4',
          }),
          donation('tr_donations_full', null, {
            official: 'Kızılay, Yeşilay, okul ve sağlık tesisi bağışları',
            law: 'GVK m. 89/5, 89/10, 89/11',
          }),
        ]
      : [];
    const trade: TaxLine[] = business
      ? [
          statement('tr_bagkur', 'globe-shield', null, {
            official: 'Bağ-Kur primi',
            law: 'GVK m. 68',
          }),
          statement('tr_export', 'globe-money', null, {
            capOf: profit,
            official: 'Yurt dışına hizmet indirimi',
            law: 'GVK m. 89/13',
            more: true,
          }),
        ]
      : [];
    const deductions = (c: TaxContext) =>
      sum(spending.map((line) => c.value(line.key))) +
      c.value('tr_export') +
      (inPayroll ? 0 : c.value('tr_insurance') + c.value('tr_life')) +
      // A freelancer's own disability; an employee's comes off wages.
      (business && !employed ? disability : 0);

    return {
      lines: [
        ...incomeLines(a.incomeTypes)
          .filter(({ key }) => key !== 'rental_expense' || a.letting === 'actual')
          .map((line) =>
            line.key === 'business_income' || line.key === 'rental_expense'
              ? { ...line, copyKey: `tr_${line.key}` }
              : line,
          ),
        ...trade,
        ...insurance,
        ...(employed ? [union] : []),
        ...spending,
        ...(employed
          ? [
              auto('tr_contributions', 'globe-shield', contributions, {
                law: '5510 m. 81, 4447 m. 49',
              }),
              auto('tr_minimum_wage', 'salary', spared, { ...tax, law: 'GVK m. 23/18' }),
            ]
          : []),
        ...(disability > 0
          ? [auto('tr_disability', 'hearing-aid', disability, { law: 'GVK m. 31' })]
          : []),
        ...(letting
          ? [
              auto('tr_rent_free', 'keys', rentFree, { law: 'GVK m. 21' }),
              ...(a.letting === 'flat'
                ? [
                    auto(
                      'tr_rent_costs',
                      'property-tax',
                      (c) => 0.15 * Math.max(0, c.claimed('rental_income') - rentFree(c)),
                      { law: 'GVK m. 74' },
                    ),
                  ]
                : []),
            ]
          : []),
      ],
      groups: [{ key: 'tr_schooling', cap: null, capShare: 0.1, icon: 'school' }],
      base: (c) => base(c),
      compute: (c) => {
        const all = base(c);
        const taxable = Math.max(0, all - deductions(c));
        const paid = declaredWages(c);
        const onReturn = () => {
          if (all > 0 && paid === all) return throughBands(taxable, y.wages);
          const plain = throughBands(taxable, y.others);
          const [, , [middle] = [0, 0]] = y.others;
          const [, , [wide] = [0, 0]] = y.wages;
          // Wages keep their wider band inside a mixed return.
          return paid > 0 && taxable > middle
            ? plain - 0.08 * Math.min((taxable - middle) * Math.min(1, paid / all), wide - middle)
            : plain;
        };
        const payroll = a.declared ? 0 : cents(throughBands(wages(c), y.wages));
        const due = payroll + cents(onReturn());
        const exempt = cents(Math.min(due, spared(c)));
        const punctual = Math.min(
          due - exempt,
          y.punctual,
          // On the profit's share of the tax: a loss on rent does not make it more than all of it.
          a.punctual && all > 0
            ? cents(0.05 * cents(onReturn()) * Math.min(1, profit(c) / all))
            : 0,
        );
        // What the costs of rent take off other income, and not off its own free part.
        const rentLoss = c.rentalNet < 0 ? rent(c) : c.rentalNet;
        return {
          waits:
            rentLoss -
            c.rentalNet +
            // Nor does a loss reach wages settled in payroll.
            (a.declared ? 0 : lossOf(c.businessNet + rentLoss + c.income.other)),
          chargeable: taxable + (a.declared ? 0 : wages(c)),
          tax: due,
          credits: exempt + punctual,
          payable: due - exempt - punctual,
        };
      },
    };
  },
  filing: (y, a) => {
    const files = a.declared || a.abroad || a.incomeTypes.some((type) => type !== 'salary');
    return {
      form: files ? 'Yıllık Gelir Vergisi Beyannamesi' : 'Ücret bordrosu',
      url: 'https://hazirbeyan.gib.gov.tr',
      keep: 5,
      // Income from abroad goes on a return of its own, the wages staying in payroll.
      guide: !files
        ? ['tr_payroll', 'tr_no_return', 'keep']
        : a.abroad
          ? [
              'sign_in',
              'open',
              ...(a.declared ? ['check_pay'] : []),
              'add_income',
              'claims',
              'submit',
              'pay',
              'keep',
            ]
          : undefined,
      schedule: [
        // A business pays on account each quarter.
        ...(a.incomeTypes.includes('business')
          ? ['05', '08', '11']
              .map((month) => interim(`${y.year}-${month}-17`))
              .concat(interim(`${y.year + 1}-02-17`))
          : []),
        ...(files ? [instalment(y.due, 1, 2), instalment(y.second, 2, 2)] : []),
      ],
    };
  },
});
