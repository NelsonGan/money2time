import type { InstalmentProgress } from '~/features/instalments/lib/instalmentPlan';
import { NO_REIMBURSEMENT } from '~/features/reimbursements/lib/reimbursementMath';
import { WidgetArtworkList } from '~/services/widgets/artwork';
import {
  counted,
  figureMoney,
  monthInPhrase,
  monthName,
  weekdayLetter,
} from '~/services/widgets/labels';
import { shelfPrice } from '~/services/widgets/planning';
import {
  buildMoney2TimeWidgetSnapshot,
  buildSampleWidgetSnapshot,
  type WidgetSnapshotInput,
} from '~/services/widgetSnapshot.shared';
import type {
  Account,
  BudgetTemplate,
  PeriodBudget,
  RateTable,
  RecurringTransactionRule,
  TransactionWithRelations,
  UserSettings,
} from '~/types';

const settings = {
  locale: 'en',
  currencyCode: 'USD',
  currencySymbol: '$',
  themeColor: 'rosewood',
  weekStartsOn: 1,
  firstDayOfMonth: 1,
  firstDayOverridesJson: null,
  workdayDisplayEnabled: false,
  workingHoursPerDay: 8,
  reimbursementsCountAsExpense: true,
} as UserSettings;

let nextId = 0;
function row(overrides: Partial<TransactionWithRelations>): TransactionWithRelations {
  nextId += 1;
  return {
    id: `t${nextId}`,
    type: 'expense',
    amount: 10,
    currency: 'USD',
    date: '2026-12-23T12:00:00',
    categoryId: null,
    note: null,
    countsAsExpense: false,
    deletedAt: null,
    ...NO_REIMBURSEMENT,
    ...overrides,
  } as TransactionWithRelations;
}

function rule(overrides: Partial<RecurringTransactionRule>): RecurringTransactionRule {
  return {
    id: 'rule',
    name: 'Rule',
    type: 'expense',
    amount: 10,
    currency: 'USD',
    logoId: null,
    categoryId: null,
    recurrencePattern: 'monthly',
    recurrenceInterval: 1,
    nextRunDate: '2026-12-24',
    anchorDay: null,
    endDate: null,
    isActive: true,
    countsAsExpense: false,
    feeAmount: null,
    feeCurrency: null,
    ...overrides,
  } as RecurringTransactionRule;
}

const build = (input: Partial<WidgetSnapshotInput>) =>
  buildMoney2TimeWidgetSnapshot({
    transactions: [],
    settings,
    isPro: true,
    getTrueHourlyRateForDate: () => 0,
    now: new Date('2026-12-23T15:00:00'),
    ...input,
  });

const spentOn = (date: string, amount: number, categoryId: string | null = null) =>
  row({ date, amount, categoryId });

describe('Today', () => {
  const logged = [
    spentOn('2026-12-01', 1200), // rent
    spentOn('2026-12-05', 40),
    spentOn('2026-12-09', 50),
    spentOn('2026-12-12', 60),
    spentOn('2026-12-20', 55),
  ];

  it('compares with the middle logged day, which one rent day cannot move', () => {
    const { today } = build({ transactions: [...logged, spentOn('2026-12-23T09:00:00', 11)] });
    expect(today).toMatchObject({
      amountLabel: '$11',
      usualLabel: 'Usual day $55',
      ratio: 0.2,
      isOver: false,
    });
  });

  it('knows no usual day until five days are logged, today not being one of them', () => {
    const { today } = build({
      transactions: [...logged.slice(1), spentOn('2026-12-23T09:00:00', 11)],
    });
    expect(today).toMatchObject({ usualLabel: '', ratio: 0, isOver: false });
  });
});

