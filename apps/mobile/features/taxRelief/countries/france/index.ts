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

/** What changes between French income years, in euro. */
interface FranceFigures extends TaxYearFigures {
  scale: Bands;
  /** The most a half share of the family quotient saves; a lone parent's first; "case L". */
  share: { half: number; parent: number; alone: number; disabled: number; widowed: number };
  /** Rebate for a low tax: alone, as a couple. */
  rebate: readonly [number, number];
  /** Taken off pay, and off pensions, instead of real costs. */
  pay: { least: number; most: number };
  /**
   * `most` for retirement pensions, or `spared` for a household that owed next
   * to nothing the year before (2026 only); `usual` for maintenance received.
   */
  pensions: { least: number; most: number; spared?: number; usual: number };
  dependant: number;
  /** From 65, or disabled: the allowance in full, then half, up to these incomes. */
  elder: readonly (readonly [upTo: number, amount: number])[];
  /** The range a retirement plan's ceiling falls in. */
  plan: readonly [number, number];
}

const LEGIFRANCE = 'https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006069577';
/** The finance law for 2027, adopted on 18 December 2026 and still before the Constitutional Council. */
const Y2026: FranceFigures = {
  year: 2026,
  status: 'proposed',
  sources: [
    'Finance law for 2027, art. 2, 3, 7: https://www.assemblee-nationale.fr/dyn/17/textes/l17t0413_texte-adopte-provisoire.pdf',
    'Method, brochure pratique 2026 p. 319-378: https://www.impots.gouv.fr/www2/fichiers/documentation/brochure/ir_2026/pdf_integral/Brochure-IR-2026.pdf',
    `Code général des impôts: ${LEGIFRANCE}`,
    'The method matches all 3,672 figures of the official table for 2025 income',
  ],
  opens: '2027-04-08',
  due: '2027-05-20',
  ends: '2027-06-03',
  scale: [
    [11_855, 0],
    [30_230, 0.11],
    [86_438, 0.3],
    [185_919, 0.41],
    [Infinity, 0.45],
  ],
  share: { half: 1_847, parent: 4_356, alone: 1_103, disabled: 1_841, widowed: 2_055 },
  rebate: [915, 1_513],
  pay: { least: 520, most: 14_875 },
  pensions: { least: 464, most: 1_000, spared: 4_439, usual: 4_537 },
  dependant: 7_006,
  elder: [
    [18_060, 2_885],
    [29_060, 1_443],
  ],
  plan: [4_710, 37_680],
};

/** 2027 income: its scale comes with the next finance law. */
const Y2027: FranceFigures = {
  ...Y2026,
  year: 2027,
  opens: '2028-04-06',
  due: '2028-05-18',
  ends: '2028-06-01',
  pensions: { least: 464, most: 1_000, usual: 4_537 },
  plan: [4_806, 38_448],
};

/** The taxed part of a small business's receipts, by its trade; real books count as they are. */
const MICRO = { goods: 0.29, services: 0.5, professions: 0.66, books: null };
const LETTING = { bare: 0.7, furnished: 0.5, books: null, furnishedBooks: null };
const OVERSEAS = { mainland: [0, 0], islands: [0.3, 2_450], guyane: [0.4, 4_050] } as const;

