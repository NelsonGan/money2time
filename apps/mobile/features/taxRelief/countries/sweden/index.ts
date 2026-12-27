import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  between,
  defineCountry,
  donation,
  expense,
  floorTo,
  incomeLines,
  incomeQuestion,
  instalment,
  investment,
  lossOf,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
} from '../../lib/standard';

/** What changes between Swedish income years, in kronor. */
interface SwedenFigures extends TaxYearFigures {
  /** Price base amount (prisbasbelopp), which allowances and credits are shares of. */
  base: number;
  /** Taxable income above which the State takes 20%. */
  state: number;
  pensionCap: number;
  publicServiceCap: number;
  /** Burial fee: in Stockholm, and everywhere else. */
  burial: { stockholm: number; elsewhere: number };
  /** Someone born in 1959 still pays a business's full contributions. */
  fullFeesFrom1959: boolean;
}

const ACT = 'https://data.riksdagen.se/dokument/sfs-1999-1229.text';
const Y2026: SwedenFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Income Tax Act 1999:1229 (chapters on each line): ${ACT}`,
    'Yearly amounts 2026: https://www.skatteverket.se/4.1522bf3f19aea8075ba21.html',
    'Formulas: SKV 433 (2026)',
    'Matches all 40,404 values of the 2026 withholding tables',
  ],
  opens: '2027-03-16',
  due: '2027-05-03',
  base: 59_200,
  state: 643_000,
  pensionCap: 673_038,
  publicServiceCap: 1_184,
  burial: { stockholm: 0.0007, elsewhere: 0.00292 },
  fullFeesFrom1959: true,
};

const Y2027: SwedenFigures = {
  ...Y2026,
  year: 2027,
  sources: [
    `Income Tax Act 1999:1229 through SFS 2026:2175: ${ACT}`,
    'Yearly amounts 2027: https://www.skatteverket.se/4.259bdaed1a2157281e36c1.html',
    'Matches all 40,320 values of the 2027 withholding tables',
  ],
  opens: '2028-03-16',
  due: '2028-05-02',
  base: 59_600,
  state: 660_300,
  pensionCap: 698_862,
  publicServiceCap: 1_229,
  burial: { stockholm: 0.0008, elsewhere: 0.00293 },
  fullFeesFrom1959: false,
};

/** Payroll tax on pension savings a business takes off its profit (law 1991:687). */
const PENSION_TAX = 0.2426;

const whole = (amount: number) => floorTo(amount);
const hundreds = (amount: number) => floorTo(amount, 100);
const upToHundred = (amount: number) => Math.ceil(Math.round(amount * 1e4) / 1e6) * 100;

/** The basic allowance (IL 63:3) on assessed income `f`, for price base `p`. */
function basicAllowance(f: number, p: number): number {
  if (f <= 0.99 * p) return 0.423 * p;
  if (f <= 2.72 * p) return 0.423 * p + 0.2 * (f - 0.99 * p);
  if (f <= 3.11 * p) return 0.77 * p;
  if (f <= 7.88 * p) return 0.77 * p - 0.1 * (f - 3.11 * p);
  return 0.293 * p;
}

/** What a senior's allowance adds to it (IL 63:3 a). */
function seniorAllowance(f: number, p: number): number {
  if (f <= 0.91 * p) return 0.687 * p;
  if (f <= 1.11 * p) return 0.885 * p - 0.2 * f;
  if (f <= 1.965 * p) return 0.6 * p + 0.057 * f;
  if (f <= 2.72 * p) return 0.333 * p + 0.1949 * f;
  if (f <= 3.11 * p) return 0.3949 * f - 0.212 * p;
  if (f <= 3.24 * p) return 0.4949 * f - 0.523 * p;
  if (f <= 5 * p) return 0.356 * f - 0.073 * p;
  if (f <= 7.88 * p) return 0.017 * p + 0.338 * f;
  if (f <= 8.08 * p) return 0.703 * p + 0.251 * f;
  if (f <= 11.16 * p) return 2.732 * p;
  if (f <= 12.84 * p) return 9.651 * p - 0.62 * f;
  return 1.691 * p;
}

/** Sweden (Skatteverket): municipal and state tax on work, and capital apart. */
export const sweden = defineCountry({
  code: 'SE',
  currency: 'SEK',
  terms: {
    authority: 'Skatteverket',
    portal: 'Min inkomstdeklaration',
    login: 'BankID',
    document: 'lönespecifikation',
    salary: 'Bruttolön',
    withheld: 'Preliminärskatt',
  },
  copy: { otherIncomeInfo: 'tax_country.se_other_income', instalments: 'tax_country.bank_tax' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        {
          key: 'townRate',
          copy: 'se_town_rate',
          type: 'number',
          unit: 'percent',
          initial: 32.38,
          max: 40,
        },
        {
          key: 'churchRate',
          copy: 'se_church_rate',
          type: 'number',
          unit: 'percent',
          initial: 0,
          max: 3,
        },
        { key: 'senior', copy: 'se_senior', type: 'yes_no', initial: false },
        incomeQuestion(['salary', 'business', 'rental', 'investment']),
        {
          key: 'born1959',
          copy: 'se_born_1959',
          type: 'yes_no',
          initial: false,
          years: [2026],
          when: (a) =>
            a.senior === true && Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
        {
          key: 'benefits',
          copy: 'se_benefits',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 1_000_000,
        },
        { key: 'workPension', copy: 'se_work_pension', type: 'yes_no', initial: true },
      ],
    },
    {
      key: 'more',
      questions: [
        {
          key: 'houseFee',
          copy: 'se_house_fee',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 25_000,
        },
        {
          key: 'place',
          copy: 'se_place',
          type: 'choice',
          options: ['elsewhere', 'stockholm', 'north'],
          initial: 'elsewhere',
        },
      ],
    },
  ],
  rules: (y, a) => {
    const p = y.base;
    const rate = a.townRate / 100;
    const employed = a.incomeTypes.includes('salary');
    const business = a.incomeTypes.includes('business');
    const tax = { effect: 'tax' } as const;
    /** What the questions add. */
    const benefits = (_: TaxContext) => a.benefits;
    /** A year with income, even one that a loss or support paid takes all of. */
    const earns = (c: TaxContext) =>
      c.income.salary +
        c.income.other +
        a.benefits +
        c.claimed('business_income') +
        c.claimed('rental_income') +
        c.claimed('se_capital') >
      0;
    const houseFee = (c: TaxContext) => (earns(c) ? a.houseFee : 0);

    const trips: TaxLine[] = employed
      ? [
          statement('se_travel', 'train', null, {
            floor: 15_000,
            per: { amount: 2.5, unit: 'km' },
            official: 'Resor till och från arbetet (2.1)',
            law: 'IL 12 kap. 26-30 §§',
          }),
          expense('se_work_costs', 'toolbox', null, {
            floor: 5_000,
            official: 'Övriga utgifter (2.4)',
            law: 'IL 12 kap. 1-2 §§',
          }),
          expense('se_away', 'bed', null, {
            official: 'Tillfälligt arbete, dubbel bosättning och hemresor (2.3)',
            law: 'IL 12 kap. 18-24 §§',
            more: true,
          }),
          statement('se_business_trips', 'business-trip', null, {
            per: { amount: 2.5, unit: 'km' },
            official: 'Tjänsteresor (2.2)',
            law: 'IL 12 kap. 5-16 §§',
            more: true,
          }),
        ]
      : [];
    /** A pensioner's business pays only the contribution to the pension. */
    const lightFees = a.senior && !(a.born1959 && y.fullFeesFrom1959);
    /** What pay leaves room to save for a pension: nothing beside an employer's (IL 59:4). */
    const payRoom = (c: TaxContext) =>
      a.workPension ? 0 : Math.min(10 * p, 0.35 * c.income.salary);
    /** And the profit, before the share for contributions (IL 59:5). */
    const profitRoom = (c: TaxContext) => Math.min(10 * p, 0.35 * Math.max(0, c.businessNet));
    /** Pension savings from the profit, which come off it with their payroll tax (IL 59:13). */
    const saved = (c: TaxContext) => between(0, c.value('se_pension') - payRoom(c), profitRoom(c));
    /** Profit less those savings, and the flat share for the contributions of one's own. */
    const net = (c: TaxContext) =>
      Math.max(0, c.businessNet - (1 + PENSION_TAX) * saved(c)) * (lightFees ? 0.9 : 0.75);
    const general: TaxLine[] = [
      ...(a.workPension && !business
        ? []
        : [
            statement('se_pension', 'retirement', null, {
              capOf: (c) => payRoom(c) + profitRoom(c),
              official: business ? 'Eget pensionssparande (bilaga NE)' : 'Pensionssparande (3.1)',
              law: 'IL 59 kap.',
            }),
          ]),
      statement('se_support', 'money-transfer', null, {
        official: 'Periodiskt understöd (3.1)',
        law: 'IL 62 kap. 7 §',
        more: true,
      }),
    ];
    const off = (c: TaxContext) =>
      sum([...trips, ...general].map((line) => c.value(line.key))) - saved(c);
    /** Assessed earned income. */
    const assessed = (c: TaxContext) =>
      hundreds(Math.max(0, c.income.salary + benefits(c) + c.income.other + net(c) - off(c)));
    const allowance = (c: TaxContext) => {
      const f = assessed(c);
      const plain = basicAllowance(f, p) + (a.senior ? seniorAllowance(f, p) : 0);
      return Math.min(upToHundred(plain), f);
    };
    const taxable = (c: TaxContext) => assessed(c) - allowance(c);

    /** Income from work alone, which the job credit is worked out from. */
    const worked = (c: TaxContext) => hundreds(Math.max(0, c.income.salary + net(c) - off(c)));
    const jobCredit = (c: TaxContext) => {
      const w = worked(c);
      if (a.senior) {
        return whole(w <= 1.75 * p ? 0.22 * w : Math.min(0.2635 * p + 0.07 * w, 0.6293 * p));
      }
      const counted =
        w <= 0.91 * p
          ? w
          : w <= 3.24 * p
            ? 0.91 * p + 0.3874 * (w - 0.91 * p)
            : Math.min(1.813 * p + 0.251 * (w - 3.24 * p), 3.027 * p);
      const plain = Math.min(upToHundred(basicAllowance(assessed(c), p)), assessed(c));
      return whole(Math.max(0, counted - plain) * rate);
    };
    const pensionFee = (c: TaxContext) => {
      const paid = Math.min(
        y.pensionCap,
        hundreds(
          Math.max(
            0,
            c.income.salary + benefits(c) - c.value('se_business_trips') - c.value('se_work_costs'),
          ),
        ) + hundreds(net(c)),
      );
      if (paid < 0.423 * p) return 0;
      const fee = 0.07 * paid;
      // To the nearest hundred, fifty down.
      return Math.ceil(Math.round((fee - 50) * 100) / 10_000) * 100;
    };

    // Capital: interest and dividends less interest paid.
    const letting = (c: TaxContext) =>
      Math.max(0, c.claimed('rental_income') - 40_000 - 0.2 * c.claimed('rental_income'));
    const capital = (c: TaxContext) => c.claimed('se_capital') + letting(c);
    const interest = statement('se_interest', 'house', null, {
      ...tax,
      gives: (paid, c) => {
        const over = Math.max(0, paid - capital(c));
        // What only cancels capital income saves its 30%.
        return (
          0.3 * (paid - over) +
          whole(0.3 * Math.min(over, 100_000) + 0.21 * Math.max(0, over - 100_000))
        );
      },
      official: 'Ränteutgifter för lån med säkerhet (8.1)',
      law: 'IL 42 kap. 6 a-6 g §§, 67 kap. 10 §',
    });
    const unemployment = statement('se_unemployment', 'certificate', null, {
      ...tax,
      rate: 0.25,
      official: 'Avgift till arbetslöshetskassa',
      law: 'IL 67 kap. 49-51 §§',
    });
    const gifts = donation('se_gifts', 12_000, {
      ...tax,
      rate: 0.25,
      // Nothing for less than 2,000 in the year.
      gives: (given) => (given >= 2_000 ? 0.25 * given : 0),
      official: 'Gåva (4.4)',
      law: 'IL 67 kap. 20-26 §§',
    });
    // Taken off the invoice already: they change nothing at filing, unless
    // there is too little tax to take them from. RUT and ROT share 75,000 of
    // credit, green technology 50,000.
    const onInvoice = { ...tax, rule: 'se_on_invoice' } as const;
    const invoices: TaxLine[] = [
      expense('se_rut', 'house', 150_000, {
        ...onInvoice,
        rate: 0.5,
        official: 'Rutarbete (4.2)',
        law: 'IL 67 kap. 11-19 §§',
      }),
      expense('se_rot', 'paint-roller', Math.floor(50_000 / 0.3), {
        ...onInvoice,
        rate: 0.3,
        capOf: (c) => Math.min(50_000, 75_000 - c.value('se_rut')) / 0.3,
        capWith: 'se_rut',
        official: 'Rotarbete (4.1)',
        law: 'IL 67 kap. 13 a-c, 19 §§',
      }),
      expense('se_solar', 'solar-panel', Math.floor(50_000 / 0.15), {
        ...onInvoice,
        rate: 0.15,
        official: 'Grön teknik: solceller (4.5)',
        law: 'IL 67 kap. 36-45 §§',
        more: true,
      }),
      expense('se_charger', 'ev-charger', 100_000, {
        ...onInvoice,
        rate: 0.5,
        capOf: (c) => (50_000 - c.value('se_solar')) / 0.5,
        capWith: 'se_solar',
        official: 'Grön teknik: batteri och laddpunkt (4.5)',
        law: 'IL 67 kap. 36-45 §§',
        more: true,
      }),
    ];

    const earnedCredit = (c: TaxContext) =>
      Math.min(1_500, whole(0.0075 * Math.max(0, taxable(c) - 40_000)));
    return {
      answered: a.benefits,
      lines: [
        ...incomeLines(a.incomeTypes)
          .filter(({ key }) => key !== 'rental_expense')
          .map((line) =>
            line.key === 'rental_income' ? { ...line, copyKey: 'se_rental_income' } : line,
          ),
        ...(a.incomeTypes.includes('investment') ? [investment('se_capital', 'stocks')] : []),
        ...trips,
        ...general,
        interest,
        unemployment,
        gifts,
        ...invoices,
        auto('se_basic', 'taxes', 0, { autoOf: allowance, law: 'IL 63 kap. 3 §' }),
        ...(employed || business
          ? [auto('se_job', 'briefcase', jobCredit, { ...tax, law: 'IL 67 kap. 5-9 §§' })]
          : []),
        auto('se_pension_fee', 'globe-shield', pensionFee, { ...tax, law: 'IL 67 kap. 4 §' }),
        auto('se_earned', 'savings-jar', earnedCredit, { ...tax, law: 'IL 67 kap. 47 §' }),
        ...(a.place === 'north'
          ? [auto('se_region', 'globe-money', 1_675, { ...tax, law: 'IL 67 kap. 34-35 §§' })]
          : []),
      ],
      compute: (c) => {
        const income = taxable(c);
        const municipal = whole(income * rate);
        const over = income - y.state;
        const state = over >= 200 ? whole(0.2 * over) : 0;
        const surplus = capital(c);
        const capitalTax = surplus >= 200 ? whole(0.3 * surplus) : 0;
        const fee = pensionFee(c);
        const fees =
          whole(income * (a.place === 'stockholm' ? y.burial.stockholm : y.burial.elsewhere)) +
          whole((income * a.churchRate) / 100) +
          Math.min(whole(0.01 * income), y.publicServiceCap);
        const profit = net(c);
        const contributions = lightFees
          ? whole(0.1021 * profit)
          : Math.max(
              0,
              sum(
                [0.0364, 0.02, 0.1021, 0.003, 0.001, 0.001, 0.1262].map((part) =>
                  whole(part * profit),
                ),
              ) - (profit > 40_000 ? Math.min(15_000, whole(0.075 * profit)) : 0),
            );

        // Credits in the law's order: those for work only take municipal tax off.
        let town = municipal;
        let rest = state + capitalTax + houseFee(c);
        const spend = (amount: number, onlyTown = false) => {
          const first = Math.min(town, amount);
          const second = onlyTown ? 0 : Math.min(rest, amount - first);
          town -= first;
          rest -= second;
          return first + second;
        };
        const worth = (line: TaxLine) => whole(c.value(line.key));
        const forWork =
          spend(fee) +
          spend(jobCredit(c), true) +
          spend(earnedCredit(c), true) +
          spend(a.place === 'north' ? 1_675 : 0, true) +
          spend(worth(interest));
        // Credits the invoices already gave, as far as there is tax for them.
        const given = earns(c) ? sum(invoices.map(worth)) : 0;
        const owed = given - spend(given);
        const used = forWork + spend(worth(gifts)) + spend(worth(unemployment));
        const extras = [
          { key: 'se_pension_fee', amount: fee },
          { key: 'se_fees', amount: fees },
          { key: 'se_house_fee', amount: houseFee(c) },
          { key: 'se_capital', amount: capitalTax },
          { key: 'social', amount: contributions },
          { key: 'se_pension_tax', amount: whole(PENSION_TAX * saved(c)) },
          { key: 'se_invoices', amount: owed },
        ];
        return {
          apart: c.claimed('se_capital') + Math.max(0, c.rentalNet),
          waits: lossOf(c.businessNet),
          chargeable: income,
          tax: municipal + state,
          credits: used,
          extras,
          payable: municipal + state - used + sum(extras.map(({ amount }) => amount)),
        };
      },
    };
  },
  filing: (y, a) => ({
    form: 'Inkomstdeklaration 1',
    url: 'https://www7.skatteverket.se/portal/privat-min-inkomstdeklaration/',
    payBy: 'bill',
    keep: 7,
    // F-skatt, from February to January: the 12th, or the 17th in August and January.
    schedule: a.incomeTypes.includes('business')
      ? Array.from({ length: 12 }, (_, index) => {
          const month = ((index + 1) % 12) + 1;
          const day = month === 1 || month === 8 ? 17 : 12;
          const year = month === 1 ? y.year + 1 : y.year;
          return instalment(`${year}-${String(month).padStart(2, '0')}-${day}`, index + 1, 12);
        })
      : [],
  }),
});