describe('the days ahead', () => {
  const transactions = [
    spentOn('2026-11-10', 100),
    spentOn('2026-12-17', 7),
    spentOn('2026-12-23T09:00:00', 20),
  ];

  it('starts tomorrow with nothing spent, and drops the oldest of the seven days', () => {
    const { today, weeklyExpense, frames } = build({ transactions });
    expect(today.amountLabel).toBe('$20');
    expect(weeklyExpense.totalLabel).toBe('$27');
    expect(frames[0]).toMatchObject({
      dayKey: '2026-12-24',
      today: { amountLabel: '$0' },
      weeklyExpense: { totalLabel: '$20' },
    });
  });

  it('are left out while the app is open', () => {
    const snapshot = build({ transactions, daysAhead: false });
    expect(snapshot.frames).toEqual([]);
    expect(snapshot.today).toEqual(build({ transactions }).today);
  });

  it('repeats nothing that stays the same', () => {
    const { frames } = build({ transactions });
    expect(frames[0]).not.toHaveProperty('calendarMonth');
    expect(frames[0]).not.toHaveProperty('savingsHistory');
    expect(frames[0]).not.toHaveProperty('goal');
  });

  it('turns to the new month on its first day, however far off it is', () => {
    const december = build({ transactions });
    const january = december.frames.find(({ dayKey }) => dayKey === '2027-01-01');
    expect(january?.monthlyExpenseQuickLog).toMatchObject({
      monthLabel: 'January',
      expenseLabel: '$0',
    });
    expect(january?.calendarMonth?.days).toHaveLength(31);

    const early = build({ transactions, now: new Date('2026-12-02T08:00:00') });
    expect(early.frames.map(({ dayKey }) => dayKey)).toContain('2027-01-01');
  });

  it('follows a month that starts on payday', () => {
    const { frames } = build({ transactions, settings: { ...settings, firstDayOfMonth: 25 } });
    const next = frames.find(({ dayKey }) => dayKey === '2026-12-25');
    expect(next?.monthlyExpenseQuickLog).toMatchObject({
      monthLabel: 'December',
      expenseLabel: '$0',
    });
  });
});

describe('against last month', () => {
  const november = [spentOn('2026-11-02', 300), spentOn('2026-11-28', 900)];

  it('compares with the same day of it, not with the whole of it', () => {
    const { monthlyExpenseQuickLog, moneyChick } = build({
      transactions: [...november, spentOn('2026-12-04', 200)],
    });
    expect(monthlyExpenseQuickLog.deltaLabel).toBe('$100 less than Nov');
    expect(moneyChick).toMatchObject({
      mood: 'below',
      titleLabel: 'vs November',
      valueLabel: '$100 less',
    });
  });

  it('stands in for the hours of work until there is an hourly value', () => {
    const transactions = [...november, spentOn('2026-12-04', 200)];
    const captions = (input: Parameters<typeof build>[0]) => {
      const { monthlyExpenseQuickLog, quickAddSmall } = build(input);
      return [monthlyExpenseQuickLog.timeEquivalentLabel, quickAddSmall.timeEquivalentLabel];
    };
    expect(captions({ transactions, getTrueHourlyRateForDate: () => 20 })).toEqual(
      Array(2).fill('10h of work'),
    );
    expect(captions({ transactions })).toEqual(Array(2).fill('$100 less than Nov'));
    expect(captions({})).toEqual(Array(2).fill('Set hourly value in app'));
  });

  it('ends its line at today, and last month’s at the end of this one', () => {
    const { chart } = build({
      transactions: [...november, spentOn('2026-12-04', 200)],
    }).monthlyExpenseQuickLog;
    expect(chart.days).toBe(31);
    expect(chart.current).toHaveLength(23);
    expect(chart.current.at(-1)).toBe(200);
    expect(chart.previous).toHaveLength(30);
    expect(chart.previous.at(-1)).toBe(1200);
  });

  it.each([
    [400, 'above', '$100 more'],
    [306, 'level', 'About the same'],
  ])('puts the chick in its mood for %d spent', (amount, mood, valueLabel) => {
    const { moneyChick } = build({ transactions: [...november, spentOn('2026-12-04', amount)] });
    expect(moneyChick).toMatchObject({ mood, valueLabel });
  });

  it('says nothing of a last month that has no spending', () => {
    const { monthlyExpenseQuickLog, moneyChick } = build({
      transactions: [spentOn('2026-12-04', 200)],
    });
    expect(monthlyExpenseQuickLog).toMatchObject({ deltaLabel: '', previousMonthLabel: '' });
    expect(moneyChick).toMatchObject({ mood: 'level', titleLabel: 'December' });
    expect(build({}).moneyChick).toMatchObject({ mood: 'quiet', valueLabel: 'Nothing yet' });
  });

  it('lets the chick sleep while all there is this month is dated ahead', () => {
    const { moneyChick } = build({ transactions: [...november, spentOn('2026-12-28', 500)] });
    expect(moneyChick).toMatchObject({ mood: 'quiet', valueLabel: 'Nothing yet' });
  });
});