/** France (DGFiP): one household's return, with the family quotient. */
export const france = defineCountry({
  code: 'FR',
  currency: 'EUR',
  terms: {
    authority: 'DGFiP',
    portal: 'impots.gouv.fr',
    login: 'FranceConnect',
    document: 'bulletin de paie de décembre',
    salary: 'Cumul annuel net imposable',
    withheld: 'Prélèvement à la source',
  },
  copy: { otherIncomeInfo: 'tax_country.fr_other_income' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        {
          key: 'status',
          copy: 'fr_status',
          type: 'choice',
          options: ['single', 'couple', 'widowed'],
          initial: 'single',
        },
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'trade',
          copy: 'fr_trade',
          type: 'choice',
          options: ['goods', 'services', 'professions', 'books'],
          initial: 'services',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
        {
          key: 'maintenance',
          copy: 'fr_maintenance_received',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 1_000_000,
        },
        { key: 'firstHire', copy: 'fr_first_hire', type: 'yes_no', initial: false },
        {
          key: 'letting',
          copy: 'fr_letting',
          type: 'choice',
          options: ['bare', 'furnished', 'books', 'furnishedBooks'],
          initial: 'bare',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('rental'),
        },
        {
          key: 'home',
          copy: 'fr_home',
          type: 'choice',
          options: ['mainland', 'islands', 'guyane'],
          names: { islands: 'Guadeloupe, Martinique, La Réunion', guyane: 'Guyane, Mayotte' },
          initial: 'mainland',
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'family',
          copy: 'fr_family',
          type: 'counts',
          rows: [
            { key: 'children', copy: 'fr_children' },
            { key: 'shared', copy: 'fr_shared' },
            {
              key: 'under6',
              copy: 'fr_under_6',
              when: (a) => Number(a.children) + Number(a.shared) > 0,
            },
            { key: 'disabled', copy: 'fr_disabled' },
            { key: 'elders', copy: 'fr_elders', max: 2 },
            { key: 'adults', copy: 'fr_adults' },
          ],
        },
        {
          key: 'lowTax',
          copy: 'fr_low_tax',
          type: 'yes_no',
          initial: false,
          years: [2026],
        },
        {
          key: 'loneParent',
          copy: 'fr_lone_parent',
          type: 'yes_no',
          initial: false,
          // A widowed parent keeps a couple's shares instead.
          when: (a) => a.status === 'single' && Number(a.children) + Number(a.shared) > 0,
        },
        {
          key: 'raisedAlone',
          copy: 'fr_raised_alone',
          type: 'yes_no',
          initial: false,
          when: (a) => a.status !== 'couple' && Number(a.children) + Number(a.shared) === 0,
        },
      ],
    },
    {
      key: 'more',
      questions: [
        {
          key: 'planCeiling',
          copy: 'fr_plan_ceiling',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 400_000,
        },
      ],
    },
  ],
  rules: (y, a) => {
    const couple = a.status === 'couple';
    const employed = a.incomeTypes.includes('salary');
    const tax = { effect: 'tax' } as const;
    const dependants = a.children + a.shared;
    const widowed = a.status === 'widowed' && dependants > 0;
    const elders = Math.min(a.elders, couple ? 2 : 1);
    const under6 = Math.min(a.under6, dependants);

    // Income, person by person, after what comes off it by itself.
    const flat = (pay: number) =>
      Math.min(pay, Math.max(y.pay.least, Math.min(y.pay.most, Math.round(pay * 0.1))));
    /** The low limit is for retirement pensions alone, not for maintenance received. */
    const pensionTen = (c: TaxContext) => {
      const upkeep = Math.min(a.maintenance, c.income.other);
      const tenth =
        Math.min(
          (a.lowTax && y.pensions.spared) || y.pensions.most,
          0.1 * (c.income.other - upkeep),
        ) + Math.min(y.pensions.usual, 0.1 * upkeep);
      return Math.min(c.income.other, Math.max(y.pensions.least, Math.round(tenth)));
    };
    const trading = (c: TaxContext) => {
      const share = MICRO[a.trade];
      const received = c.claimed('business_income');
      // On its books, a loss comes off the household's other income.
      return share === null
        ? c.businessNet
        : received - Math.max(received * (1 - share), Math.min(305, received));
    };
    const letting = (c: TaxContext) => {
      const share = LETTING[a.letting];
      // A loss on rent does too, up to 10,700, but not on a furnished one (CGI 156, I-1° ter).
      return share === null
        ? Math.max(a.letting === 'furnishedBooks' ? 0 : -10_700, c.rentalNet)
        : share * c.claimed('rental_income');
    };

    /** A tenth of what one person earned, with more for a business on its books. */
    const planFor = (pay: number, profit: number) =>
      between(y.plan[0], 0.1 * (pay - flat(pay) + profit), y.plan[1]) +
      (a.trade === 'books' ? 0.15 * between(0, profit - 10 * y.plan[0], 70 * y.plan[0]) : 0);
    const plan = statement('fr_plan', 'retirement', null, {
      // A couple may share both their ceilings.
      capOf: (c) =>
        a.planCeiling ||
        planFor(c.income.salary, Math.max(0, trading(c))) +
          (couple ? planFor(c.income.spouse, 0) : 0),
      official: 'Plan d’épargne retraite, 6NS (2042)',
      law: 'CGI art. 163 quatervicies',
    });
    const income: TaxLine[] = [
      plan,
      statement('fr_maintenance', 'family-group', null, {
        official: 'Pensions alimentaires, 6GU (2042)',
        law: 'CGI art. 156 II-2°',
        more: true,
      }),
      ...(a.adults > 0
        ? [
            statement('fr_adult_child', 'couple', y.dependant * a.adults, {
              ...eachOf('child', a.adults),
              official: 'Pensions à des enfants majeurs, 6EL (2042)',
              law: 'CGI art. 156 II-2°',
            }),
          ]
        : []),
    ];
    const realCosts: TaxLine[] = employed
      ? [
          expense('fr_real_costs', 'car', null, {
            rule: 'fr_real_costs',
            // With the union dues, which are one of them: so box 1AK takes them.
            gives: (_, c) => (payCosts(c).real ? payCosts(c).off : 0),
            grossed: true,
            official: 'Frais réels, 1AK (2042)',
            law: 'CGI art. 83, 3°',
          }),
        ]
      : [];
    if (couple) {
      realCosts.push(
        expense('fr_spouse_costs', 'car', null, {
          rule: 'fr_real_costs',
          gives: (costs, c) => (costs > flat(c.income.spouse) ? costs : 0),
          official: 'Frais réels, 1BK (2042)',
          law: 'CGI art. 83, 3°',
          more: true,
        }),
      );
    }

    const earned = (c: TaxContext) =>
      c.income.salary + c.income.spouse + trading(c) + letting(c) + c.income.other - pensionTen(c);
    /** The ten percent off the spouse's pay, or real costs when they are more. */
    const spouseCosts = (c: TaxContext) =>
      Math.max(flat(c.income.spouse), Math.min(c.income.spouse, c.claimed('fr_spouse_costs')));
    /** Taxable income, with the ten percent or with real costs off pay. */
    const taxable = (c: TaxContext, costs: number) => {
      const net = Math.max(
        0,
        earned(c) - spouseCosts(c) - costs - sum(income.map((line) => c.value(line.key))),
      );
      const elder = y.elder.find(([upTo]) => net <= upTo)?.[1] ?? 0;
      return { net, elder: Math.min(net, elder * elders) };
    };

    const n0 = couple ? 2 : 1;
    /** Family shares: a half for each of the first two children, then a whole one. */
    const shares = () => {
      let parts = 0;
      for (let child = 0; child < a.children; child += 1) parts += child < 2 ? 0.5 : 1;
      for (let child = a.children; child < dependants; child += 1) parts += child < 2 ? 0.25 : 0.5;
      const lone = a.loneParent ? (a.children > 0 ? 0.5 : Math.min(0.5, 0.25 * a.shared)) : 0;
      return {
        children: parts,
        lone,
        // A widowed parent has a couple's two shares, the second under the same ceiling.
        second: widowed ? 1 : 0,
        disabled: 0.5 * a.disabled,
        alone: a.raisedAlone ? 0.5 : 0,
      };
    };
    /** Tax before and after the family quotient, whose saving has a ceiling. */
    const quotient = (income_: number) => {
      const { children, lone, second, disabled, alone } = shares();
      const parts = n0 + children + lone + second + disabled + (disabled > 0 ? 0 : alone);
      const on = (n: number) => n * throughBands(income_ / n, y.scale);
      const { half, parent, alone: caseL, disabled: extra, widowed: bereaved } = y.share;
      // A lone parent's own half comes with the first child's under one higher ceiling.
      const firstShares = lone + (a.children > 0 ? 0.5 : Math.min(0.5, 0.25 * a.shared));
      const ceiling =
        lone > 0
          ? parent * firstShares + (children + lone - firstShares + disabled) * 2 * half
          : alone > 0 && disabled === 0
            ? caseL
            : (children + second + disabled) * 2 * half;
      const plain = on(n0);
      const free = on(parts);
      const held = plain - ceiling;
      if (free >= held) return { plain: Math.round(plain), due: Math.round(free) };
      const more = (disabled > 0 ? extra * a.disabled : 0) + (widowed ? bereaved : 0);
      return { plain: Math.round(plain), due: Math.round(held - Math.min(more, held - free)) };
    };
    const rebate = (due: number) =>
      Math.min(due, Math.max(0, Math.round(y.rebate[couple ? 1 : 0] - 0.4525 * due)));
    const overseas = (due: number) => {
      const [rate, most] = OVERSEAS[a.home];
      return due - Math.min(most, Math.round(rate * due));
    };
    /** Dues count up to 1% of the member's own pay or pension. */
    const dues = (c: TaxContext) =>
      0.01 * (c.income.salary + c.income.spouse + Math.max(0, c.income.other - a.maintenance));
    const careCap = couple ? 20_000 : 10_000;
    const partyCap = couple ? 15_000 : 7_500;
    const shareCap = couple ? 100_000 : 50_000;
    /** What the claims that come off the tax save at an income: gifts stop at a fifth of it. */
    const spared = (c: TaxContext, taxed: number) => {
      const aid = c.claimed('fr_gifts_aid');
      const others = c.claimed('fr_gifts') + Math.min(partyCap, c.claimed('fr_party'));
      return (
        0.75 * Math.min(aid, 2_000) +
        0.66 * Math.min(0.2 * taxed, Math.max(0, aid - 2_000) + others) +
        0.25 * Math.min(careCap, c.claimed('fr_care_home')) +
        0.18 * Math.min(shareCap, c.claimed('fr_sme'))
      );
    };
    /**
     * What comes off the user's pay: a tenth, or the costs typed when they save
     * more. Union dues are one of those costs, and give no credit then. Reads
     * only what was claimed, so every line finds the same answer.
     */
    const payCosts = (c: TaxContext) => {
      const costOf = (costs: number, credit: number) => {
        const { net, elder } = taxable(c, costs);
        const due = overseas(quotient(net - elder).due);
        return Math.max(0, due - rebate(due) - spared(c, net - elder)) - credit;
      };
      const paid = c.claimed('fr_union');
      const typed = c.claimed('fr_real_costs');
      const tenth = flat(c.income.salary);
      const all = Math.min(c.income.salary, typed + paid);
      const credit = 0.66 * Math.min(paid, dues(c));
      const real = typed > 0 && costOf(all, 0) < costOf(tenth, credit);
      return { off: real ? all : tenth, real };
    };
    const settled = (c: TaxContext) => taxable(c, payCosts(c).off);
    const chargeable = (c: TaxContext) => settled(c).net - settled(c).elder;

    const homeCap =
      a.disabled > 0
        ? 20_000
        : // 3,000 more in the first year someone hires help themselves.
          Math.min(15_000, 12_000 + 1_500 * (a.children + elders) + 750 * a.shared) +
          (a.firstHire ? 3_000 : 0);
    // Shared custody halves the limit of a child.
    const cared = Math.min(under6, a.children) + 0.5 * Math.max(0, under6 - a.children);
    const paidBack: TaxLine[] = [
      expense('fr_home_help', 'house', homeCap, {
        ...tax,
        rate: 0.5,
        refundable: true,
        official: 'Emploi à domicile, 7DB (2042 RICI)',
        law: 'CGI art. 199 sexdecies',
      }),
      ...(under6 > 0
        ? [
            expense('fr_childcare', 'childcare', 3_500 * cared, {
              ...eachOf('child', under6),
              ...tax,
              rate: 0.5,
              refundable: true,
              official: 'Frais de garde des enfants, 7GA (2042 RICI)',
              law: 'CGI art. 200 quater B',
            }),
          ]
        : []),
    ];
    const union = statement('fr_union', 'certificate', null, {
      ...tax,
      rate: 0.66,
      refundable: true,
      capOf: dues,
      gives: (paid, c) => (payCosts(c).real ? 0 : 0.66 * paid),
      official: 'Cotisations syndicales, 7AC (2042 RICI)',
      law: 'CGI art. 199 quater C',
      more: !employed,
    });
    const sme = statement('fr_sme', 'stocks', shareCap, {
      ...tax,
      rate: 0.18,
      official: 'Souscription au capital de PME, 7CI (2042 RICI)',
      law: 'CGI art. 199 terdecies-0 A',
      more: true,
    });
    /** All gifts share a fifth of taxable income, but for the first 2,000 to aid charities. */
    const giftRoom = (c: TaxContext) => 0.2 * chargeable(c);
    const giftsLeft = (c: TaxContext) =>
      Math.max(0, giftRoom(c) - Math.max(0, c.claimed('fr_gifts_aid') - 2_000));
    const reductions: TaxLine[] = [
      donation('fr_gifts_aid', null, {
        ...tax,
        capOf: (c) => 2_000 + giftRoom(c),
        rate: 0.75,
        // Above 2,000 a year, like any other gift.
        gives: (given) => 0.75 * Math.min(given, 2_000) + 0.66 * Math.max(0, given - 2_000),
        official: 'Dons aux organismes d’aide aux personnes en difficulté, 7UD (2042 RICI)',
        law: 'CGI art. 200, 1 ter',
      }),
      donation('fr_gifts', null, {
        ...tax,
        rate: 0.66,
        capShare: 0.2,
        capOf: giftsLeft,
        official: 'Dons à des organismes d’intérêt général, 7UF (2042 RICI)',
        law: 'CGI art. 200',
      }),
      donation('fr_party', partyCap, {
        ...tax,
        rate: 0.66,
        capOf: (c) => Math.max(0, giftsLeft(c) - c.claimed('fr_gifts')),
        official: 'Dons et cotisations aux partis politiques, 7UH (2042 RICI)',
        law: 'CGI art. 200, 3',
        more: true,
      }),
      expense('fr_care_home', 'elderly', careCap, {
        ...tax,
        rate: 0.25,
        official: 'Dépenses liées à la dépendance, 7CD (2042 RICI)',
        law: 'CGI art. 199 quindecies',
        more: true,
      }),
    ];

    return {
      lines: [
        // A set part of the receipts is taxed, whatever was spent, but for real books.
        ...incomeLines(a.incomeTypes)
          .filter(
            ({ key }) =>
              !(key === 'business_expense' && a.trade !== 'books') &&
              !(key === 'rental_expense' && LETTING[a.letting] !== null),
          )
          .map((line) =>
            line.key === 'rental_expense' && a.letting === 'books'
              ? { ...line, copyKey: 'fr_rental_expense' }
              : line,
          ),
        // Before the real costs, which are weighed against the ten percent on what these leave.
        ...income,
        ...realCosts,
        ...paidBack,
        union,
        sme,
        ...reductions,
        ...(employed || couple
          ? [
              auto('fr_ten', 'briefcase', 0, {
                // Not beside real costs, each of a couple by themselves.
                autoOf: (c) =>
                  (payCosts(c).real ? 0 : flat(c.income.salary)) +
                  (c.value('fr_spouse_costs') > 0 ? 0 : flat(c.income.spouse)),
                law: 'CGI art. 83, 3°',
              }),
            ]
          : []),
        auto('fr_pension_ten', 'retirement', 0, {
          autoOf: pensionTen,
          law: 'CGI art. 158, 5 a',
        }),
        ...(elders > 0
          ? [
              auto('fr_elder', 'elderly', 0, {
                autoOf: (c) => settled(c).elder,
                law: 'CGI art. 157 bis',
              }),
            ]
          : []),
        ...(dependants + a.disabled > 0 || a.raisedAlone
          ? [
              auto('fr_family', 'family-group', 0, {
                ...tax,
                autoOf: (c) => {
                  const { plain, due } = quotient(chargeable(c));
                  return plain - due;
                },
                law: 'CGI art. 194, 197',
              }),
            ]
          : []),
        auto('fr_rebate', 'savings-jar', 0, {
          ...tax,
          autoOf: (c) => rebate(overseas(quotient(chargeable(c)).due)),
          law: 'CGI art. 197, I-4',
        }),
      ],
      joint: couple,
      base: chargeable,
      compute: (c) => {
        const levies = Math.round(
          Math.max(0, letting(c)) * (a.letting === 'bare' || a.letting === 'books' ? 0.172 : 0.186),
        );
        const income_ = chargeable(c);
        const due = overseas(quotient(income_).due);
        const after = due - rebate(due);
        const off = Math.round(sum(reductions.map((line) => c.value(line.key))));
        // Home help, childcare and shares together save 10,000 at most.
        const help = Math.round(sum(paidBack.map((line) => c.value(line.key))));
        const helped = Math.min(10_000, help);
        const invested = Math.min(10_000 - helped, Math.round(c.value('fr_sme')));
        const reduced = Math.max(0, after - off - invested);
        const highFrom = couple ? 500_000 : 250_000;
        const reference = income_ + c.value('fr_plan');
        const high = Math.round(
          0.03 * between(0, reference - highFrom, highFrom) +
            0.04 * Math.max(0, reference - 2 * highFrom),
        );
        const credited = helped + Math.round(c.value('fr_union'));
        let payable = reduced + high - credited;
        // Not collected: under 61 before credits, or 12 after them. Under 8 is not paid out.
        if (reduced + high < 61) payable = Math.min(0, payable);
        if (payable > -8 && payable < 12) payable = 0;
        const extras = [
          { key: 'fr_high_income', amount: high },
          { key: 'social', amount: levies },
        ];
        return {
          waits: LETTING[a.letting] === null ? letting(c) - c.rentalNet : 0,
          chargeable: income_,
          tax: due,
          credits: due + high - payable,
          extras,
          payable: payable + levies,
        };
      },
    };
  },
  filing: (y, a) => ({
    form: `Déclaration de revenus (${[
      '2042',
      ...(a.incomeTypes.includes('business') || a.letting.startsWith('furnished')
        ? ['2042 C PRO']
        : []),
      ...(a.letting === 'books' ? ['2044'] : []),
    ].join(', ')})`,
    url: 'https://www.impots.gouv.fr',
    payBy: 'bill',
    keep: 3,
    // Acomptes leave the bank account by the month, by the quarter only on request.
    schedule: a.incomeTypes.some((type) => type !== 'salary')
      ? Array.from({ length: 12 }, (_, month) =>
          instalment(`${y.year}-${String(month + 1).padStart(2, '0')}-15`, month + 1, 12),
        )
      : [],
  }),
});
