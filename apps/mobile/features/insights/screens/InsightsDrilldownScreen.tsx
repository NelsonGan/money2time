import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Users } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';
import Svg, { G, Polyline, Text as SvgText } from 'react-native-svg';

import { useContentFrame } from '~/components/layout/ContentFrame';
import {
  CategoryEmoji,
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
  TimeValueInline,
} from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { categoryIconToEmoji } from '~/constants/categoryIcons';
import { chartCategoryColor } from '~/constants/chartColors';
import { LIST_BOTTOM_PADDING, spacing } from '~/constants/designSystem';
import { useApp, useTransactions } from '~/context/AppContext';
import { useResolvedTheme } from '~/context/ThemeContext';
import { AlbumBillPreviewSheet } from '~/features/albums/components/AlbumBillPreviewSheet';
import { AlbumBillViewToggle } from '~/features/albums/components/AlbumBillViewToggle';
import { useAlbumCategories } from '~/features/albums/hooks/useAlbumCategories';
import { useAlbumGroup } from '~/features/albums/hooks/useAlbumGroup';
import {
  useAlbumBillPreview,
  useSharedAlbumBills,
} from '~/features/albums/hooks/useSharedAlbumBills';
import {
  AlbumBillSidesContext,
  type AlbumBillView,
  AlbumBillViewContext,
  isBillPaymentEntry,
} from '~/features/albums/lib/albumBillSides';
import { albumCategoryRows } from '~/features/albums/lib/albumBreakdown';
import {
  albumCategoryKeyOfId,
  albumCategoryPickerList,
} from '~/features/albums/lib/albumCategories';
import type { BreakdownMember } from '~/features/albums/lib/memberShare';
import {
  BREAKDOWN_PIE_LABEL_HEIGHT,
  BREAKDOWN_PIE_LABEL_LINE_LENGTH,
  BREAKDOWN_PIE_LABEL_MARGIN,
  BREAKDOWN_PIE_LABEL_MAX_WIDTH,
  BREAKDOWN_PIE_LABEL_MIN_WIDTH,
  BREAKDOWN_PIE_LABEL_TAIL_LENGTH,
  BREAKDOWN_PIE_MAX_RADIUS,
  BREAKDOWN_PIE_MIN_RADIUS,
  layoutBreakdownPieLabels,
} from '~/features/insights/breakdownPieLayout';
import { useSharedAlbum } from '~/features/sharedLedgers/hooks/useSharedLedgers';
import {
  ActivityTransactionList,
  buildBulkUpdateInputs,
  BulkEditTransactionsSheet,
  type BulkTransactionChanges,
  canBulkChangeAccount,
  DuplicateTransactionsDatePicker,
  TransactionSelectionToolbar,
} from '~/features/transactions/components';
import { ExpenseShareOwedLine } from '~/features/transactions/components/ExpenseShareOwedLine';
import { PersonAvatar } from '~/features/transactions/components/PersonAvatar';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { selectDuplicableTransactions } from '~/features/transactions/lib/duplicateTransaction';
import { splitExpenseShareAndOwed } from '~/features/transactions/lib/expenseShareSplit';
import { billPayer } from '~/features/transactions/lib/splitPayer';
import { TABLET_CONTENT_MAX_WIDTH, useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useSelfPerson } from '~/hooks/useSelfPerson';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { triggerHaptic } from '~/services/haptics';
import type { Category, CategoryType, TransactionWithRelations } from '~/types';
import { cn } from '~/utils';
import { resolveCategoryIcon } from '~/utils/categoryIcons';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';
import { amountToHoursByRate, formatAmount, formatHours } from '~/utils/formatters';
import { compareText, sortTransactions as sortByDate } from '~/utils/transactionSorting';

type DrilldownSortOption = 'default' | 'largest_value';
type DrilldownTransactionFilter = 'income' | 'expense';

const DRILLDOWN_DIRECT_PARENT_ROW_ID = '__direct-parent__';
const EMPTY_DRILLDOWN_TRANSACTIONS: TransactionWithRelations[] = [];
const NO_ENTRY_IDS: ReadonlySet<string> = new Set();

const BREAKDOWN_TINT_EXPENSE = '#D24B36';
const BREAKDOWN_TINT_INCOME = '#1D9B63';

function buildSizeStyle(width: number, height: number) {
  return { width, height };
}

function pieSliceIdFromTouch(
  point: { x: number; y: number },
  slices: { id: string; amount: number }[],
  totalAmount: number,
  radius: number,
) {
  if (slices.length === 0 || totalAmount <= 0 || radius <= 0) return null;
  const center = radius;
  const dx = point.x - center;
  const dy = point.y - center;
  const distance = Math.sqrt(dx * dx + dy * dy);
  if (distance > radius) return null;

  const fullCircle = Math.PI * 2;
  const startAngle = -Math.PI / 2;
  let normalizedAngle = Math.atan2(dy, dx) - startAngle;
  if (normalizedAngle < 0) normalizedAngle += fullCircle;

  let cursor = 0;
  for (const slice of slices) {
    cursor += (slice.amount / totalAmount) * fullCircle;
    if (normalizedAngle <= cursor) return slice.id;
  }
  return slices[slices.length - 1]?.id ?? null;
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
  },
  sortControlsContent: {
    gap: spacing.xs,
    alignItems: 'center',
    paddingRight: spacing.xs,
  },
  chartSizeCenter: {
    alignSelf: 'center',
  },
  breakdownPercentBadge: {
    borderRadius: 999,
  },
  subcategoryScrollContent: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingBottom: LIST_BOTTOM_PADDING,
    paddingTop: spacing.xxs,
  },
});

interface DrilldownSubcategoryRow {
  id: string;
  label: string;
  emoji: string;
  totalValue: number;
  sharePct: number;
  count: number;
  transactions: TransactionWithRelations[];
  /** An album's category row: the user's root category it is, if any (opens its subcategories). */
  categoryRootId?: string | null;
}

function FilterPill({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      className={cn(
        'rounded-full border px-3.5 py-2 flex-row items-center gap-1 active:opacity-85',
        active ? 'border-primary/50 bg-primary/15' : 'border-border/40 bg-card',
      )}
    >
      <Text variant="label" className={cn(active ? 'text-primary' : 'text-muted-foreground')}>
        {label}
      </Text>
    </Pressable>
  );
}

export interface InsightsDrilldownPayload {
  label: string;
  transactionIds: string[];
  showTypeFilter?: boolean;
  categoryRootId?: string;
  categoryRootLabel?: string;
  categoryRootEmoji?: string;
  categoryRootColor?: string;
  showSubcategorySelection?: boolean;
  /**
   * When set, this drilldown was opened from an album. The selection delete
   * action removes transactions from that album instead of deleting them, and
   * subcategory drilldowns carry the same album context.
   */
  albumId?: string;
  /** Album Breakdown only. null means Everyone, undefined is an ordinary drilldown. */
  albumBreakdownMember?: BreakdownMember | null;
  /**
   * An album's line in a category list: the album's entries open on its own
   * breakdown by category (a shared album's categories, else the user's).
   */
  albumCategories?: boolean;
}

interface InsightsDrilldownScreenProps {
  payload: InsightsDrilldownPayload;
  onBack: () => void;
  onOpenTransaction: (transaction: TransactionWithRelations) => void;
  onOpenTransactionSplitBadge?: (transaction: TransactionWithRelations) => void;
  onOpenSubcategoryDrilldown?: (payload: InsightsDrilldownPayload) => void;
  /**
   * Album-context override: when provided, confirms and takes the selection out
   * of the album (deleting a shared album's bills for everyone).
   */
  onRemoveFromAlbum?: (transactionIds: string[], after: () => void) => void;
}

