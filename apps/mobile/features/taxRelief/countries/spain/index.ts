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
  instalment,
  investment,
  RESIDENT,
  statement,
  sum,
  throughBands,
} from '../../lib/standard';
import {
  type Minimum,
  REGION_MINIMUM,
  REGION_NAMES,
  type RegionCode,
  SAVINGS,
  SPAIN_YEARS,
  STATE,
  STATE_MINIMUM,
} from './figures';

const REGIONS = Object.keys(REGION_NAMES) as RegionCode[];
const cents = (amount: number) => Math.round(amount * 100 + 1e-6) / 100;

const AGE = {
  type: 'choice',
  options: ['under65', '65to74', '75plus'],
  names: { under65: '< 65', '65to74': '65-74', '75plus': '75+' },
  initial: 'under65',
} as const;
const DISABILITY = {
  type: 'choice',
  options: ['none', 'some', 'help', 'severe'],
  initial: 'none',
} as const;
/** More work costs for someone disabled who works. */
const DISABLED_COSTS = { none: 0, some: 3_500, help: 7_750, severe: 7_750 };
const hasFamily = (a: Record<string, unknown>) =>
  Number(a.children) + Number(a.parents65) + Number(a.parents75) > 0;

/**
 * Spain (Agencia Tributaria): Renta, half the State's scale and half the
 * region's. Navarra and the Basque Country have a tax of their own.
 */
