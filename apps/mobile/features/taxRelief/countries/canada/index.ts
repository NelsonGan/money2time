import type { TaxAnswers } from '../../lib/questions';
import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  type Bands,
  between,
  defineCountry,
  donation,
  expense,
  incomeLines,
  incomeQuestion,
  instalment,
  RESIDENT,
  statement,
  sum,
  throughBands,
} from '../../lib/standard';
import { CANADA_YEARS, type ProvinceCode } from './figures';

type Amount = (c: TaxContext) => number;

/** Where the workers benefit is worked out here: three regions have one of their own. */
const hasBenefit = (a: TaxAnswers) => !['AB', 'QC', 'NU'].includes(String(a.province));

const FEDERAL_RATES = [0.14, 0.205, 0.26, 0.29, 0.33];
/** The lowest federal rate, which credits are worth. */
const CREDIT = 0.14;

const bandsOf = (rates: readonly number[], from: readonly number[]): Bands =>
  rates.map((rate, index) => [from[index] ?? Infinity, rate]);

const PROVINCES = {
  AB: 'Alberta',
  BC: 'British Columbia',
  MB: 'Manitoba',
  NB: 'New Brunswick',
  NL: 'Newfoundland and Labrador',
  NT: 'Northwest Territories',
  NS: 'Nova Scotia',
  NU: 'Nunavut',
  ON: 'Ontario',
  PE: 'Prince Edward Island',
  QC: 'Québec',
  SK: 'Saskatchewan',
  YT: 'Yukon',
} as const;

/** Ontario Health Premium on taxable income: each start, what it begins at, its rate and its top. */
const ONTARIO_PREMIUM = [
  [200_000, 750, 0.25, 900],
  [72_000, 600, 0.25, 750],
  [48_000, 450, 0.25, 600],
  [36_000, 300, 0.06, 450],
  [20_000, 0, 0.06, 300],
] as const;

/**
 * Canada (CRA): the T1 return, federal and provincial. Quebec has a return of
 * its own (TP-1), so for Quebec this is the federal one alone, as is the tax
 * in box 22 of its T4s.
 */