describe('categories', () => {
  const categories = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) => ({
    id,
    parentId: null,
    name: id.toUpperCase(),
    icon: 'meal',
    type: 'expense' as const,
  }));

  it('counts a subcategory under its parent, and an album’s spending under the album', () => {
    const trip = spentOn('2026-12-03', 70, 'a');
    const { topCategories } = build({
      categories: [...categories, { ...categories[0], id: 'a2', parentId: 'a', name: 'A2' }],
      albums: [{ id: 'trip', name: 'Japan', icon: null }],
      albumIdByTransaction: new Map([[trip.id, 'trip']]),
      transactions: [trip, spentOn('2026-12-04', 20, 'a2'), spentOn('2026-12-05', 10, 'a')],
    });
    expect(topCategories.items).toMatchObject([
      { name: 'Japan', emoji: 'J', icon: null, percentLabel: '70%' },
      { name: 'A', icon: 'icon-meal.png', percentLabel: '30%' },
    ]);
  });

  it('gathers what does not fit, and what has no category, into one last block', () => {
    const { topCategories } = build({
      categories,
      transactions: [
        ...categories.map(({ id }, index) => spentOn('2026-12-03', 80 - index * 10, id)),
        spentOn('2026-12-03', 5),
      ],
    });
    expect(topCategories.items.map(({ name }) => name)).toEqual(['A', 'B', 'C', 'D', 'E', 'Other']);
    expect(topCategories.items.reduce((sum, { share }) => sum + share, 0)).toBeCloseTo(1);
  });

  it('offers the most used ones first on Quick Add, each with its own link', () => {
    const { quickAddSmall } = build({
      categories,
      transactions: [
        spentOn('2026-12-03', 5, 'c'),
        spentOn('2026-12-04', 5, 'c'),
        spentOn('2026-12-05', 900, 'b'),
        spentOn('2026-09-05', 5, 'f'), // too long ago to count
      ],
    });
    expect(quickAddSmall.categories.map(({ name }) => name)).toEqual([
      'C',
      'B',
      'A',
      'D',
      'E',
      'F',
      'G',
    ]);
    expect(quickAddSmall.categories[0].url).toBe('money2time://quick-add?type=expense&category=c');
  });
});

