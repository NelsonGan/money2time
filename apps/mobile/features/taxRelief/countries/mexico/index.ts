import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  defineCountry,
  donation,
  eachOf,
  expense,
  incomeLines,
  incomeQuestion,
  investment,
  monthlyPayments,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
} from '../../lib/standard';

const Y2026: TaxYearFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    'Income Tax Law (articles on each line): https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf',
    'Yearly table: Anexo 8 RMF 2026: https://sidof.segob.gob.mx/notas/docFuente/5777219',
    'UMA 2026: https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/uma/uma2026.pdf',
    'Employment subsidy: https://sidof.segob.gob.mx/notas/docFuente/5777649',
    'The method gives the results of two of SAT’s own examples',
  ],
  opens: '2027-04-01',
  due: '2027-04-30',
};
/** 2027: the same table by law; the UMA, and with it several limits, is set in January. */
const Y2027: TaxYearFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  opens: '2028-04-01',
  due: '2028-05-02',
};

/** Lower limit, fixed amount and rate, as printed. */
const TABLE = [
  [5_107_703.93, 1_601_862.46, 0.35],
  [1_702_567.98, 444_116.23, 0.34],
  [1_276_925.99, 307_910.81, 0.32],
  [668_840.15, 125_485.07, 0.3],
  [424_353.98, 67_981.92, 0.2352],
  [210_403.7, 22_282.14, 0.2136],
  [175_735.67, 16_069.64, 0.1792],
  [151_176.2, 12_140.13, 0.16],
  [86_022.12, 5_051.37, 0.1088],
  [10_135.12, 194.59, 0.064],
  [0.01, 0, 0.0192],
] as const;
const YEAR_UMA = 42_794.64;
const GENERAL = 5 * YEAR_UMA;
/** Tuition a year for each pupil, by level. */
const TUITION = {
  kindergarten: 14_200,
  primary: 12_900,
  secondary: 19_900,
  technical: 17_100,
  high: 24_500,
};
/** Monthly taxable pay the employment subsidy is for, and what a year of it gives. */
const SUBSIDY = { month: 11_492.66, year: 6_428.36 };

