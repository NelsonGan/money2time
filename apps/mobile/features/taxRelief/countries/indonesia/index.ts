import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  defineCountry,
  donation,
  floorTo,
  incomeLines,
  incomeQuestion,
  monthlyPayments,
  RESIDENT,
  statement,
  type TaxYearFigures,
  throughBands,
} from '../../lib/standard';

/** What changes between Indonesian tax years, in rupiah. */
interface IndonesiaFigures extends TaxYearFigures {
  /** Tax-free amount (PTKP): for oneself, and for a spouse or each dependant. */
  self: number;
  each: number;
  /** A year of the wages the state pension (JP) is taken from, at most. */
  pensionWages: number;
  /** The State pays the tax on lower pay in some trades (PPh 21 DTP). */
  borne: boolean;
}

const BANDS: Bands = [
  [60_000_000, 0.05],
  [250_000_000, 0.15],
  [500_000_000, 0.25],
  [5_000_000_000, 0.3],
  [Infinity, 0.35],
];

const Y2026: IndonesiaFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    'Return and rates: PER-11/PJ/2025: https://www.pbtaxand.com/assets/uploads/files/1748272002-PER%2011%20PJ%202025.pdf?typeKey=public',
    'Pay rules: PMK 168/2023: https://www.pajak.go.id/id/peraturan/wj1rkowdL2-168-tahun-2023',
    'Tax-free amounts: PMK 101/PMK.010/2016: https://jdih.kemenkeu.go.id/dok/101-pmk-010-2016',
    'Zakat: PMK 114/2025; small business: PP 20/2026; tax the State pays: PMK 105/2025',
    'Six cases match the tax office’s calculator to the rupiah: https://kalkulator.pajak.go.id',
  ],
  opens: '2027-01-01',
  due: '2027-03-31',
  self: 54_000_000,
  each: 4_500_000,
  pensionWages: 2 * 10_547_400 + 10 * 11_086_300,
  borne: true,
};

/** 2027: a higher tax-free amount, and tax paid by the State in every trade, were only announced. */
const Y2027: IndonesiaFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  opens: '2028-01-01',
  due: '2028-03-31',
  pensionWages: 12 * 11_086_300,
  borne: false,
};

