import type { TaxContext, TaxLine, TaxWorkings } from '../../lib/rules';
import {
  auto,
  defineCountry,
  DISABLED,
  donation,
  eachOf,
  expense,
  floorTo,
  incomeLines,
  incomeQuestion,
  lossOf,
  MARITAL,
  statement,
  sum,
  throughBands,
} from '../../lib/standard';
import { HONG_KONG_YEARS } from './figures';

/**
 * Hong Kong (Inland Revenue Department): salaries tax, with rent and profits
 * taxed apart or together under personal assessment, whichever costs less.
 * Nothing is taken from pay: the bill comes after the return.
 */
export const hongKong = defineCountry({
  code: 'HK',
  currency: 'HKD',
  terms: {
    authority: 'IRD',
    portal: 'eTAX',
    login: 'iAM Smart',
    document: 'IR56B',
    salary: 'Total income',
    withheld: '',
  },
  withholdsFromPay: false,
  copy: {
    otherIncomeInfo: 'tax_country.hk_other_income',
    instalments: 'tax_country.hk_provisional',
  },
  years: HONG_KONG_YEARS,
  period: (year) => ({ start: `${year}-04-01`, end: `${year + 1}-03-31` }),
  yearLabel: (year) => `${year}/${String(year + 1).slice(2)}`,
  questions: [
    {
      key: 'about',
      questions: [
        MARITAL,
        {
          key: 'spouse',
          copy: 'hk_spouse',
          type: 'choice',
          options: ['none', 'separate', 'joint'],
          initial: 'separate',
          when: (a) => a.marital === 'married',
        },
        DISABLED,
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'home',
          copy: 'hk_home',
          type: 'choice',
          options: ['rent', 'loan', 'neither'],
          initial: 'rent',
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'children',
          type: 'counts',
          rows: [
            { key: 'olderChildren', copy: 'hk_children_older', max: 9 },
            { key: 'youngChildren', copy: 'hk_children_young', max: 9 },
          ],
        },
        {
          key: 'soleCarer',
          copy: 'hk_sole_carer',
          type: 'yes_no',
          initial: false,
          when: (a) =>
            a.marital !== 'married' && Number(a.olderChildren) + Number(a.youngChildren) > 0,
        },
        {
          key: 'homeWithChild',
          copy: 'hk_home_with_child',
          type: 'yes_no',
          initial: false,
          when: (a) =>
            a.home !== 'neither' && Number(a.olderChildren) + Number(a.youngChildren) > 0,
        },
        {
          key: 'dependants',
          copy: 'hk_dependants',
          type: 'counts',
          rows: [
            { key: 'parents60Home', copy: 'hk_parents60_home' },
            { key: 'parents60', copy: 'hk_parents60' },
            { key: 'parents55Home', copy: 'hk_parents55_home' },
            { key: 'parents55', copy: 'hk_parents55' },
            { key: 'siblings', copy: 'hk_siblings' },
            { key: 'careHomes', copy: 'hk_care_homes' },
            { key: 'disabledDependants', copy: 'hk_disabled_dependants' },
          ],
        },
        {
          key: 'insurance',
          copy: 'hk_insurance',
          type: 'counts',
          rows: [{ key: 'insured', copy: 'hk_insured' }],
        },
      ],
    },
  ],
  rules: (y, a) => {
    const { allowances, limits } = y;
    const joint = a.marital === 'married' && a.spouse === 'joint';
    const marriedAllowance = a.marital === 'married' && a.spouse !== 'separate';
    // The law stops at nine children, the young ones first here: they give more.
    const young = Math.min(a.youngChildren, 9);
    const children = Math.min(a.olderChildren + a.youngChildren, 9);
    const parents =
      (a.parents60 + 2 * a.parents60Home) * allowances.parent60 +
      (a.parents55 + 2 * a.parents55Home) * allowances.parent55;
    const homeCap = limits.home + (a.homeWithChild ? limits.homeWithChild : 0);
    const mpfOn = (pay: number) =>
      pay / 12 < y.mpf.from ? 0 : Math.min((Math.min(pay / 12, y.mpf.upTo) * 12) / 20, limits.mpf);

    const allowed: TaxLine[] = [
      marriedAllowance
        ? auto('hk_married', 'couple', allowances.married, { law: 'IRO s. 29' })
        : auto('hk_basic', 'taxes', allowances.basic, { law: 'IRO s. 28' }),
    ];
    const allow = (key: string, icon: string, amount: number, law: string) => {
      if (amount > 0) allowed.push(auto(key, icon, amount, { law }));
    };
    allow(
      'hk_child',
      'children',
      children * allowances.child + young * allowances.youngChild,
      'IRO s. 31',
    );
    allow(
      'hk_single_parent',
      'family-group',
      a.soleCarer ? allowances.singleParent : 0,
      'IRO s. 32',
    );
    allow('hk_parent', 'elderly', parents, 'IRO s. 30, 30A');
    allow('hk_sibling', 'community', a.siblings * allowances.sibling, 'IRO s. 30B');
    allow('hk_disabled', 'heart', a.disabled ? allowances.disabled : 0, 'IRO s. 28A');
    const family =
      children +
      a.parents60 +
      a.parents60Home +
      a.parents55 +
      a.parents55Home +
      a.siblings +
      a.careHomes +
      (marriedAllowance ? 1 : 0);
    allow(
      'hk_disabled_dependant',
      'hearing-aid',
      Math.min(a.disabledDependants, family) * allowances.disabled,
      'IRO s. 31A',
    );

    const work = expense('hk_work_costs', 'briefcase', null, {
      official: 'Outgoings and expenses (Part 4)',
      law: 'IRO s. 12(1)(a)',
      more: true,
    });
    const education = expense('hk_education', 'graduation-cap', limits.education, {
      official: 'Expenses of self-education (Part 4)',
      law: 'IRO s. 12(1)(e)',
    });
    /** Every other deduction, each at its own limit. */
    const others: TaxLine[] = [
      ...(a.home === 'rent'
        ? [
            expense('hk_rent', 'apartment', homeCap, {
              official: 'Domestic rents (Part 8)',
              law: 'IRO s. 26X',
            }),
          ]
        : []),
      statement('hk_mpf', 'retirement', limits.mpf, {
        assumed: (c) => mpfOn(c.income.salary),
        official: 'Mandatory contributions to recognized retirement schemes (Part 4)',
        law: 'IRO s. 26G',
      }),
      ...(a.home === 'loan'
        ? [
            statement('hk_home_loan', 'house', homeCap, {
              official: 'Home loan interest (Part 8)',
              law: 'IRO s. 26E',
            }),
          ]
        : []),
      statement('hk_vhis', 'health-insurance', limits.vhis * Math.max(1, a.insured), {
        ...eachOf('person', a.insured),
        official: 'Qualifying premiums, VHIS (Part 9)',
        law: 'IRO s. 26J',
      }),
      statement('hk_annuity', 'piggy-bank', limits.annuity, {
        official: 'Qualifying annuity premiums and TVC (Part 11)',
        law: 'IRO s. 26O, 26S',
      }),
      ...(a.careHomes > 0
        ? [
            expense('hk_care_home', 'elderly', limits.careHome * a.careHomes, {
              ...eachOf('person', a.careHomes),
              official: 'Elderly residential care expenses (Part 12)',
              law: 'IRO s. 26D',
            }),
          ]
        : []),
      expense('hk_fertility', 'heart-pulse', limits.fertility, {
        official: 'Assisted reproductive service expenses (Part 10)',
        law: 'IRO s. 26ZF',
        more: true,
      }),
    ];
    const gifts = donation('hk_donations', null, {
      capShare: y.donationShare,
      // Nothing below HK$100 in the year.
      gives: (given) => (given >= 100 ? given : 0),
      rate: 1,
      official: 'Approved charitable donations (Part 4)',
      law: 'IRO s. 26C',
    });
    const letInterest = a.incomeTypes.includes('rental')
      ? [
          statement('hk_let_interest', 'personal-loan', null, {
            official: 'Interest to produce rental income (Part 8)',
            law: 'IRO s. 42(1)',
          }),
        ]
      : [];

    /** The lower of the progressive tax and the standard rate, in whole dollars. */
    const taxOn = (net: number, allowance: number) => {
      const progressive = floorTo(throughBands(Math.max(0, net - allowance), y.bands));
      const standard = floorTo(throughBands(net, y.standard));
      return { tax: Math.min(progressive, standard), usesAllowance: progressive <= standard };
    };

    /** What a way of working the year out comes to, and the income its gifts are a share of. */
    type Way = TaxWorkings & { giftsOf: number };
    const settle = (c: TaxContext): Way => {
      const pay = c.income.salary + c.income.other;
      const outgoings = Math.min(c.value('hk_work_costs'), pay);
      const study = Math.min(c.value('hk_education'), pay - outgoings);
      const given = c.claimed('hk_donations') < 100 ? 0 : c.claimed('hk_donations');
      const donated = (income: number) =>
        Math.min(given, floorTo(y.donationShare * Math.max(0, income)));
      const other = sum(others.map((line) => c.value(line.key)));
      const allowance = sum(allowed.map((line) => c.value(line.key)));
      const profits = Math.max(0, c.businessNet);
      const spouseOff = joint ? mpfOn(c.income.spouse) : 0;
      const spouseNet = Math.max(0, c.income.spouse - spouseOff);

      /** Each kind of income by itself. Gifts come off pay or off profits, not some off each (s. 16D, 26C). */
      const apart = (giftsOnPay: boolean): Way => {
        const fromPay = (income: number) => (giftsOnPay ? donated(income) : 0);
        // Salaries tax alone.
        const off = outgoings + study + fromPay(pay - outgoings) + other;
        const net = Math.max(0, pay - off);
        const own = taxOn(net, allowance);
        // What pay does not use of the MPF limit comes off a sole trader's profits.
        const mpfOnProfit = Math.min(
          profits,
          Math.max(
            0,
            c.value('hk_mpf') - Math.max(0, pay - (off - other) - (other - c.value('hk_mpf'))),
          ),
        );
        const taxedProfits = profits - mpfOnProfit - (giftsOnPay ? 0 : donated(profits));
        const extras = [
          {
            key: 'hk_property',
            amount: floorTo(y.propertyRate * floorTo(0.8 * Math.max(0, c.rentalNet))),
          },
          {
            key: 'hk_profits',
            amount: floorTo(throughBands(Math.max(0, taxedProfits), y.profits)),
          },
        ];
        const beside = sum(extras.map(({ amount }) => amount));
        const elsewhere = profits + Math.max(0, c.rentalNet);
        if (!joint) {
          return {
            apart: elsewhere,
            chargeable: Math.max(0, net - (own.usesAllowance ? allowance : 0)),
            tax: own.tax,
            credits: 0,
            extras,
            payable: own.tax + beside,
            giftsOf: giftsOnPay ? pay - outgoings : profits,
          };
        }
        // A couple is charged together only when that costs less than two bills.
        const household = pay - outgoings + c.income.spouse;
        const both = Math.max(
          0,
          // Not the trader's MPF once more: it came off the profits.
          pay - outgoings + spouseNet - (study + fromPay(household) + other - mpfOnProfit),
        );
        const together = taxOn(both, allowance);
        const single = allowance - allowances.married + allowances.basic;
        const mine = taxOn(net, single);
        const theirs = taxOn(spouseNet, allowances.basic);
        const alone = mine.tax + theirs.tax;
        const onOneBill = together.tax <= alone;
        const free = together.usesAllowance ? allowance : 0;
        const chargeable = onOneBill
          ? Math.max(0, both - free)
          : Math.max(0, net - (mine.usesAllowance ? single : 0)) +
            Math.max(0, spouseNet - (theirs.usesAllowance ? allowances.basic : 0));
        const tax = Math.min(alone, together.tax);
        return {
          apart: elsewhere,
          chargeable,
          tax,
          credits: 0,
          extras,
          payable: tax + beside,
          giftsOf: !giftsOnPay ? profits : onOneBill ? household : pay - outgoings,
        };
      };
      const ways = [apart(true), ...(profits > 0 && given > 0 ? [apart(false)] : [])];

      // Everything in one calculation: personal assessment, when it costs less.
      if (c.rentalNet > 0 || c.businessNet !== 0) {
        const rent = floorTo(0.8 * Math.max(0, c.rentalNet));
        const letIncome = rent - Math.min(c.value('hk_let_interest'), rent);
        const income = pay - outgoings + spouseNet + letIncome + profits;
        const reductions =
          study + donated(income + spouseOff) + other + Math.max(0, -c.businessNet);
        const all = Math.max(0, income - reductions);
        const assessed = taxOn(all, allowance);
        ways.push({
          chargeable: Math.max(0, all - (assessed.usesAllowance ? allowance : 0)),
          tax: assessed.tax,
          credits: 0,
          payable: assessed.tax,
          giftsOf: income + spouseOff,
        });
      }
      return ways.reduce((least, way) => (way.payable < least.payable ? way : least));
    };

    return {
      lines: [
        ...incomeLines(a.incomeTypes).map((line) =>
          line.key === 'rental_expense' ? { ...line, copyKey: 'hk_rental_expense' } : line,
        ),
        education,
        ...others,
        work,
        ...letInterest,
        ...allowed,
        // Limited by income, on the way of working it out that everything above decides.
        gifts,
      ],
      joint,
      base: (c) => settle(c).giftsOf,
      compute: (c) => ({ ...settle(c), waits: lossOf(c.rentalNet) }),
    };
  },
  filing: (y, a) => {
    const later = (day: string, months: number) => {
      const [year, month, date] = day.split('-').map(Number);
      return new Date(Date.UTC(year ?? 0, (month ?? 1) - 1 + months, date))
        .toISOString()
        .slice(0, 10);
    };
    // A sole proprietor gets three months rather than one; online adds a month.
    const due = later(y.opens, a.incomeTypes.includes('business') ? 3 : 1);
    return {
      form: 'BIR60',
      url: 'https://www.gov.hk/etax',
      due,
      grace: later(due, 1),
      payBy: 'bill',
      keep: 7,
    };
  },
});