describe('Budget', () => {
  const categories = ['rent', 'food', 'fun', 'gifts'].map((id) => ({
    id,
    parentId: null,
    name: id,
    icon: 'meal',
  }));
  const budget = {
    id: 'b',
    period: 'month',
    periodKey: '2026-12',
    totalAmount: 1000,
    countUnbudgeted: true,
    lines: [
      { id: '1', categoryId: 'rent', amount: 500, sortOrder: 0 },
      { id: '2', categoryId: 'food', amount: 200, sortOrder: 1 },
      { id: '3', categoryId: 'fun', amount: 100, sortOrder: 2 },
      { id: '4', categoryId: 'gifts', amount: 200, sortOrder: 3 },
    ],
  } as PeriodBudget;
  const spent = [
    spentOn('2026-12-01', 500, 'rent'),
    spentOn('2026-12-10', 170, 'food'),
    spentOn('2026-12-12', 110, 'fun'),
    spentOn('2026-12-14', 60, 'gifts'),
  ];

  it('puts what needs watching first, and a rent paid in full last', () => {
    const { budgetBreakdown } = build({ categories, periodBudgets: [budget], transactions: spent });
    expect(budgetBreakdown.categories.map(({ name, leftLabel }) => [name, leftLabel])).toEqual([
      ['fun', '$10 over'],
      ['food', '$30 left'],
      ['gifts', '$140 left'],
      ['rent', '$0 left'],
    ]);
  });

  it('is ready for the next month, from the template the app will make it from', () => {
    const template = {
      id: 't',
      name: 'Monthly',
      period: 'month',
      currency: null,
      totalAmount: 1200,
      isDefault: true,
      countUnbudgeted: true,
      allocations: budget.lines,
    } as BudgetTemplate;
    const january = (budgetTemplates: BudgetTemplate[]) =>
      build({
        categories,
        periodBudgets: [budget],
        budgetTemplates,
        transactions: spent,
      }).frames.at(-1);
    expect(january([template])).toMatchObject({
      dayKey: '2027-01-01',
      budgetRing: { hasBudget: true, usageRatio: 0, remainingLabel: '$1,200' },
      budgetBreakdown: { monthLabel: 'January' },
    });
    expect(january([])?.budgetRing).toMatchObject({ hasBudget: false });
    // A budget deleted this month is not made again: neither is its widget's.
    const { budgetRing } = build({ budgetTemplates: [template], transactions: spent });
    expect(budgetRing.hasBudget).toBe(false);
  });

  it('reads in the budget’s own currency, this month and the next', () => {
    const abroad = { currency: 'EUR', fxRate: 2 };
    const template = {
      id: 't',
      name: 'Abroad',
      period: 'month',
      currency: 'EUR',
      totalAmount: 1200,
      isDefault: true,
      countUnbudgeted: true,
      allocations: [],
    } as unknown as BudgetTemplate;
    const { budgetRing, frames } = build({
      categories,
      periodBudgets: [{ ...budget, ...abroad } as PeriodBudget],
      budgetTemplates: [template],
      rateTable: { base: 'USD', rates: { USD: 1, EUR: 0.5 } } as unknown as RateTable,
      // $500 of it is €250, and what is planned for January €50.
      transactions: [
        spentOn('2026-12-01', 500, 'rent'),
        row({ date: '2027-01-01', amount: 50, currency: 'EUR', reportingAmount: 100 }),
      ],
    });
    expect(budgetRing).toMatchObject({ remainingLabel: '€750', usageRatio: 0.25 });
    expect(frames.at(-1)?.budgetRing).toMatchObject({ remainingLabel: '€1,150' });
  });

  it('shows no new week’s budget while one from another first day covers part of it', () => {
    // Made when weeks began on Sunday: it covers 20 to 26 December. They now begin
    // on Monday, so the next one, from the 28th, is free, but not that of the 21st.
    const week = { ...budget, id: 'w', period: 'week' } as PeriodBudget;
    const template = {
      id: 't',
      name: 'Weekly',
      period: 'week',
      currency: null,
      totalAmount: 90,
      isDefault: true,
      countUnbudgeted: true,
      allocations: [],
    } as unknown as BudgetTemplate;
    const on = (dayKey: string, now: string) =>
      build({
        categories,
        periodBudgets: [{ ...week, periodKey: '2026-12-20', totalAmount: 100 }],
        budgetTemplates: [template],
        now: new Date(now),
      }).frames.find((frame) => frame.dayKey === dayKey)?.budgetRing;
    expect(on('2026-12-27', '2026-12-20T12:00:00')).toMatchObject({ hasBudget: false });
    expect(on('2026-12-28', '2026-12-23T12:00:00')).toMatchObject({ remainingLabel: '$90' });
  });

  it('counts the whole year once the month’s budget gives way to the year’s', () => {
    const year = { ...budget, id: 'y', period: 'year', periodKey: '2026', totalAmount: 9000 };
    const { frames } = build({
      categories,
      now: new Date('2026-10-28T12:00:00'),
      periodBudgets: [{ ...budget, periodKey: '2026-10' }, year as PeriodBudget],
      transactions: [spentOn('2026-01-15', 2000, 'rent'), spentOn('2026-10-10', 300, 'food')],
    });
    const november = frames.find(({ dayKey }) => dayKey === '2026-11-01');
    expect(november?.budgetRing?.remainingLabel).toBe('$6,700');
  });

  it('warns of one nearly used up only while the month has further to go', () => {
    const foodOn = (now: string) =>
      build({
        categories,
        periodBudgets: [budget],
        transactions: spent,
        now: new Date(now),
      }).budgetBreakdown.categories.find(({ name }) => name === 'food');
    expect(foodOn('2026-12-15T12:00:00')).toMatchObject({ usageRatio: 0.85, isRunningOut: true });
    expect(foodOn('2026-12-30T12:00:00')).toMatchObject({ usageRatio: 0.85, isRunningOut: false });
  });
});

