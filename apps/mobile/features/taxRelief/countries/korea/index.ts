import type { TaxAnswers } from '../../lib/questions';
import type { TaxContext, TaxLine } from '../../lib/rules';
import {
  auto,
  between,
  defineCountry,
  donation,
  eachOf,
  expense,
  floorTo,
  incomeLines,
  incomeQuestion,
  interim,
  MARITAL,
  RESIDENT,
  statement,
  sum,
  throughBands,
} from '../../lib/standard';
import { KOREA_YEARS, type KoreaFigures } from './figures';

/** Spending by card in the year, by the rate it counts at. */
interface CardSpending {
  credit: number;
  debit: number;
  culture: number;
  market: number;
  transport: number;
}

/** What pay is reduced by before anything is claimed (소득세법 47). */
function employmentDeduction(salary: number): number {
  const amount = throughBands(salary, [
    [5_000_000, 0.7],
    [15_000_000, 0.4],
    [45_000_000, 0.15],
    [100_000_000, 0.05],
    [Infinity, 0.02],
  ]);
  return floorTo(Math.min(amount, 20_000_000));
}

/** 신용카드 등 소득공제: what is spent above a quarter of pay, by how it was paid (조특법 126-2). */
function cardDeduction(
  y: KoreaFigures,
  salary: number,
  children: number,
  spent: CardSpending,
): number {
  const high = salary > 70_000_000;
  const specialCulture = y.cards.cultureAtAnyPay || !high;
  // Culture at high pay is card spending like any other, at a credit card's rate here.
  const credit = spent.credit + (specialCulture ? 0 : spent.culture);
  const { debit } = spent;
  const culture = specialCulture ? spent.culture : 0;
  const top = spent.market + spent.transport;
  const floor = salary / 4;
  if (credit + debit + culture + top <= floor) return 0;
  const middle = debit + culture;
  const minus =
    floor <= credit
      ? 0.15 * floor
      : floor <= credit + middle
        ? 0.15 * credit + 0.3 * (floor - credit)
        : 0.15 * credit + 0.3 * middle + 0.4 * (floor - credit - middle);
  const possible = Math.max(0, 0.15 * credit + 0.3 * middle + 0.4 * top - minus);
  const caps = high ? y.cards.basicHigh : y.cards.basic;
  const basic = Math.min(possible, caps[Math.min(children, 2)] ?? caps[2]);
  const special = 0.4 * top + 0.3 * culture;
  return floorTo(
    basic + Math.min(possible - basic, special, high ? y.cards.extraHigh : y.cards.extra),
  );
}

/** 근로소득세액공제, before small-firm relief (소득세법 59). */
function employmentCredit(salary: number, tax: number): number {
  const amount = tax <= 1_300_000 ? tax * 0.55 : 715_000 + (tax - 1_300_000) * 0.3;
  const cap =
    salary <= 33_000_000
      ? 740_000
      : salary <= 70_000_000
        ? Math.max(660_000, 740_000 - (salary - 33_000_000) * 0.008)
        : salary <= 120_000_000
          ? Math.max(500_000, 660_000 - (salary - 70_000_000) * 0.5)
          : Math.max(200_000, 500_000 - (salary - 120_000_000) * 0.5);
  return floorTo(Math.min(amount, cap));
}

/** Gifts to a party or another town: nearly all of the first 100,000 comes back, then a share. */
const firstHundred = (amount: number) => (Math.min(amount, 100_000) * 100) / 110;

const CARD_KEYS = {
  credit: 'kr_credit_card',
  debit: 'kr_debit_card',
  culture: 'kr_culture',
  market: 'kr_market',
  transport: 'kr_transport',
} as const;

/** How much of a mortgage's interest counts, by its term and repayment (소득세법 52⑤). */
const MORTGAGE_CAPS = {
  both: 20_000_000,
  one: 18_000_000,
  neither: 8_000_000,
  short: 6_000_000,
} as const;

