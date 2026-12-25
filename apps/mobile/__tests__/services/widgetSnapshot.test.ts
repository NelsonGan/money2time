import { NO_REIMBURSEMENT } from '~/features/reimbursements/lib/reimbursementMath';
import { WIDGET_IDS } from '~/services/widgetRegistry';
import {
  buildMoney2TimeWidgetSnapshot,
  buildSavingsIncludePredicate,
  parseSavingsExclusions,
} from '~/services/widgetSnapshot.shared';
import type { PeriodBudget, TransactionWithRelations, UserSettings } from '~/types';

const baseSettings: UserSettings = {
  id: 'settings',
  appUserId: 'user',
  locale: 'en',
  currencyCode: 'USD',
  currencySymbol: '$',
  displayMode: 'money',
  workdayDisplayEnabled: false,
  workingHoursPerDay: 8,
  hapticsEnabled: true,
  transactionLocationsEnabled: false,
  transactionLocationAutoTag: true,
  themeMode: 'system',
  themeColor: 'sage',
  iconStyle: 'clay',
  appIcon: 'classic',
  accountLogoCountry: null,
  subscriptionLogoCountry: null,
  profileName: null,
  profileAvatarUri: null,
  onboardingCompleted: true,
  weekStartsOn: 1,
  firstDayOfMonth: 1,
  firstDayOverridesJson: null,
  biometricLockEnabled: false,
  biometricLockDelaySeconds: 0,
  autoBackupEnabled: false,
  autoBackupTarget: 'local',
  lastAutoBackupAt: null,
  lastAutoBackupError: null,
  autoFxRefreshEnabled: true,
  lastRateFetchAt: null,
  lastRateFetchError: null,
  fxCurrenciesJson: null,
  firstAppOpen: '2026-06-01T00:00:00.000Z',
  paymentQrUri: null,
  defaultPaybackAccountId: null,
  reimbursementsCountAsExpense: true,
  showTransactionAccount: true,
  showTransactionTime: false,
  showTransactionPerson: true,
  showInvestmentsInAccounts: false,
  includeInvestmentsInTotals: false,
  totalsCurrency: null,
  showAccountPickerBalances: true,
  hideAccountBalances: false,
  hideNetAssets: false,
  highlightRecurringTransactions: false,
  recurringCalendarDesign: 'spiral',
  navTabsJson: null,
  moneyPagesJson: null,
  stayOnMoneyPage: false,
  activeLedgerId: 'default',
  createdAt: '2026-06-01T00:00:00.000Z',
  updatedAt: '2026-06-01T00:00:00.000Z',
  deletedAt: null,
};

function transaction(overrides: Partial<TransactionWithRelations>): TransactionWithRelations {
  return {
    id: overrides.id ?? 'tx',
    type: overrides.type ?? 'expense',
    amount: overrides.amount ?? 0,
    currency: 'USD',
    dayOrder: null,
    instalmentRuleId: null,
    instalmentNumber: null,
    createdBy: null,
    memberId: null,
    albumGroupId: null,
    albumCategory: null,
    albumCategoryName: null,
    albumCategoryIcon: null,
    latitude: null,
    longitude: null,
    placeName: null,
    placeAddress: null,
    placeId: null,
    placeCategory: null,
    reportingCurrency: overrides.reportingCurrency ?? 'USD',
    reportingAmount: overrides.reportingAmount ?? overrides.amount ?? 0,
    fxRate: overrides.fxRate ?? 1,
    toAmount: overrides.toAmount ?? null,
    accountAmount: overrides.accountAmount ?? null,
    details: overrides.details ?? null,
    receiptUri: overrides.receiptUri ?? null,
    extraReceiptUris: overrides.extraReceiptUris ?? [],
    date: overrides.date ?? '2026-06-03T12:00:00.000Z',
    accountId: null,
    fromAccountId: null,
    toAccountId: null,
    categoryId: null,
    note: null,
    recurrencePattern: 'none',
    recurrenceInterval: 1,
    recurrenceEndDate: null,
    recurrenceParentId: null,
    sentiment: 'neutral',
    countsAsExpense: false,
    feeOfId: null,
    ...NO_REIMBURSEMENT,
    createdAt: '2026-06-03T12:00:00.000Z',
    updatedAt: '2026-06-03T12:00:00.000Z',
    deletedAt: null,
    ...overrides,
  };
}

