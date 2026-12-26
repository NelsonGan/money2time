import {
  auto,
  defineCountry,
  donation,
  expense,
  incomeQuestion,
  MARITAL,
  statement,
  sum,
  throughBands,
} from '../../lib/standard';
import { HONG_KONG_YEARS } from './figures';

/** Hong Kong salaries tax (Inland Revenue Department), 1 April to 31 March. */
export const hongKong = defineCountry({
  code: 'HK',
  currency: 'HKD',
  terms: {
    authority: 'IRD',
    portal: 'eTAX',
    login: 'iAM Smart',
    document: 'IR56B',
    salary: 'Total',
    withheld: '',
  },
  withholdsFromPay: false,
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
        { key: 'disabled', type: 'yes_no', initial: false },
        incomeQuestion(['salary']),
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'children',
          type: 'counts',
          rows: [
            { key: 'children', copy: 'hk_children', max: 9 },
            { key: 'newborns', copy: 'hk_newborns', max: 9 },
          ],
        },
        {
          key: 'dependants',
          copy: 'hk_dependants',
          type: 'counts',
          rows: [
            { key: 'parents60', copy: 'hk_parents60' },
            { key: 'parents60Home', copy: 'hk_parents60_home' },
            { key: 'parents55', copy: 'hk_parents55' },
            { key: 'parents55Home', copy: 'hk_parents55_home' },
            { key: 'siblings', copy: 'hk_siblings' },
            { key: 'disabledDependants', copy: 'hk_disabled_dependants' },
          ],
        },
      ],
    },
  ],
  rules: (y, a) => {
    const { allowances, limits } = y;
    const joint = a.marital === 'married' && a.spouse === 'joint';
    const married = a.marital === 'married' && a.spouse !== 'separate';
    const newbornHome = a.newborns > 0 ? limits.newbornHome : 0;
    const given = [
      married
        ? auto('hk_married', 'couple', allowances.married, { law: 'IRO s.29' })
        : auto('hk_basic', 'taxes', allowances.basic, { law: 'IRO s.28' }),
      ...(a.children + a.newborns > 0
        ? [
            auto(
              'hk_child',
              'children',
              (a.children + a.newborns) * allowances.child + a.newborns * allowances.newborn,
              { law: 'IRO s.31' },
            ),
          ]
        : []),
    ];
    const claimed = [
      statement('hk_mpf', 'retirement', limits.mpf, {
        law: 'IRO s.26G',
        assumed: (c) => Math.min(c.income.salary * 0.05, limits.mpf),
      }),
      expense('hk_education', 'graduation-cap', limits.education, { law: 'IRO s.12(1)(e)' }),
      statement('hk_home_loan', 'house', limits.homeLoan + newbornHome, { law: 'IRO s.26E' }),
    ];
    const gifts = donation('hk_donations', null, { capShare: y.donationShare, law: 'IRO s.26C' });
    return {
      lines: [...given, ...claimed, gifts],
      joint,
      compute: (c) => {
        const deductions = sum([...claimed, gifts].map((line) => c.value(line.key)));
        const allowed = sum(given.map((line) => c.value(line.key)));
        const net = Math.max(0, c.total - deductions);
        const chargeable = Math.max(0, net - allowed);
        const tax = Math.min(throughBands(chargeable, y.bands), throughBands(net, y.standard));
        return { deductions: deductions + allowed, chargeable, tax, credits: 0, payable: tax };
      },
    };
  },
  filing: () => ({ form: 'BIR60', url: 'https://etax.ird.gov.hk', keep: 7 }),
});
