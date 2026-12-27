import { getThemeColorSwatch } from '~/constants/designSystem';
import { NO_REIMBURSEMENT } from '~/features/reimbursements/lib/reimbursementMath';
import { budgetPeriodsOn, shownGoals } from '~/services/widgets/planning';
import {
  changedWidgetPrefs,
  typedPrices,
  type WidgetPrefs,
  widgetPrefsOf,
} from '~/services/widgets/prefs';
import {
  buildMoney2TimeWidgetSnapshot,
  buildSampleWidgetSnapshot,
} from '~/services/widgetSnapshot.shared';
import type {
  Account,
  Category,
  PeriodBudget,
  RecurringTransactionRule,
  TransactionWithRelations,
  UserSettings,
} from '~/types';
import { monthCycleOf } from '~/utils/financialMonth';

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
  activeLedgerId: 'home',
  widgetPrefsJson: null,
} as unknown as UserSettings;

const choose = (change: Partial<WidgetPrefs>, from = settings): UserSettings => ({
  ...from,
  widgetPrefsJson: changedWidgetPrefs(from, change),
});

describe('widgetPrefsOf', () => {
  const usual = {
    theme: 'system',
    color: null,
    hideAmounts: false,
    showHours: true,
    categoryIds: [],
    goalId: null,
    budget: null,
    prices: [],
  };

  it('is the usual until something is chosen, and for what cannot be read', () => {
    expect(widgetPrefsOf(settings)).toEqual(usual);
    for (const widgetPrefsJson of ['', '{', 'null', '[]', '7', '{"ledgers":{"home":null}}']) {
      expect(widgetPrefsOf({ ...settings, widgetPrefsJson })).toEqual(usual);
    }
    const odd = JSON.stringify({
      theme: 'blue',
      color: 'pink',
      hideAmounts: 'yes',
      ledgers: {
        home: { categoryIds: 'food', goalId: 4, budget: 'day', prices: [0, -5, '9', 20] },
      },
    });
    expect(widgetPrefsOf({ ...settings, widgetPrefsJson: odd })).toEqual({
      ...usual,
      prices: [20],
    });
  });

  it('changes one choice and keeps the rest', () => {
    const chosen = choose({ goalId: 'japan' }, choose({ theme: 'dark', color: 'ocean' }));
    expect(widgetPrefsOf(chosen)).toEqual({
      ...usual,
      theme: 'dark',
      color: 'ocean',
      goalId: 'japan',
    });
    expect(widgetPrefsOf(choose({ color: null }, chosen))).toMatchObject({
      theme: 'dark',
      color: null,
    });
  });

  it('looks the same on every ledger, each with its own categories and goal', () => {
    const home = choose({ theme: 'dark', goalId: 'japan', prices: [10] });
    const shop = { ...home, activeLedgerId: 'shop' };
    expect(widgetPrefsOf(shop)).toEqual({ ...usual, theme: 'dark' });
    const both = choose({ goalId: 'van' }, shop);
    expect(widgetPrefsOf(both)).toMatchObject({ goalId: 'van', prices: [] });
    expect(widgetPrefsOf({ ...both, activeLedgerId: 'home' })).toMatchObject({
      goalId: 'japan',
      prices: [10],
    });
  });
});

const spent = (date: string, amount: number, categoryId = 'food') =>
  ({
    ...NO_REIMBURSEMENT,
    id: `${date}-${amount}`,
    type: 'expense',
    amount,
    currency: 'USD',
    date: `${date}T12:00:00`,
    categoryId,
  }) as unknown as TransactionWithRelations;
const income = { ...spent('2026-12-01', 4321, 'pay'), type: 'income' } as TransactionWithRelations;
const CATEGORIES = [
  ...['food', 'home', 'fun'].map((id) => ({ id, parentId: null, icon: '🍜' })),
  { id: 'coffee', parentId: 'food', icon: '' },
].map((category) => ({
  ...category,
  name: category.id,
  type: 'expense',
})) as unknown as Category[];
const goal = (id: string, balance: number) =>
  ({
    id,
    type: 'goal',
    name: id,
    currency: 'USD',
    startingBalance: balance,
    goalTargetAmount: 1000,
  }) as unknown as Account;
