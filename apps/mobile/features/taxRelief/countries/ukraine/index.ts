import type { TaxAnswers } from '../../lib/questions';
import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  defineCountry,
  donation,
  eachOf,
  expense,
  incomeLines,
  incomeQuestion,
  instalment,
  investment,
  lossOf,
  RESIDENT,
  statement,
  sum,
  type TaxYearFigures,
  workday,
} from '../../lib/standard';

/** What changes between Ukrainian tax years, in hryvnia. */
interface UkraineFigures extends TaxYearFigures {
  /** Life insurance and pension payments that count, a month (art. 169.4.1). */
  month: number;
  /** The minimum wage on 1 January, which the limit on rent is thirty times. */
  wage: number;
  /** What someone able to work needs to live on 1 January, by law: group 1's tax is a share of it. */
  subsistence: number;
  /** Rent was taxed at 18% before this day; null once 5% holds all year. */
  rentCut: string | null;
}

const CODE = 'https://zakon.rada.gov.ua/laws/show/2755-17';
const Y2026: UkraineFigures = {
  year: 2026,
  status: 'enacted',
  sources: [
    `Tax Code (articles on each line), edition of 28 November 2026: ${CODE}`,
    'Budget Law for 2026: https://zakon.rada.gov.ua/laws/show/4695-20',
    'The method gives the refund on the tax service’s sample return',
  ],
  opens: '2027-01-01',
  due: '2027-12-31',
  month: 4_660,
  wage: 8_647,
  subsistence: 3_328,
  rentCut: '2026-10-23',
};

const Y2027: UkraineFigures = {
  ...Y2026,
  year: 2027,
  sources: [
    `Tax Code: ${CODE}`,
    'Rent at 5% all year: https://zakon.rada.gov.ua/laws/show/4903-20',
    'Budget Law for 2027 (minimum wage 9,546, subsistence 3,691)',
  ],
  opens: '2028-01-01',
  due: '2028-12-31',
  month: 5_170,
  wage: 9_546,
  subsistence: 3_691,
  rentCut: null,
};

const PIT = 0.18;
const LEVY = 0.05;
/** On military pay (section XX, subsection 10, 16-1, 1.3). */
const SERVICE_LEVY = 0.015;
const cents = (amount: number) => Math.round(amount * 100 + 1e-6) / 100;

/**
 * The single tax by group: the turnover it is for, in minimum wages (art.
 * 291.4). Above that the tax is 15% (art. 293.4).
 */
const SINGLE_TAX = { group1: 167, group2: 834, group3: 1_167, group3vat: 1_167 } as const;
type Group = keyof typeof SINGLE_TAX;
const groupOf = (trade: string): Group | null => (trade in SINGLE_TAX ? (trade as Group) : null);

/** The rebate is for pay from an employer alone, not for a service or a business. */
const hasJob = (a: TaxAnswers) =>
  Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary') && a.work === 'job';

/** Rent, and a business taxed on its profit, go on a return by themselves. */
const hasReturn = (a: TaxAnswers) =>
  Array.isArray(a.incomeTypes) &&
  (a.incomeTypes.includes('rental') ||
    (a.incomeTypes.includes('business') && groupOf(String(a.trade)) === null));