/** Indonesia (DJP): the yearly return in Coretax. */
export const indonesia = defineCountry({
  code: 'ID',
  currency: 'IDR',
  terms: {
    authority: 'DJP',
    portal: 'Coretax DJP',
    login: 'NIK',
    document: 'BPA1',
    salary: 'Penghasilan bruto',
    withheld: 'PPh Pasal 21',
  },
  copy: { otherIncomeInfo: 'tax_country.id_other_income' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'pensioner',
          copy: 'pension_as_pay',
          type: 'yes_no',
          initial: false,
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary'),
        },
        {
          key: 'borne',
          copy: 'id_borne',
          type: 'yes_no',
          initial: false,
          // The rule for 2027 was only announced.
          years: [2026],
          when: (a) =>
            Array.isArray(a.incomeTypes) &&
            a.incomeTypes.includes('salary') &&
            a.pensioner !== true,
        },
        {
          key: 'method',
          copy: 'id_method',
          type: 'choice',
          options: ['norma', 'books', 'final'],
          initial: 'norma',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
        {
          key: 'norma',
          copy: 'id_norma',
          type: 'number',
          unit: 'percent',
          initial: 50,
          max: 100,
          when: (a) =>
            Array.isArray(a.incomeTypes) &&
            a.incomeTypes.includes('business') &&
            a.method === 'norma',
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'marital',
          copy: 'id_marital',
          type: 'choice',
          options: ['single', 'apart', 'wife', 'added', 'split'],
          initial: 'single',
        },
        {
          key: 'spousePay',
          copy: 'id_spouse_pay',
          type: 'yes_no',
          initial: false,
          when: (a) => a.marital === 'added',
        },
        {
          key: 'spouseNet',
          copy: 'id_spouse_net',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 100_000_000_000,
          when: (a) => a.marital === 'split',
        },
        {
          key: 'family',
          copy: 'id_family',
          type: 'counts',
          rows: [{ key: 'dependants', copy: 'dependants', max: 3 }],
          when: (a) => a.marital !== 'wife',
        },
      ],
    },
  ],
  rules: (y, a) => {
    const joint = a.marital === 'added';
    // Two returns, but one tax on both incomes, shared by income (UU PPh Pasal 8).
    const theirs = a.marital === 'split' ? a.spouseNet : 0;
    const employed = a.incomeTypes.includes('salary');
    // A spouse's own business is added as it is; only pay has costs of its own.
    const twoJobs = joint && a.spousePay;
    // Pay holds twelve wages and the holiday allowance (THR); pensions are taken from the wages.
    const wages = (pay: number) => (pay * 12) / 13;

    const ofWages = (pay: number) =>
      0.02 * wages(pay) + 0.01 * Math.min(wages(pay), y.pensionWages);

    const pension = statement('id_pension', 'retirement', null, {
      both: twoJobs,
      // A pensioner pays none.
      assumed: (c) =>
        (a.pensioner ? 0 : ofWages(c.income.salary)) + (twoJobs ? ofWages(c.income.spouse) : 0),
      official: 'Iuran JHT dan JP (BPA1)',
      law: 'PMK 168/2023 Pasal 10',
    });
    const own = statement('id_own_pension', 'piggy-bank', null, {
      official: 'Iuran pensiun atau THT/JHT dibayar sendiri (Lampiran 1 D)',
      law: 'UU PPh Pasal 21 ayat 3',
      more: true,
    });
    const giving: TaxLine[] = [
      donation('id_zakat', null, {
        official: 'Zakat (Lampiran 5 B, 501)',
        law: 'PMK 114/2025 Pasal 8',
      }),
      donation('id_religious', null, {
        official: 'Sumbangan keagamaan yang sifatnya wajib (Lampiran 5 B, 502)',
        law: 'PMK 114/2025 Pasal 8',
        more: true,
      }),
    ];
    /** Biaya jabatan, or biaya pensiun: at most 200,000 a month (PMK 168/2023, 11). */
    const ownJobCosts = (c: TaxContext) =>
      Math.min(a.pensioner ? 2_400_000 : 6_000_000, 0.05 * c.income.salary);
    const jobCosts = (c: TaxContext) =>
      ownJobCosts(c) + (twoJobs ? Math.min(6_000_000, 0.05 * c.income.spouse) : 0);
    // A married woman taxed on her own pay has only her own amount.
    const ownFree =
      a.marital === 'wife'
        ? y.self
        : y.self + y.each * ((a.marital === 'single' ? 0 : 1) + a.dependants);
    const free = (c: TaxContext) => ownFree + (c.income.spouse > 0 || theirs > 0 ? y.self : 0);

    const receipts = (c: TaxContext) => c.claimed('business_income');
    const profit = (c: TaxContext) =>
      ({
        norma: (receipts(c) * a.norma) / 100,
        // A loss in the books comes off other income too.
        books: c.businessNet,
        final: 0,
      })[a.method];
    const fromPay = (c: TaxContext) =>
      Math.max(
        0,
        c.income.salary +
          (twoJobs ? c.income.spouse : 0) -
          jobCosts(c) -
          c.value('id_pension') -
          c.value('id_own_pension'),
      );
    const net = (c: TaxContext) =>
      Math.max(
        0,
        fromPay(c) + (joint && !twoJobs ? c.income.spouse : 0) + profit(c) + c.income.other,
      );
    const taxOn = (income: number) => {
      const chargeable = floorTo(Math.max(0, income), 1_000);
      return { chargeable, tax: Math.round(throughBands(chargeable, BANDS)) };
    };

    /** What the State pays: the tax an employer worked out on your own pay alone (PMK 105/2025). */
    const borneTax = (c: TaxContext) => {
      const paid = c.value('id_pension');
      // Of a couple's contributions, what your own pay comes to.
      const mine = twoJobs ? Math.min(paid, ofWages(c.income.salary)) : paid;
      return taxOn(c.income.salary - ownJobCosts(c) - mine - ownFree).tax;
    };

    return {
      lines: [
        ...incomeLines(a.incomeTypes).filter(
          ({ key }) =>
            key !== 'rental_expense' && !(key === 'business_expense' && a.method !== 'books'),
        ),
        ...(employed || twoJobs ? [pension] : []),
        ...(employed ? [own] : []),
        ...giving,
        auto('id_free', 'taxes', ownFree, { autoOf: free, law: 'PMK 101/PMK.010/2016' }),
        ...(employed || twoJobs
          ? [auto('id_job', 'briefcase', jobCosts, { law: 'PMK 168/2023 Pasal 10' })]
          : []),
        ...(a.borne && y.borne
          ? [
              auto('id_borne', 'office-building', 0, {
                effect: 'tax',
                autoOf: borneTax,
                law: 'PMK 105/2025',
              }),
            ]
          : []),
      ],
      joint,
      compute: (c) => {
        const income = net(c);
        const given = Math.min(income, c.value('id_zakat') + c.value('id_religious'));
        const mine = income - given;
        const share = theirs > 0 ? mine / (mine + theirs) : 1;
        const both = taxOn(mine + theirs - free(c));
        const chargeable = Math.round(both.chargeable * share);
        const tax = Math.round(both.tax * share);
        const borne = Math.min(tax, c.value('id_borne'));
        const extras = [
          {
            key: 'business_tax',
            amount: a.method === 'final' ? 0.005 * Math.max(0, receipts(c) - 500_000_000) : 0,
          },
          { key: 'rental_tax', amount: 0.1 * c.claimed('rental_income') },
        ];
        return {
          apart:
            c.claimed('rental_income') + (a.method === 'final' ? Math.max(0, c.businessNet) : 0),
          chargeable,
          tax,
          credits: borne,
          extras,
          payable: tax - borne + extras.reduce((total, { amount }) => total + amount, 0),
        };
      },
    };
  },
  filing: (y, a) => ({
    form: 'SPT Tahunan PPh Orang Pribadi',
    url: 'https://coretaxdjp.pajak.go.id',
    keep: 10,
    guide: a.incomeTypes.includes('rental')
      ? [
          'sign_in',
          'open',
          ...(a.incomeTypes.includes('salary') ? ['check_pay'] : []),
          'add_income',
          'claims',
          'submit',
          'pay',
          'id_rent',
          'keep',
        ]
      : undefined,
    schedule: a.incomeTypes.includes('business') ? monthlyPayments(y.year, 15) : [],
  }),
});