describe('Upcoming Bills', () => {
  it('lists what goes out, soonest first, and neither pay nor a move between accounts', () => {
    const { upcomingBills } = build({
      recurringRules: [
        rule({ id: 'rent', name: 'Rent', amount: 900, nextRunDate: '2027-01-01' }),
        rule({ id: 'tv', name: 'TV', amount: 12.5, logoId: 'global/netflix' }),
        rule({ id: 'pay', name: 'Pay', type: 'income', amount: 3000 }),
        rule({ id: 'save', name: 'Savings', type: 'transfer', amount: 100 }),
        rule({ id: 'off', name: 'Paused', isActive: false }),
      ],
    });
    expect(upcomingBills).toMatchObject({
      hasBills: true,
      titleLabel: '1 bill in 7 days',
      totalLabel: '$12.50',
      monthTotalLabel: '$12.50',
    });
    expect(upcomingBills.next.map(({ name, whenLabel }) => [name, whenLabel])).toEqual([
      ['TV', 'Tomorrow'],
      ['Rent', 'Jan 1'],
      ['TV', 'Jan 24'],
      ['Rent', 'Feb 1'],
    ]);
    expect(upcomingBills.week[1]).toMatchObject({
      dayNumber: 24,
      billCount: 1,
      icon: 'logo-global-netflix.png',
    });
    expect(upcomingBills.alsoDue).toBe(0);
  });

  it('fills its list with a monthly bill, and still names a yearly one months off', () => {
    const { upcomingBills } = build({
      recurringRules: [
        rule({
          id: 'domain',
          name: 'Domain',
          recurrencePattern: 'yearly',
          nextRunDate: '2027-11-02',
        }),
        rule({ id: 'tv', name: 'TV' }),
      ],
    });
    expect(upcomingBills.next.map(({ name, whenLabel }) => [name, whenLabel])).toEqual([
      ['TV', 'Tomorrow'],
      ['TV', 'Jan 24'],
      ['TV', 'Feb 24'],
      ['TV', 'Mar 24'],
    ]);
    const { upcomingBills: alone } = build({
      recurringRules: [
        rule({
          id: 'domain',
          name: 'Domain',
          recurrencePattern: 'yearly',
          nextRunDate: '2027-11-02',
        }),
      ],
    });
    expect(alone).toMatchObject({ hasBills: true, titleLabel: 'No bills in 7 days' });
    expect(alone.next.map(({ name, whenLabel }) => [name, whenLabel])).toEqual([
      ['Domain', 'Nov 2'],
    ]);
  });

  it('says how many others fall on the day of the next one', () => {
    const { upcomingBills, frames } = build({
      recurringRules: ['a', 'b', 'c'].map((id) => rule({ id, name: id })),
    });
    expect(upcomingBills).toMatchObject({ titleLabel: '3 bills in 7 days', alsoDue: 2 });
    // Once their day has gone, the next is a month on, with the same three.
    const later = frames.find(({ dayKey }) => dayKey === '2026-12-25')?.upcomingBills;
    expect(later).toMatchObject({ titleLabel: 'No bills in 7 days', alsoDue: 2 });
  });

  it('counts the month’s charges already made with the ones still to come', () => {
    const { upcomingBills, frames } = build({
      recurringRules: [
        rule({ id: 'tv', name: 'TV', amount: 12 }),
        rule({ id: 'gym', name: 'Gym', logoId: 'global/strava', nextRunDate: '2027-01-05' }),
      ],
      transactions: [row({ id: 'rr:gym:2026-12-05', amount: 40, date: '2026-12-05' })],
    });
    const december = {
      monthTotalLabel: '$52',
      month: expect.arrayContaining([
        // Under its rule's own logo, as on the day it was due.
        expect.objectContaining({ dayNumber: 5, billCount: 1, icon: 'logo-global-strava.png' }),
        expect.objectContaining({ dayNumber: 24, billCount: 1 }),
      ]),
    };
    expect(upcomingBills).toMatchObject(december);
    // The day after it was due, the TV is still one of the month's bills.
    const later = frames.find(({ dayKey }) => dayKey === '2026-12-25')?.upcomingBills;
    expect(later).toMatchObject({ titleLabel: 'No bills in 7 days', ...december });
  });

  it('keeps an instalment in the month’s total once it is paid', () => {
    const entry = { number: 1, transactionId: null, paidDateIso: null, amount: 50 };
    const plan = {
      rule: rule({ id: 'phone', name: 'Phone', categoryId: null }),
      complete: false,
      entries: [
        { ...entry, dateIso: '2026-12-10', paidDateIso: '2026-12-09T08:00:00', status: 'paid' },
        { ...entry, dateIso: '2026-12-28', status: 'upcoming' },
        { ...entry, dateIso: '2027-01-10', status: 'upcoming' },
      ],
    } as unknown as InstalmentProgress;
    const { upcomingBills } = build({ instalmentPlans: [plan] });
    expect(upcomingBills).toMatchObject({
      titleLabel: '1 bill in 7 days',
      monthTotalLabel: '$100',
    });
    expect(upcomingBills.month[8]).toMatchObject({ dayNumber: 9, billCount: 1 });
  });

  it('charges an instalment that is behind today, and one made at the rate of its day', () => {
    const entry = { transactionId: null, paidDateIso: null, amount: 50 };
    const plan = {
      rule: rule({ id: 'phone', name: 'Phone', currency: 'EUR' }),
      entries: [
        {
          ...entry,
          dateIso: '2026-12-01',
          paidDateIso: '2026-12-01',
          transactionId: 'first',
          status: 'paid',
        },
        { ...entry, dateIso: '2026-12-22', status: 'upcoming' },
      ],
    } as unknown as InstalmentProgress;
    const { upcomingBills } = build({
      instalmentPlans: [plan],
      transactions: [
        row({ id: 'first', amount: 50, currency: 'EUR', reportingAmount: 60, date: '2026-12-01' }),
      ],
      rateTable: { base: 'USD', rates: { USD: 1, EUR: 0.5 } } as unknown as RateTable,
    });
    expect(upcomingBills.next).toMatchObject([
      { name: 'Phone', whenLabel: 'Today', amountLabel: '$100' },
    ]);
    expect(upcomingBills.monthTotalLabel).toBe('$160');
  });

  it('asks for a first bill when there is none', () => {
    expect(build({}).upcomingBills).toMatchObject({
      hasBills: false,
      setupLabel: 'Add a recurring bill',
    });
  });
});