export const spain = defineCountry({
  code: 'ES',
  currency: 'EUR',
  terms: {
    authority: 'Agencia Tributaria',
    portal: 'Renta WEB',
    login: 'Cl@ve',
    document: 'certificado de retenciones',
    salary: 'Retribuciones dinerarias',
    withheld: 'Retenciones por IRPF',
  },
  copy: { otherIncomeInfo: 'tax_country.es_other_income', instalments: 'tax_country.bank_tax' },
  years: SPAIN_YEARS,
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        {
          key: 'region',
          copy: 'es_region',
          type: 'choice',
          options: REGIONS,
          names: REGION_NAMES,
          initial: 'madrid',
        },
        {
          key: 'filing',
          copy: 'es_filing',
          type: 'choice',
          options: ['single', 'joint', 'parent'],
          initial: 'single',
        },
        { key: 'age', copy: 'age', ...AGE },
        { key: 'spouseAge', copy: 'es_spouse_age', ...AGE, when: (a) => a.filing === 'joint' },
        incomeQuestion(['salary', 'business', 'rental', 'investment']),
        {
          key: 'pensioner',
          copy: 'pension_as_pay',
          type: 'yes_no',
          initial: false,
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary'),
        },
        {
          key: 'letting',
          copy: 'es_letting',
          type: 'choice',
          options: ['before', 'since', 'none'],
          initial: 'since',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('rental'),
        },
        { key: 'disability', copy: 'es_disability', ...DISABILITY },
        {
          key: 'spouseDisability',
          copy: 'es_spouse_disability',
          ...DISABILITY,
          when: (a) => a.filing === 'joint',
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'family',
          copy: 'es_family',
          type: 'counts',
          rows: [
            { key: 'children', copy: 'es_children' },
            { key: 'under3', copy: 'es_under_3' },
            { key: 'parents65', copy: 'es_parents_65' },
            { key: 'parents75', copy: 'es_parents_75' },
          ],
        },
        {
          key: 'disabledFamily',
          copy: 'es_disabled_family',
          type: 'counts',
          rows: [
            { key: 'disabledChildren', copy: 'es_disabled_children' },
            { key: 'severeChildren', copy: 'es_severe_children' },
            { key: 'disabledParents', copy: 'es_disabled_parents' },
            { key: 'severeParents', copy: 'es_severe_parents' },
          ],
          when: hasFamily,
        },
        {
          key: 'halves',
          copy: 'es_halves',
          type: 'yes_no',
          initial: true,
          when: (a) => a.filing === 'single' && Number(a.children) > 0,
        },
        {
          key: 'mother',
          copy: 'es_mother',
          type: 'yes_no',
          initial: false,
          when: (a) => Number(a.under3) > 0,
        },
        { key: 'loyalGiver', copy: 'es_loyal_giver', type: 'yes_no', initial: false },
        {
          key: 'largeFamily',
          copy: 'es_large_family',
          type: 'choice',
          options: ['none', 'general', 'special'],
          initial: 'none',
        },
      ],
    },
  ],
  rules: (y, a) => {
    const joint = a.filing === 'joint';
    const employed = a.incomeTypes.includes('salary');
    const tax = { effect: 'tax' } as const;
    const regional = y.regions[a.region];
    const under3 = Math.min(a.under3, a.children);
    const severeChildren = Math.min(a.severeChildren, a.children);
    const disabledChildren = Math.min(a.disabledChildren, a.children - severeChildren);
    /** What one parent takes of the children, when both claim them. */
    const part = a.filing === 'single' && a.children > 0 && a.halves ? 0.5 : 1;
    // Both of a couple's ages and disabilities count on their joint return.
    const people = [
      { age: a.age, disability: a.disability },
      ...(joint ? [{ age: a.spouseAge, disability: a.spouseDisability }] : []),
    ];

    const social = statement('es_social', 'globe-shield', null, {
      both: joint,
      // A pension is taxed like pay, with no contributions to take from it.
      assumed: (c) =>
        sum(
          [a.pensioner ? 0 : c.income.salary, c.income.spouse].map((pay) => {
            const month = pay / 12;
            const { rate, ceiling, above } = y.social;
            const solidarity = throughBands(month, [[ceiling, 0], ...above]);
            return 12 * (rate * Math.min(month, ceiling) + solidarity);
          }),
        ),
      official: 'Cotizaciones a la Seguridad Social (0013)',
      law: 'Ley 35/2006 art. 19.2 a',
    });
    const job: TaxLine[] = employed
      ? [
          statement('es_union', 'certificate', null, {
            official: 'Cuotas satisfechas a sindicatos (0014)',
            law: 'Ley 35/2006 art. 19.2 d',
          }),
          statement('es_college', 'office-building', 500, {
            official: 'Cuotas a colegios profesionales (0015)',
            law: 'Ley 35/2006 art. 19.2 d',
          }),
          expense('es_legal', 'briefcase', 300, {
            official: 'Gastos de defensa jurídica (0016)',
            law: 'Ley 35/2006 art. 19.2 e',
            more: true,
          }),
        ]
      : [];
    const pay = (c: TaxContext) => c.income.salary + c.income.spouse;
    /** Pay less contributions and dues, before the flat costs. */
    const afterDues = (c: TaxContext) =>
      Math.max(0, pay(c) - sum([social, ...job].map((line) => c.value(line.key))));
    // Once on a joint return, whoever works.
    const flatCosts = (c: TaxContext) =>
      Math.min(
        afterDues(c),
        2_000 +
          Math.max(
            c.income.salary > 0 && !a.pensioner ? DISABLED_COSTS[a.disability] : 0,
            c.income.spouse > 0 ? DISABLED_COSTS[a.spouseDisability] : 0,
          ),
      );

    // Ceuta has five points more in 2026 (RDL 43/2026).
    const [hardRate, hardMost] =
      y.year === 2026 && a.region === 'ceuta' ? ([0.15, 3_000] as const) : y.hardCosts;
    const business = (c: TaxContext) => {
      const profit = c.businessNet - Math.min(hardMost, hardRate * Math.max(0, c.businessNet));
      const all = pay(c) + c.businessNet + c.rentalNet + c.income.other + c.claimed('es_savings');
      // A small extra on a very low income (art. 32.2).
      const low = all < 12_000 ? 1_620 - 0.405 * Math.max(0, all - 8_000) : 0;
      return profit > 0 ? Math.max(0, profit - Math.max(0, low)) : profit;
    };
    const lettingCut = { before: 0.6, since: 0.5, none: 0 }[a.letting];
    const rent = (c: TaxContext) => c.rentalNet - lettingCut * Math.max(0, c.rentalNet);
    const savings = (c: TaxContext) => c.claimed('es_savings');
    const beside = (c: TaxContext) =>
      Math.max(0, business(c)) + Math.max(0, rent(c)) + c.income.other + savings(c);
    /** Less for lower pay (art. 20), without much other income. */
    const workCut = (c: TaxContext) => {
      const amount = afterDues(c);
      if (amount === 0 || amount >= 19_747.5 || beside(c) > 6_500) return 0;
      const cut =
        amount <= 14_852
          ? 7_302
          : amount <= 17_673.52
            ? 7_302 - 1.75 * (amount - 14_852)
            : 2_364.34 - 1.14 * (amount - 17_673.52);
      return Math.min(Math.max(0, cut), amount - flatCosts(c));
    };
    /** The general base: everything but savings. */
    const general = (c: TaxContext) =>
      Math.max(
        0,
        afterDues(c) - flatCosts(c) - workCut(c) + business(c) + rent(c) + c.income.other,
      );
    const jointCut = joint ? 3_400 : a.filing === 'parent' ? 2_150 : 0;

    const netPay = (c: TaxContext) => Math.max(0, afterDues(c) - flatCosts(c));
    const earned = (c: TaxContext) => netPay(c) + Math.max(0, business(c));
    /** Three tenths of what each of a couple earned, within a limit of their own. */
    const pensionRoom = (c: TaxContext) => {
      const spouse = pay(c) > 0 ? (netPay(c) * c.income.spouse) / pay(c) : 0;
      return Math.min(1_500, 0.3 * (earned(c) - spouse)) + Math.min(1_500, 0.3 * spouse);
    };
    const reductions: TaxLine[] = [
      statement('es_pension', 'retirement', joint ? 3_000 : 1_500, {
        ...eachOf('person', people.length),
        capOf: pensionRoom,
        official: 'Aportaciones a planes de pensiones (0465)',
        law: 'Ley 35/2006 art. 51, 52',
      }),
      statement('es_company_plan', 'piggy-bank', joint ? 17_000 : 8_500, {
        ...eachOf('person', people.length),
        capOf: (c) => 0.3 * earned(c) - c.value('es_pension'),
        official: 'Planes de pensiones de empleo (0426, 0427)',
        law: 'Ley 35/2006 art. 52',
        more: true,
      }),
      statement('es_maintenance', 'money-transfer', null, {
        official: 'Pensiones compensatorias',
        law: 'Ley 35/2006 art. 55',
        more: true,
      }),
    ];
    /** Both bases after the reductions: what everything but savings is taxed on, and savings. */
    const bases = (c: TaxContext) => {
      const whole = general(c);
      const upkeep = c.value('es_maintenance');
      const plans = c.value('es_pension') + c.value('es_company_plan');
      const left = Math.max(0, Math.max(0, whole - jointCut) - plans);
      // Savings take what joint filing or maintenance has left over (art. 84.2, 50.2), not a plan.
      const over = Math.max(0, jointCut - whole) + Math.max(0, upkeep - left);
      return [Math.max(0, left - upkeep), Math.max(0, savings(c) - over)] as const;
    };
    const reduced = (c: TaxContext) => sum(bases(c));

    /** What everyone keeps: taxed at nothing, from the bottom of the scale. */
    const minimum = (m: Minimum) => {
      let children = 0;
      for (let child = 0; child < a.children; child += 1)
        children += m.children[Math.min(child, 3)] ?? 0;
      const [some, severe] = [m.disabled[0], m.disabled[1] + m.help];
      const disabled = { none: 0, some, help: some + m.help, severe };
      return (
        (a.age === 'under65' ? m.self : (m.selfFrom65 ?? m.self)) +
        sum(
          people.map(
            ({ age, disability }) =>
              (age === 'under65' ? 0 : m.from65) +
              (age === '75plus' ? m.from75 : 0) +
              disabled[disability],
          ),
        ) +
        part * (children + under3 * m.under3 + disabledChildren * some + severeChildren * severe) +
        (a.parents65 + a.parents75) * m.from65 +
        a.parents75 * m.from75 +
        a.disabledParents * some +
        a.severeParents * severe
      );
    };
    const ownMinimum = [
      minimum(STATE_MINIMUM),
      minimum(REGION_MINIMUM[a.region] ?? STATE_MINIMUM),
    ] as const;
    /** One half of the tax: a scale, less the scale on the minimum; the rest of it comes off savings. */
    const half = (c: TaxContext, scale: Bands, free: number) => {
      const [base, saved] = bases(c);
      const left = Math.max(0, free - base);
      return (
        cents(throughBands(base, scale)) -
        cents(throughBands(Math.min(free, base), scale)) +
        cents(throughBands(saved, SAVINGS)) -
        cents(throughBands(Math.min(left, saved), SAVINGS))
      );
    };
    const quotas = (c: TaxContext) =>
      [half(c, STATE, ownMinimum[0]), half(c, regional, ownMinimum[1])] as const;

    // Credits: off the State's half alone, or off both.
    const onlyState: TaxLine[] = [
      statement('es_rent', 'apartment', 11_630, {
        ...tax,
        rate: 0.1,
        capOf: (c) => {
          const base = general(c) + savings(c);
          return base > 33_007.2 ? 0 : 11_630 - 1.163 * Math.max(0, base - 23_007.2);
        },
        official: 'Alquiler de la vivienda habitual',
        law: 'Ley 35/2006 art. 68.6',
      }),
      ...(y.green
        ? [
            expense('es_insulation', 'home-insurance', 5_000, {
              ...tax,
              rate: 0.2,
              official: 'Obras de mejora de la eficiencia energética (1660)',
              law: 'Ley 35/2006 DA 50.1',
              more: true,
            }),
            expense('es_energy', 'air-conditioner', 7_500, {
              ...tax,
              rate: 0.4,
              official: 'Obras de mejora de la eficiencia energética (1668)',
              law: 'Ley 35/2006 DA 50.2',
              more: true,
            }),
          ]
        : []),
      expense('es_building', 'office-building', 5_000, {
        ...tax,
        rate: 0.6,
        official: 'Obras de rehabilitación energética de edificios (1677)',
        law: 'Ley 35/2006 DA 50.3',
        more: true,
      }),
      ...(y.green
        ? [
            expense('es_solar', 'solar-panel', 5_000, {
              ...tax,
              rate: 0.1,
              noCash: true,
              official: 'Autoconsumo de energía renovable',
              law: 'Ley 35/2006 DA 62.1',
              more: true,
            }),
            expense('es_solar_building', 'office-building', 5_000, {
              ...tax,
              rate: 0.2,
              noCash: true,
              official: 'Autoconsumo de energía renovable, edificios',
              law: 'Ley 35/2006 DA 62.2',
              more: true,
            }),
            expense('es_electric_car', 'electric-car', 20_000, {
              ...tax,
              rate: 0.15,
              official: 'Vehículos eléctricos (0607)',
              law: 'Ley 35/2006 DA 58',
              more: true,
            }),
            expense('es_charger', 'ev-charger', 4_000, {
              ...tax,
              rate: 0.15,
              noCash: true,
              official: 'Puntos de recarga (0608)',
              law: 'Ley 35/2006 DA 58',
              more: true,
            }),
          ]
        : []),
      statement('es_startup', 'stocks', 100_000, {
        ...tax,
        rate: 0.5,
        official: 'Inversión en empresas de nueva creación (0549)',
        law: 'Ley 35/2006 art. 68.1',
        more: true,
      }),
    ];
    const both: TaxLine[] = [
      statement('es_old_mortgage', 'house', 9_040, {
        ...tax,
        rate: 0.15,
        official: 'Inversión en vivienda habitual (0547, 0548)',
        law: 'Ley 35/2006 DT 18',
        more: true,
      }),
      donation('es_donations', null, {
        ...tax,
        capShare: 0.1,
        // More for as much to the same bodies in both years before (Ley 49/2002, 19).
        gives: (given) =>
          0.8 * Math.min(given, 250) + (a.loyalGiver ? 0.45 : 0.4) * Math.max(0, given - 250),
        official: 'Donativos, Ley 49/2002 (0723)',
        law: 'Ley 35/2006 art. 68.3',
      }),
      donation('es_party', 600, {
        ...tax,
        rate: 0.2,
        // One limit of a tenth with the donations.
        capOf: (c) => Math.max(0, 0.1 * reduced(c) - c.claimed('es_donations')),
        official: 'Cuotas de afiliación a partidos políticos (0725)',
        law: 'Ley 35/2006 art. 68.3 c',
        more: true,
      }),
    ];
    const ofRegion = statement('es_regional', 'community', null, {
      ...tax,
      official: 'Deducciones autonómicas',
      law: 'Ley 22/2009 art. 46',
    });
    const nursery = expense('es_nursery', 'childcare', under3 * 1_000, {
      ...eachOf('child', under3),
      ...tax,
      refundable: true,
      official: 'Gastos de custodia en guarderías (0613)',
      law: 'Ley 35/2006 art. 81.2',
    });

    const lowWage = (c: TaxContext) => {
      const [most, upTo] = y.lowWage;
      if (pay(c) === 0 || a.pensioner || beside(c) > 6_500) return 0;
      const [state, region] = quotas(c);
      // No more than the tax on the pay itself.
      const work = Math.max(0, afterDues(c) - flatCosts(c) - workCut(c));
      const share = work / Math.max(1, general(c) + savings(c));
      return Math.min(
        Math.min(1, share) * (state + region),
        Math.max(0, most - 0.2 * Math.max(0, pay(c) - upTo)),
      );
    };
    const maternity = a.mother ? 1_200 * under3 : 0;
    // Both for someone at work, or on a benefit or a pension (art. 81 bis), half each when
    // both parents claim them.
    const working = (c: TaxContext) => (pay(c) > 0 || c.claimed('business_income') > 0 ? 1 : 0);
    const large =
      part *
      {
        none: 0,
        // More for each child above the three or five the title takes.
        general: 1_200 + 600 * Math.max(0, a.children - 3),
        special: 2_400 + 600 * Math.max(0, a.children - 5),
      }[a.largeFamily];
    const carers =
      1_200 * (part * (disabledChildren + severeChildren) + a.disabledParents + a.severeParents);

    return {
      lines: [
        ...incomeLines(a.incomeTypes),
        ...(a.incomeTypes.includes('investment') ? [investment('es_savings', 'stocks')] : []),
        ...(employed || joint ? [social] : []),
        ...job,
        ...reductions,
        ...onlyState,
        ...both,
        ofRegion,
        ...(a.mother && under3 > 0 ? [nursery] : []),
        ...(employed || joint
          ? [
              auto('es_flat_costs', 'briefcase', 2_000, {
                autoOf: flatCosts,
                law: 'Ley 35/2006 art. 19.2 f',
              }),
              auto('es_work_cut', 'salary', 0, { autoOf: workCut, law: 'Ley 35/2006 art. 20' }),
            ]
          : []),
        ...(jointCut > 0
          ? [auto('es_joint', 'couple', jointCut, { law: 'Ley 35/2006 art. 84' })]
          : []),
        auto('es_minimum', 'taxes', 0, {
          ...tax,
          autoOf: (c) => {
            const [state, region] = quotas(c);
            return half(c, STATE, 0) + half(c, regional, 0) - state - region;
          },
          law: 'Ley 35/2006 art. 56-61',
        }),
        ...(employed || joint
          ? [
              auto('es_low_wage', 'savings-jar', 0, {
                ...tax,
                autoOf: lowWage,
                law: 'Ley 35/2006 DA 61',
              }),
            ]
          : []),
        ...(maternity > 0
          ? [
              auto('es_maternity', 'baby', maternity, {
                ...tax,
                refundable: true,
                law: 'Ley 35/2006 art. 81',
              }),
            ]
          : []),
        ...(large > 0
          ? [
              auto('es_large_family', 'family-group', large, {
                ...tax,
                autoOf: (c) => working(c) * large,
                refundable: true,
                law: 'Ley 35/2006 art. 81 bis',
              }),
            ]
          : []),
        ...(carers > 0
          ? [
              auto('es_disabled_family', 'hearing-aid', carers, {
                ...tax,
                autoOf: (c) => working(c) * carers,
                refundable: true,
                law: 'Ley 35/2006 art. 81 bis',
              }),
            ]
          : []),
      ],
      joint,
      base: reduced,
      compute: (c) => {
        const [state, region] = quotas(c);
        const value = (line: TaxLine) => c.value(line.key);
        // In Ceuta and Melilla 60% of the whole tax comes off too, half on each side.
        const africa = a.region === 'ceuta' || a.region === 'melilla' ? 0.6 * (state + region) : 0;
        const shared = (sum(both.map(value)) + africa) / 2;
        const left =
          Math.max(0, state - sum(onlyState.map(value)) - shared) +
          Math.max(0, region - value(ofRegion) - shared);
        const after = Math.max(0, left - lowWage(c));
        const back = maternity + working(c) * (large + carers) + value(nursery);
        return {
          chargeable: reduced(c),
          tax: state + region,
          credits: state + region - after + back,
          payable: after - back,
        };
      },
    };
  },
  filing: (y, a) => ({
    form: 'Modelo 100',
    url: 'https://sede.agenciatributaria.gob.es/Sede/Renta.html',
    keep: 4,
    schedule: a.incomeTypes.includes('business')
      ? [
          instalment(`${y.year}-04-20`, 1, 4),
          instalment(`${y.year}-07-20`, 2, 4),
          instalment(`${y.year}-10-20`, 3, 4),
          instalment(`${y.year + 1}-01-30`, 4, 4),
        ]
      : [],
  }),
});
