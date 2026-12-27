import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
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
  throughBands,
} from '../../lib/standard';
import { UK_YEARS } from './figures';

/** The part of a scale that `amount` meets when it sits on top of `from`. */
const onTop = (from: number, amount: number, bands: Bands) =>
  throughBands(from + amount, bands) - throughBands(from, bands);

/** Every band but the first moved up, by pension and Gift Aid payments. */
const extended = (bands: Bands, by: number): Bands =>
  bands.map(([upTo, rate], index) => [index === 0 ? upTo : upTo + by, rate]);

/**
 * National Insurance on profits: 6% between the limits, less of it where a
 * job's own 8% already used up the year's most, and 2% above.
 */
function class4(profits: number, salary: number): number {
  const [lower, upper] = [12_570, 50_270];
  const main = Math.max(0, Math.min(profits, upper) - lower);
  const left = Math.max(
    0,
    upper - lower - (0.08 / 0.06) * between(0, salary - lower, upper - lower),
  );
  const full = Math.min(main, left);
  return 0.06 * full + 0.02 * (main - full + Math.max(0, profits - upper));
}

/** United Kingdom (HMRC): Self Assessment, from 6 April to 5 April. */
export const uk = defineCountry({
  code: 'GB',
  currency: 'GBP',
  paysOnMonday: false,
  terms: {
    authority: 'HMRC',
    portal: 'GOV.UK Self Assessment',
    login: 'Government Gateway',
    document: 'P60',
    salary: 'Pay for tax year',
    withheld: 'PAYE',
  },
  copy: { otherIncomeInfo: 'tax_country.gb_other_income' },
  years: UK_YEARS,
  period: (year) => ({ start: `${year}-04-06`, end: `${year + 1}-04-05` }),
  yearLabel: (year) => `${year}/${String(year + 1).slice(2)}`,
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        { key: 'scotland', copy: 'gb_scotland', type: 'yes_no', initial: false },
        incomeQuestion(['salary', 'business', 'rental', 'investment']),
        {
          key: 'marriage',
          copy: 'gb_marriage',
          type: 'choice',
          options: ['none', 'get', 'give'],
          initial: 'none',
        },
        { key: 'blind', copy: 'gb_blind', type: 'yes_no', initial: false },
        {
          key: 'pensioner',
          copy: 'gb_pensioner',
          type: 'yes_no',
          initial: false,
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'childBenefit',
          copy: 'gb_child_benefit',
          type: 'counts',
          rows: [{ key: 'children', copy: 'gb_children' }],
        },
        {
          key: 'higherEarner',
          copy: 'gb_higher_earner',
          type: 'yes_no',
          initial: true,
          when: (a) => Number(a.children) > 0,
        },
      ],
    },
  ],
  rules: (y, a) => {
    const jobs: TaxLine[] = a.incomeTypes.includes('salary')
      ? [
          expense('gb_subscriptions', 'certificate', null, {
            official: 'Professional fees and subscriptions (SA102)',
            law: 'ITEPA 2003 s. 343',
          }),
          statement('gb_uniform', 'work-bag', null, {
            official: 'Fixed deductions for expenses (SA102)',
            law: 'ITEPA 2003 s. 367',
          }),
          statement('gb_mileage', 'car', null, {
            per: { amount: y.mile, unit: 'mile' },
            official: 'Business travel and subsistence (SA102)',
            law: 'ITEPA 2003 s. 230',
          }),
          expense('gb_travel', 'train', null, {
            official: 'Business travel and other expenses (SA102)',
            law: 'ITEPA 2003 s. 336',
          }),
          ...(y.workFromHome
            ? [
                statement('gb_home_working', 'laptop', y.workFromHome, {
                  official: 'Other expenses (SA102)',
                  law: 'ITEPA 2003 s. 336',
                }),
              ]
            : []),
        ]
      : [];
    /** Pay and profits: pension payments count up to these. */
    const trading = (c: TaxContext) => {
      const received = c.claimed('business_income');
      // An allowance stands in for expenses when it takes off more.
      const costs = Math.max(c.claimed('business_expense'), Math.min(y.tradingAllowance, received));
      return Math.max(0, received - costs);
    };
    const jobCosts = (c: TaxContext) => sum(jobs.map((line) => c.value(line.key)));
    const earnings = (c: TaxContext) => Math.max(0, c.income.salary - jobCosts(c)) + trading(c);
    const pension = statement('gb_pension', 'retirement', null, {
      rule: 'gb_pension',
      capOf: (c) => 0.8 * Math.max(3_600, earnings(c)),
      gives: (paid) => paid * 1.25,
      // Box 1 takes the payment with the basic rate added; Gift Aid's takes what was given.
      grossed: true,
      official: 'Payments to pension schemes, relief at source (SA100)',
      law: 'Finance Act 2004 s. 192',
    });
    const untouched = statement('gb_pension_gross', 'piggy-bank', null, {
      capOf: (c) => Math.max(0, earnings(c) - c.value('gb_pension')),
      official: 'Payments to pension schemes, no relief given (SA100)',
      law: 'Finance Act 2004 s. 193(4), 194',
      more: true,
    });
    const giftAid = donation('gb_gift_aid', null, {
      rule: 'gb_gift_aid',
      gives: (given) => given * 1.25,
      official: 'Gift Aid payments (SA100)',
      law: 'ITA 2007 s. 414',
    });
    const shares = donation('gb_shares', null, {
      official: 'Shares, securities or land gifted to charity (SA100)',
      law: 'ITA 2007 s. 431',
      more: true,
    });
    const finance = a.incomeTypes.includes('rental')
      ? [
          statement('gb_finance', 'personal-loan', null, {
            effect: 'tax',
            rate: y.property[0],
            official: 'Residential property finance costs (SA105)',
            law: 'ITTOIA 2005 s. 274AA',
          }),
        ]
      : [];
    const schemes: TaxLine[] = [
      statement('gb_eis', 'stocks', 1_000_000, {
        effect: 'tax',
        rate: 0.3,
        official: 'Enterprise Investment Scheme (SA101)',
        law: 'ITA 2007 s. 158',
        more: true,
      }),
      statement('gb_seis', 'investment-chart', 200_000, {
        effect: 'tax',
        rate: 0.5,
        official: 'Seed Enterprise Investment Scheme (SA101)',
        law: 'ITA 2007 s. 257AB',
        more: true,
      }),
      statement('gb_vct', 'bonds', 200_000, {
        effect: 'tax',
        rate: y.vct,
        official: 'Venture Capital Trust shares (SA101)',
        law: 'ITA 2007 s. 263',
        more: true,
      }),
    ];

    /**
     * The whole return. A landlord takes off real costs, with relief for loan
     * interest beside them, or the property allowance and neither.
     */
    const settle = (c: TaxContext, flatRent: boolean) => {
      const received = c.claimed('rental_income');
      const property = flatRent
        ? Math.max(0, received - y.propertyAllowance)
        : Math.max(0, c.rentalNet);
      const loanCosts = flatRent ? 0 : c.claimed('gb_finance');

      const other = earnings(c) + c.income.other;
      const interest = c.claimed('gb_interest');
      const dividends = c.claimed('gb_dividends');
      const income = other + property + interest + dividends;
      // A trading loss may come off the year's other income, up to a limit.
      const loss = Math.min(lossOf(c.businessNet), Math.max(50_000, income / 4));
      const reliefs = c.value('gb_pension_gross') + c.value('gb_shares') + loss;
      const extension = c.value('gb_pension') + c.value('gb_gift_aid');
      const adjusted = Math.max(0, income - reliefs - extension);
      const personal = between(
        0,
        Math.ceil(y.personal - Math.max(0, adjusted - y.taperFrom) / 2),
        y.personal,
      );
      const allowance =
        Math.max(0, personal - (a.marriage === 'give' ? 1_260 : 0)) + (a.blind ? y.blind : 0);

      const basic = y.basicBand + extension;
      const higher = y.higherLimit + extension;
      const taxable = Math.max(0, income - reliefs - allowance);
      const free = taxable > higher ? 0 : taxable > basic ? 500 : 1_000;

      // Reliefs and allowances come off pay first, then rent, interest and dividends.
      let left = reliefs + allowance;
      const take = (amount: number, keep = 0) => {
        const used = Math.min(Math.max(0, amount - keep), left);
        left -= used;
        return amount - used;
      };
      const o = take(other);
      const p = take(property);
      const saved = take(interest, 5_000 + free);
      const d = take(dividends);
      const s = take(saved);

      const three = (rates: readonly [number, number, number]): Bands => [
        [basic, rates[0]],
        [higher, rates[1]],
        [Infinity, rates[2]],
      ];
      const pay = a.scotland ? extended(y.scotland, extension) : three(y.rates);
      const rent = a.scotland ? extended(y.scotlandProperty, extension) : three(y.property);
      const startingRate = Math.min(s, Math.max(0, 5_000 - o - p));
      const untaxed = Math.min(s, startingRate + free);
      const tax =
        onTop(0, o, pay) +
        onTop(o, p, rent) +
        onTop(o + p + untaxed, s - untaxed, three(y.savings)) +
        onTop(o + p + s + Math.min(500, d), Math.max(0, d - 500), three(y.dividends));

      // For someone taxed at the basic rate, or in Scotland up to the intermediate one.
      const [intermediate] = y.scotland[2] ?? [0];
      // Scotland's limit is for pay and rent: interest and dividends have the UK's.
      const lowly = taxable <= basic && (!a.scotland || o + p <= intermediate + extension);
      const marriage = a.marriage === 'get' && lowly ? 252 : 0;
      const reductions =
        marriage +
        y.property[0] *
          Math.max(
            0,
            Math.min(loanCosts, property, income - reliefs - interest - dividends - allowance),
          ) +
        sum(schemes.map((line) => c.value(line.key)));
      const credits = Math.min(tax, reductions);
      const due = tax - credits;

      const benefit =
        a.children > 0 && a.higherEarner
          ? floorTo(
              (y.childBenefit.first + (a.children - 1) * y.childBenefit.other) *
                y.childBenefit.weeks,
            )
          : 0;
      const charge = floorTo((benefit * between(0, floorTo((adjusted - 60_000) / 200), 100)) / 100);
      // Tax the charity reclaims has to have been paid.
      const owed = Math.max(0, 0.2 * c.value('gb_gift_aid') - due);
      const extras = [
        { key: 'gb_class4', amount: a.pensioner ? 0 : class4(trading(c), c.income.salary) },
        { key: 'gb_child_benefit', amount: charge },
        { key: 'gb_gift_aid', amount: owed },
      ];
      return {
        personal,
        marriage,
        waits: lossOf(c.businessNet) - loss + lossOf(c.rentalNet),
        chargeable: o + p + s + d,
        tax,
        credits,
        extras,
        payable: due + sum(extras.map(({ amount }) => amount)),
      };
    };
    const best = (c: TaxContext) => {
      const real = settle(c, false);
      if (!a.incomeTypes.includes('rental')) return real;
      const flat = settle(c, true);
      return flat.payable < real.payable ? flat : real;
    };

    return {
      lines: [
        ...incomeLines(a.incomeTypes),
        ...(a.incomeTypes.includes('investment')
          ? [investment('gb_interest', 'bank'), investment('gb_dividends', 'stocks')]
          : []),
        ...jobs,
        pension,
        untouched,
        ...finance,
        ...schemes,
        giftAid,
        shares,
        auto('gb_personal', 'taxes', y.personal, {
          autoOf: (c) => best(c).personal,
          law: 'ITA 2007 s. 35',
        }),
        ...(a.marriage === 'get'
          ? [
              auto('gb_marriage', 'couple', 252, {
                effect: 'tax',
                autoOf: (c) => best(c).marriage,
                law: 'ITA 2007 s. 55B',
              }),
            ]
          : []),
        ...(a.blind ? [auto('gb_blind', 'eye-care', y.blind, { law: 'ITA 2007 s. 38' })] : []),
      ],
      compute: best,
    };
  },
  filing: (y, a) => {
    const lets = a.incomeTypes.some((type) => type === 'business' || type === 'rental');
    const other = a.incomeTypes.some((type) => type !== 'salary');
    /** Turnover and rents above which updates go in every quarter (Making Tax Digital). */
    const digital = lets ? ({ 2026: '£50,000', 2027: '£30,000' }[y.year] ?? null) : null;
    return {
      form: 'Self Assessment (SA100)',
      url: 'https://www.gov.uk/log-in-file-self-assessment-tax-return',
      keep: lets ? 6 : 2,
      guide: [
        ...(other ? [] : ['gb_no_return']),
        'sign_in',
        'open',
        ...(digital ? ['gb_digital'] : []),
        ...(a.incomeTypes.includes('salary') ? ['check_pay'] : []),
        ...(other ? ['add_income'] : []),
        'claims',
        'submit',
        'pay',
        'keep',
      ],
      params: { limit: digital ?? '' },
      schedule: other
        ? [
            instalment(`${y.year + 1}-01-31`, 1, 2),
            instalment(`${y.year + 1}-07-31`, 2, 2),
            {
              date: `${y.year + 1}-10-05`,
              copy: { key: 'tax_country.gb_register' },
              pays: false,
            },
          ]
        : [],
    };
  },
});