describe('buildMoney2TimeWidgetSnapshot', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-06-03T08:00:00.000Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('builds the free monthly expense quick-log snapshot from current-month expenses', () => {
    const snapshot = buildMoney2TimeWidgetSnapshot({
      transactions: [
        transaction({ id: 'expense-1', amount: 30 }),
        transaction({ id: 'expense-2', amount: 45.5 }),
        transaction({ id: 'income', type: 'income', amount: 1000 }),
        transaction({ id: 'last-month', amount: 90, date: '2026-05-31T12:00:00.000Z' }),
        transaction({ id: 'deleted', amount: 500, deletedAt: '2026-06-03T12:00:00.000Z' }),
      ],
      settings: baseSettings,
      isPro: false,
      getTrueHourlyRateForDate: () => 15,
    });

    expect(snapshot.monthlyExpenseQuickLog).toMatchObject({
      widgetId: WIDGET_IDS.monthlyExpenseQuickLog,
      monthKey: '2026-06',
      expenseAmount: 75.5,
      expenseLabel: '$75.5',
      timeEquivalentLabel: '5h 2m of work',
      hasHourlyRate: true,
      incomeUrl: 'money2time://quick-add?type=income',
      expenseUrl: 'money2time://quick-add?type=expense',
    });
  });

  it('uses the working-day preference for widget time equivalents', () => {
    const snapshot = buildMoney2TimeWidgetSnapshot({
      transactions: [transaction({ amount: 120 })],
      settings: {
        ...baseSettings,
        workdayDisplayEnabled: true,
        workingHoursPerDay: 8,
      },
      isPro: false,
      getTrueHourlyRateForDate: () => 5,
    });

    expect(snapshot.monthlyExpenseQuickLog.timeEquivalentLabel).toBe('3d of work');
  });

  it('includes pro-only widget unlock urls while marking the current user tier', () => {
    const snapshot = buildMoney2TimeWidgetSnapshot({
      transactions: [],
      settings: baseSettings,
      isPro: false,
      getTrueHourlyRateForDate: () => 0,
    });

    expect(snapshot.isPro).toBe(false);
    expect(snapshot.widgets.some((widget) => widget.access === 'pro')).toBe(true);
    expect(snapshot.proUnlockUrlByWidgetId[WIDGET_IDS.weeklyExpense]).toBe(
      'money2time://pro?source=widget_weekly_expense',
    );
    expect(snapshot.proUnlockUrlByWidgetId[WIDGET_IDS.calendarMonth]).toBe(
      'money2time://pro?source=widget_calendar_month',
    );
    expect(snapshot.monthlyExpenseQuickLog.timeEquivalentLabel).toBe('Set hourly value in app');
  });

  it('builds the past-7-days expense bars ending on today', () => {
    const snapshot = buildMoney2TimeWidgetSnapshot({
      transactions: [
        transaction({ id: 'today', amount: 20, date: '2026-06-03T09:00:00.000Z' }),
        transaction({ id: 'today-2', amount: 5, date: '2026-06-03T12:00:00.000Z' }),
        transaction({ id: 'two-days-ago', amount: 60, date: '2026-06-01T12:00:00.000Z' }),
        transaction({
          id: 'income',
          type: 'income',
          amount: 999,
          date: '2026-06-03T12:00:00.000Z',
        }),
        transaction({ id: 'too-old', amount: 40, date: '2026-05-26T12:00:00.000Z' }),
        transaction({ id: 'deleted', amount: 70, deletedAt: '2026-06-03T12:00:00.000Z' }),
      ],
      settings: baseSettings,
      isPro: true,
      getTrueHourlyRateForDate: () => 15,
    });

    const weekly = snapshot.weeklyExpense;
    expect(weekly.days).toHaveLength(7);
    expect(weekly.days[6].dayKey).toBe('2026-06-03');
    expect(weekly.days[6].isToday).toBe(true);
    expect(weekly.days[6].amount).toBe(25);
    expect(weekly.days[4].amount).toBe(60);
    expect(weekly.totalAmount).toBe(85);
    expect(weekly.maxAmount).toBe(60);
    expect(weekly.totalLabel).toBe('$85');
  });

  it('builds the current-month calendar grid with per-day income and expense', () => {
    const snapshot = buildMoney2TimeWidgetSnapshot({
      transactions: [
        transaction({ id: 'exp', amount: 30, date: '2026-06-03T09:00:00.000Z' }),
        transaction({ id: 'inc', type: 'income', amount: 200, date: '2026-06-10T09:00:00.000Z' }),
        transaction({ id: 'other-month', amount: 99, date: '2026-05-15T09:00:00.000Z' }),
      ],
      settings: baseSettings,
      isPro: true,
      getTrueHourlyRateForDate: () => 15,
    });

    const calendar = snapshot.calendarMonth;
    expect(calendar.monthKey).toBe('2026-06');
    expect(calendar.days).toHaveLength(30);
    // June 1 2026 is a Monday; weekStartsOn Monday -> no leading spacers.
    expect(calendar.leadingSpacers).toBe(0);
    expect(calendar.weekdayLabels).toHaveLength(7);

    const june3 = calendar.days.find((day) => day.dayNumber === 3);
    expect(june3?.expense).toBe(30);
    expect(june3?.isToday).toBe(true);
    expect(june3?.incomeStronger).toBe(false);

    const june10 = calendar.days.find((day) => day.dayNumber === 10);
    expect(june10?.income).toBe(200);
    expect(june10?.incomeStronger).toBe(true);
    expect(june10?.isFuture).toBe(true);

    expect(calendar.totalIncome).toBe(200);
    expect(calendar.totalExpense).toBe(30);
  });

  it.each([
    ['2026-06-15', 0, 30],
    ['2026-09-15', 1, 30],
    ['2026-07-15', 2, 31],
    ['2026-10-01', 3, 31],
    ['2027-01-15', 4, 31],
    ['2026-08-15', 5, 31],
    ['2026-02-15', 6, 28],
    ['2028-02-15', 1, 29],
  ])('keeps every date when %s has %i leading blank cells', (today, leading, count) => {
    jest.setSystemTime(new Date(`${today}T12:00:00`));
    const { calendarMonth } = buildMoney2TimeWidgetSnapshot({
      transactions: [],
      settings: baseSettings,
      isPro: true,
      getTrueHourlyRateForDate: () => 0,
    });

    expect(calendarMonth.leadingSpacers).toBe(leading);
    expect(calendarMonth.days.map((day) => day.dayNumber)).toEqual(
      Array.from({ length: count }, (_, index) => index + 1),
    );
    expect(new Set(calendarMonth.days.map((day) => day.dayKey)).size).toBe(count);
    expect(calendarMonth.days[0].dayKey).toBe(`${today.slice(0, 7)}-01`);
  });

  it('keeps October 1–3 activity after the September boundary for either week start', () => {
    jest.setSystemTime(new Date('2026-10-01T12:00:00'));
    for (const weekStartsOn of [0, 1] as const) {
      const { calendarMonth } = buildMoney2TimeWidgetSnapshot({
        transactions: [
          transaction({ amount: 99, date: '2026-09-30T12:00:00' }),
          transaction({ amount: 10, date: '2026-10-01T12:00:00' }),
          transaction({ amount: 20, date: '2026-10-02T12:00:00' }),
          transaction({ amount: 30, date: '2026-10-03T12:00:00' }),
        ],
        settings: { ...baseSettings, weekStartsOn },
        isPro: true,
        getTrueHourlyRateForDate: () => 0,
      });

      expect(calendarMonth.leadingSpacers).toBe(weekStartsOn === 1 ? 3 : 4);
      expect(calendarMonth.days.slice(0, 3).map((day) => day.expense)).toEqual([10, 20, 30]);
      expect(calendarMonth.days[0].isToday).toBe(true);
      expect(calendarMonth.totalExpense).toBe(60);
    }
  });

  it('keeps unique full dates when an extended financial month repeats day numbers', () => {
    jest.setSystemTime(new Date('2026-09-15T12:00:00'));
    const { calendarMonth } = buildMoney2TimeWidgetSnapshot({
      transactions: [],
      settings: { ...baseSettings, firstDayOverridesJson: '{"2026-10":31}' },
      isPro: true,
      getTrueHourlyRateForDate: () => 0,
    });

    expect(calendarMonth.days).toHaveLength(60);
    expect(
      calendarMonth.days.filter((day) => day.dayNumber === 1).map((day) => day.dayKey),
    ).toEqual(['2026-09-01', '2026-10-01']);
    expect(new Set(calendarMonth.days.map((day) => day.dayKey)).size).toBe(60);
  });

  it('builds the savings-rate snapshot from current-month income and expense', () => {
    const snapshot = buildMoney2TimeWidgetSnapshot({
      transactions: [
        transaction({ id: 'inc', type: 'income', amount: 1000 }),
        transaction({ id: 'exp-1', amount: 200 }),
        transaction({ id: 'exp-2', amount: 120 }),
        transaction({
          id: 'other-month',
          type: 'income',
          amount: 5000,
          date: '2026-05-10T12:00:00.000Z',
        }),
        transaction({ id: 'deleted', amount: 999, deletedAt: '2026-06-03T12:00:00.000Z' }),
      ],
      settings: baseSettings,
      isPro: true,
      getTrueHourlyRateForDate: () => 20,
    });

    expect(snapshot.savingsRate).toMatchObject({
      widgetId: WIDGET_IDS.savingsRate,
      monthKey: '2026-06',
      income: 1000,
      expense: 320,
      saved: 680,
      rateLabel: '68%',
      savedCaption: 'Saved',
      savedLabel: '$680',
      expenseLabel: '$320',
      isPositive: true,
      hasIncome: true,
    });
    expect(snapshot.proUnlockUrlByWidgetId[WIDGET_IDS.savingsRate]).toBe(
      'money2time://pro?source=widget_savings_rate',
    );
  });

  it('marks the savings-rate snapshot as overspent when expenses exceed income', () => {
    const snapshot = buildMoney2TimeWidgetSnapshot({
      transactions: [
        transaction({ id: 'inc', type: 'income', amount: 100 }),
        transaction({ id: 'exp', amount: 124 }),
      ],
      settings: baseSettings,
      isPro: true,
      getTrueHourlyRateForDate: () => 20,
    });

    expect(snapshot.savingsRate).toMatchObject({
      saved: -24,
      rateLabel: '−24%',
      savedCaption: 'Overspent',
      savedLabel: '$24',
      isPositive: false,
      hasIncome: true,
    });
  });

  it('shows a placeholder savings rate when there is no income', () => {
    const snapshot = buildMoney2TimeWidgetSnapshot({
      transactions: [transaction({ id: 'exp', amount: 50 })],
      settings: baseSettings,
      isPro: true,
      getTrueHourlyRateForDate: () => 20,
    });

    expect(snapshot.savingsRate.rateLabel).toBe('—');
    expect(snapshot.savingsRate.hasIncome).toBe(false);
    expect(snapshot.savingsRate.savingsRate).toBe(0);
  });

  it('excludes savings-filtered categories (and their children) from the savings widgets', () => {
    const snapshot = buildMoney2TimeWidgetSnapshot({
      transactions: [
        transaction({ id: 'inc', type: 'income', amount: 1000, categoryId: 'salary' }),
        transaction({ id: 'exp-keep', amount: 300, categoryId: 'food' }),
        // Excluded directly by id, and via a child of an excluded parent.
        transaction({ id: 'exp-drop', amount: 200, categoryId: 'rent' }),
        transaction({ id: 'exp-drop-child', amount: 150, categoryId: 'rent-sub' }),
      ],
      settings: baseSettings,
      isPro: true,
      getTrueHourlyRateForDate: () => 20,
      categories: [
        { id: 'salary', parentId: null, name: 'Salary', icon: '💼' },
        { id: 'food', parentId: null, name: 'Food', icon: '🍜' },
        { id: 'rent', parentId: null, name: 'Rent', icon: '🏠' },
        { id: 'rent-sub', parentId: 'rent', name: 'Utilities', icon: '💡' },
      ],
      excludedSavingsExpenseCategoryIds: ['rent'],
    });

    // Only the $300 food expense counts → saved 700, rate 70%.
    expect(snapshot.savingsRate).toMatchObject({ income: 1000, expense: 300, saved: 700 });
    const currentMonth = snapshot.savingsHistory.months[0];
    expect(currentMonth).toMatchObject({ income: 1000, expense: 300, saved: 700 });
  });

  it('totals foreign-currency transactions in the reporting currency, not the entered one', () => {
    // A ¥82,935 hotel is RM2,154.04 in the reporting currency. Summing the
    // entered `amount` would report ~85K instead of ~2.2K.
    const foreign = (overrides: Partial<TransactionWithRelations>) =>
      transaction({
        currency: 'JPY',
        reportingCurrency: 'MYR',
        fxRate: 0.02597,
        ...overrides,
      });

    const snapshot = buildMoney2TimeWidgetSnapshot({
      transactions: [
        foreign({
          id: 'hotel',
          amount: 82_935,
          reportingAmount: 2154.04,
          date: '2026-06-03T09:00:00.000Z',
        }),
        foreign({
          id: 'lunch',
          amount: 6900,
          reportingAmount: 179.21,
          date: '2026-06-02T09:00:00.000Z',
        }),
        transaction({
          id: 'home-currency',
          amount: 100,
          reportingAmount: 100,
          date: '2026-06-03T09:00:00.000Z',
        }),
        foreign({
          id: 'salary',
          type: 'income',
          amount: 300_000,
          reportingAmount: 7791,
          date: '2026-06-01T09:00:00.000Z',
        }),
      ],
      settings: baseSettings,
      isPro: true,
      getTrueHourlyRateForDate: () => 0,
    });

    expect(snapshot.monthlyExpenseQuickLog.expenseAmount).toBe(2433.25);
    expect(snapshot.quickAddSmall.expenseAmount).toBe(2433.25);
    expect(snapshot.weeklyExpense.totalAmount).toBe(2433.25);
    expect(snapshot.weeklyExpense.days[6].amount).toBe(2254.04);
    expect(snapshot.calendarMonth.totalExpense).toBe(2433.25);
    expect(snapshot.calendarMonth.totalIncome).toBe(7791);
    expect(snapshot.savingsRate).toMatchObject({ income: 7791, expense: 2433.25 });
    expect(snapshot.savingsHistory.months[0]).toMatchObject({
      income: 7791,
      expense: 2433.25,
    });
  });

  it('builds the calendar grid over the financial month when the cycle starts mid-month', () => {
    // firstDayOfMonth 25 → the period containing Jun 3 runs May 25..Jun 24 and
    // is labelled by the month it starts in, matching the in-app calendar grid.
    const snapshot = buildMoney2TimeWidgetSnapshot({
      transactions: [
        transaction({ id: 'in-period-jun', amount: 30, date: '2026-06-03T09:00:00.000Z' }),
        transaction({ id: 'in-period-may', amount: 12, date: '2026-05-26T09:00:00.000Z' }),
        transaction({
          id: 'inc',
          type: 'income',
          amount: 200,
          date: '2026-06-10T09:00:00.000Z',
        }),
        // Before the cycle start — belongs to the previous financial month.
        transaction({ id: 'previous-period', amount: 99, date: '2026-05-20T09:00:00.000Z' }),
      ],
      settings: { ...baseSettings, firstDayOfMonth: 25, weekStartsOn: 0 },
      isPro: true,
      getTrueHourlyRateForDate: () => 0,
    });

    const calendar = snapshot.calendarMonth;
    expect(calendar.monthKey).toBe('2026-05');
    expect(calendar.monthLabel).toBe('May 2026');
    expect(calendar.days).toHaveLength(31);
    expect(calendar.days[0].dayKey).toBe('2026-05-25');
    expect(calendar.days[0].dayNumber).toBe(25);
    expect(calendar.days[30].dayKey).toBe('2026-06-24');
    // 2026-05-25 is a Monday; with Sunday as the first column that is index 1.
    expect(calendar.leadingSpacers).toBe(1);

    expect(calendar.totalExpense).toBe(42);
    expect(calendar.totalIncome).toBe(200);
    expect(calendar.days.find((day) => day.dayKey === '2026-05-20')).toBeUndefined();

    // The month total widgets read the same financial month.
    expect(snapshot.monthlyExpenseQuickLog.monthKey).toBe('2026-05');
    expect(snapshot.monthlyExpenseQuickLog.expenseAmount).toBe(42);
  });

  it('falls back to the entered amount when a row has no reporting snapshot', () => {
    const snapshot = buildMoney2TimeWidgetSnapshot({
      transactions: [
        // Legacy single-currency rows predate the reporting-currency columns.
        transaction({ id: 'legacy', amount: 40, reportingAmount: null }),
        transaction({ id: 'legacy-income', type: 'income', amount: 500, reportingAmount: null }),
      ],
      settings: baseSettings,
      isPro: true,
      getTrueHourlyRateForDate: () => 0,
    });

    expect(snapshot.monthlyExpenseQuickLog.expenseAmount).toBe(40);
    expect(snapshot.savingsRate).toMatchObject({ income: 500, expense: 40 });
  });
});

