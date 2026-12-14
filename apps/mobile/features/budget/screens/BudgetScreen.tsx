import {
  AlertCircle,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Pencil,
  Trash2,
} from 'lucide-react-native';
import React, { forwardRef, useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { MonthYearWheelPicker } from '~/components/datePicker';
import { EmptyState } from '~/components/feedback/EmptyState';
import { useContentFrame } from '~/components/layout/ContentFrame';
import {
  CategoryEmoji,
  SETTINGS_LIST_BOTTOM_PADDING,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import type { ColorPalette } from '~/constants/designSystem';
import { spacing } from '~/constants/designSystem';
import { useApp, useTransactions } from '~/context/AppContext';
import { AlbumLineIcon } from '~/features/albums/components/AlbumLineIcon';
import { useAlbumLines } from '~/features/albums/hooks/useAlbumLines';
import { CreateBudgetRow, WeekChips } from '~/features/budget/components/BudgetPeriodRows';
import {
  type BudgetRing,
  budgetRingColor,
  BudgetRings,
} from '~/features/budget/components/BudgetRings';
import { BudgetTemplatePickerSheet } from '~/features/budget/components/BudgetTemplatePickerSheet';
import {
  budgetRate,
  budgetSpendValue,
  withBudgetCurrency,
} from '~/features/budget/lib/budgetCurrency';
import {
  type BudgetMonthPage,
  buildBudgetMonthPage,
  buildBudgetSummary,
  computeBudgetPagerMonths,
} from '~/features/budget/lib/budgetMath';
import {
  budgetDaysLeft,
  budgetPeriodKeyForDate,
  type BudgetPeriodRange,
  budgetPeriodRange,
} from '~/features/budget/lib/budgetPeriods';
import {
  budgetLineColor,
  budgetPeriodLabel,
  budgetPeriodName,
  lineFill,
  lineHealthColor,
  linePercentLabel,
  money,
  monthKeyLabel,
  monthNameLabel,
  usagePercentLabel,
} from '~/features/budget/lib/format';
import type { InsightsDrilldownPayload } from '~/features/insights/screens/InsightsDrilldownScreen';
import { countsTowardSpending } from '~/features/reimbursements/lib/reimbursementMath';
import { PersonSplitStrip } from '~/features/sharedLedgers/components/PersonSplitStrip';
import { type PersonScope, usePersonScope } from '~/features/sharedLedgers/hooks/usePersonScope';
import { type PersonAmount, splitByPerson } from '~/features/sharedLedgers/lib/personScope';
import { ExpenseShareOwedLine } from '~/features/transactions/components/ExpenseShareOwedLine';
import {
  type ExpenseShareSplit,
  splitExpenseShareAndOwed,
} from '~/features/transactions/lib/expenseShareSplit';
import {
  type MonthPagerEdges,
  type MonthPagerHandle,
  useMonthKeyPager,
} from '~/hooks/useMonthKeyPager';
import { useThemeColors } from '~/hooks/useThemeColors';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type {
  Album,
  AlbumBudgetSpend,
  BudgetCategoryProgress,
  BudgetPeriod,
  BudgetSummary,
  Category,
  PeriodBudget,
  TransactionWithRelations,
  UserSettings,
} from '~/types';
import { cn } from '~/utils';
import { withColorAlpha } from '~/utils/color';
import { monthCycleOf } from '~/utils/financialMonth';
import { dateFromDayKeyLocal, dayKeyFromDateLocal, dayKeyFromIsoLocal } from '~/utils/formatters';
import { asSpendingRow } from '~/utils/spending';

/** "RM180 left" / "RM40 over". */
function leftLabel(remaining: number, settings: UserSettings): string {
  return remaining < 0
    ? I18n.t('budget.over', { amount: money(Math.abs(remaining), settings) })
    : I18n.t('budget.left', { amount: money(remaining, settings) });
}

function ProgressBar({
  ratio,
  color,
  trackColor,
  height,
  personParts,
  personScope,
}: {
  ratio: number;
  color: string;
  trackColor: string;
  height: number;
  /** In a shared ledger shown for everyone: the fill split into who spent it. */
  personParts?: PersonAmount[];
  personScope?: PersonScope | null;
}) {
  const clamped = Math.max(0, Math.min(ratio, 1));
  const parts = personScope && personParts && personParts.length > 1 ? personParts : null;
  const partsTotal = parts ? parts.reduce((sum, part) => sum + part.amount, 0) : 0;
  return (
    <View
      className="w-full overflow-hidden rounded-full"
      style={{ height, backgroundColor: trackColor }}
    >
      {parts && personScope && partsTotal > 0 ? (
        <View
          className="flex-row overflow-hidden rounded-full"
          style={{ height, width: `${clamped * 100}%` }}
        >
          {parts.map((part, position) => (
            <View
              key={part.personKey}
              style={{
                flex: part.amount / partsTotal,
                marginLeft: position === 0 ? 0 : 1.5,
                backgroundColor: personScope.styleByKey.get(part.personKey)?.person.color ?? color,
              }}
            />
          ))}
        </View>
      ) : (
        <View
          className="rounded-full"
          style={{ height, width: `${clamped * 100}%`, backgroundColor: color }}
        />
      )}
    </View>
  );
}

function BudgetChildRow({
  line,
  color,
  categoriesById,
  settings,
  themeColors,
  onPress,
}: {
  line: BudgetCategoryProgress;
  color: string;
  categoriesById: Map<string, Category>;
  settings: UserSettings;
  themeColors: ColorPalette;
  onPress: () => void;
}) {
  const category = categoriesById.get(line.categoryId);
  const name = category?.name ?? I18n.t('common.uncategorized');
  const fillColor = line.isOver ? themeColors.error : color;
  const fillPct = lineFill(line) * 100;

  return (
    <View className="flex-row items-center gap-2">
      {/* Tree elbow tying the subcategory to its parent row. */}
      <View className="h-4 w-3.5 self-start rounded-bl-lg border-b border-l border-border/50" />
      {/* One-line pill: the tinted fill behind the content IS the progress bar. */}
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${leftLabel(line.remaining, settings)}, ${linePercentLabel(line)}`}
        className="relative min-w-0 flex-1 overflow-hidden rounded-xl active:opacity-80"
        style={{ backgroundColor: withColorAlpha(fillColor, 0.08) }}
      >
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: `${fillPct}%`,
            backgroundColor: withColorAlpha(fillColor, 0.18),
          }}
        />
        <View className="flex-row items-center gap-2 px-3 py-2">
          {/* Only an explicitly-set emoji renders — no falling back to the
              parent's icon, which just repeated it on every child row. */}
          {category?.icon ? <CategoryEmoji icon={category.icon} size={13} /> : null}
          <Text variant="caption" numberOfLines={1} className="min-w-0 flex-1 text-foreground">
            {name}
          </Text>
          <Text
            variant="caption"
            numberOfLines={1}
            className="shrink-0 text-right"
            // Muted while healthy, amber from 80%, red when over.
            style={{ color: lineHealthColor(line, themeColors, themeColors.mutedForeground) }}
          >
            {money(line.spent, settings)} / {money(line.budgeted, settings)}
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

function BudgetCategoryRow({
  line,
  color,
  first,
  categoriesById,
  settings,
  themeColors,
  onPress,
  onPressChild,
  personParts,
  personScope,
  shareSplit,
}: {
  line: BudgetCategoryProgress;
  /** Who spent the line's amount, in a shared ledger shown for everyone. */
  personParts?: PersonAmount[];
  personScope?: PersonScope | null;
  shareSplit?: ExpenseShareSplit | null;
  /** Chart palette colour, by the line's place in the budget. */
  color: string;
  first: boolean;
  categoriesById: Map<string, Category>;
  settings: UserSettings;
  themeColors: ColorPalette;
  /** Opens the drilldown for this root (children rolled up). */
  onPress: () => void;
  /** Opens the drilldown for one subcategory only. */
  onPressChild: (categoryId: string) => void;
}) {
  const category = categoriesById.get(line.categoryId);
  const name = category?.name ?? I18n.t('common.uncategorized');
  const barColor = line.isOver ? themeColors.error : color;
  const healthColor = lineHealthColor(line, themeColors, themeColors.success);

  return (
    // The child pills are siblings of the root Pressable, not descendants:
    // an accessible Pressable collapses its subtree for screen readers, which
    // would make the per-subcategory drilldowns unreachable (and pressing a
    // pill would flash the parent's press feedback).
    <View className={cn(!first && 'border-t border-border/25')}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${leftLabel(line.remaining, settings)}, ${linePercentLabel(line)}`}
        className={cn('px-4 py-3 active:bg-secondary/20', line.children.length > 0 && 'pb-2')}
      >
        {/* Emoji inline with the title, then a full-width depletion bar with
            the spent/total figures and usage badge beneath it — the bar spans
            the whole row so its length is comparable across categories. */}
        <View className="gap-2">
          <View className="flex-row items-center gap-2">
            <CategoryEmoji icon={category?.icon} size={20} />
            <Text variant="bodyStrong" numberOfLines={1} className="flex-1">
              {name}
            </Text>
            <Text
              variant="caption"
              numberOfLines={1}
              className="shrink-0 text-[11px]"
              tone={line.isOver ? 'error' : 'muted'}
            >
              {leftLabel(line.remaining, settings)}
            </Text>
          </View>
          <View className="gap-1">
            <ProgressBar
              ratio={lineFill(line)}
              color={barColor}
              trackColor={withColorAlpha(barColor, 0.14)}
              height={6}
              // An over line keeps its red fill: that is the warning. The
              // people split shows on lines still within budget.
              personParts={line.isOver ? undefined : personParts}
              personScope={personScope}
            />
            <View className="flex-row items-center gap-2">
              <Text variant="caption" tone="muted" numberOfLines={1} className="flex-1 text-[11px]">
                {money(line.spent, settings)} / {money(line.budgeted, settings)}
              </Text>
              <View
                className="shrink-0 rounded-full px-1.5 py-0.5"
                style={{ backgroundColor: withColorAlpha(healthColor, 0.12) }}
              >
                <Text variant="label" className="text-[10px]" style={{ color: healthColor }}>
                  {linePercentLabel(line)}
                </Text>
              </View>
            </View>
            {shareSplit?.hasOwed ? (
              <ExpenseShareOwedLine
                ownShare={shareSplit.ownShare}
                owed={shareSplit.owed}
                settings={settings}
                compact
                className="mt-1.5"
              />
            ) : null}
          </View>
        </View>
      </Pressable>

      {line.children.length > 0 ? (
        <View className="gap-1.5 pt-1.5 pr-4 pb-3.5 pl-6">
          {line.children.map((child) => (
            <BudgetChildRow
              key={child.categoryId}
              line={child}
              color={color}
              categoriesById={categoriesById}
              settings={settings}
              themeColors={themeColors}
              onPress={() => onPressChild(child.categoryId)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

/**
 * Spending outside the budget's lines, folded into one total row; tapping it
 * lists the categories (each opening its transactions).
 */
function UnbudgetedGroup({
  entries,
  total,
  categoriesById,
  settings,
  themeColors,
  onPressCategory,
}: {
  entries: { categoryId: string | null; spent: number }[];
  total: number;
  categoriesById: Map<string, Category>;
  settings: UserSettings;
  themeColors: ColorPalette;
  onPressCategory: (categoryId: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View className="mt-3 overflow-hidden rounded-2xl border border-border/45 bg-card">
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          setOpen((value) => !value);
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        className="flex-row items-center gap-2.5 px-4 py-3 active:bg-secondary/20"
      >
        <Text variant="body" tone="muted" numberOfLines={1} className="flex-1">
          {I18n.t('budget.unbudgeted_section')}
        </Text>
        <Text variant="caption" numberOfLines={1}>
          {money(total, settings)}
        </Text>
        {open ? (
          <ChevronUp size={16} color={themeColors.textMuted} />
        ) : (
          <ChevronDown size={16} color={themeColors.textMuted} />
        )}
      </Pressable>
      {open
        ? entries.map((entry) => {
            const category = entry.categoryId ? categoriesById.get(entry.categoryId) : undefined;
            const name = category?.name ?? I18n.t('common.uncategorized');
            return (
              <Pressable
                key={entry.categoryId ?? '__uncategorized__'}
                onPress={() => onPressCategory(entry.categoryId)}
                accessibilityRole="button"
                accessibilityLabel={name}
                className="flex-row items-center gap-2.5 border-t border-border/25 px-4 py-2.5 active:bg-secondary/20"
              >
                <CategoryEmoji icon={category?.icon} size={16} />
                <Text variant="body" numberOfLines={1} className="flex-1">
                  {name}
                </Text>
                <Text variant="caption" tone="muted" numberOfLines={1}>
                  {money(entry.spent, settings)}
                </Text>
              </Pressable>
            );
          })
        : null}
    </View>
  );
}

/**
 * Spending in albums: it counts toward the budget's total and toward no
 * category's line, so each album is its own row, with no bar; tapping one
 * opens its spending by category.
 */
function BudgetAlbumRows({
  entries,
  albumById,
  settings,
  shareSplitOf,
  onPressAlbum,
}: {
  entries: AlbumBudgetSpend[];
  albumById: ReadonlyMap<string, Album>;
  settings: UserSettings;
  shareSplitOf?: (albumId: string) => ExpenseShareSplit | null;
  onPressAlbum: (albumId: string) => void;
}) {
  const rows = entries.filter((entry) => albumById.has(entry.albumId));
  if (rows.length === 0) return null;
  return (
    <View className="mt-3 overflow-hidden rounded-2xl border border-border/45 bg-card">
      <Text variant="body" tone="muted" numberOfLines={1} className="px-4 pb-1 pt-3">
        {I18n.t('budget.albums_section')}
      </Text>
      {rows.map((entry) => {
        const album = albumById.get(entry.albumId)!;
        const shareSplit = shareSplitOf?.(entry.albumId);
        return (
          <Pressable
            key={entry.albumId}
            onPress={() => onPressAlbum(entry.albumId)}
            accessibilityRole="button"
            accessibilityLabel={`${I18n.t('albums.line_label', { name: album.name })}, ${money(entry.spent, settings)}`}
            className="px-4 py-2.5 active:bg-secondary/20"
          >
            <View className="flex-row items-center gap-2.5">
              <AlbumLineIcon album={album} size={18} />
              <Text variant="body" numberOfLines={1} className="flex-1">
                {album.name}
              </Text>
              <Text variant="caption" tone="muted" numberOfLines={1}>
                {money(entry.spent, settings)}
              </Text>
            </View>
            {shareSplit?.hasOwed ? (
              <ExpenseShareOwedLine
                ownShare={shareSplit.ownShare}
                owed={shareSplit.owed}
                settings={settings}
                compact
                className="mt-1 pl-[28px]"
              />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Whether the active month is past, current or future; `none` when it has no budget. */
export type BudgetMonthWhen = 'past' | 'current' | 'future' | 'none';

interface BudgetPagerViewProps {
  onOpenTemplateEditor: (params?: {
    templateId?: string;
    duplicateFromId?: string;
    period?: BudgetPeriod;
  }) => void;
  onOpenBudgetEditor: (budgetId: string) => void;
  onCreateCustomBudget: (period: BudgetPeriod, periodKey: string) => void;
  /** Opens the transactions drilldown for a tapped category. */
  onOpenDrilldown: (payload: InsightsDrilldownPayload) => void;
  /** Reports the active month's label so the embedding host (Insights) can
   *  drive the pager from its own header controls. */
  onActiveMonthLabelChange?: (label: string) => void;
  /** Reports when the active month is, or that it has no budget (for the Assistant's questions). */
  onActiveMonthWhenChange?: (when: BudgetMonthWhen) => void;
  /** Reports whether the pager is at its first or last month, for the header's arrows. */
  onEdgesChange?: (edges: MonthPagerEdges) => void;
}

/** A budget the page can show in its card and category list. */
interface FocusTarget {
  period: BudgetPeriod;
  key: string;
}

/** What the user picked on one month's page. */
interface PageView {
  period?: BudgetPeriod;
  /** The week (its first day) on the inner ring. */
  week?: string;
}

/**
 * The budget month pager without any screen chrome. Each month page draws
 * the year, month and week budgets that touch the month as nested rings.
 * One of them (the month's, else the running or latest budgeted week, else
 * the year's) is in focus: its header, amount and category list fill the
 * page, and tapping another ring focuses that one. Embedded as an insights
 * page.
 */
export const BudgetPagerView = forwardRef<MonthPagerHandle, BudgetPagerViewProps>(
  function BudgetPagerViewImpl(
    {
      onOpenTemplateEditor,
      onOpenBudgetEditor,
      onCreateCustomBudget,
      onOpenDrilldown,
      onActiveMonthLabelChange,
      onActiveMonthWhenChange,
      onEdgesChange,
    },
    ref,
  ) {
    const {
      settings,
      categories,
      rateTable,
      budgetTemplates,
      periodBudgets,
      createPeriodBudget,
      deletePeriodBudget,
    } = useApp();
    // An expense in an album counts toward the total, on the album's row.
    const albumLines = useAlbumLines();
    const albumIdOf = useCallback(
      (transactionId: string) => albumLines.albumOf(transactionId)?.id ?? null,
      [albumLines],
    );
    const clock = useMemo(
      () => ({ weekStartsOn: settings.weekStartsOn, monthCycle: monthCycleOf(settings) }),
      [settings],
    );
    const { monthCycle } = clock;
    const { transactions } = useTransactions();
    const themeColors = useThemeColors();
    const listNavInset = useSettingsBottomNavInset(SETTINGS_LIST_BOTTOM_PADDING);
    const { width: pageWidth } = useContentFrame();
    // iPad and the open Duo: the budget and its category rows side by side.
    const wideColumns = useWideTabColumns();
    const isWide = wideColumns.columns > 1;

    // A day key, so it only changes (and re-renders pages) when the day does.
    const todayKey = dayKeyFromDateLocal(new Date());

    const templatesByPeriod = useMemo(() => {
      const map: Record<BudgetPeriod, typeof budgetTemplates> = { week: [], month: [], year: [] };
      for (const template of budgetTemplates) map[template.period].push(template);
      return map;
    }, [budgetTemplates]);

    const [picker, setPicker] = useState<FocusTarget | null>(null);
    // Per page, the ring the user focused and the week they picked, kept
    // apart so a picked week stays on the inner ring while another is focused.
    const [viewByMonth, setViewByMonth] = useState<Record<string, PageView>>({});

    // The months with a budget or spending (the pager keeps the same array
    // while they are unchanged, and stays on the viewed month as they change).
    const pagerMonths = useMemo(
      () => computeBudgetPagerMonths({ budgets: periodBudgets, transactions, clock }),
      [clock, periodBudgets, transactions],
    );
    const currentMonthIndex = useMemo(() => {
      const index = pagerMonths.indexOf(budgetPeriodKeyForDate('month', new Date(), clock));
      return index >= 0 ? index : Math.max(pagerMonths.length - 2, 0);
    }, [clock, pagerMonths]);

    const { months, listRef, pager, activeMonth, monthWheel } = useMonthKeyPager({
      months: pagerMonths,
      pageWidth,
      initialIndex: currentMonthIndex,
      ref,
      onEdgesChange,
    });

    // One O(N) pass bucketing expenses by day, so each budget below collects
    // only its own days instead of rescanning the full transaction list.
    const expensesByDay = useMemo(() => {
      const map = new Map<string, TransactionWithRelations[]>();
      for (const raw of transactions) {
        // A counted loan repayment depletes its budget line like any other
        // expense: reshaped here so `buildBudgetSummary` needs no notion of
        // transfers at all.
        const transaction = asSpendingRow(raw);
        if (transaction.deletedAt || transaction.type !== 'expense') continue;
        // A reimbursable expense does not deplete a budget when the user has
        // set reimbursements not to count as spending.
        if (!countsTowardSpending(transaction, settings.reimbursementsCountAsExpense)) continue;
        const key = dayKeyFromIsoLocal(transaction.date);
        const list = map.get(key);
        if (list) list.push(transaction);
        else map.set(key, [transaction]);
      }
      return map;
    }, [transactions, settings.reimbursementsCountAsExpense]);

    const expensesInRange = useCallback(
      (range: BudgetPeriodRange) => {
        const out: TransactionWithRelations[] = [];
        const end = dateFromDayKeyLocal(range.end);
        for (
          let day = dateFromDayKeyLocal(range.start);
          day <= end;
          day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)
        ) {
          const list = expensesByDay.get(dayKeyFromDateLocal(day));
          if (list) out.push(...list);
        }
        return out;
      },
      [expensesByDay],
    );

    // Every budget's summary, by budget id, computed once per data change (a
    // budget can appear on several pages, a year on twelve).
    const summaries = useMemo(() => {
      const map = new Map<string, { summary: BudgetSummary; range: BudgetPeriodRange }>();
      for (const budget of periodBudgets) {
        const range = budgetPeriodRange(budget.period, budget.periodKey, monthCycle);
        const summary = buildBudgetSummary({
          budget,
          transactions: expensesInRange(range),
          categories,
          monthCycle,
          rateTable,
          albumIdOf,
        });
        if (summary) map.set(budget.id, { summary, range });
      }
      return map;
    }, [albumIdOf, categories, expensesInRange, monthCycle, periodBudgets, rateTable]);

    const pageByMonth = useMemo(
      () =>
        new Map<string, BudgetMonthPage>(
          months.map((month) => [
            month,
            buildBudgetMonthPage({ monthKey: month, budgets: periodBudgets, clock }),
          ]),
        ),
      [clock, months, periodBudgets],
    );

    // The running week's key, for the "No budget for this week" row.
    const todayWeekKey = budgetPeriodKeyForDate('week', dateFromDayKeyLocal(todayKey), clock);

    const categoriesById = useMemo(
      () => new Map(categories.map((category) => [category.id, category])),
      [categories],
    );

    // A shared ledger shown for everyone: who spent what, on the budget card
    // and in each line's bar. Valued like the lines, in the main currency.
    const personScope = usePersonScope();
    const showPersonSplit = personScope !== null && personScope.selectedKey === null;
    const personPartsOf = useCallback(
      (rows: TransactionWithRelations[]): PersonAmount[] =>
        personScope && showPersonSplit
          ? splitByPerson(
              rows,
              (row) => row.reportingAmount ?? row.amount,
              personScope.personKeyOf,
              personScope.peopleOrder,
            ).parts
          : [],
      [personScope, showPersonSplit],
    );
    // A line's expenses: its root and the subcategories under it, albums aside
    // (an album's expenses are on its own row), as its drilldown lists them.
    const lineRowsOf = useCallback(
      (rows: TransactionWithRelations[], categoryId: string | null) =>
        rows.filter((transaction) => {
          if (albumIdOf(transaction.id)) return false;
          if (categoryId === null) return !transaction.categoryId;
          if (!transaction.categoryId) return false;
          const parentId = categoriesById.get(transaction.categoryId)?.parentId;
          return (parentId ?? transaction.categoryId) === categoryId;
        }),
      [albumIdOf, categoriesById],
    );

    // Tap-through to the transactions behind a line: a root includes its
    // subcategories' spend, a subcategory only its own, and `null` is the
    // uncategorized bucket. Unlike the breakdown pie, tapping a parent goes
    // straight to its transactions (no subcategory-selection stage).
    const openCategoryDrilldown = useCallback(
      (range: BudgetPeriodRange, categoryId: string | null, includeChildren: boolean) => {
        const transactionIds = expensesInRange(range)
          .filter((transaction) => {
            // An album's expenses are on its own row, not their category's.
            if (albumIdOf(transaction.id)) return false;
            if (categoryId === null) return !transaction.categoryId;
            if (!transaction.categoryId) return false;
            if (!includeChildren) return transaction.categoryId === categoryId;
            const parentId = categoriesById.get(transaction.categoryId)?.parentId;
            return (parentId ?? transaction.categoryId) === categoryId;
          })
          .map((transaction) => transaction.id);
        const category = categoryId ? categoriesById.get(categoryId) : undefined;
        void triggerHaptic('selection');
        onOpenDrilldown({
          label: category?.name ?? I18n.t('common.uncategorized'),
          transactionIds,
          showTypeFilter: false,
          ...(includeChildren && category
            ? {
                categoryRootId: category.id,
                categoryRootLabel: category.name,
                categoryRootEmoji: category.icon,
                // Show the rolled-up transactions directly; skip the
                // subcategory picker the breakdown pie uses.
                showSubcategorySelection: false,
              }
            : {}),
        });
      },
      [albumIdOf, categoriesById, expensesInRange, onOpenDrilldown],
    );
    const openAlbumDrilldown = useCallback(
      (range: BudgetPeriodRange, albumId: string) => {
        const transactionIds = expensesInRange(range)
          .filter((transaction) => albumIdOf(transaction.id) === albumId)
          .map((transaction) => transaction.id);
        void triggerHaptic('selection');
        onOpenDrilldown({
          label: albumLines.albumById.get(albumId)?.name ?? '',
          transactionIds,
          showTypeFilter: false,
          albumId,
          albumCategories: true,
        });
      },
      [albumIdOf, albumLines, expensesInRange, onOpenDrilldown],
    );

    const monthLabel = monthKeyLabel(activeMonth, settings.locale);

    useEffect(() => {
      onActiveMonthLabelChange?.(monthLabel);
    }, [monthLabel, onActiveMonthLabelChange]);

    // Month keys (YYYY-MM) sort by date; todayKey makes it follow a new month.
    const thisMonthKey = useMemo(
      () => budgetPeriodKeyForDate('month', new Date(), clock),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [clock, todayKey],
    );
    const activeModel = pageByMonth.get(activeMonth);
    const activeHasBudget = Boolean(
      activeModel &&
      (activeModel.month || activeModel.year || activeModel.weeks.some((week) => week.budget)),
    );
    const activeMonthWhen: BudgetMonthWhen = !activeHasBudget
      ? 'none'
      : activeMonth < thisMonthKey
        ? 'past'
        : activeMonth > thisMonthKey
          ? 'future'
          : 'current';
    useEffect(() => {
      onActiveMonthWhenChange?.(activeMonthWhen);
    }, [activeMonthWhen, onActiveMonthWhenChange]);

    // Always route through the picker (even with one template) so the Custom
    // one-off option is always reachable. With no template of that period,
    // a new template starts on it.
    const handleCreate = useCallback(
      (target: FocusTarget) => {
        if (templatesByPeriod[target.period].length === 0) {
          onOpenTemplateEditor({ period: target.period });
          return;
        }
        setPicker(target);
      },
      [onOpenTemplateEditor, templatesByPeriod],
    );

    const handleDeleteBudget = useCallback(
      (budget: PeriodBudget) => {
        void triggerHaptic('warning');
        Alert.alert(
          I18n.t(`budget.delete_budget_title_${budget.period}`),
          I18n.t(`budget.delete_budget_message_${budget.period}`),
          [
            { text: I18n.t('common.cancel'), style: 'cancel' },
            {
              text: I18n.t('common.delete'),
              style: 'destructive',
              onPress: () => deletePeriodBudget(budget.id),
            },
          ],
        );
      },
      [deletePeriodBudget],
    );

    const updateView = useCallback((month: string, change: PageView) => {
      setViewByMonth((previous) => ({ ...previous, [month]: { ...previous[month], ...change } }));
    }, []);

    const renderMonthPage = useCallback(
      ({ item: slotIndex }: { item: number }) => {
        const month = months[slotIndex];
        const model = pageByMonth.get(month);
        if (!model) return <View style={{ width: pageWidth }} />;

        const weekBudget = (key: string | undefined) =>
          (key && model.weeks.find((week) => week.key === key)?.budget) || null;
        const thisWeek = model.weeks.find((week) => {
          const range = week.budget && summaries.get(week.budget.id)?.range;
          return range && range.start <= todayKey && todayKey <= range.end;
        });
        // The week the inner ring shows when none is picked: the running one,
        // else the month's latest budgeted week.
        const defaultWeek =
          thisWeek ?? [...model.weeks].reverse().find((week) => week.budget) ?? null;
        const view = viewByMonth[month] ?? {};
        // The inner ring's week: the one picked here, else the default.
        const ringWeekKey = weekBudget(view.week) ? view.week! : (defaultWeek?.key ?? null);
        const ringWeek = weekBudget(ringWeekKey ?? undefined);
        const budgetOf = (period: BudgetPeriod) =>
          period === 'month' ? model.month : period === 'year' ? model.year : ringWeek;
        // The focused ring: the one tapped here, else the month's, the week's,
        // then the year's, whichever has a budget.
        const focusPeriod =
          view.period && budgetOf(view.period)
            ? view.period
            : (['month', 'week', 'year'] as const).find((period) => budgetOf(period));
        const focusBudget = focusPeriod ? budgetOf(focusPeriod) : null;
        const focus: FocusTarget | null =
          focusPeriod && focusBudget ? { period: focusPeriod, key: focusBudget.periodKey } : null;
        const focusModel = focusBudget ? summaries.get(focusBudget.id) : undefined;

        const showWeekCreate =
          templatesByPeriod.week.length > 0 && !model.weeks.some((week) => week.budget);
        // The week the "No budget for …" row offers: the running one when it
        // is on this page, else the month's first.
        const createWeekKey = model.weeks.some((week) => week.key === todayWeekKey)
          ? todayWeekKey
          : model.weeks[0]?.key;
        const yearModel = model.year ? summaries.get(model.year.id) : undefined;
        const monthModel = model.month ? summaries.get(model.month.id) : undefined;
        const weekModel = ringWeek ? summaries.get(ringWeek.id) : undefined;
        const showMonthCreate = !model.month && templatesByPeriod.month.length > 0;
        const showYearCreate = !model.year && templatesByPeriod.year.length > 0;

        // Nothing touches this month: the familiar empty state.
        if (!focusModel && !showWeekCreate && !showYearCreate) {
          return (
            <View style={{ width: pageWidth }} className="h-full shrink-0">
              <EmptyState
                title={I18n.t('budget.no_budget_title', {
                  month: monthKeyLabel(month, settings.locale),
                })}
                message={
                  budgetTemplates.length === 0
                    ? I18n.t('budget.no_templates_message_month')
                    : I18n.t('budget.no_budget_message_month')
                }
                mascotMood="curious"
                animateIn={false}
                action={{
                  label:
                    budgetTemplates.length === 0
                      ? I18n.t('budget.create_template')
                      : I18n.t('budget.create_budget'),
                  onPress: () => handleCreate({ period: 'month', key: month }),
                }}
              />
            </View>
          );
        }

        const focusLabel =
          focus && focusBudget
            ? focus.period === 'month'
              ? monthNameLabel(month, settings.locale)
              : budgetPeriodLabel(focus.period, focusBudget.periodKey, settings.locale, monthCycle)
            : null;
        const isRunning =
          focusModel != null &&
          focusModel.range.start <= todayKey &&
          todayKey <= focusModel.range.end;
        const orderedCategories = focusModel
          ? [...focusModel.summary.categories].sort((a, b) => Number(b.isOver) - Number(a.isOver))
          : [];
        // Bar colours by the budget's own line order (before the over-first
        // sort), so a category keeps its colour as it goes over.
        const colorByCategoryId = new Map(
          (focusModel?.summary.categories ?? []).map((line, index) => [
            line.categoryId,
            budgetLineColor(index),
          ]),
        );
        const rings: BudgetRing[] = [
          { period: 'year' as const, model: yearModel },
          { period: 'month' as const, model: monthModel },
          { period: 'week' as const, model: weekModel },
        ].flatMap(({ period, model: ringModel }) =>
          ringModel
            ? [
                {
                  period,
                  usageRatio: ringModel.summary.usageRatio,
                  percentLabel: usagePercentLabel(ringModel.summary.usageRatio),
                  isOver: ringModel.summary.remaining < 0,
                },
              ]
            : [],
        );
        const daysLeft =
          isRunning && focusModel
            ? budgetDaysLeft(focusModel.range, dateFromDayKeyLocal(todayKey))
            : null;
        const weekChoices = model.weeks.filter((week) => week.budget);
        const focusColor = focus ? budgetRingColor(focus.period, themeColors) : themeColors.primary;
        const remaining = focusModel?.summary.remaining ?? 0;
        // A budget in another currency reads in its own, with what is left
        // in the main currency beside it.
        const focusSettings = withBudgetCurrency(settings, focusBudget?.currency);
        const focusRate = focusBudget?.currency ? budgetRate(focusBudget, rateTable) : null;
        const remainingInMain = focusRate != null ? remaining * focusRate : null;
        const unconvertedCount = focusModel?.summary.unconvertedCount ?? 0;
        const focusExpenses = focusModel ? expensesInRange(focusModel.range) : null;
        const focusRows = showPersonSplit ? focusExpenses : null;
        const focusBudgetValueOf = (row: TransactionWithRelations) =>
          focusBudget ? (budgetSpendValue(row, focusBudget.currency, focusRate) ?? 0) : 0;
        const focusCountedExpenses = (() => {
          if (!focusExpenses || !focusModel) return [];
          const budgetedRoots = new Set(
            focusModel.summary.categories.map((line) => line.categoryId),
          );
          return focusExpenses.filter((row) => {
            if (albumIdOf(row.id) || focusModel.summary.countUnbudgeted) return true;
            if (!row.categoryId) return false;
            const rootId = categoriesById.get(row.categoryId)?.parentId ?? row.categoryId;
            return budgetedRoots.has(rootId);
          });
        })();
        const focusShareSplit = focusBudget
          ? splitExpenseShareAndOwed(focusCountedExpenses, focusBudgetValueOf)
          : null;
        // The card's split covers only what the budget counts (its lines, its
        // albums, the rest only when it counts unbudgeted spending), valued
        // as the budget values it, so the parts add up to its spent figure.
        const focusParts: PersonAmount[] = (() => {
          if (!personScope || !focusRows || !focusBudget || !focusModel) return [];
          return splitByPerson(
            focusCountedExpenses,
            focusBudgetValueOf,
            personScope.personKeyOf,
            personScope.peopleOrder,
          ).parts;
        })();

        const leftBlock = (
          <>
            {showMonthCreate ? (
              <CreateBudgetRow
                label={monthKeyLabel(month, settings.locale)}
                className="mb-3"
                themeColors={themeColors}
                onPress={() => handleCreate({ period: 'month', key: month })}
              />
            ) : null}

            {focus && focusBudget && focusModel ? (
              <View className="rounded-3xl border border-border/45 bg-card px-4 pb-4 pt-3">
                {/* Which budget is in focus, and its edit and delete. */}
                <View className="flex-row items-center gap-1.5">
                  {/* The budget's icon on its ring's colour, its name, and a
                      pill naming the period it covers. */}
                  <View
                    className="h-10 w-10 items-center justify-center rounded-2xl"
                    style={{
                      backgroundColor: withColorAlpha(focusColor, 0.14),
                    }}
                  >
                    {focusBudget.templateEmoji ? (
                      <CategoryEmoji icon={focusBudget.templateEmoji} size={22} />
                    ) : (
                      <CalendarDays size={18} color={focusColor} />
                    )}
                  </View>
                  <View className="ml-1.5 min-w-0 flex-1">
                    <Text variant="bodyStrong" numberOfLines={1}>
                      {focusBudget.templateName ?? budgetPeriodName(focus.period)}
                    </Text>
                    {/* The period, and how long it still runs, beside it. */}
                    <View className="mt-1 flex-row items-center gap-1.5">
                      <View
                        className="rounded-full px-2 py-0.5"
                        style={{
                          backgroundColor: withColorAlpha(focusColor, 0.12),
                        }}
                      >
                        <Text
                          variant="caption"
                          numberOfLines={1}
                          className="text-[11px]"
                          style={{ color: focusColor }}
                        >
                          {focusLabel}
                        </Text>
                      </View>
                      {focusBudget.currency ? (
                        <View className="rounded-full bg-secondary/60 px-2 py-0.5">
                          <Text variant="caption" tone="muted" className="text-[11px]">
                            {focusBudget.currency}
                          </Text>
                        </View>
                      ) : null}
                      {daysLeft != null && daysLeft > 0 ? (
                        <Text
                          variant="caption"
                          tone="muted"
                          numberOfLines={1}
                          className="shrink text-[11px]"
                        >
                          {I18n.t(
                            daysLeft === 1 ? 'budget.days_left_one' : 'budget.days_left_other',
                            { count: daysLeft },
                          )}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                  <Pressable
                    onPress={() => onOpenBudgetEditor(focusBudget.id)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={I18n.t('budget.edit_budget')}
                    className="h-7 w-7 items-center justify-center rounded-full active:opacity-70"
                  >
                    <Pencil size={14} color={themeColors.textMuted} />
                  </Pressable>
                  <Pressable
                    onPress={() => handleDeleteBudget(focusBudget)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={I18n.t('budget.delete_budget')}
                    className="h-7 w-7 items-center justify-center rounded-full active:opacity-70"
                  >
                    <Trash2 size={14} color={themeColors.textMuted} />
                  </Pressable>
                </View>

                <View className="mt-3">
                  <BudgetRings
                    rings={rings}
                    focused={focus.period}
                    size={150}
                    themeColors={themeColors}
                    onFocus={(period) => updateView(month, { period })}
                  >
                    {/* Just the amount: green while some is left, red with a
                        minus sign once over. */}
                    <Text
                      variant="monoLg"
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      accessibilityLabel={leftLabel(remaining, focusSettings)}
                      className="text-[26px] leading-[32px] self-start"
                      style={{
                        color: remaining < 0 ? themeColors.error : themeColors.success,
                      }}
                    >
                      {remaining < 0
                        ? `-${money(-remaining, focusSettings)}`
                        : money(remaining, focusSettings)}
                    </Text>
                    {remainingInMain != null ? (
                      <Text variant="caption" tone="muted" numberOfLines={1}>
                        {I18n.t('budget.approx_main', {
                          amount:
                            remainingInMain < 0
                              ? `-${money(-remainingInMain, settings)}`
                              : money(remainingInMain, settings),
                        })}
                      </Text>
                    ) : null}
                  </BudgetRings>
                </View>

                {focusShareSplit?.hasOwed ? (
                  <ExpenseShareOwedLine
                    ownShare={focusShareSplit.ownShare}
                    owed={focusShareSplit.owed}
                    settings={focusSettings}
                    align="center"
                    compact
                    className="mt-2.5"
                  />
                ) : null}

                {personScope && focusRows ? (
                  <PersonSplitStrip
                    scope={personScope}
                    parts={focusParts}
                    formatValue={(value) => money(value, focusSettings)}
                    className="mt-3"
                  />
                ) : null}

                {/* Spending in other currencies a budget without a rate
                    cannot count, so its figures are not trusted silently. */}
                {unconvertedCount > 0 && focusBudget.currency ? (
                  <View className="mt-3 flex-row items-start gap-2 rounded-2xl bg-secondary/40 px-3 py-2.5">
                    <View className="pt-px">
                      <AlertCircle size={14} color={themeColors.accent} />
                    </View>
                    <Text variant="caption" tone="muted" className="min-w-0 flex-1">
                      {I18n.t(
                        unconvertedCount === 1
                          ? 'budget.unconverted_one'
                          : 'budget.unconverted_other',
                        { count: unconvertedCount, currency: focusBudget.currency },
                      )}
                    </Text>
                  </View>
                ) : null}

                {/* With the week in focus, its siblings in the month to pick from. */}
                {focus.period === 'week' && weekChoices.length > 1 ? (
                  <WeekChips
                    weeks={weekChoices.map((week) => week.key)}
                    selectedKey={focus.key}
                    todayKey={todayKey}
                    settings={settings}
                    onSelect={(key) => updateView(month, { week: key })}
                  />
                ) : null}
              </View>
            ) : null}

            {showWeekCreate && createWeekKey ? (
              <CreateBudgetRow
                label={budgetPeriodLabel('week', createWeekKey, settings.locale, monthCycle)}
                className="mt-3"
                themeColors={themeColors}
                onPress={() => handleCreate({ period: 'week', key: createWeekKey })}
              />
            ) : null}
            {showYearCreate ? (
              <CreateBudgetRow
                label={model.yearKey}
                className="mt-3"
                themeColors={themeColors}
                onPress={() => handleCreate({ period: 'year', key: model.yearKey })}
              />
            ) : null}
          </>
        );
        const rightBlock = (
          <>
            {/* A budget can lose all its lines (category-delete cascade);
                don't render an empty bordered shell. */}
            {focusModel && orderedCategories.length > 0 ? (
              <View
                className={cn(
                  'overflow-hidden rounded-2xl border border-border/45 bg-card',
                  !isWide && 'mt-4',
                )}
              >
                {orderedCategories.map((line, index) => (
                  <BudgetCategoryRow
                    key={line.categoryId}
                    line={line}
                    color={colorByCategoryId.get(line.categoryId) ?? themeColors.primary}
                    first={index === 0}
                    categoriesById={categoriesById}
                    settings={focusSettings}
                    themeColors={themeColors}
                    onPress={() => openCategoryDrilldown(focusModel.range, line.categoryId, true)}
                    personScope={personScope}
                    personParts={
                      focusRows ? personPartsOf(lineRowsOf(focusRows, line.categoryId)) : undefined
                    }
                    shareSplit={
                      focusExpenses
                        ? splitExpenseShareAndOwed(
                            lineRowsOf(focusExpenses, line.categoryId),
                            focusBudgetValueOf,
                          )
                        : null
                    }
                    onPressChild={(childId) =>
                      openCategoryDrilldown(focusModel.range, childId, false)
                    }
                  />
                ))}
              </View>
            ) : null}

            {focusModel ? (
              <BudgetAlbumRows
                entries={focusModel.summary.albums}
                albumById={albumLines.albumById}
                settings={focusSettings}
                shareSplitOf={
                  focusExpenses
                    ? (albumId) =>
                        splitExpenseShareAndOwed(
                          focusExpenses.filter((row) => albumIdOf(row.id) === albumId),
                          focusBudgetValueOf,
                        )
                    : undefined
                }
                onPressAlbum={(albumId) => openAlbumDrilldown(focusModel.range, albumId)}
              />
            ) : null}

            {focusModel?.summary.countUnbudgeted && focusModel.summary.unbudgeted.length > 0 ? (
              <UnbudgetedGroup
                entries={focusModel.summary.unbudgeted}
                total={focusModel.summary.unbudgetedSpent}
                categoriesById={categoriesById}
                settings={focusSettings}
                themeColors={themeColors}
                onPressCategory={(categoryId) =>
                  openCategoryDrilldown(focusModel.range, categoryId, true)
                }
              />
            ) : null}
          </>
        );

        return (
          <View style={{ width: pageWidth }} className="h-full shrink-0">
            <ScrollView
              contentContainerStyle={[
                { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
                wideColumns.maxWidth != null && styles.wideContent,
                wideColumns.maxWidth != null && { maxWidth: wideColumns.maxWidth },
                listNavInset,
              ]}
              showsVerticalScrollIndicator={false}
            >
              {/* Two columns (iPad, the open Duo): the budget and its rings
                  on the left, where it went on the right. One column
                  elsewhere. */}
              {isWide ? (
                <View style={styles.wideColumns}>
                  <View style={styles.wideColumn}>{leftBlock}</View>
                  <View style={styles.wideColumn}>{rightBlock}</View>
                </View>
              ) : (
                <>
                  {leftBlock}
                  {rightBlock}
                </>
              )}
            </ScrollView>
          </View>
        );
      },
      [
        albumIdOf,
        albumLines,
        openAlbumDrilldown,
        budgetTemplates.length,
        expensesInRange,
        lineRowsOf,
        personPartsOf,
        personScope,
        showPersonSplit,
        isWide,
        wideColumns.maxWidth,
        categoriesById,
        handleCreate,
        handleDeleteBudget,
        listNavInset,
        monthCycle,
        months,
        onOpenBudgetEditor,
        openCategoryDrilldown,
        pageByMonth,
        pageWidth,
        rateTable,
        updateView,
        viewByMonth,
        settings,
        summaries,
        templatesByPeriod,
        themeColors,
        todayKey,
        todayWeekKey,
      ],
    );

    return (
      <>
        <FlatList
          ref={listRef}
          data={pager.slots}
          renderItem={renderMonthPage}
          keyExtractor={pager.keyExtractor}
          getItemLayout={pager.getItemLayout}
          onMomentumScrollEnd={pager.handleMomentumEnd}
          onScrollEndDrag={pager.handleScrollEndDrag}
          onScrollToIndexFailed={pager.handleScrollToIndexFailed}
          initialScrollIndex={pager.activeIndex}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          // FlatList clips by default on Android, and a clipped page that
          // nests a ScrollView can stay detached after a swipe: the header
          // shows the month, the page stays blank. windowSize caps the pages.
          // Pages are h-full shrink-0, not flex-1: a zero flex basis can
          // collapse a newly mounted Android cell (as on Insights, #567).
          removeClippedSubviews={false}
          initialNumToRender={3}
          maxToRenderPerBatch={3}
          windowSize={3}
          className="flex-1"
        />

        {/* The pager only holds the months that have a budget or spending, so
            the wheel stops at the same ends. */}
        <MonthYearWheelPicker {...monthWheel} locale={settings.locale} />

        <BudgetTemplatePickerSheet
          visible={picker != null}
          onClose={() => setPicker(null)}
          templates={picker ? templatesByPeriod[picker.period] : []}
          period={picker?.period ?? 'month'}
          categories={categories}
          settings={settings}
          onSelect={(templateId) => {
            if (picker) {
              void triggerHaptic('success');
              createPeriodBudget(picker.key, templateId);
            }
            setPicker(null);
          }}
          onSelectCustom={() => {
            if (picker) onCreateCustomBudget(picker.period, picker.key);
            setPicker(null);
          }}
        />
      </>
    );
  },
);

const styles = StyleSheet.create({
  wideContent: {
    width: '100%',
    alignSelf: 'center',
  },
  wideColumns: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
  },
  wideColumn: {
    flex: 1,
  },
});
