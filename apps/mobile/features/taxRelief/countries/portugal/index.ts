import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  between,
  defineCountry,
  donation,
  eachOf,
  expense,
  incomeLines,
  incomeQuestion,
  instalment,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
} from '../../lib/standard';

/** What changes between Portuguese tax years, in euro. */
interface PortugalFigures extends TaxYearFigures {
  bands: Bands;
  /** The social index (IAS), which several limits are multiples of. */
  ias: number;
  /** The law's own average rate up to the end of each band, in percent, rounded as printed. */
  averages: readonly number[];
  /** Income everyone keeps (mínimo de existência): fourteen times the minimum wage there. */
  subsistence: { mainland: number; azores: number; madeira: number };
  /** Where the solidarity surcharge starts. */
  surcharge: number;
  /** The credit for rent: the most on a low income, and on any other. */
  rent: { low: number; from: number; most: number; least: number };
  /** The flat rate on moderate rents, while it lasts. */
  moderateRent: number;
}

const CODE =
  'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages';
const Y2026: PortugalFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Income tax code (CIRS, articles on each line): ${CODE}/irs68.aspx`,
    'Rates cut in November 2026: DL 212/2026',
    'The new rates match all 14 rows of the government’s table of 17 September 2026',
    'IRS Jovem matches the 14 cases of the accountants’ order (OCC) guide',
  ],
  opens: '2027-04-01',
  due: '2027-06-30',
  ias: 537.13,
  bands: [
    [8_342, 0.122],
    [12_587, 0.152],
    [17_838, 0.207],
    [23_089, 0.236],
    [29_397, 0.306],
    [43_090, 0.346],
    [46_566, 0.431],
    [86_634, 0.446],
    [Infinity, 0.48],
  ],
  averages: [12.2, 13.212, 15.416, 17.277, 20.136, 24.732, 26.103, 34.658],
  subsistence: { mainland: 12_880, azores: 12_880, madeira: 12_880 },
  surcharge: 80_000,
  rent: { low: 1_050, from: 750, most: 300, least: 900 },
  moderateRent: 0.1,
};

/** 2027: the budget was promulgated on 23 December 2026; the social index follows later. */
const Y2027: PortugalFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  sources: [
    ...Y2026.sources,
    'State budget 2027 (Decreto 124/XVII), art. 92: https://app.parlamento.pt',
  ],
  opens: '2028-04-01',
  due: '2028-06-30',
  // By the law's formula; the order that sets it was not out yet.
  ias: 555.39,
  bands: [
    [8_666, 0.122],
    [13_075, 0.152],
    [18_530, 0.207],
    [23_985, 0.236],
    [30_538, 0.306],
    [44_762, 0.346],
    [48_373, 0.431],
    [89_995, 0.446],
    [Infinity, 0.48],
  ],
  averages: [12.2, 13.212, 15.416, 17.277, 20.136, 24.732, 26.104, 34.658],
  // From 2027 the islands' own minimum wages count: 1,018.50 and 1,050 a month.
  subsistence: { mainland: 13_580, azores: 14_259, madeira: 14_700 },
  surcharge: 89_995,
  rent: { low: 1_100, from: 800, most: 300, least: 1_000 },
  moderateRent: 0.25,
};

const TRADES = { professions: 0.75, services: 0.35, sales: 0.15 };
/** Youth exemption by year of work, up to 55 times the social index. */
const JOVEM = { none: 0, first: 1, second: 0.75, fifth: 0.5, eighth: 0.25 };
const cents = (amount: number) => Math.round(amount * 100) / 100;

/** Portugal (AT): IRS, Modelo 3. */
export const portugal = defineCountry({
  code: 'PT',
  currency: 'EUR',
  terms: {
    authority: 'Autoridade Tributária',
    portal: 'Portal das Finanças',
    login: 'Chave Móvel Digital',
    document: 'declaração de rendimentos',
    salary: 'Rendimento bruto',
    withheld: 'Retenções na fonte',
  },
  copy: { otherIncomeInfo: 'tax_country.pt_other_income' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        {
          key: 'place',
          copy: 'pt_place',
          type: 'choice',
          options: ['mainland', 'azores', 'madeira'],
          names: { azores: 'Açores', madeira: 'Madeira' },
          initial: 'mainland',
        },
        {
          key: 'townRate',
          copy: 'pt_town_rate',
          type: 'number',
          unit: 'percent',
          initial: 5,
          max: 5,
        },
        {
          key: 'filing',
          copy: 'pt_filing',
          type: 'choice',
          options: ['single', 'joint', 'separate'],
          initial: 'single',
        },
        {
          key: 'age',
          copy: 'pt_age',
          type: 'choice',
          options: ['under35', '35to50', 'over50'],
          names: { under35: '< 35', '35to50': '35-50', over50: '> 50' },
          initial: 'under35',
        },
        {
          key: 'jovem',
          copy: 'pt_jovem',
          type: 'choice',
          options: ['none', 'first', 'second', 'fifth', 'eighth'],
          initial: 'none',
          when: (a) => a.age !== 'over50',
        },
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'trade',
          copy: 'pt_trade',
          type: 'choice',
          options: ['professions', 'services', 'sales'],
          initial: 'professions',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
        {
          key: 'started',
          copy: 'pt_started',
          type: 'choice',
          options: ['later', 'first', 'second'],
          initial: 'later',
          // A start counts for less only without pay (CIRS 31, n.º 10).
          when: (a) =>
            Array.isArray(a.incomeTypes) &&
            a.incomeTypes.includes('business') &&
            !a.incomeTypes.includes('salary') &&
            a.trade !== 'sales',
        },
        {
          key: 'lease',
          copy: 'pt_lease',
          type: 'choice',
          options: ['moderate', 'usual', 'five', 'ten', 'twenty', 'other'],
          initial: 'usual',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('rental'),
        },
        {
          key: 'disability',
          copy: 'pt_disability',
          type: 'choice',
          options: ['none', '60', '90'],
          names: { '60': '60%', '90': '90%' },
          initial: 'none',
        },
        {
          key: 'spouseDisability',
          copy: 'pt_spouse_disability',
          type: 'choice',
          options: ['none', '60', '90'],
          names: { '60': '60%', '90': '90%' },
          initial: 'none',
          when: (a) => a.filing === 'joint',
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'family',
          copy: 'pt_family',
          type: 'counts',
          rows: [
            { key: 'babies', copy: 'child_between', params: { from: 0, to: 3 } },
            { key: 'small', copy: 'child_between', params: { from: 4, to: 6 } },
            { key: 'older', copy: 'child_between', params: { from: 7, to: 25 } },
            { key: 'shared', copy: 'pt_shared' },
            { key: 'parents', copy: 'pt_parents' },
            { key: 'disabledFamily', copy: 'pt_disabled_family' },
          ],
        },
        {
          key: 'loneParent',
          copy: 'pt_lone_parent',
          type: 'yes_no',
          initial: false,
          when: (a) =>
            a.filing === 'single' && Number(a.babies) + Number(a.small) + Number(a.older) > 0,
        },
      ],
    },
  ],
  rules: (y, a) => {
    const joint = a.filing === 'joint';
    /** Parents who file apart each get half of a household's limits. */
    const part = a.filing === 'separate' ? 0.5 : 1;
    const children = a.babies + a.small + a.older;
    const disabledFamily = Math.min(a.disabledFamily, children + a.parents);
    /** The least that comes off each person's pay (CIRS 25): 8.54 times the index. */
    const SPECIFIC = cents(8.54 * y.ias);
    const tax = { effect: 'tax' } as const;
    const first = y.bands[0]?.[0] ?? 0;

    const receipts = (c: TaxContext) => c.claimed('business_income');
    /** With a disability 15% of pay and of receipts, and 10% of a pension, is left out (CIRS 56-A). */
    const sparedFor = (disability: string, amount: number, share = 0.15) =>
      disability === 'none' ? 0 : Math.min(2_500, share * amount);
    const spared = (amount: number, share?: number) => sparedFor(a.disability, amount, share);
    const sparedSpouse = (c: TaxContext) => sparedFor(a.spouseDisability, c.income.spouse);
    const social = (pay: number) => Math.max(SPECIFIC, 0.11 * pay);
    /** The taxed part of a freelancer's receipts under the simplified regime. */
    const business = (c: TaxContext) => {
      const received = receipts(c);
      const alone = c.income.salary === 0 && c.income.other === 0;
      const start =
        a.trade !== 'sales' && alone ? { first: 0.5, second: 0.75, later: 1 }[a.started] : 1;
      const taxed = (received - spared(received)) * TRADES[a.trade] * start;
      if (a.trade === 'sales') return taxed;
      const paid = c.claimed('pt_self_social');
      const unproved = Math.max(
        0,
        // Of the contributions, only what did not come off already.
        0.15 * received -
          Math.max(SPECIFIC, Math.min(paid, 0.1 * received)) -
          c.claimed('business_expense'),
      );
      return Math.max(0, taxed - Math.max(0, paid - 0.1 * received)) + unproved;
    };
    const work = (c: TaxContext) => c.income.salary + business(c);
    const jovem = (c: TaxContext) => Math.min(55 * y.ias, JOVEM[a.jovem] * work(c));

    /** Pay still taxed once a disability and the youth exemption are off it. */
    const taxedPay = (c: TaxContext) => {
      const { salary } = c.income;
      const young = work(c) > 0 ? (jovem(c) * salary) / work(c) : 0;
      return Math.max(0, salary - spared(salary) - young);
    };

    const unionCap = (c: TaxContext) => 0.01 * c.income.salary;
    /** Lifts the fixed deduction, up to 75% of twelve times the index. */
    const orderCap = (c: TaxContext) => Math.max(0, 0.75 * 12 * y.ias - social(c.income.salary));
    const dues: TaxLine[] = a.incomeTypes.includes('salary')
      ? [
          statement('pt_union', 'certificate', null, {
            rate: 2,
            rule: 'pt_union',
            capOf: unionCap,
            official: 'Quotizações sindicais (Anexo A, 4A)',
            law: 'CIRS art. 25.º',
          }),
          ...(a.incomeTypes.includes('business')
            ? []
            : [
                statement('pt_order', 'office-building', null, {
                  capOf: orderCap,
                  official: 'Quotizações para ordens profissionais (Anexo A, 4C)',
                  law: 'CIRS art. 25.º',
                  more: true,
                }),
              ]),
        ]
      : [];
    const fromSalary = (pay: number, taxed = pay) => (pay > 0 ? Math.min(taxed, social(pay)) : 0);
    /**
     * Dues, never beyond what is left of the pay they are for (CIRS 25). As
     * typed: the limits on rent, a loan and gifts, higher on the page, need them.
     */
    const duesOf = (c: TaxContext) =>
      Math.min(
        Math.max(0, taxedPay(c) - fromSalary(c.income.salary, taxedPay(c))),
        2 * Math.min(c.claimed('pt_union'), unionCap(c)) +
          Math.min(c.claimed('pt_order'), orderCap(c)),
      );
    /** Off pay and, on its own, off a pension. */
    const specific = (c: TaxContext) => {
      return (
        fromSalary(c.income.salary, taxedPay(c)) +
        Math.min(c.income.other - spared(c.income.other, 0.1), SPECIFIC) +
        fromSalary(c.income.spouse, c.income.spouse - sparedSpouse(c))
      );
    };
    /** Nothing is taxed up to about the minimum wage, then less and less is left out (CIRS 70). */
    const kept = (gross: number, deduction: number) => {
      const v = y.subsistence[a.place];
      const k = 250 / 0.122;
      const l = v - 250 / (3.6 * 0.122) + first / 3.6;
      const amount =
        gross <= v
          ? v - deduction - k
          : gross <= l
            ? v - 2.6 * (gross - v) - deduction - k
            : l - first - 1.35 * (gross - l) - deduction;
      return between(0, amount, Math.max(0, gross - deduction));
    };
    const subsistence = (c: TaxContext) => {
      const own = c.income.salary + c.income.other;
      const listed = a.trade === 'professions' ? receipts(c) : 0;
      const rent = Math.max(0, c.rentalNet);
      const all = own + receipts(c) + rent + c.income.spouse;
      if (all > 2.2 * 14 * y.ias * (joint ? 2 : 1)) return 0;
      const mine =
        own + listed > 0 && own + listed >= (own + receipts(c) + rent) / 2
          ? kept(
              own + receipts(c) + rent,
              fromSalary(c.income.salary) +
                duesOf(c) +
                Math.min(c.income.other, SPECIFIC) +
                receipts(c) -
                business(c),
            )
          : 0;
      const theirs = c.income.spouse > 0 ? kept(c.income.spouse, fromSalary(c.income.spouse)) : 0;
      return mine + theirs;
    };

    const taxable = (c: TaxContext) =>
      Math.max(
        0,
        c.income.salary +
          c.income.other +
          c.income.spouse +
          business(c) -
          spared(c.income.salary) -
          spared(c.income.other, 0.1) -
          sparedSpouse(c) -
          jovem(c) -
          specific(c) -
          subsistence(c) -
          duesOf(c),
      );
    const two = joint ? 2 : 1;
    const inIslands = a.place === 'mainland' ? 1 : 0.7;
    /** CIRS 68: the average rate up to the last full band, then that band's own rate. */
    const scale = (income: number) => {
      const x = income / two;
      const band = y.bands.findIndex(([upTo]) => x <= upTo);
      const from = y.bands[band - 1]?.[0] ?? 0;
      const average = y.averages[band - 1] ?? 0;
      const rate = y.bands[band]?.[1] ?? 0;
      return two * inIslands * ((from * average) / 100 + (x - from) * rate);
    };
    const gross = (c: TaxContext) => {
      const x = taxable(c);
      const free = jovem(c);
      return x > 0 ? (scale(x + free) * x) / (x + free) : 0;
    };
    /** Half of a couple's income, or all of one person's, which the limits look at. */
    const each = (c: TaxContext) => taxable(c) / two;

    // Credits, most from invoices with the taxpayer's number.
    const rentCap = (c: TaxContext) => {
      const x = each(c);
      const { low, from, most, least } = y.rent;
      if (x <= first) return low;
      return x > 30_000 ? least : Math.max(least, from + (most * (30_000 - x)) / (30_000 - first));
    };
    const loanCap = (c: TaxContext) => {
      const x = each(c);
      if (x <= first) return 450;
      return x > 30_000 ? 296 : 296 + (154 * (30_000 - x)) / (30_000 - first);
    };
    const planCap = { under35: 400, '35to50': 350, over50: 300 }[a.age] * two;
    const everyday = a.loneParent
      ? expense('pt_general', 'receipt', 335 / 0.45, {
          ...tax,
          rate: 0.45,
          official: 'Despesas gerais familiares (e-Fatura)',
          law: 'CIRS art. 78.º-B',
        })
      : expense('pt_general', 'receipt', (250 * two) / 0.35, {
          ...tax,
          ...eachOf('person', two),
          rate: 0.35,
          official: 'Despesas gerais familiares (e-Fatura)',
          law: 'CIRS art. 78.º-B',
        });
    const limited: TaxLine[] = [
      expense('pt_health', 'medical-bag', (1_000 * part) / 0.15, {
        ...tax,
        rate: 0.15,
        official: 'Despesas de saúde (651, 652)',
        law: 'CIRS art. 78.º-C',
      }),
      expense('pt_education', 'school', (800 * part) / 0.3, {
        ...tax,
        rate: 0.3,
        official: 'Despesas de formação e educação (653, 658)',
        law: 'CIRS art. 78.º-D',
      }),
      ...(a.older > 0
        ? [
            statement('pt_student_rent', 'bed', (400 * part) / 0.3, {
              ...tax,
              rate: 0.3,
              // With schooling, 1,100 at most.
              capOf: (c) => (1_100 * part - c.value('pt_education')) / 0.3,
              capWith: 'pt_education',
              official: 'Arrendamento de estudante deslocado (659)',
              law: 'CIRS art. 78.º-D, n.º 11',
            }),
          ]
        : []),
      statement('pt_rent', 'apartment', null, {
        ...tax,
        rate: 0.15,
        capOf: (c) => (rentCap(c) * part) / 0.15,
        official: 'Rendas de habitação permanente (654)',
        law: 'CIRS art. 78.º-E',
      }),
      statement('pt_loan', 'house', null, {
        ...tax,
        rate: 0.15,
        capOf: (c) => (loanCap(c) * part) / 0.15,
        // Not with rent: the larger of the two counts.
        gives: (counted, c) => Math.max(0, 0.15 * counted - c.value('pt_rent')),
        official: 'Juros de dívidas da habitação (655)',
        law: 'CIRS art. 78.º-E',
        more: true,
      }),
      statement('pt_invoice_vat', 'invoice', 250 * part, {
        ...tax,
        official: 'Dedução pela exigência de fatura (e-Fatura)',
        law: 'CIRS art. 78.º-F',
      }),
      statement('pt_ppr', 'retirement', planCap / 0.2, {
        ...tax,
        ...eachOf('person', two),
        rate: 0.2,
        official: 'Planos de poupança-reforma (601)',
        law: 'EBF art. 21.º',
      }),
      expense('pt_care_home', 'elderly', (403.75 * part) / 0.25, {
        ...tax,
        rate: 0.25,
        official: 'Encargos com lares (657)',
        law: 'CIRS art. 84.º',
        more: true,
      }),
      statement('pt_alimony', 'money-transfer', null, {
        ...tax,
        rate: 0.2,
        official: 'Pensões de alimentos (Anexo H, 6A)',
        law: 'CIRS art. 83.º-A',
        more: true,
      }),
      statement('pt_domestic', 'washing-machine', (200 * part) / 0.05, {
        ...tax,
        rate: 0.05,
        official: 'Retribuição do trabalho doméstico (666)',
        law: 'CIRS art. 78.º-H',
        more: true,
      }),
      donation('pt_donations', null, {
        ...tax,
        rate: 0.25,
        capOf: (c) => (0.15 * gross(c)) / 0.25,
        official: 'Donativos (613, 616)',
        law: 'EBF art. 62.º, 63.º',
      }),
    ];
    const outside: TaxLine[] = [
      everyday,
      ...(a.disability !== 'none' || a.spouseDisability !== 'none' || disabledFamily > 0
        ? [
            expense('pt_disability_education', 'hearing-aid', null, {
              ...tax,
              rate: 0.3,
              official: 'Educação e reabilitação de pessoas com deficiência (606)',
              law: 'CIRS art. 87.º',
              more: true,
            }),
          ]
        : []),
    ];

    /** Living half the time with the other parent, who gets the other half. */
    const shared = Math.min(a.shared, children);
    /** Every child, oldest first: more for a small one, most from the second child on. */
    const childCredit = () => {
      const ages = [
        ...Array<number>(a.older).fill(0),
        ...Array<number>(a.small).fill(1),
        ...Array<number>(a.babies).fill(2),
      ];
      return sum(
        ages.map((age, index) => 600 + (age > 0 && index > 0 ? 300 : age === 2 ? 126 : 0)),
      );
    };
    /** Four times the index for each of a couple with a disability, four more from 90%. */
    const DISABLED = { none: 0, '60': 4, '90': 8 };
    const disabled = DISABLED[a.disability] + DISABLED[a.spouseDisability];
    const fixed: TaxLine[] = [
      ...(children > 0
        ? [
            auto(
              'pt_children',
              'children',
              childCredit() * part * (1 - (0.5 * shared) / children),
              {
                ...tax,
                law: 'CIRS art. 78.º-A',
              },
            ),
          ]
        : []),
      ...(a.parents > 0
        ? [
            auto('pt_parents', 'elderly', part * (a.parents === 1 ? 635 : 525 * a.parents), {
              ...tax,
              law: 'CIRS art. 78.º-A',
            }),
          ]
        : []),
      ...(disabled > 0 || disabledFamily > 0
        ? [
            auto(
              'pt_disability',
              'hearing-aid',
              disabled * y.ias + part * disabledFamily * 2.5 * y.ias,
              { ...tax, law: 'CIRS art. 87.º' },
            ),
          ]
        : []),
    ];
    /** The most health, schooling, a home, savings and gifts may give together (CIRS 78). */
    const overall = (c: TaxContext) => {
      const x = each(c);
      if (x <= first) return Infinity;
      const most = 1_000 + 1_500 * between(0, (y.surcharge - x) / (y.surcharge - first), 1);
      // Only children count here: a parent at home is no `dependente`.
      return part * most * (children > 2 ? 1 + 0.05 * children : 1);
    };
    const rentRate = {
      moderate: y.moderateRent,
      usual: 0.25,
      five: 0.15,
      ten: 0.1,
      twenty: 0.05,
      other: 0.28,
    }[a.lease];

    return {
      lines: [
        // A shop's costs and contributions are all in its share of the receipts (CIRS 31).
        ...incomeLines(a.incomeTypes).filter(
          ({ key }) => key !== 'business_expense' || a.trade !== 'sales',
        ),
        ...(a.incomeTypes.includes('business') && a.trade !== 'sales'
          ? [
              statement('pt_self_social', 'globe-shield', null, {
                // Already off the taxed part of the receipts (`business`).
                gives: (paid, c) => Math.max(0, paid - 0.1 * receipts(c)),
                rule: 'pt_self_social',
                official: 'Contribuições obrigatórias (Anexo B)',
                law: 'CIRS art. 31.º',
              }),
            ]
          : []),
        ...outside,
        ...limited,
        ...dues,
        auto('pt_specific', 'taxes', SPECIFIC, {
          autoOf: specific,
          law: 'CIRS art. 25.º, 53.º',
        }),
        auto('pt_subsistence', 'savings-jar', 0, {
          autoOf: subsistence,
          law: 'CIRS art. 70.º',
        }),
        ...(a.jovem === 'none'
          ? []
          : [auto('pt_jovem', 'graduation-cap', 0, { autoOf: jovem, law: 'CIRS art. 12.º-B' })]),
        ...fixed,
      ],
      joint,
      compute: (c) => {
        const x = taxable(c);
        const base = gross(c);
        const surcharge =
          two *
          throughBands(each(c), [
            [y.surcharge, 0],
            [250_000, 0.025],
            [Infinity, 0.05],
          ]) *
          (a.place === 'azores' ? 0.7 : 1);
        const given =
          sum([...outside, ...fixed].map((line) => c.value(line.key))) +
          Math.min(overall(c), sum(limited.map((line) => c.value(line.key))));
        const due = cents(base) + cents(surcharge);
        const after = Math.max(0, due - given);
        // A town may give back part of its five percent.
        const town = cents(((5 - a.townRate) / 100) * after);
        const rent = cents(rentRate * Math.max(0, c.rentalNet)) * (a.place === 'azores' ? 0.7 : 1);
        const extras = [{ key: 'rental_tax', amount: rent }];
        return {
          // Receipts whole: what is not taxed of them comes off, whatever the costs were.
          total:
            c.income.salary +
            c.income.other +
            c.income.spouse +
            receipts(c) +
            Math.max(0, c.rentalNet),
          apart: Math.max(0, c.rentalNet),
          chargeable: x,
          tax: due,
          credits: due - after + town,
          extras,
          payable: after - town + rent,
        };
      },
    };
  },
  filing: (y, a) => ({
    form: 'Modelo 3 (IRS)',
    url: 'https://www.portaldasfinancas.gov.pt',
    payBy: `${y.year + 1}-08-31`,
    keep: 4,
    guide: ['pt_invoices', 'sign_in', 'open', 'check_pay', 'claims', 'submit', 'pay', 'keep'],
    schedule: a.incomeTypes.includes('business')
      ? [
          instalment(`${y.year}-07-20`, 1, 3),
          instalment(`${y.year}-09-20`, 2, 3),
          instalment(`${y.year}-12-20`, 3, 3),
        ]
      : [],
  }),
});