/** Ukraine (ДПС): the tax rebate (податкова знижка) on pay, and other income by return. */
export const ukraine = defineCountry({
  code: 'UA',
  currency: 'UAH',
  terms: {
    authority: 'ДПС',
    portal: 'Електронний кабінет',
    login: 'КЕП',
    document: 'довідка про доходи',
    salary: 'Нарахований дохід',
    withheld: 'ПДФО + військовий збір',
  },
  copy: { otherIncomeInfo: 'tax_country.ua_income_abroad' },
  years: [Y2026, Y2027],
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'trade',
          copy: 'ua_trade',
          type: 'choice',
          options: ['group3', 'group3vat', 'group2', 'group1', 'general', 'professional'],
          initial: 'group3',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
        {
          key: 'work',
          copy: 'ua_work',
          type: 'choice',
          options: ['job', 'military', 'police'],
          initial: 'job',
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary'),
        },
        {
          key: 'abroad',
          copy: 'ua_abroad',
          type: 'yes_no',
          initial: false,
          // It asks for a return, which rent and a business taxed on profit do already.
          when: (a) => !hasReturn(a),
        },
        {
          key: 'displaced',
          copy: 'ua_displaced',
          type: 'yes_no',
          initial: false,
          when: hasJob,
        },
        {
          key: 'family',
          copy: 'ua_family',
          type: 'counts',
          rows: [{ key: 'insured', copy: 'ua_insured' }],
          when: hasJob,
        },
      ],
    },
  ],
  rules: (y, a) => {
    const group = groupOf(a.trade);
    /** Taxed on profit through the return, not by the single tax. */
    const onProfit = group === null;
    /** The single tax with its levy: a share of the turnover, or the most a council may ask a month. */
    const singleTax = (turnover: number) => {
      if (!group) return 0;
      const top = SINGLE_TAX[group] * y.wage;
      const over = Math.max(0, turnover - top);
      if (group === 'group1') return 12 * (0.1 * y.subsistence + 0.1 * y.wage) + 0.15 * over;
      if (group === 'group2') return 12 * (0.2 * y.wage + 0.1 * y.wage) + 0.15 * over;
      return (group === 'group3' ? 0.06 : 0.04) * (turnover - over) + 0.16 * over;
    };
    const letting = a.incomeTypes.includes('rental');
    const benefit = statement('ua_benefit', 'family-group', null, {
      official: 'Податкова соціальна пільга (ПСП)',
      law: 'ПКУ ст. 169',
      more: true,
    });
    /** Pay taxed at 18%: what the rebate works against. */
    const pay = (c: TaxContext) => Math.max(0, c.income.salary - c.value('ua_benefit'));
    const profit = (c: TaxContext) => (onProfit ? Math.max(0, c.businessNet) : 0);
    const rentNow = (c: TaxContext) => c.claimed('ua_rent');
    const rentBefore = (c: TaxContext) => (y.rentCut ? c.claimed('ua_rent_before') : 0);
    /** All taxable income of the year, before the social benefit, which limits donations. */
    const all = (c: TaxContext) =>
      c.income.salary + profit(c) + rentNow(c) + rentBefore(c) + c.income.other;

    const claims: TaxLine[] = [
      expense('ua_education', 'school', null, {
        official: 'Витрати на навчання (Ф3, рядок 3)',
        law: 'ПКУ ст. 166.3.3',
      }),
      statement('ua_mortgage', 'house', null, {
        official: 'Проценти за іпотечним кредитом (Ф3, рядок 1)',
        law: 'ПКУ ст. 166.3.1, 175',
      }),
      statement('ua_life', 'shield', 12 * y.month, {
        official: 'Страхування життя та пенсійні внески (Ф3, рядок 5)',
        law: 'ПКУ ст. 166.3.5',
      }),
      ...(a.insured > 0
        ? [
            statement('ua_life_family', 'family-group', 6 * y.month * a.insured, {
              ...eachOf('person', a.insured),
              official: 'Страхування життя та пенсійні внески (Ф3, рядок 5)',
              law: 'ПКУ ст. 166.3.5',
            }),
          ]
        : []),
      ...(a.displaced
        ? [
            statement('ua_rent_home', 'apartment', 30 * y.wage, {
              official: 'Оренда житла (Ф3, рядок 9)',
              law: 'ПКУ ст. 166.3.9',
            }),
          ]
        : []),
      statement('ua_housing', 'keys', null, {
        official: 'Доступне житло (Ф3, рядок 8)',
        law: 'ПКУ ст. 166.3.8',
        more: true,
      }),
      expense('ua_fertility', 'baby', null, {
        capOf: (c) => pay(c) / 3,
        official: 'Допоміжні репродуктивні технології (Ф3, рядок 6)',
        law: 'ПКУ ст. 166.3.6',
        more: true,
      }),
      expense('ua_adoption', 'teddy-bear', null, {
        official: 'Усиновлення (Ф3, рядок 6)',
        law: 'ПКУ ст. 166.3.6',
        more: true,
      }),
      expense('ua_vehicle', 'car', null, {
        official: 'Переобладнання транспортного засобу (Ф3, рядок 7)',
        law: 'ПКУ ст. 166.3.7',
        more: true,
      }),
      donation('ua_donations', null, {
        capShare: 0.04,
        official: 'Благодійні внески (Ф3, рядок 2)',
        law: 'ПКУ ст. 166.3.2',
      }),
    ];
    const rebate = hasJob(a) ? claims : [];

    return {
      lines: [
        ...incomeLines(a.incomeTypes).filter(
          ({ kind }) =>
            kind !== 'rental_income' &&
            kind !== 'rental_expense' &&
            !(kind === 'business_expense' && !onProfit),
        ),
        ...(letting
          ? [
              investment('ua_rent', 'keys', 'rental'),
              ...(y.rentCut ? [investment('ua_rent_before', 'keys', 'rental')] : []),
            ]
          : []),
        ...(hasJob(a) ? [benefit] : []),
        ...rebate,
      ],
      base: all,
      compute: (c) => {
        const taxed = pay(c);
        const used = Math.min(taxed, sum(rebate.map((line) => c.value(line.key))));
        const before = cents(PIT * taxed);
        const after = cents(PIT * (taxed - used));
        const others = PIT * (profit(c) + rentBefore(c) + c.income.other) + 0.05 * rentNow(c);
        const levy =
          (a.work === 'military' ? SERVICE_LEVY : LEVY) * c.income.salary +
          LEVY * (profit(c) + rentBefore(c) + rentNow(c) + c.income.other);
        const single =
          a.incomeTypes.includes('business') && c.total > 0
            ? singleTax(c.claimed('business_income'))
            : 0;
        const extras = [
          { key: 'ua_other_income', amount: cents(others) },
          { key: 'ua_levy', amount: cents(levy) },
          { key: 'business_tax', amount: cents(single) },
        ];
        return {
          apart:
            (onProfit ? profit(c) : c.claimed('business_income')) +
            rentNow(c) +
            rentBefore(c) +
            c.income.other,
          waits: lossOf(c.businessNet),
          chargeable: taxed - used,
          tax: before,
          credits: before - after,
          extras,
          payable: after + sum(extras.map(({ amount }) => amount)),
        };
      },
    };
  },
  filing: (y, a) => {
    // Rent and a business taxed on profit have to be declared before 1 May (art.
    // 49.18.4); the rebate can wait. A sole trader on the general system pays
    // before the 20th after a quarter and settles within ten days of the return
    // (art. 177.5.1, 57.1), everyone else before 1 August (art. 179.7).
    const business = a.incomeTypes.includes('business');
    const general = business && a.trade === 'general';
    const must = hasReturn(a) || a.abroad;
    // The single tax has a return of its own: 40 days after each quarter, or in
    // groups 1 and 2 60 days after the year (art. 49.18, 296). Those two pay by
    // the 20th of each month, before a weekend rather than after it.
    const group = business ? groupOf(a.trade) : null;
    const fixed = group === 'group1' || group === 'group2';
    const single = workday(
      new Date(Date.UTC(y.year + 1, 0, fixed ? 60 : 40)).toISOString().slice(0, 10),
    );
    const singleOnly = group !== null && a.incomeTypes.length === 1 && !a.abroad;
    const pays = general
      ? [`${y.year}-04-19`, `${y.year}-07-19`, `${y.year}-10-19`]
      : fixed
        ? Array.from({ length: 12 }, (_, month) =>
            workday(`${y.year}-${String(month + 1).padStart(2, '0')}-20`, -1),
          )
        : group
          ? [`${y.year}-05-20`, `${y.year}-08-19`, `${y.year}-11-19`, `${y.year + 1}-02-19`]
          : [];
    const steps = singleOnly
      ? ['sign_in', 'open', 'add_income', 'submit', ...(fixed ? [] : ['pay'])]
      : must
        ? [
            'sign_in',
            'open',
            ...(a.incomeTypes.includes('salary') ? ['check_pay'] : []),
            'add_income',
            'claims',
            'submit',
            'pay',
          ]
        : // For the rebate alone there is nothing to pay.
          ['sign_in', 'open', 'check_pay', 'claims', 'submit', 'refund'];
    return {
      form: singleOnly
        ? 'Декларація платника єдиного податку'
        : 'Декларація про майновий стан і доходи',
      url: 'https://cabinet.tax.gov.ua',
      due: singleOnly ? single : must ? workday(`${y.year + 1}-04-30`) : undefined,
      payBy: workday(`${y.year + 1}-${singleOnly ? '02-19' : general ? '05-10' : '07-31'}`),
      keep: 3,
      guide: [
        ...(group && !fixed ? ['ua_single_quarterly'] : []),
        ...(fixed && !singleOnly ? ['ua_single_yearly'] : []),
        ...steps,
        'keep',
      ],
      params: { single },
      schedule: pays.map((date, index) => instalment(date, index + 1, pays.length)),
    };
  },
});
