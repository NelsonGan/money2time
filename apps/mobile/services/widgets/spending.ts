import { categoryIconToEmoji } from '~/constants/categoryIcons';
import { albumIdOfLine, albumInitial } from '~/features/albums/lib/albumLines';
import { weekdayColumnIndex } from '~/features/calendar/lib/calendarBuild';
import { I18n } from '~/lib/i18n';
import type { Album, Category, MonthCycleInput, UserSettings } from '~/types';
import { dateFormat } from '~/utils/dateFormat';
import {
  addFinancialMonths,
  financialMonthDayKeys,
  financialMonthKeyForDate,
  financialMonthStartDate,
} from '~/utils/financialMonth';
import {
  dateFromDayKeyLocal,
  dayKeyFromIsoLocal,
  formatCompactCurrency,
  formatCompactNumber,
  normalizeMoneyAmount,
} from '~/utils/formatters';
import { addDaysToDayKey } from '~/utils/recurringRules';

import type { WidgetArtworkList } from './artwork';
import { figureMoney, hoursOf, monthInPhrase, monthName, weekdayLetter } from './labels';
import { NO_CATEGORY, type WidgetSums } from './sums';

/** A financial month, with the one before it to compare it with. */
export interface WidgetMonth {
  sums: WidgetSums;
  settings: UserSettings;
  monthCycle: MonthCycleInput;
  monthKey: string;
  monthDays: string[];
  previousMonthKey: string;
  /** Last month's days, no more of them than this month has. */
  previousDays: string[];
  /** Spent by the end of each of those; empty when last month had none. */
  previousSpent: number[];
  /** The user's true hourly rate this month; 0 without one. */
  hourlyRate: number;
}

/** One day of it: today, or a later day as it stands if nothing more is logged. */
export interface WidgetDay extends WidgetMonth {
  dayKey: string;
  /** The month's days up to this one, and spent by the end of each. */
  daysSoFar: string[];
  spent: number[];
}

/** A running total over days, one point each. */
function runningTotal(days: readonly string[], valueOn: (dayKey: string) => number): number[] {
  let total = 0;
  return days.map((dayKey) => {
    total += valueOn(dayKey);
    return normalizeMoneyAmount(total);
  });
}

/** Last month's, or none at all when it stood at nothing: there is no line to draw. */
function previousTotal(days: readonly string[], valueOn: (dayKey: string) => number): number[] {
  const line = runningTotal(days, valueOn);
  return line.some((value) => value !== 0) ? line : [];
}

export function widgetMonth(
  monthKey: string,
  sums: WidgetSums,
  settings: UserSettings,
  monthCycle: MonthCycleInput,
  hourlyRate: number,
): WidgetMonth {
  const monthDays = financialMonthDayKeys(monthKey, monthCycle);
  const previousMonthKey = financialMonthKeyForDate(
    addFinancialMonths(financialMonthStartDate(monthKey, monthCycle), -1, monthCycle),
    monthCycle,
  );
  const previousDays = financialMonthDayKeys(previousMonthKey, monthCycle).slice(
    0,
    monthDays.length,
  );
  return {
    sums,
    settings,
    monthCycle,
    monthKey,
    monthDays,
    previousMonthKey,
    previousDays,
    previousSpent: previousTotal(previousDays, sums.expenseOn),
    hourlyRate,
  };
}

export function widgetDay(dayKey: string, month: WidgetMonth): WidgetDay {
  const daysSoFar = month.monthDays.filter((day) => day <= dayKey);
  return { ...month, dayKey, daysSoFar, spent: runningTotal(daysSoFar, month.sums.expenseOn) };
}

/**
 * How spending so far compares with the same day last month; null without a
 * last month to compare with. Counted to the same day, or the first of a month
 * would always read as a triumph.
 */
function againstLastMonth({
  spent,
  previousSpent,
}: WidgetDay): { difference: number; before: number } | null {
  if (previousSpent.length === 0) return null;
  const before = previousSpent[Math.min(spent.length, previousSpent.length) - 1] ?? 0;
  return { difference: normalizeMoneyAmount((spent.at(-1) ?? 0) - before), before };
}

/* ---------------------------------------------------------------- Monthly Spend */

/** "RM66 less than Nov", or '' without a last month to compare with. */
function lastMonthLabel(day: WidgetDay): string {
  const { settings, previousMonthKey } = day;
  const comparison = againstLastMonth(day);
  if (!comparison) return '';
  const { difference } = comparison;
  const month = monthInPhrase(previousMonthKey, settings.locale, 'short');
  if (Math.round(difference) === 0) return I18n.t('widgets.same_as', { month });
  return I18n.t(difference < 0 ? 'widgets.less_than' : 'widgets.more_than', {
    amount: figureMoney(difference, settings.currencySymbol),
    month,
  });
}