describe('Goal', () => {
  const goal = (overrides: Partial<Account>) =>
    ({
      id: 'g',
      type: 'goal',
      name: 'Goal',
      currency: 'USD',
      startingBalance: 0,
      goalTargetAmount: 1000,
      ...overrides,
    }) as Account;

  it('shows the first one still being saved for, in the user’s order', () => {
    const snapshot = build({
      accounts: [
        goal({ id: 'hidden', goalArchivedAt: '2026-01-01' }),
        goal({ id: 'done', name: 'Done' }),
        goal({ id: 'japan', name: 'Japan', goalCoverUri: 'goal-covers/9f3c.jpg' }),
        goal({ id: 'car', name: 'Car' }),
      ],
      accountBalances: [
        { accountId: 'done', balance: 1000 },
        { accountId: 'japan', balance: 380 },
      ],
    });
    expect(snapshot.goal).toMatchObject({
      name: 'Japan',
      ratio: 0.38,
      leftLabel: '$620 to go',
      cover: 'cover-goal-covers-9f3c.jpg',
      url: 'money2time://goals?id=japan',
    });
    expect(snapshot.artwork).toContainEqual({
      name: 'cover-goal-covers-9f3c.jpg',
      kind: 'cover',
      ref: 'goal-covers/9f3c.jpg',
    });
  });

  it('has further to go when more was taken out than put in, in the goal’s own currency', () => {
    const accounts = [goal({ currency: 'EUR', startingBalance: -100 })];
    expect(build({ accounts }).goal).toMatchObject({ leftLabel: '€1,100 to go', ratio: 0 });
  });

  it('keeps a reached goal when it is the only one, and asks for one when there is none', () => {
    const accounts = [goal({ goalAchievedAt: '2026-12-01' })];
    expect(build({ accounts }).goal).toMatchObject({ leftLabel: 'Reached', ratio: 1 });
    expect(build({}).goal).toMatchObject({ hasGoal: false, url: 'money2time://goals' });
  });
});