function periodBudget(overrides: Partial<PeriodBudget>): PeriodBudget {
  return {
    id: 'b',
    period: 'month',
    periodKey: '2026-10',
    templateId: null,
    templateName: null,
    templateEmoji: null,
    totalAmount: 100,
    countUnbudgeted: true,
    currency: null,
    fxRate: null,
    lines: [],
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z',
    deletedAt: null,
    ...overrides,
  };
}

describe('budget widgets', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-10-28T12:00:00')); // a Wednesday
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  const build = (periodBudgets: PeriodBudget[]) =>
    buildMoney2TimeWidgetSnapshot({
      transactions: [
        transaction({ id: 'this-week', amount: 30, date: '2026-10-27T12:00:00' }),
        transaction({ id: 'last-week', amount: 50, date: '2026-10-20T12:00:00' }),
      ],
      settings: { ...baseSettings, weekStartsOn: 1 },
      isPro: true,
      getTrueHourlyRateForDate: () => 0,
      periodBudgets,
    });

  it('shows the running month first, counting today in the days left', () => {
    const { budgetRing } = build([
      periodBudget({ id: 'w', period: 'week', periodKey: '2026-10-26', totalAmount: 60 }),
      periodBudget({ id: 'm', totalAmount: 1000 }),
    ]);
    expect(budgetRing).toMatchObject({ hasBudget: true, monthKey: '2026-10' });
    expect(budgetRing.daysLeftLabel).toBe('4 days left'); // 28–31 Oct
  });

  it('falls back to the running week, counting only its days', () => {
    const { budgetRing, budgetBreakdown } = build([
      periodBudget({ id: 'w', period: 'week', periodKey: '2026-10-26', totalAmount: 60 }),
      periodBudget({ id: 'y', period: 'year', periodKey: '2026', totalAmount: 5000 }),
    ]);
    expect(budgetRing).toMatchObject({ hasBudget: true, monthKey: '2026-10-26' });
    expect(budgetRing.usageRatio).toBeCloseTo(0.5);
    expect(budgetRing.daysLeftLabel).toBe('5 days left'); // Wed–Sun
    expect(budgetBreakdown.monthLabel).toBe('Oct 26 – Nov 1');
  });

  it('falls back to the running year, then to the set-up state', () => {
    expect(build([periodBudget({ period: 'year', periodKey: '2026' })]).budgetRing.monthKey).toBe(
      '2026',
    );
    expect(build([periodBudget({ periodKey: '2026-09' })]).budgetRing.hasBudget).toBe(false);
  });
});