export function InsightsDrilldownScreen({
  payload,
  onBack,
  onOpenTransaction,
  onOpenTransactionSplitBadge,
  onOpenSubcategoryDrilldown,
  onRemoveFromAlbum,
}: InsightsDrilldownScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const themeColors = useThemeColors();
  const resolvedTheme = useResolvedTheme();
  const isDark = resolvedTheme === 'dark';
  const { width } = useContentFrame();
  const { isTablet } = useDeviceLayout();
  const {
    albums,
    categories,
    quickEntryPrefs,
    settings,
    updateTransactionsBulk,
    setGroupEntriesAccount,
    editGroupBills,
    deleteTransactionsBulk,
    getAlbumTransactionIds,
    getDisplayValueForTransaction: entryDisplayValue,
    getTrueHourlyRateForDate,
  } = useApp();
  const { transactions } = useTransactions();
  const [drilldownTypeFilter, setDrilldownTypeFilter] =
    useState<DrilldownTransactionFilter>('expense');
  const [drilldownSortOption, setDrilldownSortOption] = useState<DrilldownSortOption>('default');
  const [selectedTransactionIds, setSelectedTransactionIds] = useState<string[]>([]);
  const [showDuplicatePicker, setShowDuplicatePicker] = useState(false);
  const [showBulkUpdate, setShowBulkUpdate] = useState(false);
  const [activeBreakdownSliceId, setActiveBreakdownSliceId] = useState<string | null>(null);
  const activeBreakdownSliceIdRef = useRef<string | null>(null);
  const setActiveBreakdownSlice = useCallback((nextId: string | null, withHaptic = false) => {
    if (activeBreakdownSliceIdRef.current === nextId) return;
    activeBreakdownSliceIdRef.current = nextId;
    setActiveBreakdownSliceId(nextId);
    if (withHaptic && nextId) {
      void triggerHaptic('selection');
    }
  }, []);
  const drilldownScrollToTopRef = useRef<(() => void) | null>(null);
  const transactionDisplaySettings = useMemo(
    () => ({
      currencySymbol: settings.currencySymbol,
      displayMode: settings.displayMode,
      workdayDisplayEnabled: settings.workdayDisplayEnabled,
      workingHoursPerDay: settings.workingHoursPerDay,
    }),
    [
      settings.currencySymbol,
      settings.displayMode,
      settings.workdayDisplayEnabled,
      settings.workingHoursPerDay,
    ],
  );

  const categoryById = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  );
  const rootCategoryId = payload.categoryRootId ?? null;
  const rootCategory = useMemo(
    () => (rootCategoryId ? (categoryById.get(rootCategoryId) ?? null) : null),
    [categoryById, rootCategoryId],
  );
  const { rootChildCategories, rootChildCategoryIdSet } = useMemo(() => {
    if (!rootCategoryId) {
      return {
        rootChildCategories: [] as Category[],
        rootChildCategoryIdSet: new Set<string>(),
      };
    }

    const children: Category[] = [];
    const childIds = new Set<string>();
    categories.forEach((category) => {
      if (category.parentId !== rootCategoryId) return;
      children.push(category);
      childIds.add(category.id);
    });
    children.sort((a, b) => {
      const orderDelta = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
      if (orderDelta !== 0) return orderDelta;
      return a.name.localeCompare(b.name);
    });

    return { rootChildCategories: children, rootChildCategoryIdSet: childIds };
  }, [categories, rootCategoryId]);
  const hasRootChildCategories = rootChildCategories.length > 0;
  const isSelectionMode = selectedTransactionIds.length > 0;
  const selectedTransactionCount = selectedTransactionIds.length;

  // In album mode, restrict to transactions still in the album so removals
  // disappear immediately (membership edits trigger a full reload of `albums`).
  // `albums` is included so membership edits (which trigger a full reload)
  // recompute this immediately.
  const albumMemberIds = useMemo(
    () => (payload.albumId ? new Set(getAlbumTransactionIds(payload.albumId)) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- see above
    [payload.albumId, getAlbumTransactionIds, albums],
  );
  // A shared album, or one the user is no longer in, by its own categories.
  const album = payload.albumId ? albums.find((item) => item.id === payload.albumId) : undefined;
  const albumShare = useSharedAlbum(payload.albumId);
  const groupCategories = useAlbumCategories(albumShare ? (payload.albumId ?? null) : null);
  const byAlbumCategory = !!albumShare || !!album?.shareEndedAt;
  const albumCategoryOptions = useMemo(
    () => (albumShare ? albumCategoryPickerList(groupCategories) : undefined),
    [albumShare, groupCategories],
  );
  // A shared album's category lists its bills as the album's Transactions
  // tab does: what is owed on each or the user's share, by the same toggle,
  // and the bills the user is not on, read-only, as its Breakdown counts them.
  const albumGroup = useAlbumGroup(album);
  const groupBills = useSharedAlbumBills(
    album,
    albumGroup,
    albumMemberIds ?? NO_ENTRY_IDS,
    groupCategories,
  );
  const { billSides, othersBillById, ownShareValueOf, subtotalNet } = groupBills;
  const { billPreview, showBillPreview, showOthersBill, closeBillPreview } = useAlbumBillPreview(
    albumGroup,
    groupBills,
  );
  const member = payload.albumBreakdownMember;
  const [billView, setBillView] = useState<AlbumBillView>(member === undefined ? 'owed' : 'share');
  const { breakdownRow, breakdownValue } = groupBills;
  const showingBreakdown = member !== undefined && billView === 'share';
  const getDisplayValueForTransaction = showingBreakdown ? breakdownValue : entryDisplayValue;
  const me = useSelfPerson();
  const memberName =
    member === null
      ? I18n.t('albums.breakdown_everyone')
      : member?.kind === 'person'
        ? (member.id && groupBills.names.get(member.id)) || member.name
        : me.name;
  const shareLabel =
    member === null
      ? memberName
      : member?.kind === 'person'
        ? I18n.t('assistant.chart.columns.member_share', { name: memberName })
        : I18n.t('albums.bill.day_share');
  // The debt view always belongs to the viewer, even after picking someone else.
  const headerName = showingBreakdown ? memberName : me.name;
  const showSelf = !showingBreakdown || member?.kind === 'self';

  const displayedRowValue = useCallback(
    (item: TransactionWithRelations): number => {
      if (billSides && !showingBreakdown) {
        if (billView === 'share') return ownShareValueOf(item) ?? 0;
        if (othersBillById.has(item.id)) return 0;
        const side = billSides(item.id);
        if (side && side.open !== null) {
          const money = subtotalNet?.of(item) ?? 0;
          return settings.displayMode === 'time'
            ? amountToHoursByRate(money, getTrueHourlyRateForDate(item.date))
            : money;
        }
        return (
          ownShareValueOf(item) ??
          (settings.displayMode === 'time'
            ? getDisplayValueForTransaction(item)
            : (item.reportingAmount ?? item.amount))
        );
      }
      return settings.displayMode === 'time'
        ? getDisplayValueForTransaction(item)
        : (item.reportingAmount ?? item.amount);
    },
    [
      billSides,
      billView,
      getDisplayValueForTransaction,
      getTrueHourlyRateForDate,
      othersBillById,
      ownShareValueOf,
      settings.displayMode,
      showingBreakdown,
      subtotalNet,
    ],
  );

  const sortTransactions = useCallback(
    (items: TransactionWithRelations[]) => {
      if (drilldownSortOption !== 'largest_value' || items.length < 2) return items;
      const valueById = new Map<string, number>();
      items.forEach((item) => {
        valueById.set(item.id, displayedRowValue(item));
      });
      const sorted = [...items];
      sorted.sort((a, b) => {
        const aValue = valueById.get(a.id) ?? 0;
        const bValue = valueById.get(b.id) ?? 0;
        const amountDelta = Math.abs(bValue) - Math.abs(aValue);
        if (amountDelta !== 0) return amountDelta;
        const dateDelta = compareText(b.date, a.date);
        if (dateDelta !== 0) return dateDelta;
        return compareText(b.createdAt, a.createdAt);
      });
      return sorted;
    },
    [displayedRowValue, drilldownSortOption],
  );
  const { resolvedTransactions, payloadTransactionById } = useMemo(() => {
    const requestedTransactionIds = new Set(payload.transactionIds);
    const nextTransactionById = new Map<string, TransactionWithRelations>();
    transactions.forEach((transaction) => {
      if (!requestedTransactionIds.has(transaction.id)) return;
      if (albumMemberIds && !albumMemberIds.has(transaction.id)) return;
      // When scoped to a category, drop transactions whose category was changed
      // away from this root (e.g. via bulk edit) so they disappear immediately
      // instead of lingering until the next reload.
      if (
        rootCategoryId &&
        transaction.categoryId !== rootCategoryId &&
        !(transaction.categoryId !== null && rootChildCategoryIdSet.has(transaction.categoryId))
      ) {
        return;
      }
      nextTransactionById.set(transaction.id, transaction);
    });

    let resolved: TransactionWithRelations[] = [];
    let othersListed = false;
    payload.transactionIds.forEach((id) => {
      // Partial-payment `:x:` entries are already represented in the bill row's
      // share/owed display when viewing a shared album's member breakdown.
      // When opened from main Insights (`member === undefined`), keep `:x:`
      // rows so cash-basis album category totals match InsightsScreen.
      if (billSides && member !== undefined && isBillPaymentEntry(id)) return;
      const transaction = nextTransactionById.get(id) ?? othersBillById.get(id);
      if (transaction) {
        const row = showingBreakdown ? breakdownRow(transaction, member) : transaction;
        if (row) resolved.push(row);
        if (othersBillById.has(id)) othersListed = true;
      }
    });
    // The bills the user is not on come after their own entries: by date.
    if (othersListed) resolved = sortByDate(resolved, 'date_desc');
    return {
      resolvedTransactions: sortTransactions(resolved),
      payloadTransactionById: nextTransactionById,
    };
  }, [
    albumMemberIds,
    billSides,
    breakdownRow,
    showingBreakdown,
    member,
    othersBillById,
    payload.transactionIds,
    rootCategoryId,
    rootChildCategoryIdSet,
    sortTransactions,
    transactions,
  ]);
  const albumRows = useMemo<DrilldownSubcategoryRow[] | null>(() => {
    if (!payload.albumCategories) return null;
    const rows = albumCategoryRows(resolvedTransactions, {
      valueOf: (transaction) =>
        settings.displayMode === 'time'
          ? getDisplayValueForTransaction(transaction)
          : (transaction.reportingAmount ?? transaction.amount),
      categories,
      categoryById,
      categoryMap: quickEntryPrefs.categoryMap,
      byAlbumCategory,
      albumCategories: albumShare ? groupCategories : undefined,
    });
    const total = rows.reduce((sum, row) => sum + Math.abs(row.amount), 0);
    return rows.map((row) => ({
      id: row.id,
      label: row.label,
      emoji: row.emoji,
      totalValue: row.amount,
      sharePct: total > 0 ? (Math.abs(row.amount) / total) * 100 : 0,
      count: row.count,
      transactions: row.transactions,
      categoryRootId: row.categoryRootId,
    }));
  }, [
    albumShare,
    byAlbumCategory,
    categories,
    categoryById,
    getDisplayValueForTransaction,
    groupCategories,
    payload.albumCategories,
    quickEntryPrefs.categoryMap,
    resolvedTransactions,
    settings.displayMode,
  ]);
  const subcategoryRows = useMemo<DrilldownSubcategoryRow[]>(() => {
    if (albumRows) return albumRows;
    if (!rootCategoryId || !hasRootChildCategories) return [];

    const rowsById = new Map<string, DrilldownSubcategoryRow>();
    const parentLabel = String(
      payload.categoryRootLabel?.trim() || rootCategory?.name || I18n.t('common.other'),
    );
    const parentEmoji = resolveCategoryIcon(
      payload.categoryRootEmoji ?? rootCategory?.icon ?? null,
      null,
    );
    const addRow = (
      rowId: string,
      label: string,
      emoji: string,
      transaction: TransactionWithRelations,
      value: number,
    ) => {
      const existing = rowsById.get(rowId);
      if (existing) {
        existing.totalValue += value;
        existing.count += 1;
        existing.transactions.push(transaction);
        return;
      }
      rowsById.set(rowId, {
        id: rowId,
        label,
        emoji,
        totalValue: value,
        sharePct: 0,
        count: 1,
        transactions: [transaction],
      });
    };

    resolvedTransactions.forEach((transaction) => {
      const value =
        settings.displayMode === 'time'
          ? getDisplayValueForTransaction(transaction)
          : (transaction.reportingAmount ?? transaction.amount);
      const categoryId = transaction.categoryId ?? null;
      const transactionCategory = transaction.categoryId
        ? (categoryById.get(transaction.categoryId) ?? null)
        : null;

      if (categoryId && rootChildCategoryIdSet.has(categoryId)) {
        const label = String(
          transactionCategory?.name ?? transaction.categoryName ?? I18n.t('common.other'),
        );
        const emoji = resolveCategoryIcon(
          transactionCategory?.icon ?? transaction.categoryIcon ?? null,
          rootCategory?.icon ?? payload.categoryRootEmoji ?? null,
        );
        addRow(categoryId, label, emoji, transaction, value);
        return;
      }

      if (categoryId === rootCategoryId || transactionCategory?.id === rootCategoryId) {
        addRow(DRILLDOWN_DIRECT_PARENT_ROW_ID, parentLabel, parentEmoji, transaction, value);
        return;
      }

      if (transactionCategory?.parentId === rootCategoryId) {
        const label = transactionCategory.name;
        const emoji = resolveCategoryIcon(
          transactionCategory.icon,
          rootCategory?.icon ?? payload.categoryRootEmoji ?? null,
        );
        addRow(transactionCategory.id, label, emoji, transaction, value);
        return;
      }

      const fallbackLabel = String(transaction.categoryName?.trim() || I18n.t('common.other'));
      const fallbackEmoji = resolveCategoryIcon(
        transaction.categoryIcon ?? null,
        rootCategory?.icon ?? payload.categoryRootEmoji ?? null,
      );
      addRow(
        `legacy-subcategory:${fallbackLabel.toLowerCase()}`,
        fallbackLabel,
        fallbackEmoji,
        transaction,
        value,
      );
    });

    const sortedRows = Array.from(rowsById.values()).sort((a, b) => {
      const valueDelta = Math.abs(b.totalValue) - Math.abs(a.totalValue);
      if (valueDelta !== 0) return valueDelta;
      const countDelta = b.count - a.count;
      if (countDelta !== 0) return countDelta;
      return a.label.localeCompare(b.label);
    });
    const totalAbs = sortedRows.reduce((sum, row) => sum + Math.abs(row.totalValue), 0);
    return sortedRows.map((row) => ({
      ...row,
      sharePct: totalAbs > 0 ? (Math.abs(row.totalValue) / totalAbs) * 100 : 0,
    }));
  }, [
    albumRows,
    categoryById,
    getDisplayValueForTransaction,
    hasRootChildCategories,
    payload.categoryRootEmoji,
    payload.categoryRootLabel,
    resolvedTransactions,
    rootCategory?.icon,
    rootCategory?.name,
    rootCategoryId,
    rootChildCategoryIdSet,
    settings.displayMode,
  ]);
  const hasSubcategorySelectionStage =
    (!!albumRows || hasRootChildCategories) && subcategoryRows.length > 0;
  const shouldShowSubcategoryList =
    (payload.showSubcategorySelection ?? true) && hasSubcategorySelectionStage;
  const scopedTransactions = useMemo(
    () => (shouldShowSubcategoryList ? EMPTY_DRILLDOWN_TRANSACTIONS : resolvedTransactions),
    [resolvedTransactions, shouldShowSubcategoryList],
  );
  const displayedTransactions = useMemo(() => {
    if (!payload.showTypeFilter) return scopedTransactions;

    const targetType = drilldownTypeFilter === 'income' ? 'income' : 'expense';
    const filtered: TransactionWithRelations[] = [];
    scopedTransactions.forEach((transaction) => {
      if (transaction.type === targetType) {
        filtered.push(transaction);
      }
    });
    return sortTransactions(filtered);
  }, [drilldownTypeFilter, payload.showTypeFilter, scopedTransactions, sortTransactions]);
  const selectedTransactionTotal = useMemo(() => {
    if (selectedTransactionIds.length === 0) return 0;

    const selectedIdSet = new Set(selectedTransactionIds);
    let total = 0;
    displayedTransactions.forEach((transaction) => {
      if (!selectedIdSet.has(transaction.id)) return;
      if (billSides && !showingBreakdown) {
        // An expense the share view leaves out (a 0 share, a reimbursable
        // entry not counted) adds nothing, as in the day's subtotal.
        total +=
          ownShareValueOf(transaction) ??
          (transaction.type === 'expense'
            ? 0
            : settings.displayMode === 'time'
              ? getDisplayValueForTransaction(transaction)
              : (transaction.reportingAmount ?? transaction.amount));
        return;
      }
      total +=
        settings.displayMode === 'time'
          ? getDisplayValueForTransaction(transaction)
          : (transaction.reportingAmount ?? transaction.amount);
    });
    return total;
  }, [
    billSides,
    displayedTransactions,
    getDisplayValueForTransaction,
    ownShareValueOf,
    selectedTransactionIds,
    settings.displayMode,
    showingBreakdown,
  ]);
  const selectedTransactionTotalLabel = useMemo(
    () =>
      settings.displayMode === 'time'
        ? formatHours(Math.abs(selectedTransactionTotal), settings)
        : formatAmount(Math.abs(selectedTransactionTotal), settings, { showSign: false }),
    [selectedTransactionTotal, settings],
  );
  const renderDisplayValueNode = useCallback(
    (
      value: string,
      options: {
        variant?: React.ComponentProps<typeof Text>['variant'];
        tone?: React.ComponentProps<typeof Text>['tone'];
        textClassName?: string;
        iconColor?: string;
        iconSize?: number;
        style?: React.ComponentProps<typeof Text>['style'];
      } = {},
    ) => {
      const {
        variant = 'label',
        tone = 'default',
        textClassName,
        iconColor,
        iconSize,
        style,
      } = options;
      if (settings.displayMode === 'time') {
        return (
          <TimeValueInline
            value={value}
            variant={variant}
            tone={tone}
            textClassName={textClassName}
            iconColor={iconColor}
            iconSize={iconSize}
            style={style}
          />
        );
      }
      return (
        <Text variant={variant} tone={tone} className={textClassName} style={style}>
          {value}
        </Text>
      );
    },
    [settings.displayMode],
  );
  const selectedTransactionTotalToneClass = 'text-foreground';
  const shouldGroupByDate = drilldownSortOption !== 'largest_value';
  const handleSortOptionChange = useCallback(
    (nextOption: DrilldownSortOption) => {
      if (drilldownSortOption === nextOption) return;
      setDrilldownSortOption(nextOption);
      requestAnimationFrame(() => {
        drilldownScrollToTopRef.current?.();
      });
    },
    [drilldownSortOption],
  );
  const handleSelectSubcategory = useCallback(
    (row: DrilldownSubcategoryRow) => {
      if (!onOpenSubcategoryDrilldown) return;
      void triggerHaptic('selection');
      if (payload.albumCategories) {
        // One of the album's categories: its entries, by subcategory when
        // it is a root category of the user's with some.
        const rootId = row.categoryRootId ?? undefined;
        onOpenSubcategoryDrilldown({
          ...payload,
          label: `${categoryIconToEmoji(row.emoji)} ${row.label}`.trim(),
          transactionIds: row.transactions.map((transaction) => transaction.id),
          albumCategories: false,
          categoryRootId: rootId,
          categoryRootLabel: rootId ? row.label : undefined,
          categoryRootEmoji: rootId ? row.emoji : undefined,
          showSubcategorySelection: !!rootId,
        });
        return;
      }
      onOpenSubcategoryDrilldown({
        ...payload,
        label: `${categoryIconToEmoji(row.emoji)} ${row.label}`.trim(),
        transactionIds: row.transactions.map((transaction) => transaction.id),
        showSubcategorySelection: false,
      });
    },
    [onOpenSubcategoryDrilldown, payload],
  );
  const renderSubcategoryValue = useCallback(
    (value: number) => {
      const label =
        settings.displayMode === 'time'
          ? formatHours(Math.abs(value), settings)
          : formatAmount(value, settings, { showSign: false });
      return renderDisplayValueNode(label, {
        variant: 'label',
        textClassName: 'text-foreground',
        iconColor: themeColors.text,
      });
    },
    [renderDisplayValueNode, settings, themeColors.text],
  );
  const handleTypeFilterChange = useCallback(
    (type: DrilldownTransactionFilter) => {
      if (drilldownTypeFilter === type) return;
      void triggerHaptic('selection');
      setDrilldownTypeFilter(type);
    },
    [drilldownTypeFilter],
  );

  const clearSelection = useCallback(() => {
    setSelectedTransactionIds([]);
  }, []);
  const handleInterceptBack = useCallback(() => {
    if (showBulkUpdate) {
      setShowBulkUpdate(false);
      return;
    }
    if (isSelectionMode) {
      clearSelection();
      return;
    }
    onBack();
  }, [clearSelection, isSelectionMode, onBack, showBulkUpdate]);
  const handleHeaderBack = useCallback(() => {
    handleInterceptBack();
  }, [handleInterceptBack]);
  const shouldInterceptRouteBack = showBulkUpdate || isSelectionMode;
  useEffect(() => {
    navigation.setOptions({ gestureEnabled: !shouldInterceptRouteBack });
    return () => {
      navigation.setOptions({ gestureEnabled: true });
    };
  }, [navigation, shouldInterceptRouteBack]);
  useEffect(() => {
    if (!shouldInterceptRouteBack) return;
    const backSubscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleInterceptBack();
      return true;
    });
    return () => {
      backSubscription.remove();
    };
  }, [handleInterceptBack, shouldInterceptRouteBack]);
  const toggleSelection = useCallback((transactionId: string) => {
    setSelectedTransactionIds((previous) => {
      const index = previous.indexOf(transactionId);
      if (index === -1) return [...previous, transactionId];
      if (previous.length === 1) return [];
      const next = [...previous];
      next.splice(index, 1);
      return next;
    });
  }, []);
  const toggleDaySelection = useCallback((dayTransactionIds: string[]) => {
    if (dayTransactionIds.length === 0) return;
    void triggerHaptic('selection');
    setSelectedTransactionIds((previous) => {
      const previousSet = new Set(previous);
      const allSelected = dayTransactionIds.every((id) => previousSet.has(id));
      if (allSelected) {
        const dayIdSet = new Set(dayTransactionIds);
        return previous.filter((id) => !dayIdSet.has(id));
      }
      const next = [...previous];
      for (const id of dayTransactionIds) {
        if (!previousSet.has(id)) next.push(id);
      }
      return next;
    });
  }, []);
  // A bill the user is not on has no entry of theirs, and an album no longer
  // shared is read-only: neither is selected.
  const isSelectableRow = useCallback(
    (transaction: TransactionWithRelations) =>
      !album?.shareEndedAt && !othersBillById.has(transaction.id),
    [album?.shareEndedAt, othersBillById],
  );
  const handleTransactionPress = useCallback(
    (transaction: TransactionWithRelations) => {
      if (othersBillById.has(transaction.id)) {
        showOthersBill(transaction.id);
        return;
      }
      if (isSelectionMode) {
        toggleSelection(transaction.id);
        return;
      }
      onOpenTransaction(payloadTransactionById.get(transaction.id) ?? transaction);
    },
    [
      isSelectionMode,
      payloadTransactionById,
      onOpenTransaction,
      othersBillById,
      showOthersBill,
      toggleSelection,
    ],
  );
  const handleTransactionSplitBadgePress = useCallback(
    (transaction: TransactionWithRelations) => {
      if (isSelectionMode) {
        toggleSelection(transaction.id);
        return;
      }
      if (onOpenTransactionSplitBadge) {
        onOpenTransactionSplitBadge(payloadTransactionById.get(transaction.id) ?? transaction);
        return;
      }
      onOpenTransaction(payloadTransactionById.get(transaction.id) ?? transaction);
    },
    [
      isSelectionMode,
      payloadTransactionById,
      onOpenTransaction,
      onOpenTransactionSplitBadge,
      toggleSelection,
    ],
  );
  const handleTransactionLongPress = useCallback(
    (transaction: TransactionWithRelations) => {
      if (album?.shareEndedAt || othersBillById.has(transaction.id)) return;
      if (isSelectionMode) {
        toggleSelection(transaction.id);
        return;
      }
      setSelectedTransactionIds([transaction.id]);
    },
    [album?.shareEndedAt, isSelectionMode, othersBillById, toggleSelection],
  );

  const selectionCategoryTypes = useMemo<CategoryType[]>(() => {
    let hasIncome = false;
    let hasExpense = false;
    selectedTransactionIds.forEach((id) => {
      const transaction = payloadTransactionById.get(id);
      if (transaction?.type === 'income') hasIncome = true;
      else if (transaction?.type === 'expense') hasExpense = true;
    });
    const types: CategoryType[] = [];
    if (hasIncome) types.push('income');
    if (hasExpense) types.push('expense');
    return types;
  }, [payloadTransactionById, selectedTransactionIds]);
  const selectionCanChangeAccount = useMemo(
    () =>
      albumShare
        ? selectedTransactionIds.length > 0 &&
          selectedTransactionIds.every((id) => {
            const tx = payloadTransactionById.get(id);
            if (!tx?.albumGroupId) return false;
            const payer = billPayer(tx.splits);
            return !payer || !!payer.paidAt;
          })
        : selectedTransactionIds.some((id) => canBulkChangeAccount(payloadTransactionById.get(id))),
    [albumShare, payloadTransactionById, selectedTransactionIds],
  );
  // Shared, frozen or archived albums never duplicate bills into orphaned entries.
  const allowsDuplicate = !albumShare && !album?.shareEndedAt && !album?.archivedAt;
  const duplicableSelectedTransactions = useMemo(
    () =>
      allowsDuplicate
        ? selectDuplicableTransactions(
            displayedTransactions.map((t) => payloadTransactionById.get(t.id) ?? t),
            selectedTransactionIds,
          )
        : [],
    [allowsDuplicate, displayedTransactions, payloadTransactionById, selectedTransactionIds],
  );
  const handleOpenDuplicatePicker = useCallback(() => {
    if (duplicableSelectedTransactions.length === 0) return;
    setShowDuplicatePicker(true);
  }, [duplicableSelectedTransactions.length]);
  const handleDuplicated = useCallback(() => {
    setSelectedTransactionIds([]);
  }, []);
  const handleOpenBulkUpdate = useCallback(() => {
    if (selectedTransactionCount === 0) return;
    setShowBulkUpdate(true);
  }, [selectedTransactionCount]);
  const handleCloseBulkUpdate = useCallback(() => {
    setShowBulkUpdate(false);
  }, []);
  const handleApplyBulkUpdate = useCallback(
    (changes: BulkTransactionChanges) => {
      if (selectedTransactionIds.length === 0) return;
      if (albumShare) {
        const { accountId, ...rest } = changes;
        if (accountId) setGroupEntriesAccount(selectedTransactionIds, accountId);
        const { bills: editedGroupBills } = editGroupBills(selectedTransactionIds, {
          date: rest.date,
          note: rest.note,
          category: albumCategoryKeyOfId(rest.expenseCategoryId) ?? undefined,
        });
        const updates = buildBulkUpdateInputs(selectedTransactionIds, rest, (id) =>
          payloadTransactionById.get(id),
        ).filter(({ id }) => !editedGroupBills.has(id));
        if (updates.length > 0) updateTransactionsBulk(updates);
        void triggerHaptic('success');
      } else {
        const updates = buildBulkUpdateInputs(selectedTransactionIds, changes, (id) =>
          payloadTransactionById.get(id),
        );
        if (updates.length > 0) {
          updateTransactionsBulk(updates);
          void triggerHaptic('success');
        }
      }
      setShowBulkUpdate(false);
      setSelectedTransactionIds([]);
    },
    [
      albumShare,
      editGroupBills,
      payloadTransactionById,
      selectedTransactionIds,
      setGroupEntriesAccount,
      updateTransactionsBulk,
    ],
  );
  const handleDeleteSelectedTransactions = useCallback(() => {
    if (selectedTransactionIds.length === 0) return;
    const idsToDelete = [...selectedTransactionIds];
    if (onRemoveFromAlbum) {
      onRemoveFromAlbum(idsToDelete, () => {
        setShowBulkUpdate(false);
        setSelectedTransactionIds([]);
      });
      return;
    }
    Alert.alert(
      I18n.t('transactions.selection.delete_title'),
      I18n.t('transactions.selection.delete_message', { count: idsToDelete.length }),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('common.delete'),
          style: 'destructive',
          onPress: () => {
            deleteTransactionsBulk(idsToDelete);
            setShowBulkUpdate(false);
            setSelectedTransactionIds([]);
          },
        },
      ],
    );
  }, [deleteTransactionsBulk, onRemoveFromAlbum, selectedTransactionIds]);

  useEffect(() => {
    if (!isSelectionMode) {
      setShowBulkUpdate(false);
      return;
    }
  }, [isSelectionMode]);

  useEffect(() => {
    setSelectedTransactionIds([]);
    setShowBulkUpdate(false);
    setActiveBreakdownSlice(null, false);
  }, [payload.categoryRootId, payload.label, setActiveBreakdownSlice]);

  useEffect(() => {
    if (!shouldShowSubcategoryList) return;
    if (selectedTransactionIds.length > 0) {
      setSelectedTransactionIds([]);
    }
    if (showBulkUpdate) {
      setShowBulkUpdate(false);
    }
  }, [selectedTransactionIds.length, shouldShowSubcategoryList, showBulkUpdate]);

  useEffect(() => {
    if (selectedTransactionIds.length === 0) return;
    const availableIds = new Set(displayedTransactions.map((transaction) => transaction.id));
    setSelectedTransactionIds((previous) => {
      const next = previous.filter((id) => availableIds.has(id));
      return next.length === previous.length ? previous : next;
    });
  }, [displayedTransactions, selectedTransactionIds.length]);

  const shouldShowTransactions = !shouldShowSubcategoryList;
  const shouldShowSortControls = shouldShowTransactions;
  const shouldShowTypeFilter = payload.showTypeFilter && shouldShowTransactions;
  const headerTitle = payload.label || I18n.t('insights.category_fallback');
  const totalRowAccentColor =
    rootCategory?.type === 'income' ? BREAKDOWN_TINT_INCOME : BREAKDOWN_TINT_EXPENSE;

  const pageWidth = Math.max(1, width);
  const effectiveChartBasis = isTablet ? Math.min(width, TABLET_CONTENT_MAX_WIDTH) : width;
  const chartWidth = Math.max(260, effectiveChartBasis - 76);

  const pagePieData = useMemo(() => {
    return subcategoryRows.map((row, i) => {
      const absAmount = Math.abs(row.totalValue);
      return {
        id: row.id,
        name: row.label,
        amount: absAmount,
        emoji: row.emoji,
        pct: row.sharePct,
        color: chartCategoryColor(i),
        transactions: row.transactions,
        count: row.count,
        totalValue: row.totalValue,
        categoryRootId: row.categoryRootId,
      };
    });
  }, [subcategoryRows]);

  const pageTotalAmount = useMemo(
    () => pagePieData.reduce((sum, item) => sum + item.amount, 0),
    [pagePieData],
  );
  const showCashBasisShareOwed = !showingBreakdown && rootCategory?.type !== 'income';
  const drilldownExpenseValueOf = useCallback(
    (transaction: TransactionWithRelations) =>
      settings.displayMode === 'time'
        ? getDisplayValueForTransaction(transaction)
        : (transaction.reportingAmount ?? transaction.amount),
    [getDisplayValueForTransaction, settings.displayMode],
  );
  const pageTotalShareSplit = useMemo(
    () =>
      showCashBasisShareOwed
        ? splitExpenseShareAndOwed(resolvedTransactions, drilldownExpenseValueOf, {
            isTimeMode: settings.displayMode === 'time',
          })
        : null,
    [drilldownExpenseValueOf, resolvedTransactions, settings.displayMode, showCashBasisShareOwed],
  );
  const displayedShareSplit = useMemo(
    () =>
      showCashBasisShareOwed && shouldShowTransactions
        ? splitExpenseShareAndOwed(displayedTransactions, drilldownExpenseValueOf, {
            isTimeMode: settings.displayMode === 'time',
          })
        : null,
    [
      displayedTransactions,
      drilldownExpenseValueOf,
      settings.displayMode,
      shouldShowTransactions,
      showCashBasisShareOwed,
    ],
  );
  const activeBreakdownSlice = activeBreakdownSliceId
    ? (pagePieData.find((item) => item.id === activeBreakdownSliceId) ?? null)
    : null;

  const pieLayoutBleed = Math.max(24, spacing.screenHorizontal * 2);
  const pieSideMargin = 14;
  const pieLayoutWidth = Math.max(chartWidth, pageWidth + pieLayoutBleed - pieSideMargin * 2);
  const pieLabelWidth = Math.max(
    BREAKDOWN_PIE_LABEL_MIN_WIDTH,
    Math.min(BREAKDOWN_PIE_LABEL_MAX_WIDTH, Math.floor(pieLayoutWidth * 0.25)),
  );
  const pieLabelMaxChars = Math.max(7, Math.min(13, Math.floor((pieLabelWidth - 14) / 5)));
  const pieExtraRadius =
    pieLabelWidth + BREAKDOWN_PIE_LABEL_LINE_LENGTH + BREAKDOWN_PIE_LABEL_MARGIN + 6;
  const pieRadius = Math.max(
    BREAKDOWN_PIE_MIN_RADIUS,
    Math.min(BREAKDOWN_PIE_MAX_RADIUS, Math.floor((pieLayoutWidth - pieExtraRadius * 2) / 2)),
  );
  const pieStageWidth = (pieRadius + pieExtraRadius) * 2;
  const pieStageHeight = Math.max(
    pieRadius * 2 + 24,
    pieStageWidth - Math.min(140, Math.max(92, pieExtraRadius * 1.2)),
  );
  const pieStageVerticalInset = Math.max(0, Math.floor((pieStageWidth - pieStageHeight) / 2));

  // Custom collision-avoiding label overlay (shared with the insights breakdown
  // and album charts), instead of gifted-charts' built-in external labels.
  const pieLabelStyleById = new Map<
    string,
    {
      categoryLabel: string;
      labelStroke: string;
      labelTextColor: string;
      lineThickness: number;
      emoji: string;
      pct: number;
      dimmed: boolean;
    }
  >();
  const interactivePieData = pagePieData.map((item) => {
    const isSelected = activeBreakdownSlice?.id === item.id;
    const hasSelection = activeBreakdownSlice !== null;
    const categoryLabel =
      item.name.length <= pieLabelMaxChars
        ? item.name
        : `${item.name.slice(0, Math.max(1, pieLabelMaxChars - 3)).trimEnd()}...`;
    const sliceColor = hasSelection && !isSelected ? withColorAlpha(item.color, 0.28) : item.color;
    pieLabelStyleById.set(item.id, {
      categoryLabel,
      labelStroke: isSelected
        ? withColorAlpha(item.color, 0.72)
        : hasSelection
          ? withColorAlpha(item.color, 0.18)
          : withColorAlpha(item.color, isDark ? 0.46 : 0.28),
      labelTextColor:
        hasSelection && !isSelected ? withColorAlpha(themeColors.text, 0.62) : themeColors.text,
      lineThickness: isSelected ? 1.7 : 1.2,
      emoji: item.emoji,
      pct: item.pct,
      dimmed: hasSelection && !isSelected,
    });
    return { ...item, value: item.amount, color: sliceColor };
  });
  const pieLabels = layoutBreakdownPieLabels(pagePieData, {
    cx: pieStageWidth / 2,
    cy: pieStageWidth / 2 - pieStageVerticalInset,
    radius: pieRadius,
    elbowLength: BREAKDOWN_PIE_LABEL_LINE_LENGTH,
    tailLength: BREAKDOWN_PIE_LABEL_TAIL_LENGTH,
    labelWidth: pieLabelWidth,
    labelHeight: BREAKDOWN_PIE_LABEL_HEIGHT,
    labelGap: BREAKDOWN_PIE_LABEL_HEIGHT + BREAKDOWN_PIE_LABEL_MARGIN,
    stageHeight: pieStageHeight,
    totalAmount: pageTotalAmount,
  });

  return (
    <SettingsPageLayout>
      <View style={styles.headerContainer}>
        <SettingsHeader
          className="px-0 pt-5 pb-3"
          onBack={handleHeaderBack}
          title={headerTitle}
          subtitle={
            member !== undefined ? (
              <View
                {...REPLAY_PRIVATE}
                accessible
                accessibilityLabel={showingBreakdown ? shareLabel : I18n.t('albums.bill.view_owed')}
                className="min-w-0 flex-row items-center justify-center gap-1.5"
              >
                {showingBreakdown && member === null ? (
                  <Users size={16} color={themeColors.textMuted} />
                ) : (
                  <PersonAvatar
                    name={headerName}
                    size={18}
                    partyKey={showSelf ? null : debtPartyKey(headerName)}
                    imageUri={showSelf ? me.avatarUri : null}
                  />
                )}
                <Text variant="caption" numberOfLines={1} className="shrink">
                  {headerName}
                </Text>
              </View>
            ) : undefined
          }
        />
      </View>

      {isSelectionMode ? (
        <TransactionSelectionToolbar
          selectedCount={selectedTransactionCount}
          totalNode={renderDisplayValueNode(selectedTransactionTotalLabel, {
            variant: 'label',
            textClassName: selectedTransactionTotalToneClass,
            iconColor: themeColors.text,
          })}
          onCancel={clearSelection}
          onDuplicate={
            duplicableSelectedTransactions.length > 0 ? handleOpenDuplicatePicker : undefined
          }
          onEdit={handleOpenBulkUpdate}
          onDelete={handleDeleteSelectedTransactions}
        />
      ) : null}

      {shouldShowSortControls ? (
        <View className="flex-row items-center gap-2 px-5 pb-2">
          <ScrollView
            horizontal
            className="flex-1"
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.sortControlsContent}
          >
            <Text variant="caption" tone="muted">
              {I18n.t('transactions.filters.sort')}
            </Text>
            <FilterPill
              label={I18n.t('transactions.sort.newest')}
              active={drilldownSortOption === 'default'}
              onPress={() => handleSortOptionChange('default')}
            />
            <FilterPill
              label={I18n.t('transactions.sort.high')}
              active={drilldownSortOption === 'largest_value'}
              onPress={() => handleSortOptionChange('largest_value')}
            />
          </ScrollView>
          {billSides && displayedTransactions.length > 0 ? (
            <AlbumBillViewToggle value={billView} onChange={setBillView} shareLabel={shareLabel} />
          ) : null}
        </View>
      ) : null}

      {shouldShowSortControls && displayedShareSplit?.hasOwed ? (
        <View className="px-5 pb-2">
          <ExpenseShareOwedLine
            ownShare={displayedShareSplit.ownShare}
            owed={displayedShareSplit.owed}
            settings={settings}
            isTimeMode={settings.displayMode === 'time'}
            compact
          />
        </View>
      ) : null}

      {shouldShowSubcategoryList ? (
        <ScrollView
          className="flex-1"
          contentContainerStyle={styles.subcategoryScrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View className="gap-1">
            <View className="items-center px-1">
              <View className="w-full items-center gap-0.5 py-1">
                {renderDisplayValueNode(
                  settings.displayMode === 'time'
                    ? formatHours(pageTotalAmount, settings)
                    : formatAmount(pageTotalAmount, settings, { showSign: false }),
                  {
                    variant: 'heading',
                    textClassName:
                      'text-[24px] leading-[38px] font-black tracking-tight text-center',
                    iconColor: totalRowAccentColor,
                    iconSize: 22,
                    style: { color: totalRowAccentColor },
                  },
                )}
                <View
                  style={{
                    width: 36,
                    height: 3,
                    borderRadius: 2,
                    backgroundColor: withColorAlpha(totalRowAccentColor, isDark ? 0.38 : 0.28),
                    marginTop: 1,
                  }}
                />
                {pageTotalShareSplit?.hasOwed ? (
                  <ExpenseShareOwedLine
                    ownShare={pageTotalShareSplit.ownShare}
                    owed={pageTotalShareSplit.owed}
                    settings={settings}
                    isTimeMode={settings.displayMode === 'time'}
                    align="center"
                    className="mt-1.5"
                  />
                ) : null}
              </View>

              <View className="mt-2 w-full items-center overflow-visible">
                {pagePieData.length > 0 && pageTotalAmount > 0 ? (
                  <View className="w-full items-center" style={styles.chartSizeCenter}>
                    <View
                      {...REPLAY_PRIVATE}
                      style={buildSizeStyle(pieStageWidth, pieStageHeight)}
                      onStartShouldSetResponder={() => true}
                      onResponderRelease={(event) => {
                        const { locationX, locationY } = event.nativeEvent;
                        const nextId = pieSliceIdFromTouch(
                          {
                            x: locationX - pieExtraRadius,
                            y: locationY + pieStageVerticalInset - pieExtraRadius,
                          },
                          pagePieData,
                          pageTotalAmount,
                          pieRadius,
                        );
                        if (!nextId) {
                          setActiveBreakdownSlice(null, false);
                          return;
                        }
                        if (activeBreakdownSliceId === nextId) return;
                        setActiveBreakdownSlice(nextId, true);
                      }}
                    >
                      <View pointerEvents="none" style={{ marginTop: -pieStageVerticalInset }}>
                        <PieChart
                          data={interactivePieData}
                          radius={pieRadius}
                          extraRadius={pieExtraRadius}
                        />
                      </View>
                      <Svg
                        pointerEvents="none"
                        width={pieStageWidth}
                        height={pieStageHeight}
                        style={StyleSheet.absoluteFill}
                      >
                        {pieLabels.map((label) => {
                          const labelStyle = pieLabelStyleById.get(label.id);
                          if (!labelStyle) return null;
                          return (
                            <G key={label.id} opacity={labelStyle.dimmed ? 0.72 : 1}>
                              <Polyline
                                points={`${label.anchorX},${label.anchorY} ${label.outerX},${label.outerY} ${label.innerX},${label.labelY}`}
                                fill="none"
                                stroke={labelStyle.labelStroke}
                                strokeWidth={labelStyle.lineThickness}
                                strokeLinejoin="round"
                                strokeLinecap="round"
                              />
                              <G x={label.boxLeft} y={label.labelY}>
                                <SvgText
                                  x={pieLabelWidth / 2}
                                  y={-4}
                                  textAnchor="middle"
                                  alignmentBaseline="middle"
                                  fontSize={9.2}
                                  fontFamily={FONT.bold}
                                  fontWeight="700"
                                  fill={labelStyle.labelTextColor}
                                >
                                  {`${categoryIconToEmoji(labelStyle.emoji)} ${labelStyle.categoryLabel}`.trim()}
                                </SvgText>
                                <SvgText
                                  x={pieLabelWidth / 2}
                                  y={8}
                                  textAnchor="middle"
                                  alignmentBaseline="middle"
                                  fontSize={8}
                                  fontFamily={FONT.semibold}
                                  fontWeight="600"
                                  fill={withColorAlpha(
                                    labelStyle.labelTextColor,
                                    isDark ? 0.75 : 0.55,
                                  )}
                                >
                                  {`${labelStyle.pct.toFixed(1)}%`}
                                </SvgText>
                              </G>
                            </G>
                          );
                        })}
                      </Svg>
                    </View>
                  </View>
                ) : null}
              </View>
            </View>

            <View className="gap-1.5">
              {pagePieData.map((item) => {
                const isSelected = activeBreakdownSliceId === item.id;
                const hasSelection = activeBreakdownSliceId !== null;
                const pctRatio = Math.min(1, Math.max(0, item.pct / 100));
                const rowBackgroundColor = isSelected
                  ? withColorAlpha(item.color, 0.28)
                  : hasSelection
                    ? withColorAlpha(item.color, 0.04)
                    : withColorAlpha(item.color, 0.07 + pctRatio * 0.22);
                const rowBorderColor = isSelected
                  ? withColorAlpha(item.color, 0.7)
                  : hasSelection
                    ? withColorAlpha(item.color, 0.1)
                    : withColorAlpha(item.color, 0.2 + pctRatio * 0.32);
                const percentBadgeColor = isSelected
                  ? withColorAlpha(item.color, 0.38)
                  : withColorAlpha(item.color, 0.24);

                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      setActiveBreakdownSlice(null, false);
                      handleSelectSubcategory({
                        id: item.id,
                        label: item.name,
                        emoji: item.emoji,
                        totalValue: item.totalValue,
                        sharePct: item.pct,
                        count: item.count,
                        transactions: item.transactions,
                        categoryRootId: item.categoryRootId,
                      });
                    }}
                    disabled={!onOpenSubcategoryDrilldown}
                    accessibilityRole="button"
                    accessibilityLabel={`${categoryIconToEmoji(item.emoji)} ${item.name}`.trim()}
                    accessibilityState={{ disabled: !onOpenSubcategoryDrilldown }}
                    className="rounded-xl px-2.5 py-1.5 active:opacity-85 border"
                    style={[
                      { backgroundColor: rowBackgroundColor, borderColor: rowBorderColor },
                      isSelected && { borderWidth: 2 },
                      hasSelection && !isSelected && { opacity: 0.5 },
                    ]}
                  >
                    <View className="flex-row items-center justify-between gap-2">
                      <View className="flex-1 flex-row items-center gap-1.5 pr-2">
                        <CategoryEmoji icon={item.emoji} size={16} />
                        <Text variant="caption" className="flex-1" numberOfLines={2}>
                          {item.name}
                        </Text>
                      </View>
                      <View className="items-end">
                        <View className="flex-row items-center gap-1.5">
                          {renderSubcategoryValue(item.totalValue)}
                          <View
                            className="rounded-full px-1.5 py-0.5"
                            style={[
                              styles.breakdownPercentBadge,
                              { backgroundColor: percentBadgeColor },
                            ]}
                          >
                            <Text variant="label" className="text-foreground">
                              {item.pct.toFixed(1)}%
                            </Text>
                          </View>
                        </View>
                        <Text variant="label" tone="muted" className="mt-0.5">
                          {item.count} {I18n.t('calendar.transactions')}
                        </Text>
                      </View>
                    </View>
                    {(() => {
                      if (!showCashBasisShareOwed) return null;
                      const rowSplit = splitExpenseShareAndOwed(
                        item.transactions,
                        drilldownExpenseValueOf,
                        { isTimeMode: settings.displayMode === 'time' },
                      );
                      if (!rowSplit.hasOwed) return null;
                      return (
                        <ExpenseShareOwedLine
                          ownShare={rowSplit.ownShare}
                          owed={rowSplit.owed}
                          settings={settings}
                          isTimeMode={settings.displayMode === 'time'}
                          compact
                          className="mt-1"
                        />
                      );
                    })()}
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>
      ) : null}

      {shouldShowTypeFilter ? (
        <View className="px-5 pb-2">
          <View className="border-b border-border/35">
            <View className="flex-row items-center">
              <Pressable
                onPress={() => handleTypeFilterChange('income')}
                accessibilityRole="tab"
                accessibilityLabel={I18n.t('calendar.income')}
                accessibilityState={{ selected: drilldownTypeFilter === 'income' }}
                className="flex-1 items-center py-2.5 active:opacity-85"
              >
                <Text
                  variant="bodyStrong"
                  className={cn(
                    drilldownTypeFilter === 'income' ? 'text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {I18n.t('calendar.income')}
                </Text>
                <View
                  className={cn(
                    'mt-1 h-0.5 w-10 rounded-full',
                    drilldownTypeFilter === 'income' ? 'bg-success' : 'bg-transparent',
                  )}
                />
              </Pressable>
              <Pressable
                onPress={() => handleTypeFilterChange('expense')}
                accessibilityRole="tab"
                accessibilityLabel={I18n.t('calendar.expense')}
                accessibilityState={{ selected: drilldownTypeFilter === 'expense' }}
                className="flex-1 items-center py-2.5 active:opacity-85"
              >
                <Text
                  variant="bodyStrong"
                  className={cn(
                    drilldownTypeFilter === 'expense' ? 'text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {I18n.t('calendar.expense')}
                </Text>
                <View
                  className={cn(
                    'mt-1 h-0.5 w-10 rounded-full',
                    drilldownTypeFilter === 'expense' ? 'bg-destructive' : 'bg-transparent',
                  )}
                />
              </Pressable>
            </View>
          </View>
        </View>
      ) : null}

      {shouldShowTransactions ? (
        <AlbumBillSidesContext.Provider value={billSides}>
          <AlbumBillViewContext.Provider value={showingBreakdown ? 'breakdown' : billView}>
            <ActivityTransactionList
              transactions={displayedTransactions}
              {...(billSides && billView === 'share'
                ? {
                    subtotalValueOf: showingBreakdown ? undefined : ownShareValueOf,
                    subtotalLabel: shareLabel,
                  }
                : { subtotalNet })}
              isSelectable={isSelectableRow}
              displaySettings={transactionDisplaySettings}
              getDisplayValueForTransaction={getDisplayValueForTransaction}
              getTrueHourlyRateForDate={getTrueHourlyRateForDate}
              reimbursementsCountAsExpense={
                (showingBreakdown && !!billSides) || settings.reimbursementsCountAsExpense
              }
              onTransactionPress={handleTransactionPress}
              onTransactionLongPress={handleTransactionLongPress}
              onTransactionSplitBadgePress={handleTransactionSplitBadgePress}
              selectedTransactionIds={selectedTransactionIds}
              selectionMode={isSelectionMode}
              onToggleDaySelection={toggleDaySelection}
              emptyTitle={I18n.t('insights.empty_category.title')}
              emptyMessage={I18n.t('insights.empty_category.message')}
              contentPaddingBottom={30}
              disableItemAnimations
              disableScrollBounce
              compactItems
              groupByDate={shouldGroupByDate}
              scrollToTopRef={drilldownScrollToTopRef}
            />
          </AlbumBillViewContext.Provider>
        </AlbumBillSidesContext.Provider>
      ) : null}
      {billPreview ? (
        <AlbumBillPreviewSheet
          visible={showBillPreview}
          preview={billPreview}
          onClose={closeBillPreview}
        />
      ) : null}
      <BulkEditTransactionsSheet
        visible={showBulkUpdate}
        selectedCount={selectedTransactionCount}
        categoryTypes={selectionCategoryTypes}
        offerAccount={selectionCanChangeAccount}
        expenseCategories={albumCategoryOptions}
        onClose={handleCloseBulkUpdate}
        onApply={handleApplyBulkUpdate}
      />
      <DuplicateTransactionsDatePicker
        visible={showDuplicatePicker}
        transactions={duplicableSelectedTransactions}
        albumId={payload.albumId}
        onClose={() => setShowDuplicatePicker(false)}
        onDuplicated={handleDuplicated}
      />
    </SettingsPageLayout>
  );
}