describe('hours of work', () => {
  it.each([
    [0.9, 1],
    [9, 10],
    [23, 20],
    [49.5, 50],
    [430, 500],
    [81_000, 100_000],
  ])('rounds %d to a price from a shelf', (value, price) => {
    expect(shelfPrice(value)).toBe(price);
  });

  it('lists what everyday prices cost, at the user’s own rate', () => {
    const { priceInHours } = build({ getTrueHourlyRateForDate: () => 15 });
    expect(priceInHours.titleLabel).toBe('1 hour = $15');
    expect(priceInHours.rows).toEqual([
      { price: '$10', time: '40m' },
      { price: '$50', time: '3h 20m' },
      { price: '$100', time: '6h 40m' },
      { price: '$500', time: '33h 20m' },
    ]);
    expect(build({}).priceInHours).toMatchObject({ hasRate: false, rows: [] });
  });

  it('counts the month’s work in the same days as its spending, commute included', () => {
    const { workDays } = build({
      transactions: [spentOn('2026-12-04', 1200)],
      getTrueHourlyRateForDate: () => 15,
      wage: {
        wageType: 'hourly',
        wageAmount: 18,
        hoursWorkedPerWeek: 40,
        workdaysPerWeek: 5,
        commuteMinutesPerWorkday: 60,
      },
    });
    // 1,200 / 15 = 80 h, ten days of 8; the month's 45 h weeks come to 25 of them.
    expect(workDays).toMatchObject({ hasRate: true, used: 10, total: 25 });
    expect(workDays.figureLabel).toBe('10 work days');
    expect(build({ getTrueHourlyRateForDate: () => 15 }).workDays.hasRate).toBe(false);
  });
});