export const canada = defineCountry({
  code: 'CA',
  currency: 'CAD',
  terms: {
    authority: 'CRA',
    portal: 'NETFILE',
    login: 'CRA account',
    document: 'T4',
    salary: 'Box 14, employment income',
    withheld: 'Box 22, income tax deducted',
  },
  copy: { otherIncomeInfo: 'tax_country.ca_other_income' },
  years: CANADA_YEARS,
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        {
          key: 'province',
          copy: 'ca_province',
          type: 'choice',
          options: ['AB', 'BC', 'MB', 'NB', 'NL', 'NT', 'NS', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT'],
          names: PROVINCES,
          initial: 'ON',
        },
        {
          key: 'age',
          copy: 'ca_age',
          type: 'choice',
          options: ['under65', '65to69', '70plus'],
          names: { under65: '< 65', '65to69': '65-69', '70plus': '70+' },
          initial: 'under65',
        },
        {
          key: 'pension',
          copy: 'ca_pension',
          type: 'yes_no',
          initial: false,
        },
        {
          key: 'oas',
          copy: 'ca_oas',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 20_000,
          when: (a) => a.age !== 'under65',
        },
        incomeQuestion(['salary', 'business', 'rental']),
        {
          key: 'student',
          copy: 'ca_student',
          type: 'yes_no',
          initial: false,
          when: hasBenefit,
        },
        { key: 'disabled', copy: 'ca_disabled', type: 'yes_no', initial: false },
      ],
    },
    {
      key: 'family',
      questions: [
        { key: 'partner', copy: 'ca_partner', type: 'yes_no', initial: false },
        {
          key: 'partnerIncome',
          copy: 'ca_partner_income',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 10_000_000,
          when: (a) => a.partner === true,
        },
        {
          key: 'partnerWork',
          copy: 'ca_partner_work',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 10_000_000,
          when: (a) => a.partner === true && hasBenefit(a),
        },
        {
          key: 'children',
          copy: 'ca_children',
          type: 'counts',
          rows: [
            { key: 'young', copy: 'child_under', params: { age: 7 } },
            { key: 'older', copy: 'child_between', params: { from: 7, to: 17 } },
            { key: 'disabledChildren', copy: 'ca_disabled_children' },
            { key: 'infirm', copy: 'ca_infirm' },
          ],
        },
      ],
    },
    {
      key: 'more',
      questions: [
        {
          key: 'rrspLimit',
          copy: 'ca_rrsp_limit',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 1_000_000,
        },
        {
          key: 'fhsaRoom',
          copy: 'ca_fhsa_room',
          type: 'number',
          unit: 'money',
          initial: 0,
          max: 8_000,
        },
        { key: 'firstHome', copy: 'ca_first_home', type: 'yes_no', initial: false },
      ],
    },
  ],
  rules: (y, a) => {
    const quebec = a.province === 'QC';
    const p = a.province === 'QC' ? null : y.provinces[a.province as ProvinceCode];
    const lowest = p?.rates[0] ?? 0;
    const over65 = a.age !== 'under65';
    const children = a.young + a.older;
    const disabledChildren = Math.min(a.disabledChildren, children);
    /** Someone's support earns the family amounts: a partner, or a child without one. */
    const family = a.partner || children > 0;

    const pay = (c: TaxContext) => c.income.salary;
    const profit = (c: TaxContext) => Math.max(0, c.businessNet);

    // Pension plan and insurance, on pay and on what a business adds to it.
    const contributions = (c: TaxContext) => {
      const { first, second } = y.pension;
      const covered = a.age !== '70plus';
      const base = (amount: number) => (covered ? Math.max(0, Math.min(amount, first) - 3_500) : 0);
      const upper = (amount: number) =>
        covered ? Math.max(0, Math.min(amount, second) - first) : 0;
      const own = [base(pay(c)), upper(pay(c))] as const;
      const selfBase = base(pay(c) + profit(c)) - own[0];
      const selfUpper = upper(pay(c) + profit(c)) - own[1];
      const rate = quebec ? y.pension.quebec : y.pension.base;
      const insurance =
        Math.min(pay(c), y.insurance.ceiling) * (quebec ? y.insurance.quebec : y.insurance.rate);
      const parental = quebec ? Math.min(pay(c), y.parental[0]) * y.parental[1] : 0;
      return {
        /** Half of the base for the self-employed, like an employee's. */
        credited: rate * (own[0] + selfBase) + insurance + parental,
        deducted: 0.01 * own[0] + 0.04 * own[1] + (rate + 0.02) * selfBase + 0.08 * selfUpper,
        /** What the self-employed still owe, both halves; in Quebec on its own return. */
        owed: quebec ? 0 : (2 * rate + 0.02) * selfBase + 0.08 * selfUpper,
      };
    };

    /** Net income but for child care, whose line comes before some of these. */
    const beforeCare = (c: TaxContext) =>
      pay(c) +
      c.businessNet +
      c.rentalNet +
      c.income.other -
      contributions(c).deducted -
      c.value('ca_rrsp') -
      c.value('ca_fhsa') -
      sum(['ca_union', 'ca_home_office', 'ca_moving', 'ca_investment_costs'].map(c.claimed));

    const income: TaxLine[] = [
      statement('ca_rrsp', 'retirement', null, {
        capOf: (c) =>
          a.rrspLimit || Math.min(y.rrsp, 0.18 * Math.max(0, pay(c) + profit(c) + c.rentalNet)),
        official: 'RRSP deduction, line 20800',
        law: 'ITA 146',
      }),
      statement('ca_fhsa', 'house', 8_000 + a.fhsaRoom, {
        official: 'FHSA deduction, line 20805',
        law: 'ITA 146.6',
      }),
      ...(children > 0
        ? [
            expense(
              'ca_child_care',
              'childcare',
              // 11,000 for a disabled child, whatever its age.
              8_000 * a.young +
                5_000 * a.older +
                6_000 * Math.min(disabledChildren, a.older) +
                3_000 * Math.max(0, disabledChildren - a.older),
              {
                // Of a couple, only the one with the lower net income may claim it.
                capOf: (c) =>
                  a.partner && a.partnerIncome < beforeCare(c) ? 0 : (2 / 3) * (pay(c) + profit(c)),
                official: 'Child care expenses, line 21400 (T778)',
                law: 'ITA 63',
              },
            ),
          ]
        : []),
      ...(a.incomeTypes.includes('salary')
        ? [
            statement('ca_union', 'certificate', null, {
              official: 'Union, professional or like dues, line 21200',
              law: 'ITA 8(1)(i)',
            }),
            expense('ca_home_office', 'laptop', null, {
              // Never more than the pay.
              gives: (counted, c) => Math.min(counted, pay(c)),
              rate: 1,
              official: 'Other employment expenses, line 22900 (T777)',
              law: 'ITA 8(13)',
            }),
          ]
        : []),
      expense('ca_moving', 'moving-boxes', null, {
        gives: (counted, c) => Math.min(counted, pay(c) + profit(c)),
        rate: 1,
        official: 'Moving expenses, line 21900 (T1-M)',
        law: 'ITA 62',
        more: true,
      }),
      statement('ca_investment_costs', 'investment-chart', null, {
        official: 'Carrying charges and interest expenses, line 22100',
        law: 'ITA 20(1)',
        more: true,
      }),
    ];
    const beforeOas = (c: TaxContext) =>
      Math.max(
        0,
        pay(c) +
          c.businessNet +
          c.rentalNet +
          c.income.other -
          contributions(c).deducted -
          sum(income.map((line) => c.value(line.key))),
      );
    /** Old age security to pay back from a high income, which then comes off it. */
    const oasBack = (c: TaxContext) =>
      Math.min(a.oas, 0.15 * Math.max(0, beforeOas(c) - y.oasFrom));
    /** Net income, line 23600, which every limit below looks at. */
    const net = (c: TaxContext) => beforeOas(c) - oasBack(c);
    const familyNet = (c: TaxContext) => net(c) + (a.partner ? a.partnerIncome : 0);

    // Amounts a credit is worth a rate of: the federal one, and the province's own.
    const federal: Amount[] = [];
    const provincial: Amount[] = [];
    const tax = { effect: 'tax' } as const;
    const worth = (country: Amount, province: Amount): Amount => {
      federal.push(country);
      provincial.push(province);
      return (c) => CREDIT * country(c) + lowest * province(c);
    };
    const nothing: Amount = () => 0;
    /** What a disabled child adds, less child care above a set amount. */
    const forChildren =
      (amount: number): Amount =>
      (c) =>
        Math.max(
          0,
          disabledChildren * amount -
            Math.max(0, c.value('ca_child_care') - disabledChildren * y.careFree),
        );

    const basicFederal: Amount = (c) => {
      const { most, least, from, to } = y.basic;
      return most - ((most - least) * between(0, net(c) - from, to - from)) / (to - from);
    };
    const basicProvincial: Amount = (c) =>
      !p
        ? 0
        : a.province === 'YT'
          ? basicFederal(c)
          : a.province === 'MB'
            ? p.basic * between(0, (400_000 - net(c)) / 200_000, 1)
            : p.basic;
    const shrinking = ([most, from]: readonly [number, number]): Amount => {
      return (c) => Math.max(0, most - 0.15 * Math.max(0, net(c) - from));
    };
    const supported = a.partner ? a.partnerIncome : 0;
    const employment: Amount = (c) => Math.min(y.employment, pay(c));
    const privatePension = (c: TaxContext) => Math.max(0, c.income.other - a.oas);

    const automatic: TaxLine[] = [
      auto('ca_basic', 'taxes', CREDIT * y.basic.most + lowest * (p?.basic ?? 0), {
        ...tax,
        autoOf: worth(basicFederal, basicProvincial),
        law: 'ITA 118(1)(c)',
      }),
      ...(a.incomeTypes.includes('salary')
        ? [
            auto(
              'ca_employment',
              'briefcase',
              worth(employment, a.province === 'YT' ? employment : nothing),
              { ...tax, law: 'ITA 118(10)' },
            ),
          ]
        : []),
      auto(
        'ca_contributions',
        'globe-shield',
        worth(
          (c) => contributions(c).credited,
          (c) => contributions(c).credited,
        ),
        { ...tax, law: 'ITA 118.7' },
      ),
      ...(family
        ? [
            auto(
              a.partner ? 'ca_spouse' : 'ca_eligible',
              a.partner ? 'couple' : 'children',
              worth(
                (c) => Math.max(0, basicFederal(c) - supported),
                (c) =>
                  !p
                    ? 0
                    : a.province === 'YT'
                      ? Math.max(0, basicFederal(c) - supported)
                      : between(0, p.spouse[0] + p.spouse[1] - supported, p.spouse[0]),
              ),
              { ...tax, law: a.partner ? 'ITA 118(1)(a)' : 'ITA 118(1)(b)' },
            ),
          ]
        : []),
      ...(over65
        ? [
            auto('ca_age', 'elderly', worth(shrinking(y.age), p ? shrinking(p.age) : nothing), {
              ...tax,
              law: 'ITA 118(2)',
            }),
          ]
        : []),
      ...(a.pension
        ? [
            auto(
              'ca_pension',
              'retirement',
              // The pension itself is part of the other income, beside any old age security.
              worth(
                (c) => Math.min(2_000, privatePension(c)),
                (c) => Math.min(p?.pension ?? 0, privatePension(c)),
              ),
              { ...tax, law: 'ITA 118(3)' },
            ),
          ]
        : []),
      ...(a.disabled || disabledChildren > 0
        ? [
            auto(
              'ca_disability',
              'hearing-aid',
              worth(
                (c) =>
                  y.disability * ((a.disabled ? 1 : 0) + disabledChildren) +
                  forChildren(y.disabledChild)(c),
                (c) =>
                  (p?.disability ?? 0) * ((a.disabled ? 1 : 0) + disabledChildren) +
                  forChildren(p?.disabledChild ?? 0)(c),
              ),
              { ...tax, law: 'ITA 118.3' },
            ),
          ]
        : []),
      ...(a.infirm + disabledChildren > 0
        ? [
            auto(
              'ca_caregiver',
              'community',
              worth(
                () => y.caregiver[0] * disabledChildren + y.caregiver[1] * a.infirm,
                () => (p?.caregiver ?? 0) * a.infirm,
              ),
              { ...tax, law: 'ITA 118(1)(d), 118(1)(b.1)' },
            ),
          ]
        : []),
      ...(a.province === 'MB'
        ? [
            auto(
              'ca_manitoba',
              'family-group',
              // Children go to the one of a couple who earns more.
              worth(nothing, (c) => {
                const others = Math.max(0, children - (a.partner ? 0 : 1));
                const counted = a.partner && a.partnerIncome > net(c) ? 0 : others;
                const { person, child } = y.manitoba;
                return Math.max(
                  0,
                  person * (1 + (family ? 1 : 0) + (over65 ? 1 : 0)) +
                    child * (counted + (a.disabled ? 1 : 0)) -
                    0.09 * net(c),
                );
              }),
              { ...tax, law: 'Manitoba Income Tax Act' },
            ),
          ]
        : []),
      ...(a.province === 'SK' && (children > 0 || over65)
        ? [
            auto(
              'ca_saskatchewan',
              'family-group',
              // Of a couple, the lower earner takes the children first and passes on the rest.
              worth(nothing, (c) => {
                const { child, senior } = y.saskatchewan;
                const taken =
                  a.partner && a.partnerIncome < net(c)
                    ? Math.max(0, a.partnerIncome - (p?.basic ?? 0))
                    : 0;
                return Math.max(0, child * children - taken) + (over65 ? senior : 0);
              }),
              { ...tax, law: 'Saskatchewan Income Tax Act, 2000' },
            ),
          ]
        : []),
      ...(a.firstHome
        ? [
            auto(
              'ca_home_buyers',
              'keys',
              worth(
                () => 10_000,
                () => (a.province === 'SK' ? 15_000 : 0),
              ),
              { ...tax, law: 'ITA 118.05' },
            ),
          ]
        : []),
    ];

    const atLowest = { ...tax, rule: 'ca_credit' } as const;
    const medical =
      (floor: number): Amount =>
      (c) =>
        Math.max(0, c.claimed('ca_medical') - Math.min(floor, 0.03 * net(c)));
    const tuition: Amount = (c) => Math.max(0, c.claimed('ca_tuition') - c.value('ca_training'));
    const studentLoan: Amount = (c) => c.claimed('ca_student_loan');
    const fixes: Amount = (c) => Math.min(20_000, c.claimed('ca_accessibility'));
    const claimed = (country: Amount, province: Amount) => {
      const value = worth(country, province);
      return { ...atLowest, gives: (_: number, c: TaxContext) => value(c) };
    };
    const gifts = (c: TaxContext) => {
      const given = Math.min(c.claimed('ca_donations'), 0.75 * net(c));
      const small = Math.min(200, given);
      const large = given - small;
      const atTop = Math.min(large, Math.max(0, net(c) - (y.from[3] ?? Infinity)));
      const inBc =
        a.province === 'BC' ? Math.min(large, Math.max(0, net(c) - (p?.from[5] ?? Infinity))) : 0;
      return {
        small,
        federal: CREDIT * small + 0.33 * atTop + 0.29 * (large - atTop),
        provincial: p ? p.gifts[0] * small + p.gifts[1] * large + (0.205 - 0.168) * inBc : 0,
      };
    };

    const credits: TaxLine[] = [
      expense('ca_medical', 'medical-bag', null, {
        ...claimed(medical(y.medicalFloor), medical(p?.medicalFloor ?? 0)),
        floor: y.medicalFloor,
        floorShare: 0.03,
        official: 'Medical expenses, line 33099',
        law: 'ITA 118.2',
      }),
      ...(a.age === '70plus'
        ? []
        : [
            // Before tuition, which it lowers. The limit has grown by 250 a year since 2019.
            statement('ca_training', 'online-course', 250 * (y.year - 2_019), {
              ...tax,
              refundable: true,
              capOf: (c) => 0.5 * c.claimed('ca_tuition'),
              capWith: null,
              official: 'Canada training credit, line 45350',
              law: 'ITA 122.91',
              more: true,
            }),
          ]),
      statement('ca_tuition', 'university', null, {
        ...claimed(tuition, p?.tuition ? (c) => c.claimed('ca_tuition') : nothing),
        official: 'Your federal tuition fees, line 32300 (T2202)',
        law: 'ITA 118.5',
      }),
      statement('ca_student_loan', 'graduation-cap', null, {
        ...claimed(studentLoan, studentLoan),
        official: 'Interest paid on your student loans, line 31900',
        law: 'ITA 118.62',
      }),
      ...(over65 || a.disabled
        ? [
            expense('ca_accessibility', 'wrench', 20_000, {
              ...claimed(fixes, nothing),
              rule: undefined,
              rate: CREDIT,
              official: 'Home accessibility expenses, line 31285',
              law: 'ITA 118.041',
            }),
          ]
        : []),
    ];
    const donations = donation('ca_donations', null, {
      ...tax,
      capShare: 0.75,
      gives: (_, c) => gifts(c).federal + gifts(c).provincial,
      official: 'Donations and gifts, line 34900 (Schedule 9)',
      law: 'ITA 118.1',
    });
    const political = donation('ca_political', 1_275, {
      ...tax,
      gives: (given) =>
        throughBands(given, [
          [400, 0.75],
          [750, 0.5],
          [Infinity, 1 / 3],
        ]),
      official: 'Federal political contributions, line 40900',
      law: 'ITA 127(3)',
      more: true,
    });
    const dividendCredit = statement('ca_dividends', 'stocks', null, {
      ...tax,
      official: 'Federal dividend tax credit, line 40425',
      law: 'ITA 121',
      more: true,
    });
    const paidOut: TaxLine[] = [
      expense('ca_educator', 'school', 1_000, {
        ...tax,
        refundable: true,
        rate: 0.25,
        official: 'Educator school supply tax credit, line 46900',
        law: 'ITA 122.9',
        more: true,
      }),
      ...(['BC', 'NL', 'NT'].includes(a.province)
        ? []
        : [
            statement('ca_support_worker', 'community', 22_000, {
              ...tax,
              refundable: true,
              rate: 0.05,
              official: 'Personal support workers tax credit',
              law: 'ITA 122.93',
              more: true,
            }),
          ]),
    ];
    // Alberta, Quebec and Nunavut have amounts of their own.
    const workersBenefit =
      (a.student && children === 0) || !hasBenefit(a)
        ? []
        : [
            auto(
              'ca_workers_benefit',
              'salary',
              (c) => {
                const [most, from] = y.worker[family ? 1 : 0];
                const partnerPay = a.partner ? a.partnerWork : 0;
                const own = pay(c) + profit(c);
                const counted = familyNet(c) - Math.min(own, partnerPay, y.secondEarner);
                const part = (start: number, top: number, limit: number, of: number) =>
                  Math.max(
                    0,
                    Math.min(0.27 * Math.max(0, of - start), top) -
                      0.15 * Math.max(0, counted - limit),
                  );
                const extra = y.workerDisabled;
                return (
                  part(3_000, most, from, own + partnerPay) +
                  (a.disabled ? part(1_150, extra.most, extra.from[family ? 1 : 0], own) : 0)
                );
              },
              { ...tax, refundable: true, law: 'ITA 122.7' },
            ),
          ];

    /** What the province takes off for a low income, after its credits. */
    const reduction = (c: TaxContext, due: number): number => {
      const own = net(c);
      const joint = familyNet(c);
      const second = family ? 1 : 0;
      const others = Math.max(0, children - (a.partner ? 0 : 1));
      const less = (most: number, rate: number, over: number) =>
        Math.max(0, most - rate * Math.max(0, over));
      switch (a.province) {
        case 'BC':
          return less(690, 0.0356, own - 25_570);
        case 'NB':
          return less(y.newBrunswick.less * (1 + second), 0.03, joint - y.newBrunswick.from);
        case 'NL':
          return less(
            y.newfoundland.less[0] + y.newfoundland.less[1] * second,
            0.16,
            joint - y.newfoundland.from[second],
          );
        case 'NS':
          return less(300 * (1 + second) + 165 * others, 0.05, joint - 15_000);
        case 'PE':
          return less(350 * (1 + second) + 300 * others + (over65 ? 250 : 0), 0.05, joint - 23_000);
        case 'ON': {
          const { reduction: person, child } = y.ontario;
          const counted = a.partner && a.partnerIncome > own ? 0 : children + a.infirm;
          const basic = Math.max(0, 2 * (person + child * counted) - due);
          const lowWage = Math.max(
            0,
            Math.min(875, 0.0505 * pay(c)) - 0.05 * Math.max(0, own - 32_500, joint - 65_000),
          );
          return Math.min(due, basic) + lowWage;
        }
        default:
          return 0;
      }
    };
    const provinceTax = (c: TaxContext) => {
      if (!p) return { tax: 0, premium: 0 };
      const taxable = net(c);
      const amounts = lowest * sum(provincial.map((amount) => amount(c)));
      const alberta = a.province === 'AB' ? 0.25 * Math.max(0, amounts - y.albertaFloor) : 0;
      let due = Math.max(
        0,
        throughBands(taxable, bandsOf(p.rates, p.from)) - amounts - gifts(c).provincial - alberta,
      );
      if (a.province === 'ON') {
        const [from, higher] = y.ontario.surtax;
        due += 0.2 * Math.max(0, due - from) + 0.36 * Math.max(0, due - higher);
      }
      due = Math.max(0, due - reduction(c, due));
      const step = ONTARIO_PREMIUM.find(([from]) => taxable > from);
      const premium =
        a.province === 'ON' && step
          ? Math.min(step[3], step[1] + step[2] * (taxable - step[0]))
          : 0;
      return { tax: due, premium };
    };

    return {
      lines: [
        ...incomeLines(a.incomeTypes),
        ...income,
        ...credits,
        dividendCredit,
        ...paidOut,
        donations,
        political,
        ...automatic,
        auto('ca_cpp', 'shield', (c) => contributions(c).deducted, { law: 'ITA 60(e), 60(e.1)' }),
        ...workersBenefit,
      ],
      base: net,
      compute: (c) => {
        const taxable = net(c);
        const { owed } = contributions(c);
        const gross = throughBands(taxable, bandsOf(FEDERAL_RATES, y.from));
        const given = gifts(c);
        const amounts = CREDIT * sum(federal.map((amount) => amount(c)));
        // Credits above the first band's tax keep their old 15%.
        const topUp =
          0.0714 * Math.max(0, amounts + CREDIT * given.small - CREDIT * (y.from[0] ?? 0));
        const basic = Math.max(
          0,
          gross - amounts - given.federal - topUp - c.value('ca_dividends'),
        );
        const due = Math.max(0, basic - c.value('ca_political'));
        const abatement = quebec ? 0.165 * basic : 0;
        const back =
          abatement +
          c.value('ca_training') +
          sum([...paidOut, ...workersBenefit].map((line) => c.value(line.key)));
        const province = provinceTax(c);
        const extras = [
          { key: 'ca_provincial', amount: province.tax },
          { key: 'ca_health_premium', amount: province.premium },
          { key: 'ca_cpp', amount: owed },
          { key: 'ca_oas', amount: oasBack(c) },
        ];
        return {
          chargeable: taxable,
          tax: gross,
          credits: gross - due + back,
          extras,
          payable: due - back + sum(extras.map(({ amount }) => amount)),
        };
      },
    };
  },
  filing: (y, a) => ({
    form: 'T1',
    url: 'https://www.canada.ca/en/revenue-agency/services/e-services/cra-login-services.html',
    due: a.incomeTypes.includes('business') ? y.ends : undefined,
    payBy: y.due,
    keep: 6,
    guide: [
      'ca_open',
      ...(a.incomeTypes.includes('salary') ? ['check_pay'] : []),
      ...(a.incomeTypes.some((type) => type !== 'salary') ? ['add_income'] : []),
      'claims',
      'submit',
      'pay',
      ...(a.province === 'QC' ? ['ca_quebec'] : []),
      'keep',
    ],
    schedule: a.incomeTypes.some((type) => type !== 'salary')
      ? [
          instalment(`${y.year}-03-15`, 1, 4),
          instalment(`${y.year}-06-15`, 2, 4),
          instalment(`${y.year}-09-15`, 3, 4),
          instalment(`${y.year}-12-15`, 4, 4),
        ]
      : [],
  }),
});
