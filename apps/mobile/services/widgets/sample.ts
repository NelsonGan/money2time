import type { InstalmentProgress } from '~/features/instalments/lib/instalmentPlan';
import { NO_REIMBURSEMENT } from '~/features/reimbursements/lib/reimbursementMath';
import { I18n } from '~/lib/i18n';
import type {
  Account,
  Category,
  PeriodBudget,
  RecurringTransactionRule,
  TransactionWithRelations,
  UserSettings,
  WageConfig,
} from '~/types';
import {
  addFinancialMonths,
  financialMonthDayKeys,
  financialMonthKeyForDate,
  financialMonthStartDate,
  monthCycleOf,
} from '~/utils/financialMonth';
import { dateFromDayKeyLocal, normalizeMoneyAmount } from '~/utils/formatters';
import { addDaysToDayKey } from '~/utils/recurringRules';

import type { WidgetSnapshotInput } from '../widgetSnapshot.shared';
import { type WidgetArtwork, WidgetArtworkList } from './artwork';

/**
 * A made-up month for the widget gallery, where people choose a widget by how
 * it looks full. Everything about it is the user's own but the money: their
 * language, their currency, their theme.
 */

/** The day of the month the sample stands on: late enough that a month has a shape. */
const SAMPLE_DAY = 23;

/** What was spent on each day so far, and on what. */
const DAYS: [day: number, amount: number, category: SampleCategory][] = [
  [1, 52, 'food'],
  [2, 24, 'food'],
  [3, 59, 'food'],
  [4, 88, 'transport'],
  [5, 132, 'food'],
  [7, 12, 'transport'],
  [8, 40, 'transport'],
  [9, 200, 'groceries'],
  [10, 60, 'transport'],
  [11, 210, 'shopping'],
  [13, 35, 'food'],
  [14, 77, 'groceries'],
  [16, 20, 'transport'],
  [17, 42, 'leisure'],
  [18, 18, 'groceries'],
  [19, 96, 'food'],
  [20, 64, 'food'],
  [22, 31, 'leisure'],
  [23, 24, 'leisure'],
];
/** Last month, day by day: 1,350 by the 23rd. */
const LAST_MONTH = [
  30, 45, 65, 50, 15, 85, 50, 32, 58, 90, 40, 80, 60, 35, 75, 40, 80, 55, 55, 80, 80, 80, 70, 50,
  50, 35, 45, 70,
];
const INCOME = 2640;
/** Kept in each month before last month, the most recent first. */
const KEPT_BEFORE = [980, -210, 640, 820];
const HOURLY_RATE = 15;
const WAGE: WageConfig = {
  wageType: 'hourly',
  wageAmount: HOURLY_RATE,
  hoursWorkedPerWeek: 40,
  workdaysPerWeek: 5,
  commuteMinutesPerWorkday: 0,
};

const CATEGORIES = {
  food: { icon: 'meal', label: 'albums.categories.food', budget: 600 },
  transport: { icon: 'car', label: 'albums.categories.transport', budget: 300 },
  groceries: { icon: 'grocery-basket', label: 'albums.categories.groceries', budget: 400 },
  shopping: { icon: 'shopping-bag', label: 'albums.categories.shopping', budget: 198 },
  leisure: { icon: 'cinema', label: 'category_icon.group_leisure', budget: 0 },
  coffee: { icon: 'coffee', label: 'locations.category_coffee', budget: 0 },
  health: { icon: 'pills', label: 'albums.categories.healthcare', budget: 0 },
} as const;
type SampleCategory = keyof typeof CATEGORIES;

/** Subscriptions, by the day of the month they charge. */
const SUBSCRIPTIONS = [
  { name: 'Spotify', logo: 'global/spotify', day: 24, amount: 17.9 },
  { name: 'iCloud+', logo: 'global/icloud', day: 26, amount: 13.9 },
  { name: 'Netflix', logo: 'global/netflix', day: 28, amount: 66.9 },
  { name: 'YouTube Premium', logo: 'global/youtube-premium', day: 7, amount: 12 },
  { name: 'Duolingo', logo: 'global/duolingo', day: 16, amount: 20 },
];

/** A goal's cover by this path is the photo that ships with the app. */
export const SAMPLE_GOAL_COVER = 'sample/goal-japan.jpg';

/** Every picture the sample shows. */
export function sampleArtwork(): WidgetArtwork[] {
  const list = new WidgetArtworkList();
  for (const { icon } of Object.values(CATEGORIES)) list.icon(icon);
  for (const { logo } of SUBSCRIPTIONS) list.logo(logo);
  list.cover(SAMPLE_GOAL_COVER);
  return list.all();
}

/** How many times larger everyday prices are written in a currency than in dollars. */
const CURRENCY_SCALE: Record<string, number> = {
  CLP: 1000,
  COP: 1000,
  CZK: 10,
  DKK: 10,
  HUF: 100,
  IDR: 10_000,
  INR: 10,
  JPY: 100,
  KRW: 1000,
  MXN: 10,
  NOK: 10,
  PHP: 10,
  PKR: 100,
  RUB: 10,
  SEK: 10,
  THB: 10,
  TRY: 10,
  TWD: 10,
  UAH: 10,
  VND: 10_000,
  ZAR: 10,
};