/**
 * The line under the month's figure: the hours of work it took. Without an
 * hourly value it is how the month compares, and only a new user, with nothing
 * to compare it with either, is asked to set one.
 */
function monthCaption(amount: number, day: WidgetDay): string {
  const hours = hoursOf(amount, day.hourlyRate, day.settings);
  if (hours) return I18n.t('widgets.of_work', { hours });
  return lastMonthLabel(day) || I18n.t('widgets.set_hourly_value');
}

/** The month's own figure, which Monthly Spend and Quick Add both open with. */
export function monthHeadline(day: WidgetDay) {
  const { sums, settings, monthKey, hourlyRate } = day;
  const expenseAmount = sums.expenseIn(monthKey);
  return {
    monthKey,
    monthLabel: monthName(monthKey, settings.locale),
    expenseAmount,
    expenseLabel: figureMoney(expenseAmount, settings.currencySymbol),
    timeEquivalentLabel: monthCaption(expenseAmount, day),
    hasHourlyRate: hourlyRate > 0,
  };
}

/** "Nov", naming last month's line; empty when it has none. */
function previousMonthLabel({ previousSpent, previousMonthKey, settings }: WidgetDay): string {
  return previousSpent.length > 0 ? monthName(previousMonthKey, settings.locale, 'short') : '';
}

export function monthChart(day: WidgetDay) {
  return {
    deltaLabel: lastMonthLabel(day),
    previousMonthLabel: previousMonthLabel(day),
    chart: { days: day.monthDays.length, current: day.spent, previous: day.previousSpent },
  };
}

/* ------------------------------------------------------------------------ Today */

/** Days with spending needed before one can be called usual. */
const USUAL_DAYS_NEEDED = 5;
export const USUAL_DAYS_BACK = 60;

/**
 * What a day with spending usually comes to: the middle one of the last two
 * months' logged days. Not an average, which one rent day would triple, and
 * not over empty days, which mean nothing was logged more often than nothing
 * was spent. Null until there are enough of them.
 */
export function usualDay({ sums, dayKey }: WidgetDay): number | null {
  const from = addDaysToDayKey(dayKey, -USUAL_DAYS_BACK);
  const amounts = [...sums.expenseDays()]
    .filter(([day, amount]) => amount > 0 && day >= from && day < dayKey)
    .map(([, amount]) => amount)
    .sort((a, b) => a - b);
  if (amounts.length < USUAL_DAYS_NEEDED) return null;
  const middle = Math.floor(amounts.length / 2);
  return amounts.length % 2 === 1
    ? amounts[middle]!
    : (amounts[middle - 1]! + amounts[middle]!) / 2;
}

export function buildToday(day: WidgetDay) {
  const { sums, settings, dayKey, hourlyRate } = day;
  const amount = sums.expenseOn(dayKey);
  const usual = usualDay(day);
  const hours = hoursOf(amount, hourlyRate, settings);
  return {
    title: I18n.t('common.today'),
    amount,
    amountLabel: figureMoney(amount, settings.currencySymbol),
    /** "RM42", for the ring on the Lock Screen. */
    shortLabel: formatCompactCurrency(Math.round(amount), settings.currencySymbol),
    timeLabel: hours && amount > 0 ? I18n.t('widgets.of_work', { hours }) : '',
    usualLabel:
      usual === null
        ? ''
        : I18n.t('widgets.usual_day', {
            amount: figureMoney(Math.round(usual), settings.currencySymbol),
          }),
    ratio: usual ? Math.round((amount / usual) * 1000) / 1000 : 0,
    isOver: usual !== null && amount > usual,
  };
}

/* ------------------------------------------------------------------ Past 7 Days */

export function buildWeeklyExpense({ sums, settings, dayKey }: WidgetDay) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const key = addDaysToDayKey(dayKey, index - 6);
    const amount = sums.expenseOn(key);
    return {
      dayKey: key,
      weekdayLabel: weekdayLetter(key, settings.locale),
      amount,
      /** Compact and without a symbol, to fit over a bar ("42", "1.2K"). */
      barLabel: amount > 0 ? formatCompactNumber(amount) : '',
      isToday: key === dayKey,
    };
  });
  const totalAmount = normalizeMoneyAmount(days.reduce((sum, { amount }) => sum + amount, 0));
  const averageAmount = normalizeMoneyAmount(totalAmount / 7);
  return {
    titleLabel: I18n.t('news.showcase.past_7_days'),
    days,
    totalAmount,
    totalLabel: figureMoney(totalAmount, settings.currencySymbol),
    maxAmount: Math.max(0, ...days.map(({ amount }) => amount)),
    averageAmount,
    averageLabel: I18n.t('widgets.a_day', {
      amount: figureMoney(Math.round(averageAmount), settings.currencySymbol),
    }),
  };
}

/* --------------------------------------------------------------------- Calendar */

