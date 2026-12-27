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
  lossOf,
  OTHER_INCOME_APART,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  throughBands,
} from '../../lib/standard';
import { REGION_CODES, REGION_NAMES, regionalTax } from './regions';

/** What changes between Italian tax years, in euro. */
interface ItalyFigures extends TaxYearFigures {
  /** Where the 33% band ends. */
  middle: number;
  /** What a gift to a party gives. */
  party: number;
  /** The last day of the Redditi return, for people with a VAT number. */
  redditi: string;
}

const Y2026: ItalyFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    'TUIR art. 11-16 (DPR 917/1986): https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.del.presidente.della.repubblica:1986-12-22;917',
    'Budget law 2026 (L. 199/2025): pension funds, renovation, the €440 cut above €200,000',
    'Regional rates 2026: https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/addregirpef/addregirpef.php?reg=01',
    'Calculation rules: Agenzia delle Entrate, Allegato C 730/2026; Circulars 4/E and 6/E of 2025',
  ],
  opens: '2027-04-30',
  due: '2027-09-30',
  ends: '2027-11-02',
  middle: 50_000,
  party: 0.26,
  redditi: '2027-11-02',
};

/** 2027 as in the budget bill the Chamber passed on 22 December 2026. */
const Y2027: ItalyFigures = {
  ...Y2026,
  year: 2027,
  status: 'proposed',
  sources: [
    ...Y2026.sources,
    'Budget bill 2027 (A.S. 2132): https://documenti.camera.it/leg19/dossier/pdf/ID0016fvol1.pdf',
  ],
  opens: '2028-05-02',
  due: '2028-10-02',
  ends: '2028-10-31',
  middle: 55_000,
  party: 0.19,
  redditi: '2028-10-31',
};

/** Cut, not rounded, to four decimals, as the official rules do. */
const q = (value: number) => Math.max(0, Math.floor(value * 10_000 + 1e-7) / 10_000);
const euro = (value: number) => Math.round(value + 1e-9);
const NOT_COUNTED = 129.11;

/** Credit for a tenant, up to 15,493.71 of income and up to twice that. */
const TENANT = { free: [300, 150], agreed: [495.8, 247.9], moved: [991.6, 495.8] } as const;
/** Articles and decrees by what they are in the code of 2027; the others keep their number. */
const NEW_ARTICLES: Partial<Record<string, string>> = {
  '15': '14',
  '16-bis': '17',
  'DL 63/2013 art. 16, c. 2': '360-quater',
  'DL 149/2013 art. 11': '15',
};

/** How a credit of the 19% kind is cut at high incomes. */
interface Expense {
  line: TaxLine;
  /** The share of the credit one year gives; a tenth for works on a home. */
  years?: number;
  /** Inside the cap on expenses above 75,000. */
  capped?: boolean;
  /** Shrinks from 120,000 to nothing at 240,000. */
  tapered?: boolean;
  /** Among those that lose 440 above 200,000. */
  trimmed?: boolean;
}