const STAMPS = {
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  deletedAt: null,
};

export function sampleWidgetInput(
  userSettings: UserSettings,
  now = new Date(),
): WidgetSnapshotInput {
  // A calendar month: one the user cut short would have no 23rd to stand on.
  const settings: UserSettings = {
    ...userSettings,
    firstDayOfMonth: 1,
    firstDayOverridesJson: null,
  };
  const monthCycle = monthCycleOf(settings);
  const monthKey = financialMonthKeyForDate(now, monthCycle);
  const start = financialMonthStartDate(monthKey, monthCycle);
  const days = financialMonthDayKeys(monthKey, monthCycle);
  const dayAt = (day: number) => days[day - 1]!;
  const scale = CURRENCY_SCALE[settings.currencyCode] ?? 1;
  const money = (amount: number) => normalizeMoneyAmount(amount * scale);

  const row = (
    id: string,
    type: 'income' | 'expense',
    amount: number,
    date: string,
    categoryId: string | null = null,
  ) =>
    ({
      ...STAMPS,
      ...NO_REIMBURSEMENT,
      id,
      type,
      amount: money(amount),
      currency: settings.currencyCode,
      date,
      categoryId,
    }) as TransactionWithRelations;

  const paidBy = new Map(SUBSCRIPTIONS.map(({ name, day }) => [day, `rr:${name}:`]));
  const transactions = [
    row('sample-income', 'income', INCOME, dayAt(1)),
    // A subscription already charged is one of the days' own entries.
    ...DAYS.map(([day, amount, category]) =>
      row(`${paidBy.get(day) ?? 'sample-'}${dayAt(day)}`, 'expense', amount, dayAt(day), category),
    ),
  ];
  const monthsBack = (offset: number) =>
    financialMonthDayKeys(
      financialMonthKeyForDate(addFinancialMonths(start, -offset, monthCycle), monthCycle),
      monthCycle,
    );
  const lastMonth = monthsBack(1);
  transactions.push(row('sample-last-income', 'income', INCOME, lastMonth[0]!));
  LAST_MONTH.forEach((amount, index) => {
    transactions.push(row(`sample-last-${index}`, 'expense', amount, lastMonth[index]!));
  });
  KEPT_BEFORE.forEach((kept, index) => {
    const [first] = monthsBack(index + 2);
    transactions.push(row(`sample-in-${index}`, 'income', INCOME, first!));
    transactions.push(row(`sample-out-${index}`, 'expense', INCOME - kept, first!));
  });

  const categories = Object.entries(CATEGORIES).map(
    ([id, { icon, label }]): Pick<Category, 'id' | 'parentId' | 'name' | 'icon' | 'type'> => ({
      id,
      parentId: null,
      name: I18n.t(label),
      icon,
      type: 'expense',
    }),
  );
  const budget: PeriodBudget = {
    ...STAMPS,
    id: 'sample-budget',
    period: 'month',
    periodKey: monthKey,
    templateId: null,
    templateName: null,
    templateEmoji: null,
    totalAmount: money(2000),
    countUnbudgeted: true,
    currency: null,
    fxRate: null,
    lines: Object.entries(CATEGORIES).flatMap(([id, { budget: amount }], sortOrder) =>
      amount > 0 ? [{ id, categoryId: id, amount: money(amount), sortOrder }] : [],
    ),
  };
  const recurringRules = SUBSCRIPTIONS.map(
    ({ name, logo, day, amount }) =>
      ({
        ...STAMPS,
        id: name,
        name,
        type: 'expense',
        amount: money(amount),
        currency: settings.currencyCode,
        logoId: logo,
        categoryId: 'leisure',
        recurrencePattern: 'monthly',
        recurrenceInterval: 1,
        nextRunDate: day > SAMPLE_DAY ? dayAt(day) : addDaysToDayKey(days[days.length - 1]!, day),
        anchorDay: null,
        endDate: null,
        isActive: true,
        countsAsExpense: false,
        feeAmount: null,
        feeCurrency: null,
      }) as unknown as RecurringTransactionRule,
  );
  const goal = {
    ...STAMPS,
    id: 'sample-goal',
    type: 'goal',
    name: I18n.t('news.showcase.goal_trip'),
    currency: settings.currencyCode,
    startingBalance: 0,
    goalTargetAmount: money(3000),
    goalEmoji: 'emoji:✈️',
    goalCoverUri: SAMPLE_GOAL_COVER,
  } as Account;

  return {
    transactions,
    settings,
    isPro: true,
    getTrueHourlyRateForDate: () => HOURLY_RATE * scale,
    wage: WAGE,
    categories,
    periodBudgets: [budget],
    recurringRules,
    instalmentPlans: [] as InstalmentProgress[],
    accounts: [goal],
    accountBalances: [{ accountId: goal.id, balance: money(1860) }],
    now: dateFromDayKeyLocal(dayAt(SAMPLE_DAY)),
  };
}
