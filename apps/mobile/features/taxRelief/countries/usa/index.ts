import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  between,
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
  throughBands,
} from '../../lib/standard';
import { USA_YEARS } from './figures';

const round = (value: number) => Math.round(value + 1e-6);
/** How many started steps of `size` an amount goes past `from`. */
const started = (amount: number, from: number, size: number) =>
  Math.max(0, Math.ceil((amount - from) / size));
const full = (amount: number, from: number, size: number) =>
  Math.max(0, Math.floor((amount - from) / size));
/** 1 up to `from`, falling evenly to 0 at `to`. */
const fading = (amount: number, [from, to]: readonly [number, number]) =>
  between(0, (to - amount) / (to - from), 1);

/** United States federal income tax (IRS). State returns are separate. */
export const usa = defineCountry({
  code: 'US',
  currency: 'USD',
  terms: {
    authority: 'IRS',
    portal: 'IRS Free File',
    login: 'ID.me',
    document: 'W-2',
    salary: 'Box 1, wages, tips, other compensation',
    withheld: 'Box 2, federal income tax withheld',
  },
  copy: {
    otherIncomeInfo: 'tax_country.us_other_income',
    instalments: 'tax_country.us_estimated',
  },
  years: USA_YEARS,
  questions: [
    {
      key: 'about',
      questions: [
        // Citizens file wherever they live.
        { ...RESIDENT, copy: 'us_resident' },
        {
          key: 'status',
          copy: 'us_status',
          type: 'choice',
          options: ['single', 'joint', 'head', 'separate'],
          initial: 'single',
        },
        {
          key: 'age',
          copy: 'us_age',
          type: 'choice',
          options: ['under25', '25to49', '50to54', '55to64', '65plus'],
          names: {
            under25: '< 25',
            '25to49': '25-49',
            '50to54': '50-54',
            '55to64': '55-64',
            '65plus': '65+',
          },
          initial: '25to49',
        },
        {
          key: 'spouseAge',
          copy: 'us_spouse_age',
          type: 'choice',
          options: ['under50', '50to64', '65plus'],
          names: { under50: '< 50', '50to64': '50-64', '65plus': '65+' },
          initial: 'under50',
          when: (a) => a.status === 'joint',
        },
        incomeQuestion(['salary', 'business', 'rental', 'investment']),
        { key: 'workPlan', copy: 'us_work_plan', type: 'yes_no', initial: true },
        {
          key: 'spousePlan',
          copy: 'us_spouse_plan',
          type: 'yes_no',
          initial: true,
          when: (a) => a.status === 'joint' || a.status === 'separate',
        },
        {
          key: 'hsa',
          copy: 'us_hsa',
          type: 'choice',
          options: ['none', 'self', 'family'],
          initial: 'none',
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
            { key: 'children', copy: 'child_under', params: { age: 17 } },
            // Day care and college give nothing to someone married who files separately.
            { key: 'inCare', copy: 'us_in_care', when: (a) => a.status !== 'separate' },
            { key: 'dependents', copy: 'us_dependents' },
            { key: 'students', copy: 'us_students', when: (a) => a.status !== 'separate' },
            { key: 'blind', copy: 'us_blind', max: 2 },
          ],
        },
        {
          key: 'under24',
          copy: 'us_under_24',
          type: 'yes_no',
          initial: true,
          when: (a) => a.age === 'under25' && Number(a.students) > 0 && !a.children,
        },
      ],
    },
  ],
  rules: (y, a) => {
    const { status } = a;
    const joint = status === 'joint';
    const separate = status === 'separate';
    const two = joint ? 2 : 1;
    const half = separate ? 0.5 : 1;
    const over65 = (a.age === '65plus' ? 1 : 0) + (a.spouseAge === '65plus' ? 1 : 0);
    const from50 = a.age !== 'under25' && a.age !== '25to49';

    // Self-employment tax, half of it off income.
    const selfEmployment = (c: TaxContext) => {
      const net = Math.max(0, c.businessNet) * 0.9235;
      if (net < 400) return 0;
      const room = Math.max(0, y.socialSecurityCap - c.income.salary);
      return round(0.124 * Math.min(net, room) + 0.029 * net);
    };
    const interest = (c: TaxContext) => c.claimed('us_interest');
    const gains = (c: TaxContext) => c.claimed('us_dividends');
    /** Total income; a rental loss counts up to 25,000, less at higher incomes. */
    const besideRent = (c: TaxContext) =>
      c.income.salary + c.income.spouse + c.businessNet + interest(c) + gains(c) + c.income.other;
    /** The most of a loss on rent that comes off other income. */
    const rentLoss = (c: TaxContext) =>
      separate ? 0 : between(0, 25_000 - Math.max(0, besideRent(c) - 100_000) / 2, 25_000);
    const totalIncome = (c: TaxContext) =>
      Math.max(0, besideRent(c) + Math.max(-rentLoss(c), c.rentalNet));

    const business = a.incomeTypes.includes('business');
    /** What a business earns once half of its own tax is off, which its plans and premiums share. */
    const profit = (c: TaxContext) => Math.max(0, c.businessNet - round(selfEmployment(c) / 2));
    const plans = (c: TaxContext) => c.value('us_se_pension') + c.value('us_solo_401k');
    const hsaCap =
      y.hsa[a.hsa === 'family' ? 1 : 0] + (a.age === '55to64' || a.age === '65plus' ? 1_000 : 0);
    const aboveTheLine: TaxLine[] = [
      ...(a.hsa === 'none'
        ? []
        : [
            statement('us_hsa', 'health-insurance', hsaCap, {
              official: 'HSA deduction, Schedule 1 line 13 (Form 8889)',
              law: 'IRC § 223',
            }),
          ]),
      expense('us_educator', 'school', 350 * two, {
        ...eachOf('person', two),
        official: 'Educator expenses, Schedule 1 line 11',
        law: 'IRC § 62(a)(2)(D)',
        more: true,
      }),
      ...(business
        ? [
            statement('us_se_pension', 'retirement', y.sepLimit, {
              capOf: (c) => 0.2 * profit(c),
              official: 'SEP, SIMPLE and qualified plans, Schedule 1 line 16',
              law: 'IRC § 404',
            }),
            statement('us_solo_401k', 'savings-jar', null, {
              // The same fifth, and one's own deferral on top.
              capOf: (c) => {
                const own = y.deferral[from50 ? 1 : 0];
                const most = y.sepLimit + own - y.deferral[0];
                return Math.min(profit(c), most, 0.2 * profit(c) + own) - c.value('us_se_pension');
              },
              official: 'SEP, SIMPLE and qualified plans, Schedule 1 line 16',
              law: 'IRC § 402(g), 404(a)',
              more: true,
            }),
            statement('us_se_health', 'medical-bag', null, {
              // What a pension of the business took off first (Form 7206).
              capOf: (c) => profit(c) - plans(c),
              official: 'Self-employed health insurance, Schedule 1 line 17',
              law: 'IRC § 162(l)',
            }),
          ]
        : []),
    ];
    const beforeIra = (c: TaxContext) =>
      totalIncome(c) -
      round(selfEmployment(c) / 2) -
      sum(aboveTheLine.map((line) => c.value(line.key)));
    const iraOf = (older: boolean) => (older ? y.ira.from50 : y.ira.cap);
    const ownIra = iraOf(from50);
    const spouseIra = joint ? iraOf(a.spouseAge !== 'under50') : 0;
    const iraCap = ownIra + spouseIra;
    /** What one person's limit comes to, by their own plan at work and their spouse's. */
    const iraRoom = (c: TaxContext, cap: number, plan: boolean, other: boolean) => {
      const shared = separate ? y.ira.phase.separate : y.ira.spousal;
      const phase = plan ? y.ira.phase[status] : other ? shared : null;
      const share = phase ? fading(beforeIra(c), phase) : 1;
      return share === 0 || cap === 0 ? 0 : Math.max(200, Math.ceil((cap * share) / 10) * 10);
    };
    const ira = statement('us_ira', 'piggy-bank', iraCap, {
      capOf: (c) => {
        const theirs = (joint || separate) && a.spousePlan;
        const allowed =
          iraRoom(c, ownIra, a.workPlan, theirs) + iraRoom(c, spouseIra, theirs, a.workPlan);
        return Math.min(allowed, c.income.salary + c.income.spouse + Math.max(0, c.businessNet));
      },
      official: 'IRA deduction, Schedule 1 line 20',
      law: 'IRC § 219',
    });
    const loanFrom = y.studentLoan[joint ? 1 : 0];
    const studentLoan = statement('us_student_loan', 'graduation-cap', 2_500, {
      capOf: (c) =>
        2_500 *
        fading(beforeIra(c) - c.value('us_ira'), [loanFrom, loanFrom + (joint ? 30_000 : 15_000)]),
      official: 'Student loan interest deduction, Schedule 1 line 21',
      law: 'IRC § 221',
    });
    /** Adjusted gross income, what every limit below looks at. */
    const agi = (c: TaxContext) =>
      Math.max(0, beforeIra(c) - c.value('us_ira') - c.value('us_student_loan'));

    const cut = (counted: number, c: TaxContext) =>
      Math.max(0, counted - 100 * full(agi(c), 150_000 * two, 1_000));
    // Someone married gets most of these on a joint return only: they are left out for `separate`.
    const schedule1A: TaxLine[] = [
      ...(separate
        ? []
        : [
            statement('us_overtime', 'time-clock', 12_500 * two, {
              gives: cut,
              rate: 1,
              official: 'Qualified overtime compensation, Schedule 1-A',
              law: 'IRC § 225',
            }),
            statement('us_tips', 'tip-jar', 25_000, {
              // Of one's own business, up to its profit: known when there is no pay beside it.
              capOf: (c) =>
                c.income.salary + c.income.spouse > 0
                  ? Infinity
                  : profit(c) - plans(c) - c.value('us_se_health'),
              gives: cut,
              rate: 1,
              official: 'Qualified tips, Schedule 1-A',
              law: 'IRC § 224',
              more: true,
            }),
          ]),
      statement('us_car_loan', 'car', 10_000, {
        gives: (counted, c) => Math.max(0, counted - 200 * started(agi(c), 100_000 * two, 1_000)),
        rate: 1,
        official: 'Qualified passenger vehicle loan interest, Schedule 1-A',
        law: 'IRC § 163(h)(4)',
        more: true,
      }),
    ];

    const additions =
      (over65 + Math.min(a.blind, two)) * (joint || separate ? y.addition[1] : y.addition[0]);
    const standard = y.standard[status] + additions;
    const giftFree = 1_000 * two;
    const cash = donation('us_charity', null, {
      capShare: 0.6,
      official: 'Gifts by cash or check, Form 1040 line 12f or Schedule A line 11',
      law: 'IRC § 170',
    });
    const goods = donation('us_goods', null, {
      // Half of the income, with what was given in cash.
      capOf: (c) => 0.5 * agi(c) - c.value('us_charity'),
      beats: standard,
      official: 'Gifts other than by cash, Schedule A line 12',
      law: 'IRC § 170',
      more: true,
    });
    const itemised: TaxLine[] = [
      statement('us_mortgage', 'house', null, {
        beats: standard,
        official: 'Home mortgage interest, Schedule A line 8',
        law: 'IRC § 163(h)',
      }),
      statement('us_salt', 'property-tax', y.salt.cap * half, {
        capOf: (c) =>
          half * Math.max(10_000, y.salt.cap - 0.3 * Math.max(0, agi(c) / half - y.salt.from)),
        beats: standard,
        official: 'State and local taxes, Schedule A line 5',
        law: 'IRC § 164(b)',
      }),
      expense('us_medical', 'hospital', null, {
        floorShare: 0.075,
        beats: standard,
        official: 'Medical and dental expenses, Schedule A line 1',
        law: 'IRC § 213',
      }),
    ];
    const itemisedTotal = (c: TaxContext) => {
      const gifts = Math.max(0, c.value('us_charity') + c.value('us_goods') - 0.005 * agi(c));
      return sum(itemised.map((line) => c.value(line.key))) + gifts;
    };

    const tax = { effect: 'tax' } as const;
    const careRate = (c: TaxContext) => {
      const income = agi(c);
      const first = Math.max(0.35, 0.5 - 0.01 * started(income, 15_000, 2_000));
      const later = started(income, 75_000 * two, 2_000 * two);
      return Math.max(0.2, first - 0.01 * later);
    };
    const collegeFade = (c: TaxContext) => fading(agi(c), [80_000 * two, 90_000 * two]);
    const careCap = a.inCare > 1 ? 6_000 : 3_000;
    const ownEarnings = (c: TaxContext) =>
      // A loss of the business comes off wages here too.
      Math.max(0, c.income.salary + c.businessNet - round(selfEmployment(c) / 2));
    const credits: TaxLine[] = [
      ...(a.inCare > 0 && !separate
        ? [
            expense('us_child_care', 'childcare', careCap, {
              ...tax,
              // No more than was earned, by the one of a couple who earned less.
              capOf: (c) => (joint ? Math.min(ownEarnings(c), c.income.spouse) : ownEarnings(c)),
              gives: (counted, c) => round(counted * careRate(c)),
              official: 'Child and dependent care, Form 2441',
              law: 'IRC § 21',
            }),
          ]
        : []),
      ...(a.students > 0 && !separate
        ? [
            expense('us_college', 'university', 4_000 * a.students, {
              ...eachOf('person', a.students),
              ...tax,
              gives: (counted, c) => {
                const each = counted / a.students;
                const credit = Math.min(each, 2_000) + Math.max(0, each - 2_000) * 0.25;
                return round(credit * a.students * collegeFade(c));
              },
              official: 'American opportunity credit, Form 8863',
              law: 'IRC § 25A',
            }),
          ]
        : []),
      ...(separate
        ? []
        : [
            expense('us_learning', 'online-course', 10_000, {
              ...tax,
              rate: 0.2,
              gives: (counted, c) => round(counted * 0.2 * collegeFade(c)),
              official: 'Lifetime learning credit, Form 8863',
              law: 'IRC § 25A',
            }),
          ]),
      ...(y.saver
        ? [
            statement('us_saver', 'savings-jar', 2_000 * two, {
              ...eachOf('person', two),
              ...tax,
              gives: (counted, c) => {
                const limits = y.saver?.[status] ?? [0, 0, 0];
                const income = agi(c);
                const rate =
                  income <= limits[0]
                    ? 0.5
                    : income <= limits[1]
                      ? 0.2
                      : income <= limits[2]
                        ? 0.1
                        : 0;
                return counted * rate;
              },
              official: 'Retirement savings contributions credit, Form 8880',
              law: 'IRC § 25B',
              more: true,
            }),
          ]
        : []),
      ...(y.scholarship
        ? [
            donation('us_scholarship', y.scholarship * two, {
              ...eachOf('person', two),
              ...tax,
              official: 'Credit for gifts to scholarship granting organizations',
              law: 'IRC § 25F',
              more: true,
            }),
          ]
        : []),
    ];

    const senior = (c: TaxContext) =>
      separate ? 0 : over65 * Math.max(0, 6_000 - 0.06 * Math.max(0, agi(c) - 75_000 * two));
    const childCredits = (c: TaxContext) =>
      Math.max(
        0,
        a.children * y.childCredit +
          a.dependents * 500 -
          50 * started(agi(c), 200_000 * two, 1_000),
      );
    const earned = (c: TaxContext) => ownEarnings(c) + c.income.spouse;
    // Without children, the credit is for someone from 25 to 64 (either of a couple).
    const ofAge =
      a.children > 0 ||
      (a.age !== 'under25' && a.age !== '65plus') ||
      (joint && a.spouseAge !== '65plus');
    const middle = (amount: number) => Math.floor(amount / 50) * 50 + 25;
    const earnedCredit = (c: TaxContext) => {
      const [rate, upTo, most, fall, from, fromJoint] = y.earned[Math.min(a.children, 3)] ??
        y.earned[0] ?? [0, 0, 0, 0, 0, 0];
      const invested = interest(c) + gains(c) + Math.max(0, c.rentalNet);
      if (separate || !ofAge || invested > y.earnedLimit) return 0;
      const at = (income: number) => {
        if (income <= 0) return 0;
        const band = Math.floor(income / 50) * 50;
        const start = joint ? fromJoint : from;
        if (band + 50 > upTo && band <= start) return most;
        return band + 50 <= upTo
          ? middle(income) * rate
          : Math.max(0, most - (middle(income) - start) * fall);
      };
      // Adjusted income counts only from where the credit starts to fall.
      const start = joint ? fromJoint : from;
      const credit = at(earned(c));
      return round(agi(c) < start ? credit : Math.min(credit, at(agi(c))));
    };

    /** The whole return, for the lines that show what the law works out by itself. */
    const settle = (c: TaxContext) => {
      const income = agi(c);
      const extra = sum(schedule1A.map((line) => c.value(line.key))) + senior(c);
      const top = y.bands[status][5]?.[0] ?? Infinity;
      const all = itemisedTotal(c);
      const usual = standard + Math.min(c.value('us_charity'), giftFree);
      // Tips deducted by themselves are no business income here (§ 199A(c)(4)(D)): the business's
      // own, when there is no pay beside it.
      const ownTips = c.income.salary + c.income.spouse > 0 ? 0 : c.value('us_tips');
      const left = Math.max(0, profit(c) - c.value('us_se_health') - plans(c) - ownTips);
      /** A fifth of the profit, which shrinks at higher incomes for a business that pays no wages. */
      const deduction = (before: number) => {
        if (c.businessNet <= 0) return 0;
        const { from, least, leastFrom } = y.business;
        const shrunk = fading(before, [from[status], from[status] + 75_000 * two]);
        const fifth = Math.min(0.2 * left * shrunk, 0.2 * (before - Math.min(gains(c), before)));
        const active = left >= leastFrom;
        return Math.min(before, round(Math.max(fifth, active ? least : 0)));
      };
      // High incomes lose 2/37 of what is itemised above the start of the 37% band.
      const unlimited = Math.max(0, income - all - extra);
      const over = Math.max(0, income - extra - deduction(unlimited) - top);
      const itemisedNet = all - (2 / 37) * Math.min(all, over);
      const itemises = itemisedNet > usual;
      const before = Math.max(0, income - (itemises ? itemisedNet : usual) - extra);
      const qbi = deduction(before);
      const taxable = round(Math.max(0, before - qbi));

      const scale = (amount: number) => {
        if (amount >= 100_000) return round(throughBands(amount, y.bands[status]));
        const step = amount < 3_000 ? 25 : 50;
        return amount <= 0
          ? 0
          : round(throughBands(Math.floor(amount / step) * step + step / 2, y.bands[status]));
      };
      const ordinary = Math.max(0, taxable - gains(c));
      const [zero, fifteen] = y.gains[status];
      const onGains =
        0.15 * Math.max(0, Math.min(taxable, fifteen) - Math.max(ordinary, zero)) +
        0.2 * Math.max(0, taxable - Math.max(ordinary, fifteen));
      const regular = Math.min(scale(ordinary) + round(onGains), scale(taxable));

      // The alternative minimum tax adds the standard deduction or state tax back.
      const base = taxable + (itemises ? c.value('us_salt') : standard) + senior(c);
      const exemption = Math.max(
        0,
        y.minimum.exemption[status] - 0.5 * Math.max(0, base - y.minimum.from[status]),
      );
      const least = Math.max(0, base - exemption);
      const flat = Math.min(least, Math.max(0, least - gains(c)));
      const minimum =
        throughBands(flat, [
          [y.minimum.upper * half, 0.26],
          [Infinity, 0.28],
        ]) + (least > flat ? onGains : 0);
      return { income, taxable, itemises, qbi, tax: Math.max(regular, round(minimum)) };
    };

    return {
      lines: [
        ...incomeLines(a.incomeTypes),
        ...(a.incomeTypes.includes('investment')
          ? [investment('us_interest', 'bank'), investment('us_dividends', 'stocks')]
          : []),
        ...aboveTheLine,
        ira,
        ...(separate ? [] : [studentLoan]),
        ...schedule1A,
        cash,
        goods,
        ...itemised,
        ...credits,
        auto('us_standard', 'taxes', standard, {
          autoOf: (c) => (settle(c).itemises ? 0 : standard),
          law: 'IRC § 63',
        }),
        ...(over65 > 0 ? [auto('us_senior', 'elderly', senior, { law: 'IRC § 151(d)(5)' })] : []),
        ...(business
          ? [
              auto('us_se_half', 'freelance', (c) => round(selfEmployment(c) / 2), {
                law: 'IRC § 164(f)',
              }),
              auto('us_qbi', 'briefcase', (c) => settle(c).qbi, { law: 'IRC § 199A' }),
            ]
          : []),
        ...(a.children + a.dependents > 0
          ? [auto('us_children', 'children', childCredits, { ...tax, law: 'IRC § 24' })]
          : []),
        auto('us_earned_income', 'salary', earnedCredit, { ...tax, law: 'IRC § 32' }),
      ],
      joint,
      base: agi,
      compute: (c) => {
        const { income, taxable, tax: due } = settle(c);
        const value = (key: string) => c.value(key);
        const child = childCredits(c);
        /** What comes off with one education credit, part of which may be paid out. */
        const withStudy = (study: number, refunded: number) => {
          const before = Math.min(
            due,
            round(value('us_child_care') + study + value('us_saver') + value('us_scholarship')),
          );
          const childUsed = Math.min(due - before, child);
          const childBack = Math.min(
            child - childUsed,
            y.childRefund * a.children,
            Math.max(0, 0.15 * (earned(c) - 2_500)),
          );
          return before + childUsed + round(childBack) + round(refunded);
        };
        // Two fifths of the college credit can be paid out.
        const college = value('us_college');
        // Hardly any student under 24 is paid it, so not one without children here.
        const back = a.age === 'under25' && a.under24 && a.children === 0 ? 0 : 0.4;
        const credited =
          earnedCredit(c) + withStudy(college * (1 - back) + value('us_learning'), college * back);

        const working = c.income.salary + c.income.spouse + Math.max(0, c.businessNet) * 0.9235;
        const line = joint ? 250_000 : separate ? 125_000 : 200_000;
        const passive = interest(c) + gains(c) + Math.max(0, c.rentalNet);
        // An employer takes the extra 0.9% above 200,000 itself.
        const taken =
          Math.max(0, c.income.salary - 200_000) + Math.max(0, c.income.spouse - 200_000);
        const medicare = round(
          0.009 * Math.max(0, Math.max(0, working - line) - taken) +
            0.038 * Math.min(passive, Math.max(0, income - line)),
        );
        const extras = [
          { key: 'us_self_employment', amount: selfEmployment(c) },
          { key: 'us_medicare', amount: medicare },
        ];
        return {
          waits: Math.max(0, lossOf(c.rentalNet) - rentLoss(c)),
          chargeable: taxable,
          tax: due,
          credits: credited,
          extras,
          payable: due - credited + sum(extras.map(({ amount }) => amount)),
        };
      },
    };
  },
  filing: (y, a) => ({
    form: 'Form 1040',
    url: 'https://www.irs.gov/filing',
    keep: 3,
    guide: ['us_open', 'check_pay', 'claims', 'submit', 'pay', 'us_state', 'keep'],
    schedule: a.incomeTypes.some((type) => type !== 'salary')
      ? [
          instalment(`${y.year}-04-15`, 1, 4),
          instalment(`${y.year}-06-15`, 2, 4),
          instalment(`${y.year}-09-15`, 3, 4),
          // Moved by a weekend and Martin Luther King Jr. Day in 2028.
          instalment(y.year === 2027 ? '2028-01-18' : `${y.year + 1}-01-15`, 4, 4),
        ]
      : [],
  }),
});