export function weekdayLetters({ settings }: WidgetMonth): string[] {
  // 2024-01-07 is a Sunday; shift by the first day of the week.
  return Array.from({ length: 7 }, (_, index) =>
    weekdayLetter(
      addDaysToDayKey('2024-01-07', (settings.weekStartsOn ?? 1) + index),
      settings.locale,
    ),
  );
}

export function buildCalendarMonth(month: WidgetMonth) {
  const { sums, settings, monthKey, monthDays } = month;
  // How heavy a day is, 1 to 4, by its place among the month's others, so one
  // rent day does not leave the rest of them looking empty.
  const amounts = monthDays
    .map(sums.expenseOn)
    .filter((amount) => amount > 0)
    .sort((a, b) => a - b);
  const levelOf = (amount: number) =>
    amount > 0 ? Math.ceil(((amounts.indexOf(amount) + 1) / amounts.length) * 4) : 0;
  const totalExpense = sums.expenseIn(monthKey);
  const totalIncome = sums.incomeIn(monthKey);
  return {
    monthKey,
    monthLabel: dateFormat({ month: 'long', year: 'numeric' }, settings.locale).format(
      dateFromDayKeyLocal(monthDays[0]!),
    ),
    monthName: monthName(monthKey, settings.locale),
    weekdayLabels: weekdayLetters(month),
    leadingSpacers: weekdayColumnIndex(monthDays[0]!, settings.weekStartsOn ?? 1),
    days: monthDays.map((key) => {
      const income = sums.incomeOn(key);
      const expense = sums.expenseOn(key);
      return {
        dayKey: key,
        dayNumber: Number(key.slice(8, 10)),
        income,
        expense,
        incomeLabel: income > 0 ? formatCompactNumber(income) : '',
        expenseLabel: expense > 0 ? formatCompactNumber(expense) : '',
        level: levelOf(expense),
      };
    }),
    totalIncome,
    totalExpense,
    expenseLabel: figureMoney(totalExpense, settings.currencySymbol),
  };
}

/* -------------------------------------------------------------- Category widgets */

type WidgetCategory = Pick<Category, 'id' | 'parentId' | 'name' | 'icon'> &
  Partial<Pick<Category, 'type'>>;

export interface CategoryBook {
  categories: readonly WidgetCategory[];
  albums: readonly Pick<Album, 'id' | 'name' | 'icon'>[];
  artwork: WidgetArtworkList;
}

/** The bundled "more" icon, for what is left once the top lines are shown. */
const OTHER_ICON = 'dots';
const MOST_LINES = 6;

export function buildTopCategories(month: WidgetMonth, book: CategoryBook) {
  const { sums, settings, monthKey } = month;
  const total = sums.expenseIn(monthKey);
  const categoryById = new Map(book.categories.map((category) => [category.id, category]));
  const albumById = new Map(book.albums.map((album) => [album.id, album]));
  const lines = [...sums.linesIn(monthKey)]
    .filter(([, amount]) => amount > 0)
    .map(([id, amount]) => {
      const albumId = albumIdOfLine(id);
      const album = albumId ? albumById.get(albumId) : undefined;
      if (album) {
        const emoji = categoryIconToEmoji(album.icon) || albumInitial(album.name);
        return { name: album.name, iconValue: album.icon, emoji, amount };
      }
      const category = categoryById.get(id);
      if (!category) return { name: '', iconValue: null, emoji: '', amount };
      const emoji = categoryIconToEmoji(category.icon);
      return { name: category.name, iconValue: category.icon, emoji, amount };
    })
    .sort((a, b) => b.amount - a.amount);
  const named = lines.filter((line) => line.name);
  // One block fewer when the rest needs its own, so the shares still add up.
  const hasRest = named.length > MOST_LINES || named.length < lines.length;
  const shown = named.slice(0, hasRest ? MOST_LINES - 1 : MOST_LINES);
  const rest = normalizeMoneyAmount(total - shown.reduce((sum, line) => sum + line.amount, 0));
  const items = [
    ...shown,
    ...(hasRest && rest > 0
      ? [{ name: I18n.t('common.other'), iconValue: OTHER_ICON, emoji: '⋯', amount: rest }]
      : []),
  ];
  return {
    titleLabel: monthName(monthKey, settings.locale),
    totalLabel: figureMoney(total, settings.currencySymbol),
    emptyLabel: I18n.t('widgets.nothing_yet'),
    items: items.map(({ name, iconValue, emoji, amount }) => ({
      name,
      emoji,
      icon: book.artwork.icon(iconValue),
      share: total > 0 ? Math.round((amount / total) * 1000) / 1000 : 0,
      percentLabel: `${total > 0 ? Math.max(1, Math.round((amount / total) * 100)) : 0}%`,
      amountLabel: figureMoney(amount, settings.currencySymbol),
    })),
  };
}

