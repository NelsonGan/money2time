import type { TaxLine } from '../../lib/rules';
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
const extended = (bands: Bands, by: number, first = false): Bands =>
  bands.map(([upTo, rate], index) => [index === 0 && !first ? upTo : upTo + by, rate]);

/** United Kingdom (HMRC): Self Assessment, from 6 April to 5 April. */
export const uk = defineCountry({
  code: 'GB',
  currency: 'GBP',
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
    const law = (section: string) => section;
    const jobs: TaxLine[] = a.incomeTypes.includes('salary')
      ? [
          expense('gb_subscriptions', 'certificate', null, {
            official: 'Professional fees and subscriptions (SA102)',
            law: law('ITEPA 2003 s. 343'),
          }),
          statement('gb_uniform', 'work-bag', null, {
            official: 'Fixed deductions for expenses (SA102)',
            law: law('ITEPA 2003 s. 367'),
          }),
          statement('gb_mileage', 'car', null, {
            per: { amount: y.mile, unit: 'mile' },
            official: 'Business travel and subsistence (SA102)',
            law: law('ITEPA 2003 s. 230'),
          }),
          expense('gb_travel', 'train', null, {
            official: 'Business travel and other expenses (SA102)',
            law: law('ITEPA 2003 s. 336'),
          }),
          ...(y.workFromHome
            ? [
                statement('gb_home_working', 'laptop', y.workFromHome, {
                  official: 'Other expenses (SA102)',
                  law: law('ITEPA 2003 s. 336'),
                }),
              ]
            : []),
        ]
      : [];
    const pension = statement('gb_pension', 'retirement', null, {
      rule: 'gb_pension',
      gives: (paid) => paid * 1.25,
      official: 'Payments to pension schemes, relief at source (SA100)',
      law: law('Finance Act 2004 s. 192'),
    });
    const untouched = statement('gb_pension_gross', 'piggy-bank', null, {
      official: 'Payments to pension schemes, no relief given (SA100)',
      law: law('Finance Act 2004 s. 193'),
      more: true,
    });
    const giftAid = donation('gb_gift_aid', null, {
      rule: 'gb_gift_aid',
      gives: (given) => given * 1.25,
      official: 'Gift Aid payments (SA100)',
      law: law('ITA 2007 s. 414'),
    });
    const shares = donation('gb_shares', null, {
      official: 'Shares, securities or land gifted to charity (SA100)',
      law: law('ITA 2007 s. 431'),
      more: true,
    });
    const finance = a.incomeTypes.includes('rental')
      ? [
          statement('gb_finance', 'personal-loan', null, {
            effect: 'tax',
            rate: y.property[0],
            official: 'Residential property finance costs (SA105)',
            law: law('ITTOIA 2005 s. 274AA'),
          }),
        ]
      : [];
    const schemes: TaxLine[] = [
      statement('gb_eis', 'stocks', 1_000_000, {
        effect: 'tax',
        rate: 0.3,
        official: 'Enterprise Investment Scheme (SA101)',
        law: law('ITA 2007 s. 158'),
        more: true,
      }),
      statement('gb_seis', 'investment-chart', 200_000, {
        effect: 'tax',
        rate: 0.5,
        official: 'Seed Enterprise Investment Scheme (SA101)',
        law: law('ITA 2007 s. 257AB'),
        more: true,
      }),
      statement('gb_vct', 'bonds', 200_000, {
        effect: 'tax',
        rate: y.vct,
        official: 'Venture Capital Trust shares (SA101)',
        law: law('ITA 2007 s. 263'),
        more: true,
      }),
    ];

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
          autoOf: (c) =>
            between(
              0,
              Math.ceil(
                y.personal -
                  Math.max(
                    0,
                    c.total -
                      sum(jobs.map((line) => c.value(line.key))) -
                      c.value('gb_pension_gross') -
                      c.value('gb_shares') -
                      c.value('gb_pension') -
                      c.value('gb_gift_aid') -
                      y.taperFrom,
                  ) /
                    2,
              ),
              y.personal,
            ),
          law: law('ITA 2007 s. 35'),
        }),
        ...(a.marriage === 'get'
          ? [
              auto('gb_marriage', 'couple', 252, {
                effect: 'tax',
                law: law('ITA 2007 s. 55B'),
              }),
            ]
          : []),
        ...(a.blind ? [auto('gb_blind', 'eye-care', y.blind, { law: law('ITA 2007 s. 38') })] : []),
      ],
      compute: (c) => {
        // An allowance stands in for expenses when it takes off more.
        const profit = (kind: 'business' | 'rental', allowance: number) => {
          const received = c.claimed(`${kind}_income`);
          const costs = c.claimed(`${kind}_expense`);
          return { net: received - Math.max(costs, Math.min(allowance, received)), costs };
        };
        const trade = profit('business', y.tradingAllowance);
        const let_ = profit('rental', y.propertyAllowance);
        const trading = Math.max(0, trade.net);
        const property = Math.max(0, let_.net);
        // The property allowance rules out the relief for loan interest.
        const loanCosts =
          let_.costs >= Math.min(y.propertyAllowance, c.claimed('rental_income'))
            ? c.claimed('gb_finance')
            : 0;

        const jobCosts = sum(jobs.map((line) => c.value(line.key)));
        const other = Math.max(0, c.income.salary - jobCosts) + trading + c.income.other;
        const interest = c.claimed('gb_interest');
        const dividends = c.claimed('gb_dividends');
        const income = other + property + interest + dividends;
        const reliefs = c.value('gb_pension_gross') + c.value('gb_shares');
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

        const reductions =
          (a.marriage === 'get' && taxable <= basic ? 252 : 0) +
          y.property[0] *
            Math.max(
              0,
              Math.min(loanCosts, property, income - reliefs - interest - dividends - allowance),
            ) +
          sum(schemes.map((line) => c.value(line.key)));
        const credits = Math.min(tax, reductions);
        const due = tax - credits;

        const class4 = a.pensioner
          ? 0
          : throughBands(trading, [
              [12_570, 0],
              [50_270, 0.06],
              [Infinity, 0.02],
            ]);
        const benefit =
          a.children > 0 && a.higherEarner
            ? floorTo(
                (y.childBenefit.first + (a.children - 1) * y.childBenefit.other) *
                  y.childBenefit.weeks,
              )
            : 0;
        const charge = floorTo(
          (benefit * between(0, floorTo((adjusted - 60_000) / 200), 100)) / 100,
        );
        // Tax the charity reclaims has to have been paid.
        const owed = Math.max(0, 0.2 * c.value('gb_gift_aid') - due);
        const extras = [
          { key: 'gb_class4', amount: class4 },
          { key: 'gb_child_benefit', amount: charge },
          { key: 'gb_gift_aid', amount: owed },
        ];
        return {
          deductions: jobCosts + reliefs + allowance - left,
          chargeable: o + p + s + d,
          tax,
          credits,
          extras,
          payable: due + sum(extras.map(({ amount }) => amount)),
        };
      },
    };
  },
  filing: (y, a) => ({
    form: 'Self Assessment (SA100)',
    url: 'https://www.gov.uk/log-in-file-self-assessment-tax-return',
    keep: a.incomeTypes.some((type) => type === 'business' || type === 'rental') ? 6 : 2,
    schedule: a.incomeTypes.some((type) => type !== 'salary')
      ? [instalment(`${y.year + 1}-01-31`, 1, 2), instalment(`${y.year + 1}-07-31`, 2, 2)]
      : [],
  }),
});