/** Homes, tuition and the small firm credit count for employees alone. */
const isPaid = (a: TaxAnswers) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('salary');

/** South Korea (국세청): the year-end settlement for employees, the May return for the others. */
export const korea = defineCountry({
  code: 'KR',
  currency: 'KRW',
  terms: {
    authority: '국세청',
    portal: '홈택스 (Hometax)',
    login: '간편인증',
    document: '근로소득 원천징수영수증',
    salary: '총급여',
    withheld: '소득세 + 지방소득세',
  },
  copy: { otherIncomeInfo: 'tax_country.kr_other_income' },
  years: KOREA_YEARS,
  questions: [
    {
      key: 'about',
      questions: [
        RESIDENT,
        MARITAL,
        {
          key: 'spouseDepends',
          copy: 'kr_spouse',
          type: 'yes_no',
          initial: false,
          when: (a) => a.marital === 'married',
        },
        {
          key: 'newlyWed',
          copy: 'kr_newly_wed',
          type: 'yes_no',
          initial: false,
          when: (a) => a.marital === 'married',
          // The credit ends with 2026.
          years: [2026],
        },
        { key: 'woman', copy: 'kr_woman', type: 'yes_no', initial: false },
        incomeQuestion(['salary', 'business']),
        {
          key: 'expenseRate',
          copy: 'kr_expense_rate',
          type: 'number',
          unit: 'percent',
          initial: 64.1,
          max: 98,
          when: (a) => Array.isArray(a.incomeTypes) && a.incomeTypes.includes('business'),
        },
        {
          key: 'smallFirm',
          copy: 'kr_small_firm',
          type: 'choice',
          options: ['none', 'youth', 'other'],
          initial: 'none',
          when: isPaid,
        },
      ],
    },
    {
      key: 'family',
      questions: [
        {
          key: 'children',
          copy: 'kr_children',
          type: 'counts',
          rows: [
            { key: 'olderChildren', copy: 'kr_children_older' },
            { key: 'youngerChildren', copy: 'kr_children_younger' },
            { key: 'newborns', copy: 'kr_newborns' },
          ],
        },
        {
          key: 'dependants',
          copy: 'kr_dependants',
          type: 'counts',
          rows: [
            { key: 'parents', copy: 'kr_parents' },
            { key: 'seniors', copy: 'kr_seniors' },
            { key: 'disabledPeople', copy: 'kr_disabled' },
            { key: 'university', copy: 'kr_university', when: isPaid },
          ],
        },
      ],
    },
    {
      key: 'more',
      questions: [
        {
          key: 'home',
          copy: 'kr_home',
          type: 'choice',
          options: ['rent', 'jeonse', 'free', 'own', 'paid'],
          initial: 'rent',
          when: isPaid,
        },
        {
          key: 'mortgage',
          copy: 'kr_mortgage_kind',
          type: 'choice',
          options: ['both', 'one', 'neither', 'short'],
          initial: 'both',
          when: (a) => a.home === 'own',
        },
      ],
    },
  ],
  rules: (y, a) => {
    const employed = a.incomeTypes.includes('salary');
    const children = a.olderChildren + a.youngerChildren + a.newborns;
    const people = 1 + (a.spouseDepends ? 1 : 0) + children + a.parents;
    const singleParent = a.marital !== 'married' && children > 0;
    const personal =
      people * y.person +
      Math.min(a.seniors, people) * y.senior +
      Math.min(a.disabledPeople, people) * y.disabled +
      (singleParent ? y.singleParent : 0);
    const pay = (c: TaxContext) => c.income.salary;
    const incomeFromPay = (c: TaxContext) => pay(c) - employmentDeduction(pay(c));
    /** Without papers, a freelancer's costs are the simple rate of their code. */
    const fromBusiness = (c: TaxContext) => {
      const revenue = c.claimed('business_income');
      const rate = a.expenseRate / 100;
      const simple =
        Math.min(revenue, 40_000_000) * rate +
        Math.max(0, revenue - 40_000_000) * Math.max(0, rate * 1.4 - 0.4);
      return revenue - Math.max(c.claimed('business_expense'), floorTo(simple));
    };
    /** Income of every kind (종합소득금액), what several limits look at. */
    const allIncome = (c: TaxContext) =>
      Math.max(0, incomeFromPay(c) + fromBusiness(c) + c.income.other);

    const pensionOn = (salary: number) =>
      salary <= 0
        ? 0
        : 12 * between(y.pension.floor, salary / 12, y.pension.ceiling) * y.pension.rate;
    const healthOn = (salary: number) => {
      const health = Math.min(salary * y.health.rate, y.health.maxYear);
      return health * (1 + y.health.careShare) + salary * y.employment;
    };

    // Card spending counts together: each line shows what it adds to the ones before it.
    // Fares have no line of their own from 2027: they go in with the card that paid them.
    const cardKinds = (Object.keys(CARD_KEYS) as (keyof CardSpending)[]).filter(
      (kind) => kind !== 'transport' || y.cards.transport,
    );
    const cards = (c: TaxContext, upTo: number) => {
      const spent = { credit: 0, debit: 0, culture: 0, market: 0, transport: 0 };
      cardKinds.slice(0, upTo).forEach((kind) => (spent[kind] = c.claimed(CARD_KEYS[kind])));
      return cardDeduction(y, pay(c), children, spent);
    };
    const cardIcons = {
      credit: 'credit-card',
      debit: 'contactless-payment',
      culture: 'cinema',
      market: 'market-stall',
      transport: 'subway',
    };
    const cardLines = employed
      ? cardKinds.map((kind, index) =>
          expense(CARD_KEYS[kind], cardIcons[kind], null, {
            section: 'statements',
            needsReceipt: false,
            gives: (_, c) => cards(c, index + 1) - cards(c, index),
            official: '신용카드 등 사용액 소득공제',
            law: '조특법 126조의2',
            more: kind === 'transport',
          }),
        )
      : [];

    const pension = statement('kr_pension', 'retirement', null, {
      assumed: (c) => pensionOn(pay(c)),
      official: '국민연금보험료',
      law: '소득세법 51조의3',
    });
    const social = statement('kr_social', 'globe-shield', null, {
      assumed: (c) => healthOn(pay(c)),
      official: '건강·장기요양·고용보험료',
      law: '소득세법 52조',
    });

    // Only for a household with no home of its own.
    const housing: TaxLine[] = !employed
      ? []
      : a.home === 'own'
        ? [
            statement('kr_mortgage', 'house', MORTGAGE_CAPS[a.mortgage], {
              official: '장기주택저당차입금 이자상환액',
              law: '소득세법 52조⑤',
            }),
          ]
        : a.home === 'paid'
          ? []
          : [
              statement('kr_housing_savings', 'savings-jar', 3_000_000, {
                rate: 0.4,
                capOf: (c) => (pay(c) <= 70_000_000 ? 3_000_000 : 0),
                official: '주택청약종합저축',
                law: '조특법 87조',
              }),
              ...(a.home === 'jeonse'
                ? [
                    statement('kr_jeonse', 'apartment', 10_000_000, {
                      rate: 0.4,
                      official: '주택임차차입금 원리금상환액',
                      law: '소득세법 52조④',
                    }),
                  ]
                : []),
            ];
    const rent = expense('kr_rent', 'apartment', y.rent, {
      effect: 'tax',
      rate: 0.15,
      capOf: (c) => (pay(c) <= 80_000_000 && allIncome(c) <= 70_000_000 ? y.rent : 0),
      gives: (counted, c) =>
        counted * (pay(c) <= 55_000_000 && allIncome(c) <= 45_000_000 ? 0.17 : 0.15),
      official: '월세액',
      law: '조특법 95조의2',
    });
    const umbrella = statement('kr_umbrella', 'shield', 6_000_000, {
      capOf: (c) => {
        const income = Math.max(0, fromBusiness(c));
        const most =
          income <= 40_000_000
            ? 6_000_000
            : income <= 60_000_000
              ? 5_000_000
              : income <= 100_000_000
                ? 4_000_000
                : 2_000_000;
        // Never more than the business earns.
        return Math.min(most, income);
      },
      official: '소기업·소상공인 공제부금 (노란우산)',
      law: '조특법 86조의3',
    });
    const fund = statement('kr_growth_fund', 'investment-chart', 70_000_000, {
      gives: (counted) =>
        throughBands(counted, [
          [30_000_000, 0.4],
          [50_000_000, 0.2],
          [70_000_000, 0.1],
        ]),
      official: '국민성장집합투자증권저축',
      law: '조특법 91조의28',
      more: true,
    });

    // Credits: a share of what was paid comes off the tax.
    const medicalFloor = (c: TaxContext) => pay(c) * 0.03;
    const credits: TaxLine[] = employed
      ? [
          expense('kr_medical_self', 'medical-bag', null, {
            effect: 'tax',
            rate: 0.15,
            floorOf: (c) => Math.max(0, medicalFloor(c) - c.claimed('kr_medical_family')),
            official: '의료비 (본인·65세 이상·6세 이하·장애인)',
            law: '소득세법 59조의4②',
          }),
          expense('kr_medical_family', 'hospital', 7_000_000, {
            effect: 'tax',
            rate: 0.15,
            floorOf: medicalFloor,
            official: '의료비 (그 밖의 부양가족)',
            law: '소득세법 59조의4②',
          }),
          expense('kr_fertility', 'heart-pulse', null, {
            effect: 'tax',
            rate: 0.3,
            floorOf: (c) =>
              Math.max(
                0,
                medicalFloor(c) - c.claimed('kr_medical_family') - c.claimed('kr_medical_self'),
              ),
            official: '난임시술비',
            law: '소득세법 59조의4②',
            more: true,
          }),
          expense('kr_education_self', 'graduation-cap', null, {
            effect: 'tax',
            rate: 0.15,
            official: '교육비 (본인)',
            law: '소득세법 59조의4③',
          }),
          ...(children > 0
            ? [
                expense('kr_education_school', 'school', 3_000_000 * children, {
                  ...eachOf('child', children),
                  effect: 'tax',
                  rate: 0.15,
                  official: '교육비 (취학 전·초중고)',
                  law: '소득세법 59조의4③',
                }),
              ]
            : []),
          ...(a.university > 0
            ? [
                expense('kr_education_university', 'university', 9_000_000 * a.university, {
                  ...eachOf('person', a.university),
                  effect: 'tax',
                  rate: 0.15,
                  official: '교육비 (대학생)',
                  law: '소득세법 59조의4③',
                }),
              ]
            : []),
          statement('kr_insurance', 'shield', 1_000_000, {
            effect: 'tax',
            rate: 0.12,
            official: '보장성보험료',
            law: '소득세법 59조의4①',
          }),
          ...(a.disabledPeople > 0
            ? [
                statement('kr_insurance_disabled', 'hearing-aid', 1_000_000, {
                  effect: 'tax',
                  rate: 0.15,
                  official: '장애인전용보장성보험료',
                  law: '소득세법 59조의4①',
                  more: true,
                }),
              ]
            : []),
          ...(a.home === 'rent' ? [rent] : []),
        ]
      : [];
    /** More on a lower income; pay alone is measured before its deduction. */
    const pensionRate = (c: TaxContext) =>
      allIncome(c) <= 45_000_000 || (pay(c) <= 55_000_000 && fromBusiness(c) + c.income.other === 0)
        ? 0.15
        : 0.12;
    const savings: TaxLine[] = [
      statement('kr_pension_savings', 'piggy-bank', 6_000_000, {
        effect: 'tax',
        group: 'kr_retirement',
        gives: (counted, c) => counted * pensionRate(c),
        official: '연금계좌 (연금저축)',
        law: '소득세법 59조의3',
      }),
      statement('kr_irp', 'retirement', 9_000_000, {
        effect: 'tax',
        group: 'kr_retirement',
        gives: (counted, c) => counted * pensionRate(c),
        official: '연금계좌 (퇴직연금 IRP)',
        law: '소득세법 59조의3',
      }),
    ];
    const onGifts = (counted: number) =>
      throughBands(counted, [
        [10_000_000, 0.15],
        [Infinity, 0.3],
      ]);
    const toCharity = (c: TaxContext) => Math.min(c.claimed('kr_donations'), 0.3 * allIncome(c));
    const gifts = [
      donation('kr_donations', null, {
        effect: 'tax',
        gives: onGifts,
        capOf: (c) => 0.3 * allIncome(c),
        official: '기부금 (일반기부금, 종교단체 외)',
        law: '소득세법 59조의4④',
      }),
      donation('kr_religious', null, {
        effect: 'tax',
        gives: (counted, c) => onGifts(toCharity(c) + counted) - onGifts(toCharity(c)),
        // A tenth of income, and a fifth more for gifts that are not religious.
        capOf: (c) =>
          0.1 * allIncome(c) +
          Math.min(0.2 * allIncome(c), c.claimed('kr_donations')) -
          toCharity(c),
        official: '기부금 (종교단체)',
        law: '소득세법 59조의4④',
      }),
    ];
    /**
     * With a business, what these gifts have above 100,000 is a cost of it, not a
     * credit (조특법 58조, 76조).
     */
    const inBusiness = a.incomeTypes.includes('business');
    const above = (given: number) => Math.max(0, given - 100_000);
    const giftCosts = (c: TaxContext) =>
      inBusiness
        ? above(Math.min(c.claimed('kr_hometown'), 20_000_000, allIncome(c))) +
          above(Math.min(c.claimed('kr_political'), allIncome(c)))
        : 0;
    const alwaysGifts = [
      donation('kr_hometown', 20_000_000, {
        effect: 'tax',
        capOf: allIncome,
        gives: (counted) =>
          firstHundred(counted) +
          (inBusiness
            ? 0
            : throughBands(above(counted), [
                [100_000, 0.4],
                [Infinity, 0.15],
              ])),
        official: '고향사랑기부금',
        law: '조특법 58조',
        more: true,
      }),
      donation('kr_political', null, {
        effect: 'tax',
        gives: (given, c) => {
          const counted = Math.min(given, allIncome(c));
          return (
            firstHundred(counted) +
            (inBusiness
              ? 0
              : throughBands(above(counted), [
                  [29_900_000, 0.15],
                  [Infinity, 0.25],
                ]))
          );
        },
        official: '정치자금기부금',
        law: '조특법 76조',
        more: true,
      }),
    ];

    const familyCredit =
      (a.olderChildren === 0
        ? 0
        : a.olderChildren === 1
          ? y.child[0]
          : y.child[1] + (a.olderChildren - 2) * y.child[2]) +
      sum(
        Array.from(
          { length: a.newborns },
          (_, index) => y.birth[Math.min(children - a.newborns + index, 2)] ?? 0,
        ),
      ) +
      (a.newlyWed ? y.marriage : 0);
    const family =
      familyCredit > 0
        ? [
            auto('kr_family_credit', 'children', familyCredit, {
              effect: 'tax',
              law: '소득세법 59조의2',
            }),
          ]
        : [];
    const womanOf = (c: TaxContext) =>
      a.woman && !singleParent && allIncome(c) <= 30_000_000 ? y.woman : 0;
    const people_ = auto('kr_people', 'family-group', personal, {
      autoOf: (c) => personal + womanOf(c),
      law: '소득세법 50조, 51조',
    });
    const fromPay = employed
      ? [
          auto('kr_employment', 'salary', (c) => employmentDeduction(pay(c)), {
            law: '소득세법 47조',
          }),
        ]
      : [];

    // Without pay a gift to charity is a cost of the business alone (소득세법 34조).
    const inRouteA = employed ? [...credits, ...gifts] : credits;
    return {
      lines: [
        ...incomeLines(a.incomeTypes),
        ...credits,
        ...cardLines,
        ...housing,
        pension,
        ...(employed ? [social] : []),
        ...savings,
        ...(a.incomeTypes.includes('business') ? [umbrella] : []),
        fund,
        ...(employed ? gifts : []),
        ...alwaysGifts,
        ...fromPay,
        people_,
        ...family,
      ],
      groups: [{ key: 'kr_retirement', cap: 9_000_000, icon: 'piggy-bank' }],
      compute: (c) => {
        const v = (lines: readonly TaxLine[]) => sum(lines.map((line) => c.value(line.key)));
        const fromWork = incomeFromPay(c);
        const income = allIncome(c);
        const fixed = c.value('kr_people') + c.value('kr_pension');

        // A deposit loan and housing savings share 4m; only the savings count on both routes.
        const saved = c.value('kr_housing_savings');
        const loan =
          a.home === 'own'
            ? c.value('kr_mortgage')
            : Math.min(c.value('kr_jeonse'), Math.max(0, 4_000_000 - saved));
        const settle = (withClaims: boolean) => {
          const capped = Math.min(
            25_000_000,
            v(cardLines) +
              c.value('kr_umbrella') +
              c.value('kr_growth_fund') +
              saved +
              (withClaims ? loan : 0),
          );
          const off = fixed + capped + giftCosts(c) + (withClaims ? c.value('kr_social') : 0);
          const chargeable = floorTo(Math.max(0, income - off));
          const tax = floorTo(throughBands(chargeable, y.bands));
          const workShare = income > 0 ? Math.min(1, fromWork / income) : 0;
          // Relief for the young, older or disabled in a small firm, at most 2m a year.
          const relief =
            a.smallFirm === 'none' || !employed
              ? 0
              : Math.min(2_000_000, tax * workShare * (a.smallFirm === 'youth' ? 0.9 : 0.7));
          const credit = employed
            ? floorTo(employmentCredit(pay(c), tax * workShare) * (tax > 0 ? 1 - relief / tax : 1))
            : 0;
          const standard = employed ? 130_000 : 70_000;
          const rest =
            v(family) +
            v(savings) +
            v(alwaysGifts) +
            (withClaims ? v(inRouteA) : 0) +
            (withClaims ? 0 : standard);
          const credits_ = Math.min(tax, relief + credit + floorTo(rest));
          return { off, chargeable, tax, credits: credits_, due: tax - credits_ };
        };
        // The law gives whichever of the two costs less (소득세법 59조의4⑨).
        const claimed = settle(true);
        const standard = settle(false);
        const best = claimed.due <= standard.due ? claimed : standard;
        const local = floorTo(best.due * 0.1);
        return {
          chargeable: best.chargeable,
          tax: best.tax,
          credits: best.credits,
          extras: [{ key: 'local', amount: local }],
          payable: best.due + local,
        };
      },
    };
  },
  filing: (y, a) => {
    return a.incomeTypes.includes('business')
      ? {
          form: '종합소득세 신고서',
          url: 'https://www.hometax.go.kr',
          due: `${y.year + 1}-05-31`,
          keep: 5,
          schedule: [interim(`${y.year}-11-30`)],
        }
      : {
          form: '소득·세액공제신고서 (연말정산)',
          url: 'https://www.hometax.go.kr',
          keep: 5,
          guide: ['kr_data', 'kr_add', 'kr_employer', 'kr_result', 'kr_missed'],
        };
  },
});