// The widgets only read recent rows, so the builder drops the rest up front.
// What it keeps has to cover every widget's own window.
describe('the rows the widgets read', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-10-28T12:00:00'));
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  const recent = [
    transaction({ id: 'today', amount: 30, date: '2026-10-28T09:00:00' }),
    transaction({ id: 'last-week', amount: 50, date: '2026-10-21T12:00:00' }),
    transaction({ id: 'pay', type: 'income', amount: 4000, date: '2026-10-01T12:00:00' }),
    transaction({ id: 'august', amount: 200, date: '2026-08-15' }),
  ];
  const build = (transactions: TransactionWithRelations[], periodBudgets: PeriodBudget[] = []) =>
    buildMoney2TimeWidgetSnapshot({
      transactions,
      settings: baseSettings,
      isPro: true,
      getTrueHourlyRateForDate: () => 0,
      periodBudgets,
    });
  const withoutStamp = (snapshot: ReturnType<typeof build>) => ({ ...snapshot, generatedAt: '' });

  it('gives the same snapshot with years of older history added', () => {
    const history = Array.from({ length: 400 }, (_, index) =>
      transaction({
        id: `old-${index}`,
        type: index % 5 === 0 ? 'income' : 'expense',
        amount: 10 + index,
        date: new Date(Date.UTC(2021, 0, 1 + index * 4, 12)).toISOString(),
      }),
    );
    const budgets = [periodBudget({ totalAmount: 1000 })];
    expect(withoutStamp(build([...recent, ...history], budgets))).toEqual(
      withoutStamp(build(recent, budgets)),
    );
  });

  it('counts the whole of the oldest month in the savings history, and nothing before it', () => {
    // Six months to October: May is the first.
    const months = build([
      ...recent,
      transaction({ id: 'may-first', amount: 70, date: '2026-05-01' }),
      transaction({ id: 'april-last', amount: 900, date: '2026-04-30T23:00:00' }),
    ]).savingsHistory.months;
    expect(months.find((month) => month.monthKey === '2026-05')?.expense).toBe(70);
    expect(months.some((month) => month.monthKey === '2026-04')).toBe(false);
  });

  it('counts spending from the start of a running year budget', () => {
    const { budgetRing } = build(
      [...recent, transaction({ id: 'january', amount: 420, date: '2026-01-02T12:00:00' })],
      [periodBudget({ period: 'year', periodKey: '2026', totalAmount: 1000 })],
    );
    // 30 + 50 + 200 + 420 of 1000.
    expect(budgetRing.usageRatio).toBeCloseTo(0.7);
  });

  it('keeps a row whose date cannot be read, as before', () => {
    expect(() => build([...recent, transaction({ id: 'odd', date: 'soon' })])).not.toThrow();
  });
});

