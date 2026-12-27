import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  defineCountry,
  donation,
  eachOf,
  expense,
  incomeLines,
  incomeQuestion,
  monthlyPayments,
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
    'Yearly table 2026: https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026',
    'Reduction for lower incomes: Lei 15.270/2025, in Lei 9.250/1995 art. 11-A',
    'Deductions: Lei 9.250/1995 art. 8, 10, 12: https://www.planalto.gov.br/ccivil_03/leis/l9250.htm',
    'Questions and answers IRPF 2026 (Receita Federal)',
    'Eleven returns match two independent calculators to the cent',
  ],
  // The window for 2027 was not set yet; it has ended on May's last working day since 2021.
  opens: '2027-03-22',
  due: '2027-05-31',
};
/** 2027: the same laws; social security bands follow in January. */
const Y2027: TaxYearFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  opens: '2028-03-20',
  due: '2028-05-31',
};

/** Rate and amount to deduct, up to each limit, as Receita prints them. */
const TABLE = [
  [29_145.6, 0, 0],
  [33_919.8, 0.075, 2_185.92],
  [45_012.6, 0.15, 4_729.91],
  [55_976.16, 0.225, 8_105.85],
  [Infinity, 0.275, 10_904.66],
] as const;
const FLAT = { rate: 0.2, most: 17_640 };
const DEPENDANT = 2_275.08;
const SCHOOL = 3_561.5;
const SENIOR = 22_847.76;
/** An employee's monthly contribution to INSS. */
const INSS: Bands = [
  [1_621, 0.075],
  [2_902.84, 0.09],
  [4_354.27, 0.12],
  [8_475.55, 0.14],
  [Infinity, 0],
];

const cents = (amount: number) => Math.round(amount * 100 + 1e-6) / 100;