const budget = (period: PeriodBudget['period'], periodKey: string, totalAmount: number) =>
  ({
    id: period,
    period,
    periodKey,
    totalAmount,
    countUnbudgeted: true,
    lines: [{ id: period, categoryId: 'food', amount: totalAmount, sortOrder: 0 }],
  }) as unknown as PeriodBudget;

it('lists typed prices once each, the lowest first, without what is no price', () => {
  expect(typedPrices([200, 4.5, null, 200, 0, 80])).toEqual([4.5, 80, 200]);
  expect(typedPrices([null, 0])).toEqual([]);
});

const BUDGETS = [
  budget('month', '2026-12', 900),
  budget('week', '2026-12-21', 150),
  budget('year', '2026', 9000),
];

it('offers the budgets that run on the day, and the goals with something to reach', () => {
  const monthCycle = monthCycleOf(settings);
  expect(budgetPeriodsOn(BUDGETS, { dayKey: '2026-12-23', monthCycle })).toEqual([
    'week',
    'month',
    'year',
  ]);
  expect(budgetPeriodsOn(BUDGETS, { dayKey: '2026-12-28', monthCycle })).toEqual(['month', 'year']);
  const archived = { ...goal('old', 10), goalArchivedAt: '2026-01-01' } as Account;
  const open = { ...goal('open', 10), goalTargetAmount: null } as Account;
  expect(shownGoals([archived, goal('car', 700), open]).map(({ id }) => id)).toEqual(['car']);
});