const QUICK_CATEGORIES = 7;

/**
 * The categories to offer on Quick Add: the ones spent in most often over the
 * last two months, then the user's own order until the tiles are full.
 */
export function quickCategories(
  useCount: ReadonlyMap<string, number>,
  book: CategoryBook,
  urlOf: (categoryId: string) => string,
) {
  return book.categories
    .filter((category) => category.type === 'expense' && !category.parentId)
    .map((category, index) => ({ category, index, uses: useCount.get(category.id) ?? 0 }))
    .sort((a, b) => b.uses - a.uses || a.index - b.index)
    .slice(0, QUICK_CATEGORIES)
    .map(({ category }) => ({
      name: category.name,
      emoji: categoryIconToEmoji(category.icon),
      icon: book.artwork.icon(category.icon),
      url: urlOf(category.id),
    }));
}

/* --------------------------------------------------------------- Month Overview */

export function buildMonthOverview(day: WidgetDay) {
  const { sums, settings, monthKey, monthDays, daysSoFar, previousDays, spent } = day;
  const symbol = settings.currencySymbol;
  const income = sums.incomeIn(monthKey);
  const saved = normalizeMoneyAmount(income - sums.expenseIn(monthKey));
  const netOn = (dayKey: string) => sums.incomeOn(dayKey) - sums.expenseOn(dayKey);
  return {
    titleLabel: monthName(monthKey, settings.locale),
    /** Names the dashed line, on the tiles that have one. */
    previousLabel: monthName(day.previousMonthKey, settings.locale, 'short'),
    days: monthDays.length,
    tiles: [
      {
        key: 'spent',
        label: I18n.t('widgets.spent'),
        value: figureMoney(sums.expenseIn(monthKey), symbol),
        series: spent,
        previous: day.previousSpent,
      },
      {
        key: 'income',
        label: I18n.t('news.showcase.income'),
        value: figureMoney(income, symbol),
        series: runningTotal(daysSoFar, sums.incomeOn),
        previous: previousTotal(previousDays, sums.incomeOn),
      },
      {
        key: 'saved',
        label: I18n.t('widgets.saved'),
        value: `${saved < 0 ? '−' : ''}${figureMoney(saved, symbol)}`,
        series: runningTotal(daysSoFar, netOn),
        previous: previousTotal(previousDays, netOn),
      },
      {
        key: 'day',
        label: I18n.t('widgets.per_day'),
        value: figureMoney(Math.round((spent.at(-1) ?? 0) / Math.max(1, daysSoFar.length)), symbol),
        series: spent.map((value, index) => normalizeMoneyAmount(value / (index + 1))),
        previous: [],
      },
    ],
  };
}

/* ------------------------------------------------------------------ Money Chick */

/** A difference smaller than this share of last month reads as the same. */
const LEVEL_SHARE = 0.05;

export function buildMoneyChick(day: WidgetDay) {
  const { sums, settings, monthKey, previousMonthKey } = day;
  const symbol = settings.currencySymbol;
  // So far, as last month is counted: an entry dated ahead is not spent yet.
  const hasSpent = (day.spent.at(-1) ?? 0) > 0;
  const comparison = againstLastMonth(day);
  if (!hasSpent || !comparison) {
    return {
      mood: hasSpent ? 'level' : 'quiet',
      titleLabel: monthName(monthKey, settings.locale),
      valueLabel: hasSpent
        ? figureMoney(sums.expenseIn(monthKey), symbol)
        : I18n.t('widgets.nothing_yet'),
    };
  }
  const { difference, before } = comparison;
  const amount = figureMoney(difference, symbol);
  const isLevel = Math.abs(difference) <= before * LEVEL_SHARE;
  return {
    mood: isLevel ? 'level' : difference < 0 ? 'below' : 'above',
    titleLabel: I18n.t('widgets.versus', {
      month: monthInPhrase(previousMonthKey, settings.locale),
    }),
    valueLabel: isLevel
      ? I18n.t('widgets.about_same')
      : I18n.t(difference < 0 ? 'widgets.less' : 'widgets.more', { amount }),
  };
}

/** How often each root category was spent in lately, for Quick Add. */
export function categoryUse(
  rows: readonly { type: string; date: string; categoryId: string | null }[],
  categories: readonly Pick<Category, 'id' | 'parentId'>[],
  since: string,
): Map<string, number> {
  const rootOf = new Map(categories.map(({ id, parentId }) => [id, parentId ?? id]));
  const uses = new Map<string, number>();
  for (const row of rows) {
    if (row.type !== 'expense' || !row.categoryId) continue;
    if (dayKeyFromIsoLocal(row.date) < since) continue;
    const root = rootOf.get(row.categoryId) ?? NO_CATEGORY;
    uses.set(root, (uses.get(root) ?? 0) + 1);
  }
  return uses;
}