/** Italy (Agenzia delle Entrate): IRPEF with the regional and municipal surcharges. */
export const italy = defineCountry({
  code: 'IT',
  currency: 'EUR',
  terms: {
    authority: 'Agenzia delle Entrate',
    portal: 'Dichiarazione precompilata',
    login: 'SPID / CIE',
    document: 'Certificazione Unica',
    salary: 'Redditi di lavoro dipendente (punto 1)',
    withheld: 'Ritenute IRPEF',
  },
  copy: { otherIncomeInfo: OTHER_INCOME_APART },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        {
          key: 'region',
          copy: 'it_region',
          type: 'choice',
          options: REGION_CODES,
          names: REGION_NAMES,
          initial: 'lombardia',
        },
        {
          key: 'townRate',
          copy: 'it_town_rate',
          type: 'number',
          unit: 'percent',
          initial: 0.8,
          max: 1.2,
        },
        {
          key: 'townFree',
          copy: 'it_town_free',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 50_000,
        },
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'pensioner',
          copy: 'pension_as_pay',
          type: 'yes_no',
          initial: false,
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary'),
        },
        {
          key: 'bonusPaid',
          copy: 'it_bonus_paid',
          type: 'yes_no',
          initial: true,
          when: (a) =>
            Array.isArray(a.incomeTypes) &&
            a.incomeTypes.includes('salary') &&
            a.pensioner !== true,
        },
        {
          key: 'regime',
          copy: 'it_regime',
          type: 'choice',
          options: ['ordinary', 'trade', 'flat15', 'flat5'],
          initial: 'ordinary',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
        {
          key: 'coefficient',
          copy: 'it_coefficient',
          type: 'number',
          unit: 'percent',
          initial: 78,
          max: 86,
          when: (a) => a.regime === 'flat15' || a.regime === 'flat5',
        },
        {
          key: 'letting',
          copy: 'it_letting',
          type: 'choice',
          options: ['flat', 'agreed', 'ordinary'],
          initial: 'flat',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('rental'),
        },
        {
          key: 'tenant',
          copy: 'it_tenant',
          type: 'choice',
          options: ['none', 'free', 'agreed', 'moved', 'young'],
          initial: 'none',
        },
        {
          key: 'tenantRent',
          copy: 'it_tenant_rent',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 100_000,
          when: (a) => a.tenant === 'young',
        },
        {
          key: 'before2025',
          copy: 'it_before_2025',
          type: 'checks',
          options: ['mortgage', 'insurance', 'renovation'],
          initial: ['mortgage', 'insurance'],
        },
        {
          key: 'disabled',
          copy: 'disabled',
          type: 'yes_no',
          initial: false,
          // Only Veneto's surcharge looks at it.
          when: (a) => a.region === 'veneto',
        },
      ],
    },
    {
      key: 'family',
      questions: [
        { key: 'spouse', copy: 'it_spouse', type: 'yes_no', initial: false },
        {
          key: 'family',
          copy: 'it_family',
          type: 'counts',
          rows: [
            { key: 'minors', copy: 'child_under', params: { age: 18 } },
            { key: 'teens', copy: 'child_between', params: { from: 18, to: 20 } },
            { key: 'adults', copy: 'child_between', params: { from: 21, to: 29 } },
            { key: 'disabledChildren', copy: 'child_disabled' },
            { key: 'parents', copy: 'it_parents' },
          ],
        },
        {
          key: 'whole',
          copy: 'it_whole',
          type: 'yes_no',
          initial: false,
          when: (a) => Number(a.minors) + Number(a.teens) + Number(a.adults) > 0,
        },
      ],
    },
  ],
  rules: (y, a) => {
    const children = a.minors + a.teens + a.adults;
    const disabledChildren = Math.min(a.disabledChildren, children);
    const share = a.whole ? 1 : 0.5;
    const flatScheme = a.regime === 'flat15' || a.regime === 'flat5';
    /** At school, or young enough for a crèche, sport or music. */
    const pupils = a.minors + a.teens;
    const flatRent = a.letting !== 'ordinary';
    const tax = { effect: 'tax' } as const;

    const incomes = incomeLines(a.incomeTypes).filter(
      (line) =>
        // Rent is taxed on a set part, and the flat scheme on a set part of receipts.
        line.key !== 'rental_expense' && !(line.key === 'business_expense' && flatScheme),
    );
    const receipts = (c: TaxContext) => c.claimed('business_income');
    const rentReceived = (c: TaxContext) => c.claimed('rental_income');
    // As claimed: the line comes after some whose limits look at this income.
    const contributions = (c: TaxContext) => c.claimed('it_contributions');
    /** Profit of the flat-rate scheme (regime forfettario) less contributions, below zero too. */
    const flatNet = (c: TaxContext) =>
      flatScheme ? (receipts(c) * a.coefficient) / 100 - contributions(c) : 0;
    /** What of it is taxed, apart. */
    const flatProfit = (c: TaxContext) => Math.max(0, flatNet(c));
    const apart = (c: TaxContext) => flatProfit(c) + (flatRent ? rentReceived(c) : 0);
    /** Total income on the scale. */
    const total = (c: TaxContext) =>
      Math.max(
        0,
        c.income.salary +
          // A profession's loss comes off other income, a trader's does not (TUIR art. 8).
          (flatScheme ? 0 : a.regime === 'trade' ? Math.max(0, c.businessNet) : c.businessNet) +
          (flatRent ? 0 : 0.95 * rentReceived(c)) +
          c.income.other,
      );
    /** What every credit and threshold looks at, income taxed apart included. */
    const reference = (c: TaxContext) => euro(total(c) + apart(c));

    const off: TaxLine[] = [
      statement('it_pension_fund', 'retirement', 5_300, {
        official: 'Previdenza complementare (E27)',
        law: 'TUIR art. 10, D.Lgs. 252/2005 art. 8',
      }),
      statement('it_contributions', 'globe-shield', null, {
        official: 'Contributi previdenziali ed assistenziali (E21)',
        law: 'TUIR art. 10, c. 1 e',
      }),
      statement('it_domestic', 'house', 1_549.37, {
        official: 'Contributi per addetti ai servizi domestici (E23)',
        law: 'TUIR art. 10, c. 2',
      }),
      statement('it_alimony', 'money-transfer', null, {
        official: 'Assegno al coniuge (E22)',
        law: 'TUIR art. 10, c. 1 c',
        more: true,
      }),
      expense('it_disabled_care', 'hearing-aid', null, {
        official: 'Spese mediche e di assistenza per persone con disabilità (E25)',
        law: 'TUIR art. 10, c. 1 b',
        more: true,
      }),
      donation('it_church', 1_032.91, {
        official: 'Erogazioni a istituzioni religiose (E24)',
        law: 'TUIR art. 10, c. 1 i',
        more: true,
      }),
    ];
    const taxable = (c: TaxContext) =>
      Math.max(
        0,
        total(c) -
          sum(
            off
              // The flat scheme takes contributions off its own profit, and only the
              // rest off other income (L. 190/2014 art. 1, c. 64).
              .filter((line) => !(flatScheme && line.key === 'it_contributions'))
              .map((line) => c.value(line.key)),
          ) -
          Math.max(0, -flatNet(c)),
      );
    const scale: Bands = [
      [28_000, 0.23],
      [y.middle, 0.33],
      [Infinity, 0.43],
    ];
    const gross = (c: TaxContext) => throughBands(taxable(c), scale);

    // Credits for a family and for work, all by reference income.
    const spouseCredit = (c: TaxContext) => {
      const r = reference(c);
      if (r <= 15_000) return 800 - 110 * q(r / 15_000);
      if (r > 40_000) return 690 * q((80_000 - r) / 40_000);
      const more = [
        [35_200, 0],
        [35_100, 10],
        [35_000, 20],
        [34_700, 30],
        [29_200, 20],
        [29_000, 10],
      ] as const;
      return 690 + (more.find(([from]) => r > from)?.[1] ?? 0);
    };
    const adultCredits = (c: TaxContext) => {
      const top = 95_000 + 15_000 * Math.max(0, a.adults - 1);
      return a.adults * 950 * share * q((top - reference(c)) / top);
    };
    const parentCredits = (c: TaxContext) => a.parents * 750 * q((80_000 - reference(c)) / 80_000);
    const pay = (c: TaxContext) => c.income.salary > 0;
    const employee = (r: number) =>
      (r <= 15_000
        ? 1_955
        : r <= 28_000
          ? 1_910 + 1_190 * q((28_000 - r) / 13_000)
          : 1_910 * q((50_000 - r) / 22_000)) + (r > 25_000 && r <= 35_000 ? 65 : 0);
    const workCredit = (c: TaxContext) => {
      const r = reference(c);
      const pension = () =>
        (r <= 8_500
          ? 1_955
          : r <= 28_000
            ? 700 + 1_255 * q((28_000 - r) / 19_500)
            : 700 * q((50_000 - r) / 22_000)) + (r > 25_000 && r <= 29_000 ? 50 : 0);
      const freelance = () =>
        (r <= 5_500
          ? 1_265
          : r <= 28_000
            ? 500 + 765 * q((28_000 - r) / 22_500)
            : 500 * q((50_000 - r) / 22_000)) + (r > 11_000 && r <= 17_000 ? 50 : 0);
      if (pay(c)) return a.pensioner ? pension() : employee(r);
      return !flatScheme && c.businessNet > 0 ? freelance() : 0;
    };
    const wedgeCredit = (c: TaxContext) => {
      const r = reference(c);
      if (!pay(c) || a.pensioner || r <= 20_000) return 0;
      return r <= 32_000 ? 1_000 : Math.max(0, (1_000 * (40_000 - r)) / 8_000);
    };
    /**
     * What an employer adds to lower pay, or the return when it did not: the
     * trattamento integrativo, and the sum that cuts contributions. Paid out
     * beyond the tax.
     */
    const payBonus = (c: TaxContext) => {
      if (a.bonusPaid || a.pensioner || !pay(c)) return 0;
      const r = reference(c);
      const wage = c.income.salary;
      const relief = r > 20_000 ? 0 : wage <= 8_500 ? 0.071 : wage <= 15_000 ? 0.053 : 0.048;
      const enough = throughBands(wage, scale) > employee(wage) - (r <= 15_000 ? 75 : 0);
      const family = credits.filter(({ key }) => key !== 'it_wedge');
      const missing = sum(family.map((line) => c.value(line.key))) - gross(c);
      const added = !enough || r > 28_000 ? 0 : r <= 15_000 ? 1_200 : between(0, missing, 1_200);
      return relief * wage + added;
    };
    const credits: TaxLine[] = [
      auto('it_work', a.pensioner ? 'elderly' : 'briefcase', workCredit, {
        ...tax,
        law: 'TUIR art. 13',
      }),
      ...(a.incomeTypes.includes('salary') && !a.pensioner
        ? [
            auto('it_wedge', 'salary', wedgeCredit, {
              ...tax,
              law: 'L. 207/2024 art. 1, c. 6',
            }),
          ]
        : []),
      ...(a.spouse
        ? [auto('it_spouse', 'couple', spouseCredit, { ...tax, law: 'TUIR art. 12, c. 1 a' })]
        : []),
      ...(a.adults > 0
        ? [auto('it_children', 'children', adultCredits, { ...tax, law: 'TUIR art. 12, c. 1 c' })]
        : []),
      ...(a.parents > 0
        ? [auto('it_parents', 'elderly', parentCredits, { ...tax, law: 'TUIR art. 12, c. 1 d' })]
        : []),
    ];

    // Expenses that give a credit, and how each is limited at high incomes.
    const nineteen = { ...tax, rate: 0.19 } as const;
    /** Nearly all of the 19% kind: cash does not count (L. 160/2019). */
    const paid = { ...nineteen, noCash: true } as const;
    const old = a.before2025;
    const everyday = { capped: true, tapered: true, trimmed: true } as const;
    const expenses: Expense[] = [
      {
        line: expense('it_medical', 'medical-bag', null, {
          ...nineteen,
          floor: NOT_COUNTED,
          official: 'Spese sanitarie (E1)',
          law: 'TUIR art. 15, c. 1 c',
        }),
      },
      {
        line: statement('it_mortgage', 'house', 4_000, {
          ...nineteen,
          official: 'Interessi per mutui, abitazione principale (E7)',
          law: 'TUIR art. 15, c. 1 b',
        }),
        trimmed: true,
        // Loans and policies from before 2025 stay outside (TUIR art. 16-ter).
        capped: !old.includes('mortgage'),
      },
      {
        line: expense('it_renovation', 'hammer', 96_000, {
          ...tax,
          rate: 0.05,
          official: 'Recupero del patrimonio edilizio (E41)',
          law: 'TUIR art. 16-bis',
        }),
        years: 10,
        capped: !old.includes('renovation'),
      },
      {
        line: expense('it_renovation_other', 'apartment', 96_000, {
          ...tax,
          // Half for any home when it was paid before 2025.
          rate: a.before2025.includes('renovation') ? 0.05 : 0.036,
          official: 'Recupero del patrimonio edilizio (E41)',
          law: 'TUIR art. 16-bis',
          more: true,
        }),
        years: 10,
        capped: !old.includes('renovation'),
      },
      {
        line: expense('it_furniture', 'sofa', 5_000, {
          ...tax,
          rate: 0.05,
          official: 'Bonus mobili (E57)',
          law: 'DL 63/2013 art. 16, c. 2',
        }),
        years: 10,
        capped: !old.includes('renovation'),
      },
      {
        // The limit is that of the year of purchase, 16,000 at most.
        line: expense('it_furniture_old', 'sofa', 16_000, {
          ...tax,
          rate: 0.05,
          official: 'Bonus mobili (E57)',
          law: 'DL 63/2013 art. 16, c. 2',
          more: true,
        }),
        years: 10,
      },
      ...(pupils > 0
        ? [
            {
              line: expense('it_school', 'school', 1_000 * pupils, {
                ...eachOf('child', pupils),
                ...paid,
                official: 'Spese per istruzione diverse da quelle universitarie (cod. 12)',
                law: 'TUIR art. 15, c. 1 e-bis',
              }),
              ...everyday,
            },
            {
              line: expense('it_sport', 'dumbbell', 210 * pupils, {
                ...eachOf('child', pupils),
                ...paid,
                official: 'Attività sportive praticate dai ragazzi (cod. 16)',
                law: 'TUIR art. 15, c. 1 i-quinquies',
              }),
              ...everyday,
            },
            {
              line: expense('it_music', 'online-course', 1_000 * pupils, {
                ...paid,
                ...eachOf('child', pupils),
                capOf: (c) => (reference(c) > 36_000 ? 0 : 1_000 * pupils),
                official: 'Studio e pratica della musica (cod. 45)',
                law: 'TUIR art. 15, c. 1 e-quater',
                more: true,
              }),
              ...everyday,
            },
          ]
        : []),
      ...(a.minors > 0
        ? [
            {
              line: expense('it_creche', 'childcare', 632 * a.minors, {
                ...eachOf('child', a.minors),
                ...paid,
                official: 'Rette per asili nido (cod. 33)',
                law: 'L. 266/2005 art. 1, c. 335',
              }),
              capped: true,
              trimmed: true,
            },
          ]
        : []),
      {
        line: expense('it_agent', 'keys', 1_000, {
          ...paid,
          official: 'Compensi per intermediazione immobiliare (cod. 17)',
          law: 'TUIR art. 15, c. 1 b-bis',
          more: true,
        }),
        ...everyday,
      },
      {
        line: expense('it_funeral', 'heart', 1_550, {
          ...paid,
          official: 'Spese funebri (cod. 14)',
          law: 'TUIR art. 15, c. 1 d',
          more: true,
        }),
        ...everyday,
      },
      {
        line: expense('it_aids', 'hearing-aid', null, {
          ...nineteen,
          official: 'Spese sanitarie per persone con disabilità (E3)',
          law: 'TUIR art. 15, c. 1 c',
          more: true,
        }),
      },
      {
        line: expense('it_university', 'university', null, {
          ...paid,
          official: 'Spese per istruzione universitaria (cod. 13)',
          law: 'TUIR art. 15, c. 1 e',
        }),
        ...everyday,
      },
      {
        line: statement('it_student_rent', 'apartment', 2_633, {
          ...paid,
          official: 'Canoni di locazione di studenti universitari (cod. 18)',
          law: 'TUIR art. 15, c. 1 i-sexies',
        }),
        ...everyday,
      },
      {
        line: expense('it_transport', 'bus', 250, {
          ...paid,
          official: 'Abbonamenti al trasporto pubblico (cod. 40)',
          law: 'TUIR art. 15, c. 1 i-decies',
        }),
        ...everyday,
      },
      {
        line: statement('it_insurance', 'shield', 530, {
          ...paid,
          official: `Assicurazioni sulla vita e contro gli infortuni (cod. ${old.includes('insurance') ? 36 : 51})`,
          law: 'TUIR art. 15, c. 1 f',
        }),
        tapered: true,
        trimmed: true,
        capped: !old.includes('insurance'),
      },
      {
        line: expense('it_vet', 'veterinarian', 550 - NOT_COUNTED, {
          ...paid,
          floor: NOT_COUNTED,
          official: 'Spese veterinarie (cod. 29)',
          law: 'TUIR art. 15, c. 1 c-bis',
        }),
        ...everyday,
      },
      {
        line: expense('it_carer', 'community', 2_100, {
          ...paid,
          capOf: (c) => (reference(c) > 40_000 ? 0 : 2_100),
          official: 'Spese per addetti all’assistenza personale (cod. 15)',
          law: 'TUIR art. 15, c. 1 i-septies',
        }),
      },
      {
        line: donation('it_donations', 30_000, {
          ...tax,
          rate: 0.3,
          official: 'Erogazioni liberali a enti del Terzo settore (cod. 71)',
          law: 'D.Lgs. 117/2017 art. 83',
        }),
        capped: true,
      },
      {
        line: donation('it_volunteers', 30_000, {
          ...tax,
          rate: 0.35,
          // One limit for charities and volunteer bodies together.
          capOf: (c) => 30_000 - Math.min(30_000, c.claimed('it_donations')),
          capWith: 'it_donations',
          official: 'Erogazioni liberali a organizzazioni di volontariato (cod. 76)',
          law: 'D.Lgs. 117/2017 art. 83',
          more: true,
        }),
        capped: true,
      },
      {
        line: donation('it_aid', 30_000, {
          ...tax,
          rate: 0.26,
          official: 'Erogazioni liberali per calamità e iniziative umanitarie (cod. 61)',
          law: 'TUIR art. 15, c. 1.1',
          more: true,
        }),
        capped: true,
        tapered: true,
      },
      {
        line: donation('it_party', 30_000, {
          ...tax,
          rate: y.party,
          // From 30 euro on.
          gives: (counted) => (counted < 30 ? 0 : counted * y.party),
          official: 'Erogazioni liberali ai partiti politici (cod. 62)',
          law: 'DL 149/2013 art. 11',
          more: true,
        }),
        capped: true,
        trimmed: true,
      },
    ];
    /** All expense credits, after the limits for high incomes. */
    const expenseCredits = (c: TaxContext) => {
      const r = reference(c);
      const taper = between(0, (240_000 - r) / 120_000, 1);
      const items = expenses.map(({ line, years = 1, ...flags }) => {
        const rate = (line.rate ?? 1) * years;
        return {
          ...flags,
          spent: c.value(line.key) / rate,
          /** What a euro gives in the end. */
          worth: rate * (flags.tapered ? taper : 1),
        };
      });
      const factor = disabledChildren > 0 ? 1 : ([0.5, 0.7, 0.85][children] ?? 1);
      const room = r > 75_000 ? (r <= 100_000 ? 14_000 : 8_000) * factor : Infinity;
      /** All credits, with the limit filled in this order. */
      const filled = (order: (item: (typeof items)[number]) => number) => {
        let left = room;
        let trimmed = 0;
        let rest = 0;
        for (const item of [...items].sort((one, two) => order(two) - order(one))) {
          const counted = item.capped ? Math.min(item.spent, left) : item.spent;
          if (item.capped) left -= counted;
          if (item.trimmed) trimmed += counted * item.worth;
          else rest += counted * item.worth;
        }
        return rest + Math.max(0, trimmed - (r > 200_000 ? 440 : 0));
      };
      // The person chooses what fills it: the best ones, or first those the 440 spares.
      return Math.max(
        filled((item) => item.worth),
        filled((item) => item.worth - (item.trimmed ? 1 : 0)),
      );
    };
    const tenant = (c: TaxContext) => {
      const r = reference(c);
      const low = r <= 15_493.71;
      if (r > 30_987.41 || a.tenant === 'none') return 0;
      // A fifth of the rent, within bounds.
      if (a.tenant === 'young') return low ? between(991.6, 0.2 * a.tenantRent, 2_000) : 0;
      // The one for moving is for employees alone.
      const kind = a.tenant === 'moved' && (!pay(c) || a.pensioner) ? 'free' : a.tenant;
      const [most, less] = TENANT[kind];
      return low ? most : less;
    };
    /** The new code of 2027 (D.Lgs. 117/2026) numbers what this return cites afresh. */
    const cited = (law: string) => {
      if (y.year < 2027) return law;
      const [, article] = /^TUIR art\. ([\d]+(?:-bis)?)/.exec(law) ?? [];
      const now = article ? (NEW_ARTICLES[article] ?? article) : NEW_ARTICLES[law];
      return now ? `TUIR 2026 art. ${now}` : law;
    };

    const lines: TaxLine[] = [
      ...incomes,
      ...expenses.map(({ line }) => line),
      ...off,
      ...credits,
      ...(a.tenant === 'none'
        ? []
        : [
            auto('it_tenant', 'keys', tenant, {
              ...tax,
              refundable: true,
              law: 'TUIR art. 16',
            }),
          ]),
      ...(a.bonusPaid || a.pensioner
        ? []
        : [
            auto('it_pay_bonus', 'bonus', payBonus, {
              ...tax,
              refundable: true,
              law: 'DL 3/2020 art. 1; L. 207/2024 art. 1, c. 4',
            }),
          ]),
    ];
    return {
      lines: lines.map((line) => (line.law ? { ...line, law: cited(line.law) } : line)),
      compute: (c) => {
        const due = gross(c);
        const given = sum(credits.map((line) => c.value(line.key)));
        // The tenant's credit comes before the expenses, and only its rest is paid out.
        const room = Math.max(0, due - given);
        const rented = Math.min(tenant(c), room);
        const net = euro(Math.max(0, room - rented - expenseCredits(c)));
        const paidOut = euro(tenant(c) - rented) + euro(payBonus(c));
        const surcharged = net > 10;
        const region = surcharged
          ? euro(
              regionalTax(
                a.region,
                { taxable: taxable(c), total: total(c), apart: apart(c) },
                { children, minors: a.minors, disabledChildren, disabled: a.disabled, share },
              ),
            )
          : 0;
        const town =
          surcharged && taxable(c) > a.townFree ? euro((taxable(c) * a.townRate) / 100) : 0;
        const flatRate = a.regime === 'flat5' ? 0.05 : 0.15;
        const extras = [
          { key: 'it_region', amount: region },
          { key: 'it_town', amount: town },
          { key: 'business_tax', amount: euro(flatRate * flatProfit(c)) },
          {
            key: 'rental_tax',
            amount: flatRent ? euro((a.letting === 'agreed' ? 0.1 : 0.21) * rentReceived(c)) : 0,
          },
        ];
        const settled = net - paidOut;
        return {
          apart: (flatScheme ? receipts(c) : 0) + (flatRent ? rentReceived(c) : 0),
          // A trader's; a professional's comes off other income (TUIR art. 8).
          waits: a.regime === 'trade' ? lossOf(c.businessNet) : 0,
          chargeable: taxable(c),
          tax: euro(due),
          credits: euro(due) - settled,
          extras,
          payable: settled + sum(extras.map(({ amount }) => amount)),
        };
      },
    };
  },
  filing: (y, a) => {
    const business = a.incomeTypes.includes('business');
    const other = a.incomeTypes.some((type) => type !== 'salary');
    // An employer or INPS settles a 730; without either there is the bank form (F24).
    const settled = !business && a.incomeTypes.includes('salary');
    return {
      form: business ? 'Redditi PF' : 'Modello 730',
      url: 'https://www.agenziaentrate.gov.it',
      due: business ? y.redditi : undefined,
      payBy: `${y.year + 1}-06-30`,
      // To the end of the fifth year after the one the return is filed in.
      keep: 6,
      guide: settled
        ? [
            'sign_in',
            'open',
            'check_pay',
            ...(other ? ['add_income'] : []),
            'claims',
            'submit',
            'it_payroll',
            'keep',
          ]
        : undefined,
      schedule: !settled
        ? [instalment(`${y.year}-06-30`, 1, 2), instalment(`${y.year}-11-30`, 2, 2)]
        : [],
    };
  },
});