describe('savings widget filter modes', () => {
  const categories = [
    { id: 'salary', parentId: null },
    { id: 'bonus', parentId: 'salary' },
    { id: 'gift', parentId: null },
    { id: 'food', parentId: null },
  ];
  const row = (type: 'income' | 'expense', categoryId: string | null) =>
    ({ type, categoryId }) as TransactionWithRelations;

  it('reads the picks as exclusions by default, as before', () => {
    const include = buildSavingsIncludePredicate(categories, ['salary'], []);
    expect(include(row('income', 'bonus'))).toBe(false);
    expect(include(row('income', 'gift'))).toBe(true);
    expect(include(row('income', null))).toBe(true);
    expect(include(row('expense', 'food'))).toBe(true);
  });

  it('keeps only the picked categories (and their children) in include mode', () => {
    const include = buildSavingsIncludePredicate(categories, ['salary'], [], 'include', 'exclude');
    expect(include(row('income', 'bonus'))).toBe(true);
    expect(include(row('income', 'gift'))).toBe(false);
    expect(include(row('income', null))).toBe(false);
    // The expense list is empty, so it filters nothing whatever its mode.
    expect(include(row('expense', 'food'))).toBe(true);
  });

  it('parses each savings row mode out of the insights preferences', () => {
    const json = JSON.stringify({
      excludedSavingsIncomeCategoryIds: ['salary'],
      excludedSavingsExpenseCategoryIds: ['food'],
      insightsFilterModes: { savingsIncomeCategories: 'include' },
    });
    expect(parseSavingsExclusions(json)).toEqual({
      income: ['salary'],
      expense: ['food'],
      incomeMode: 'include',
      expenseMode: 'exclude',
    });
    expect(parseSavingsExclusions(null)).toMatchObject({
      incomeMode: 'exclude',
      expenseMode: 'exclude',
    });
  });
});