/** Mexico (SAT): the yearly return, with its personal deductions. */
export const mexico = defineCountry({
  code: 'MX',
  currency: 'MXN',
  terms: {
    authority: 'SAT',
    portal: 'SAT',
    login: 'RFC + Contraseña',
    document: 'CFDI de nómina',
    salary: 'Total de sueldos y salarios',
    withheld: 'ISR retenido',
  },
  copy: { otherIncomeInfo: 'tax_country.mx_other_income' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        incomeQuestion(['salary', 'business', 'rental', 'investment']),
        {
          key: 'letting',
          copy: 'mx_letting',
          type: 'choice',
          options: ['blind', 'actual'],
          initial: 'blind',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('rental'),
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'pupils',
          copy: 'mx_pupils',
          type: 'counts',
          rows: [
            { key: 'kindergarten', copy: 'mx_kindergarten' },
            { key: 'primary', copy: 'mx_primary' },
            { key: 'secondary', copy: 'mx_secondary' },
            { key: 'technical', copy: 'mx_technical' },
            { key: 'high', copy: 'mx_high' },
          ],
        },
        {
          key: 'family',
          copy: 'mx_family',
          type: 'counts',
          rows: [{ key: 'relatives', copy: 'mx_relatives' }],
        },
      ],
    },
  ],
  rules: (_y, a) => {
    const employed = a.incomeTypes.includes('salary');
    const blind = a.letting === 'blind';
    const tax = { effect: 'tax' } as const;

    const exempt = statement('mx_exempt', 'bonus', null, {
      // The Christmas bonus of a full year, until the payslip's own figure is there.
      assumed: (c) => Math.min(3_519.3, c.income.salary / 25),
      official: 'Ingresos exentos',
      law: 'LISR art. 93',
    });
    /** Below zero with actual costs: that comes off other income, not pay or a business. */
    const rent = (c: TaxContext) =>
      blind
        ? Math.max(0, 0.65 * c.claimed('rental_income') - c.claimed('mx_predial'))
        : c.rentalNet;
    const dividends = (c: TaxContext) => 1.4286 * c.claimed('mx_dividends');
    const pay = (c: TaxContext) => Math.max(0, c.income.salary - c.value('mx_exempt'));
    /** Everything the yearly table applies to (ingresos acumulables). */
    const gathered = (c: TaxContext) =>
      pay(c) + Math.max(0, c.businessNet) + Math.max(0, rent(c) + dividends(c) + c.income.other);

    const general = { group: 'mx_general' } as const;
    const inside: TaxLine[] = [
      expense('mx_medical', 'medical-bag', null, {
        ...general,
        noCash: true,
        official: 'Honorarios médicos, dentales y gastos hospitalarios (D01)',
        law: 'LISR art. 151, I',
      }),
      expense('mx_glasses', 'glasses', 2_500 * (1 + a.relatives), {
        ...eachOf('person', 1 + a.relatives),
        ...general,
        noCash: true,
        official: 'Lentes ópticos graduados (D01)',
        law: 'RLISR art. 264',
      }),
      statement('mx_insurance', 'health-insurance', null, {
        ...general,
        official: 'Primas por seguros de gastos médicos (D07)',
        law: 'LISR art. 151, VI',
      }),
      statement('mx_mortgage', 'house', null, {
        ...general,
        official: 'Intereses reales de créditos hipotecarios (D05)',
        law: 'LISR art. 151, IV',
      }),
      expense('mx_bus', 'bus', null, {
        ...general,
        noCash: true,
        official: 'Transportación escolar obligatoria (D08)',
        law: 'LISR art. 151, VII',
        more: true,
      }),
      expense('mx_funeral', 'heart', YEAR_UMA, {
        ...general,
        official: 'Gastos funerarios (D03)',
        law: 'LISR art. 151, II',
        more: true,
      }),
      donation('mx_donations', null, {
        ...general,
        capOf: (c) => 0.07 * gathered(c),
        official: 'Donativos (D04)',
        law: 'LISR art. 151, III',
      }),
    ];
    const tuition = sum(
      (Object.keys(TUITION) as (keyof typeof TUITION)[]).map((level) => TUITION[level] * a[level]),
    );
    const outside: TaxLine[] = [
      ...(tuition > 0
        ? [
            expense('mx_tuition', 'school', tuition, {
              ...eachOf(
                'child',
                sum(Object.keys(TUITION).map((level) => a[level as keyof typeof TUITION])),
              ),
              noCash: true,
              official: 'Colegiaturas (D10)',
              law: 'Decreto DOF 26-12-2013 art. 1.8',
            }),
          ]
        : []),
      statement('mx_retirement', 'retirement', GENERAL, {
        capOf: (c) => 0.1 * gathered(c),
        official: 'Aportaciones voluntarias y planes personales de retiro (D06)',
        law: 'LISR art. 151, V',
      }),
      statement('mx_savings', 'piggy-bank', 152_000, {
        official: 'Cuentas personales especiales para el ahorro (D09)',
        law: 'LISR art. 185',
        more: true,
      }),
      expense('mx_disability', 'hearing-aid', null, {
        official: 'Gastos médicos por incapacidad o discapacidad (D02)',
        law: 'LISR art. 151, I',
        more: true,
      }),
    ];
    const claims = [...outside, ...inside];
    const base = (c: TaxContext) =>
      Math.max(0, gathered(c) - sum(claims.map((line) => c.value(line.key))));
    const onTable = (amount: number) => {
      const [from, fixed, rate] = TABLE.find(([lower]) => amount >= lower) ?? [0, 0, 0];
      return fixed + (amount - from) * rate;
    };
    /**
     * For each month of low pay: a full year of it, until the payslips' own
     * figure is there. What the tax on that pay does not use is lost (art. 2).
     */
    const subsidy = statement('mx_subsidy', 'salary', null, {
      ...tax,
      capOf: (c) => Math.min(SUBSIDY.year, onTable(base(c))),
      capWith: null,
      assumed: (c) => (pay(c) / 12 <= SUBSIDY.month ? Math.min(SUBSIDY.year, onTable(pay(c))) : 0),
      official: 'Subsidio para el empleo causado',
      law: 'Decreto DOF 31-12-2025',
      more: true,
    });

    return {
      lines: [
        ...incomeLines(a.incomeTypes)
          .filter(({ key }) => key !== 'rental_expense' || !blind)
          .map((line) =>
            line.key === 'business_income' ? { ...line, copyKey: 'mx_business_income' } : line,
          ),
        ...(a.incomeTypes.includes('investment') ? [investment('mx_dividends', 'stocks')] : []),
        ...(employed ? [exempt] : []),
        ...(a.incomeTypes.includes('rental') && blind
          ? [
              expense('mx_predial', 'property-tax', null, {
                official: 'Impuesto predial',
                law: 'LISR art. 115',
              }),
            ]
          : []),
        ...inside,
        ...outside,
        ...(a.incomeTypes.includes('rental') && blind
          ? [
              auto('mx_blind', 'keys', (c) => 0.35 * c.claimed('rental_income'), {
                law: 'LISR art. 115',
              }),
            ]
          : []),
        ...(employed ? [subsidy] : []),
      ],
      groups: [{ key: 'mx_general', cap: GENERAL, capShare: 0.15, icon: 'receipt' }],
      // Everything received, exempt pay with it and before any costs (art. 151, last paragraph).
      base: (c) =>
        c.income.salary +
        c.claimed('business_income') +
        c.claimed('rental_income') +
        c.claimed('mx_dividends') +
        c.income.other,
      compute: (c) => {
        const chargeable = base(c);
        const due = onTable(chargeable);
        const relief = c.value('mx_subsidy');
        // The company's own tax on a dividend, paid out when it is more than the tax.
        const paidByCompany = 0.3 * dividends(c);
        return {
          // A business loss waits for later profits; one on rent comes off what `rent` says.
          total:
            c.income.salary +
            Math.max(0, c.businessNet) +
            Math.max(0, c.rentalNet + c.income.other + dividends(c)),
          chargeable,
          tax: due,
          credits: relief + paidByCompany,
          payable: due - relief - paidByCompany,
        };
      },
    };
  },
  filing: (y, a) => ({
    form: 'Declaración Anual',
    url: 'https://anualpf.clouda.sat.gob.mx',
    keep: 5,
    schedule: a.incomeTypes.some((type) => type === 'business' || type === 'rental')
      ? monthlyPayments(y.year, 17)
      : [],
  }),
});