describe('labels', () => {
  const dollars = { symbol: '$', isHidden: false };

  it('writes whole amounts without cents, however they were added up', () => {
    const sums = [10.1 + 10.2 + 9.7, 64.01 - 63.01, 99.999, 6.0046, 5670.4, 7267.4999999999];
    expect(sums.map((sum) => figureMoney(sum, dollars))).toEqual([
      '$30',
      '$1',
      '$100',
      '$6',
      '$5,670',
      '$7,268',
    ]);
    expect(figureMoney(12.5, dollars)).toBe('$12.50');
    expect(figureMoney(130.7, dollars, true)).toBe('$130.70');
    expect(figureMoney(999_999.6, dollars)).toBe('$1M');
  });

  it('counts the way a language does', () => {
    const days = (count: number, locale: string) =>
      counted('widgets.work_days', count, locale, { days: count });
    expect([days(1, 'en'), days(1.5, 'en')]).toEqual(['1 work day', '1.5 work days']);
    expect([days(1.5, 'fr'), days(2, 'fr')]).toEqual(['1.5 work day', '2 work days']);
  });

  it('names a weekday in a letter or two', () => {
    expect(weekdayLetter('2026-12-23', 'en')).toBe('W');
    expect(weekdayLetter('2026-12-23', 'vi')).toBe('T4');
    expect(weekdayLetter('2026-12-23', 'fil')).toHaveLength(1);
  });

  it('writes a month inside a phrase as the language does, and a capital on its own', () => {
    expect(monthInPhrase('2026-11', 'da')).toBe('november');
    expect(monthName('2026-11', 'da')).toBe('November');
  });
});

describe('artwork names', () => {
  it('gives one picture one file, and an emoji none', () => {
    const list = new WidgetArtworkList();
    expect(list.icon('meal')).toBe('icon-meal.png');
    expect(list.icon('dough/meal')).toBe('icon-dough-meal.png');
    expect(list.icon('meal')).toBe('icon-meal.png');
    expect(list.icon('custom:category-icons/9f3c.jpg')).toBe('icon-category-icons-9f3c.png');
    expect(list.icon('emoji:🍜')).toBeNull();
    expect(list.icon(null)).toBeNull();
    expect(list.logo('malaysia/tnb')).toBe('logo-malaysia-tnb.png');
    expect(list.all()).toHaveLength(4);
  });
});

describe('the gallery’s sample', () => {
  it('looks like a real month, whatever day it is made on', () => {
    const early = buildSampleWidgetSnapshot(settings, new Date('2026-12-02T08:00:00'));
    expect(early.monthlyExpenseQuickLog).toMatchObject({
      expenseLabel: '$1,284',
      timeEquivalentLabel: '85h 36m of work',
      deltaLabel: '$66 less than Nov',
    });
    expect(early).toMatchObject({
      dayKey: '2026-12-23',
      isPro: true,
      today: { amountLabel: '$24' },
      weeklyExpense: { totalLabel: '$275' },
      savingsRate: { rateLabel: '51%' },
      budgetRing: { remainingLabel: '$716' },
      upcomingBills: { titleLabel: '3 bills in 7 days', totalLabel: '$98.70' },
      goal: { leftLabel: '$1,140 to go' },
    });
    expect(early.frames).toEqual([]);
  });

  it('writes prices the size the currency writes them', () => {
    const rupiah = { ...settings, currencyCode: 'IDR', currencySymbol: 'Rp' };
    expect(buildSampleWidgetSnapshot(rupiah).today.amountLabel).toBe('Rp240,000');
  });

  it('is as full whatever the user’s own month and settings leave out', () => {
    for (const custom of [
      settings,
      { ...settings, firstDayOfMonth: 28 },
      // February starts on its 20th, so the month of the 10th is one of 50 days
      // and the one after it of nine.
      { ...settings, firstDayOverridesJson: '{"2027-02":20}' },
      { ...settings, firstDayOverridesJson: '{"2027-01":20}' },
      { ...settings, reimbursementsCountAsExpense: false },
    ]) {
      const february = buildSampleWidgetSnapshot(custom, new Date('2027-02-10T08:00:00'));
      expect(february.topCategories.items).toHaveLength(5);
      expect(february.upcomingBills.next).toHaveLength(4);
      expect(february.monthlyExpenseQuickLog.chart.current).toHaveLength(23);
      expect(february.monthlyExpenseQuickLog.expenseLabel).toBe('$1,284');
    }
  });
});