describe('the widgets', () => {
  const build = (change: Partial<WidgetPrefs>) =>
    buildMoney2TimeWidgetSnapshot({
      settings: choose(change),
      isPro: true,
      getTrueHourlyRateForDate: () => 25,
      wage: {
        wageType: 'hourly',
        wageAmount: 25,
        hoursWorkedPerWeek: 40,
        workdaysPerWeek: 5,
        commuteMinutesPerWorkday: 0,
      },
      now: new Date('2026-12-23T15:00:00'),
      transactions: [
        ...[3, 4, 5, 6, 7].map((day) => spent(`2026-11-0${day}`, 211)),
        spent('2026-12-02', 333),
        spent('2026-12-22', 47, 'home'),
        spent('2026-12-23', 61),
        income,
      ],
      categories: CATEGORIES,
      accounts: [goal('japan', 380), goal('car', 700)],
      periodBudgets: BUDGETS,
      recurringRules: [
        {
          id: 'tv',
          name: 'TV',
          type: 'expense',
          amount: 17.9,
          currency: 'USD',
          logoId: null,
          categoryId: 'fun',
          recurrencePattern: 'monthly',
          recurrenceInterval: 1,
          nextRunDate: '2026-12-24',
          anchorDay: null,
          endDate: null,
          isActive: true,
          countsAsExpense: false,
          feeAmount: null,
          feeCurrency: null,
        } as unknown as RecurringTransactionRule,
      ],
    });

  it('take their own color and theme, or the app’s', () => {
    expect(build({})).toMatchObject({
      theme: 'system',
      accentLight: getThemeColorSwatch('rosewood', 'light'),
    });
    expect(build({ theme: 'dark', color: 'ocean' })).toMatchObject({
      theme: 'dark',
      accentLight: getThemeColorSwatch('ocean', 'light'),
      accentDark: getThemeColorSwatch('ocean', 'dark'),
    });
  });

  it('compare with last month in place of the hours of work', () => {
    expect(build({}).monthlyExpenseQuickLog.timeEquivalentLabel).toBe('17h 38m of work');
    const { monthlyExpenseQuickLog, today, savingsRate, priceInHours } = build({
      showHours: false,
    });
    expect(monthlyExpenseQuickLog.timeEquivalentLabel).toBe('$614 less than Nov');
    expect(today.timeLabel).toBe('');
    expect(savingsRate.timeEquivalentLabel).toBe('of income saved');
    // Hours are what this one is about.
    expect(priceInHours.rows[0]!.time).not.toBe('');
  });

  it('show no amount anywhere once they are hidden', () => {
    const texts = (value: unknown, path: string): [path: string, text: string][] =>
      typeof value === 'string'
        ? [[path, value]]
        : value !== null && typeof value === 'object'
          ? Object.entries(value).flatMap(([key, inner]) => texts(inner, `${path}.${key}`))
          : [];
    // Symbols, and "1.2K", hours or days of work.
    const tells = /\$|\d+(\.\d+)?K\b|\d+h|\d work/;
    const { currencySymbol: _symbol, ...shown } = build({});
    const { currencySymbol: _same, ...hidden } = build({ hideAmounts: true });
    expect(texts(shown, '').filter(([, text]) => tells.test(text)).length).toBeGreaterThan(30);
    expect(
      texts(hidden, '').filter(
        // How long a working day is is not the user's money.
        ([path, text]) => tells.test(text) && !path.endsWith('workDays.captionLabel'),
      ),
    ).toEqual([]);
    expect(hidden.monthlyExpenseQuickLog.expenseLabel).toBe('••••');
    expect(hidden.calendarMonth.days[0]).toMatchObject({ incomeLabel: '••••', expenseLabel: '' });
    expect(hidden.workDays.captionLabel).toBe('••••, at 8h a day');
    // The shapes stay: a chart, a ring, how deep a day is.
    expect(hidden.calendarMonth.days[1]!.level).toBeGreaterThan(0);
    expect(hidden.budgetRing.usageRatio).toBeGreaterThan(0);
  });

  it('offer the picked categories as they were picked, or the most used', () => {
    const tiles = (categoryIds: string[]) => build({ categoryIds }).quickAddSmall.categories;
    const names = (categoryIds: string[]) => tiles(categoryIds).map(({ name }) => name);
    expect(names([])).toEqual(['food', 'home', 'fun']);
    expect(names(['fun', 'home'])).toEqual(['fun', 'home']);
    // One since deleted, with nothing else picked.
    expect(names(['gone'])).toEqual(['food', 'home', 'fun']);
    // One inside another has its icon until it has its own.
    expect(tiles(['coffee', 'gone'])).toEqual([
      { name: 'coffee', emoji: '🍜', icon: null, url: expect.stringContaining('category=coffee') },
    ]);
  });

  it('show the picked goal and budget while they are there', () => {
    expect(build({}).goal.name).toBe('japan');
    expect(build({ goalId: 'car' }).goal.name).toBe('car');
    expect(build({ goalId: 'gone' }).goal.name).toBe('japan');

    expect(build({}).budgetRing).toMatchObject({ monthKey: '2026-12', remainingLabel: '$459' });
    expect(build({ budget: 'week' }).budgetRing).toMatchObject({
      monthKey: '2026-12-21',
      remainingLabel: '$42',
    });
    // The whole year's spending counts, also what is older than any other widget reads.
    expect(build({ budget: 'year' }).budgetRing).toMatchObject({
      monthKey: '2026',
      remainingLabel: '$7,504',
    });
  });

  it('list the user’s own prices, also when amounts are hidden', () => {
    expect(build({ prices: [5, 80] }).priceInHours.rows).toEqual([
      { price: '$5', time: '12m' },
      { price: '$80', time: '3h 12m' },
    ]);
    const { rows } = build({ prices: [5, 80], hideAmounts: true }).priceInHours;
    expect(rows).toEqual([
      { price: '$5', time: '••••' },
      { price: '$80', time: '••••' },
    ]);
  });

  it('look as chosen in the gallery too, over its own made-up month', () => {
    const sample = buildSampleWidgetSnapshot(
      choose({
        theme: 'light',
        color: 'ocean',
        goalId: 'car',
        categoryIds: ['food'],
        prices: [5],
      }),
    );
    expect(sample).toMatchObject({
      theme: 'light',
      accentLight: getThemeColorSwatch('ocean', 'light'),
      goal: { leftLabel: '$1,140 to go' },
    });
    expect(sample.quickAddSmall.categories).toHaveLength(7);
    expect(sample.priceInHours.rows).toHaveLength(4);
  });
});