/** Brazil (Receita Federal): the yearly return, on whichever model costs less. */
export const brazil = defineCountry({
  code: 'BR',
  currency: 'BRL',
  terms: {
    authority: 'Receita Federal',
    portal: 'Meu Imposto de Renda',
    login: 'gov.br',
    document: 'informe de rendimentos',
    salary: 'Total dos rendimentos',
    withheld: 'Imposto sobre a renda retido na fonte',
  },
  copy: { otherIncomeInfo: 'tax_country.br_other_income' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        incomeQuestion(['salary', 'business', 'rental']),
        { key: 'senior', copy: 'br_senior', type: 'yes_no', initial: false },
      ],
    },
    {
      key: 'family',
      questions: [
        { key: 'joint', copy: 'br_joint', type: 'yes_no', initial: false },
        {
          key: 'family',
          copy: 'br_family',
          type: 'counts',
          rows: [
            { key: 'dependants', copy: 'dependants' },
            { key: 'pupils', copy: 'br_pupils' },
          ],
        },
      ],
    },
  ],
  rules: (_y, a) => {
    const tax = { effect: 'tax' } as const;
    const full = { rule: 'br_full' } as const;
    // The other spouse on a joint return counts as a dependant.
    const dependants = DEPENDANT * (a.dependants + (a.joint ? 1 : 0));

    const seniorPart = (c: TaxContext) => (a.senior ? Math.min(SENIOR, c.income.other) : 0);
    const receipts = (c: TaxContext) => c.claimed('business_income');
    /** Taxable income of the year, before either model's deductions. */
    const taxable = (c: TaxContext) =>
      c.income.salary +
      c.income.spouse +
      receipts(c) +
      Math.max(0, c.rentalNet) +
      c.income.other -
      seniorPart(c);
    const work = a.incomeTypes.includes('salary') || a.joint;
    const deductions: TaxLine[] = [
      statement('br_inss', 'globe-shield', null, {
        both: a.joint,
        ...full,
        ...(work
          ? {
              assumed: (c: TaxContext) =>
                12 *
                (throughBands(c.income.salary / 12, INSS) +
                  throughBands(c.income.spouse / 12, INSS)),
            }
          : {}),
        official: 'Contribuição previdenciária oficial',
        law: 'Lei 9.250/1995 art. 8, II, d',
      }),
      expense('br_health', 'medical-bag', null, {
        ...full,
        official: 'Pagamentos efetuados: despesas médicas',
        law: 'Lei 9.250/1995 art. 8, II, a',
      }),
      ...(a.pupils > 0
        ? [
            expense('br_education', 'school', SCHOOL * a.pupils, {
              ...eachOf('person', a.pupils),
              ...full,
              official: 'Pagamentos efetuados: instrução',
              law: 'Lei 9.250/1995 art. 8, II, b',
            }),
          ]
        : []),
      statement('br_pension', 'retirement', null, {
        ...full,
        capShare: 0.12,
        // Only beside social security, or for its pensioners at any age (art. 11, § 5).
        capOf: (c) => (c.value('br_inss') > 0 || a.senior || c.income.other > 0 ? Infinity : 0),
        official: 'Pagamentos efetuados: previdência complementar (36)',
        law: 'Lei 9.532/1997 art. 11',
      }),
      statement('br_alimony', 'money-transfer', null, {
        ...full,
        official: 'Pagamentos efetuados: pensão alimentícia',
        law: 'Lei 9.250/1995 art. 8, II, f',
        more: true,
      }),
    ];
    /** Costs in the cash book, no more than was received. */
    const cashBook = (c: TaxContext) => Math.min(receipts(c), c.claimed('business_expense'));
    const fullTotal = (c: TaxContext) =>
      sum(deductions.map((line) => c.value(line.key))) + cashBook(c) + dependants;
    const flatTotal = (c: TaxContext) => Math.min(cents(FLAT.rate * taxable(c)), FLAT.most);

    const onTable = (base: number) => {
      const [, rate, off] = TABLE.find(([upTo]) => base <= upTo) ?? TABLE[4];
      return Math.max(0, cents(base * rate - off));
    };
    /** Nothing up to 60,000, then less and less off up to 88,200. */
    const reduction = (c: TaxContext, due: number) => {
      const income = taxable(c);
      if (income <= 60_000) return Math.min(due, 2_694.15);
      return income <= 88_200 ? Math.min(due, Math.max(0, cents(8_429.73 - 0.095575 * income))) : 0;
    };
    const settle = (c: TaxContext, off: number) => {
      const base = Math.max(0, taxable(c) - off);
      const due = onTable(base);
      return { base, due, left: due - reduction(c, due) };
    };
    const fullModel = (c: TaxContext) => settle(c, fullTotal(c));

    const funds: TaxLine[] = [
      donation('br_funds', null, {
        ...tax,
        rule: 'br_full_tax',
        capOf: (c) => 0.06 * fullModel(c).left,
        official: 'Doações efetuadas: fundos da criança, do idoso e cultura',
        law: 'Lei 9.250/1995 art. 12, I a III; Lei 14.260/2021 art. 4',
      }),
      donation('br_sport', null, {
        ...tax,
        rule: 'br_full_tax',
        // One limit of 7% with the funds.
        capOf: (c) => 0.07 * fullModel(c).left - c.value('br_funds'),
        official: 'Doações efetuadas: incentivo ao esporte',
        law: 'LC 222/2025',
        more: true,
      }),
    ];
    /** Both models, donations only counting in the full one. */
    const models = (c: TaxContext) => {
      const detailed = fullModel(c);
      const given = Math.min(detailed.left, sum(funds.map((line) => c.value(line.key))));
      const simple = settle(c, flatTotal(c));
      return simple.left <= detailed.left - given
        ? { ...simple, given: 0, simple: true }
        : { ...detailed, given, simple: false };
    };

    return {
      lines: [
        ...incomeLines(a.incomeTypes).map((line) =>
          line.entryType === 'expense' ? { ...line, copyKey: `br_${line.key}` } : line,
        ),
        ...deductions,
        ...funds,
        auto('br_flat', 'receipt', 0, {
          autoOf: (c) => (models(c).simple ? flatTotal(c) : 0),
          law: 'Lei 9.250/1995 art. 10',
        }),
        ...(dependants > 0
          ? [
              auto('br_dependants', 'family-group', dependants, {
                ...full,
                law: 'Lei 9.250/1995 art. 8, II, c',
              }),
            ]
          : []),
        ...(a.senior
          ? [
              auto('br_senior', 'elderly', SENIOR, {
                autoOf: seniorPart,
                law: 'Lei 7.713/1988 art. 6, XV',
              }),
            ]
          : []),
        auto('br_reduction', 'taxes', 0, {
          ...tax,
          autoOf: (c) => models(c).due - models(c).left,
          law: 'Lei 9.250/1995 art. 11-A',
        }),
      ],
      joint: a.joint,
      base: taxable,
      compute: (c) => {
        const { base, due, left, given } = models(c);
        return {
          // The flat discount replaces the costs of a business too.
          total: taxable(c) + seniorPart(c),
          chargeable: base,
          tax: due,
          credits: due - left + given,
          payable: left - given,
        };
      },
    };
  },
  filing: (y, a) => ({
    form: 'Declaração de Ajuste Anual (DIRPF)',
    url: 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda',
    keep: 5,
    guide: [
      'sign_in',
      'open',
      ...(a.incomeTypes.includes('salary') ? ['check_pay'] : []),
      ...(a.incomeTypes.some((type) => type !== 'salary') ? ['add_income'] : []),
      'claims',
      'submit',
      'pay',
      'br_parts',
      'keep',
    ],
    // Carnê-leão: tax on fees and rent from people. Banks close on 31 December.
    schedule: a.incomeTypes.some((type) => type !== 'salary')
      ? monthlyPayments(y.year).map((payment) => ({
          ...payment,
          date: payment.date.replace('-12-31', '-12-30'),
        }))
      : [],
  }),
});
