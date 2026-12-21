import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft, ChevronRight, Hash } from 'lucide-react-native';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { LayoutChangeEvent, TextInputInstance } from 'react-native';
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Reanimated, {
  Easing as REasing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { MonthYearWheelPicker } from '~/components/datePicker';
import { monthsBetween, shiftYearMonth, yearMonthFromKey } from '~/components/datePicker/monthJump';
import { useContentFrame } from '~/components/layout/ContentFrame';
import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { useBottomNavMinimize } from '~/components/navigation/BottomNavMinimize';
import { FilterIconButton } from '~/components/navigation/FilterIconButton';
import { IN_OUT_VALUE_TEXT_PROPS, InOutHeader } from '~/components/navigation/InOutHeader';
import {
  AccountPickerSheet,
  CategoryPickerSheet,
  ClayIcon,
  SelectionFilterField,
  Text,
  ThemeModal,
  TimeValueInline,
} from '~/components/ui';
import { LIST_BOTTOM_PADDING, spacing } from '~/constants/designSystem';
import { useApp, usePaybackRows, useTransactions } from '~/context/AppContext';
import { ActiveAlbumCard } from '~/features/albums/components/ActiveAlbumCard';
import { useBulkTransactionAlbum } from '~/features/albums/hooks/useBulkTransactionAlbum';
import {
  buildInsightsCategoryPickerData,
  type InsightsCategoryPickerData,
} from '~/features/insights/categoryPickerData';
import { countsTowardSpending } from '~/features/reimbursements/lib/reimbursementMath';
import {
  ActivitySearchRow,
  ActivityTransactionList,
  buildBulkUpdateInputs,
  BulkEditTransactionsSheet,
  type BulkTransactionChanges,
  canBulkChangeAccount,
  DuplicateTransactionsDatePicker,
  MonthPagerPage,
} from '~/features/transactions/components';
import { TagChip } from '~/features/transactions/components/TagPicker';
import { TransactionSelectionActions } from '~/features/transactions/components/TransactionSelectionToolbar';
import {
  MONTH_PAGER_CENTER_INDEX,
  MONTH_PAGER_TOTAL_SLOTS,
} from '~/features/transactions/constants/monthPager';
import { MONTH_PAGER_LIST_CONFIG } from '~/features/transactions/constants/monthPagerList';
import { canDuplicateTransaction } from '~/features/transactions/lib/duplicateTransaction';
import { suggestedTags, taggedTransactions, toggleTag } from '~/features/transactions/lib/tags';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import {
  useIndexedNotifyingHandlerRefs,
  useIndexedScrollToTopRefs,
} from '~/hooks/useIndexedScrollToTopRefs';
import { useMonthPager } from '~/hooks/useMonthPager';
import { usePersistedJsonSnapshot } from '~/hooks/usePersistedJsonSnapshot';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { subscribeCalendarGoToToday } from '~/services/calendarNavigation';
import { triggerHaptic } from '~/services/haptics';
import type { CategoryType, TransactionWithRelations } from '~/types';
import { cn } from '~/utils';
import {
  addFinancialMonths,
  financialMonthAnchorForToday,
  financialMonthKeyForDate,
  financialMonthOffsetForDayKey,
  monthCycleOf,
} from '~/utils/financialMonth';
import {
  dayKeyFromDateLocal,
  dayKeyFromIsoLocal,
  formatAmount,
  formatMonthYearLabel,
} from '~/utils/formatters';
import { perfSpan } from '~/utils/perfTrace';
import {
  applyTransactionSelectionFilters,
  DEFAULT_SELECTION_FILTER_MODE,
  type SelectionFilterMode,
  type TransactionSelectionFilters,
} from '~/utils/selectionFilter';
import { countsAsExpenseRow, countsAsIncomeRow } from '~/utils/spending';
import { whenSplashHidden } from '~/utils/splashState';
import { groupLedgerMonths, transactionsForIds } from '~/utils/transactions';
import { mergeTransactionsByDateDesc } from '~/utils/transactionSorting';

import { CalendarMonthGrid } from '../components/CalendarMonthGrid';
import {
  CalendarYearView,
  CENTER_YEAR_INDEX,
  TOTAL_YEAR_SLOTS,
} from '../components/CalendarYearView';
import { HomeActivity } from '../components/HomeActivity';
import type { CalendarDayAggregate, CalendarMonthData } from '../lib/calendarBuild';
import {
  buildCalendarMonthFromGrouped,
  getCalendarWeekdayLabels,
  yearViewIndexForYear,
} from '../lib/calendarBuild';
import {
  CALENDAR_PREFERENCES_VERSION,
  type CalendarPreferencesSnapshot,
  getHomeSummaryPreferences,
  type HomeSummaryMetric,
  parseCalendarPreferencesSnapshot,
} from '../lib/calendarPreferences';
import { createCalendarSearch } from '../lib/calendarSearch';
import { getMonthToYearZoomGeometry } from '../lib/calendarZoom';
import { formatSummaryAmount, formatSummaryHours } from '../lib/summaryValue';

const CALENDAR_HORIZONTAL_PADDING = spacing.screenHorizontal;
const CALENDAR_GRID_HORIZONTAL_PADDING = spacing.xs;
/** Side padding of the month grid in the open iPhone Duo's left pane. */
const MONTH_OVERVIEW_HORIZONTAL_PADDING = spacing.lg;
/** Room kept under the iPad month grid for the Today button. */
const MONTH_OVERVIEW_BOTTOM_RESERVE = 88;
const ZOOM_TIMING = { duration: 350, easing: REasing.out(REasing.cubic) } as const;
const MONTH_HEADER_CHROME_HEIGHT = 114;
const HEADER_CONTENT_GAP = 10;
// Keep the year calendar laid out at its final size throughout the zoom.
// The day/month layers start below this overlap, where they always did.
const YEAR_HEADER_OVERLAP = MONTH_HEADER_CHROME_HEIGHT + HEADER_CONTENT_GAP;

// How long a queued day-scroll stays valid while its destination page mounts.
// If the page registers its handler later than this, the user has almost
// certainly navigated elsewhere, so the stale scroll is dropped.
const DAY_SCROLL_TARGET_TTL_MS = 4000;
// How long the go-to-day flow waits for the just-created transaction to appear
// in the (filtered) list before giving up and scrolling anyway. Must stay
// comfortably above the create pipeline's worst-case latency (the editor caps
// its deferred submit at SUBMIT_MAX_DELAY_MS = 400ms, the context write at
// DEFERRED_WRITE_MAX_DELAY_MS = 300ms) so a normal create is never given up on.
const CREATED_ROW_WAIT_MS = 1500;

const EMPTY_MONTH_ROWS: TransactionWithRelations[] = [];
// Bulk edit on the home list changes account, date and note, not category.
const NO_BULK_CATEGORY_TYPES: CategoryType[] = [];

const FILTER_MODAL_CONTENT_STYLE = {
  padding: spacing.screenHorizontal,
  paddingBottom: LIST_BOTTOM_PADDING + spacing.xs,
  gap: spacing.sm,
} as const;

function toggleStringId(previous: string[], targetId: string): string[] {
  return previous.includes(targetId)
    ? previous.filter((id) => id !== targetId)
    : [...previous, targetId];
}

type FilterPickerKind = 'accounts' | 'incomeCategories' | 'expenseCategories';

export interface CalendarScreenProps {
  resetToCurrentMonthToken?: number;
  /**
   * Request to jump the calendar to a specific day (e.g. after creating a
   * transaction dated in an earlier month). The `token` makes repeat requests
   * for the same day re-fire. `onlyIfShowing` (a background scan) scrolls only
   * the plain day list: it never leaves the month or year view, search or
   * selection the user is in.
   */
  goToDayRequest?: { dayKey: string; token: number; onlyIfShowing?: boolean } | null;
  onOpenTransaction: (tx: TransactionWithRelations) => void;
  onOpenTransactionSplitBadge?: (tx: TransactionWithRelations) => void;
  onSelectionModeChange?: (isSelectionMode: boolean) => void;
  /**
   * Reports whether the floating "Today" pill should be visible. The pill itself
   * is rendered by the shell next to the Add button so it anchors reliably to
   * the bottom of the screen on Android.
   */
  onShowTodayButtonChange?: (show: boolean) => void;
}

export function CalendarScreen({
  resetToCurrentMonthToken = 0,
  goToDayRequest = null,
  onOpenTransaction,
  onOpenTransactionSplitBadge,
  onSelectionModeChange,
  onShowTodayButtonChange,
}: CalendarScreenProps) {
  const { transactions: storedTransactions } = useTransactions();
  // Paybacks that wrote no transfer show as rows of their own, as payback
  // transfers do (`buildPaybackRows`). No total counts them: they are
  // transfers that stay in one account.
  const paybackRows = usePaybackRows();
  const transactions = useMemo(
    () => mergeTransactionsByDateDesc(storedTransactions, paybackRows),
    [paybackRows, storedTransactions],
  );
  const rootNavigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  // The spending map's button: with Locations on, or once any entry
  // has a place.
  const hasLocatedTransaction = useMemo(
    () => storedTransactions.some((tx) => tx.latitude !== null && !tx.deletedAt),
    [storedTransactions],
  );
  const {
    settings,
    isLoading,
    accounts,
    accountGroups,
    categories,
    getDisplayValueForTransaction,
    getTrueHourlyRateForDate,
    updateTransactionsBulk,
    deleteTransactionsBulk,
    calendarPreferencesJson,
    updateCalendarPreferencesJson,
    activeAlbumId,
  } = useApp();
  // The active album (new entries go into it) sits above the month's list,
  // one tap from its page.
  const openAlbum = useCallback(
    (albumId: string) => rootNavigation.navigate('AlbumDetail', { albumId }),
    [rootNavigation],
  );
  const activeAlbumCard = useMemo(
    () => (activeAlbumId ? <ActiveAlbumCard onOpen={openAlbum} /> : null),
    [activeAlbumId, openAlbum],
  );
  const monthCycle = monthCycleOf(settings);
  const themeColors = useThemeColors();
  const { contentWidth: frameContentWidth, panes: twoPane, wideTabs } = useDeviceLayout();
  const safeAreaInsets = useSafeAreaInsets();
  const { width: frameWidth } = useContentFrame();
  // Open iPhone Duo: the header and a live month grid fill the left pane and
  // the list / month / year layers the right one, so the layers are sized to
  // that pane. Everywhere else they span the screen.
  const screenWidth = twoPane ? twoPane.right : frameWidth;
  const contentWidth = twoPane ? twoPane.right : frameContentWidth;
  // iPad: the month grid grows into the height of its pane instead of
  // leaving the lower half of it empty. The Duo keeps its phone-sized cells.
  const [monthOverviewHeight, setMonthOverviewHeight] = useState(0);
  const handleMonthOverviewLayout = useCallback((event: LayoutChangeEvent) => {
    setMonthOverviewHeight(event.nativeEvent.layout.height);
  }, []);
  const monthOverviewFillHeight =
    wideTabs && monthOverviewHeight > 0
      ? monthOverviewHeight - spacing.sm - MONTH_OVERVIEW_BOTTOM_RESERVE
      : undefined;
  const activeLocale = settings.locale ?? I18n.locale ?? 'en';
  const isTimeMode = settings.displayMode === 'time';

  const todayDayKey = useMemo(() => dayKeyFromDateLocal(new Date()), []);

  // View mode: 'day' | 'month' | 'year' (Apple Calendar-like zoom)
  // The 'day' level is the monthly transaction LIST (the home page); 'month' is
  // the calendar grid; 'year' is the year overview. The list and the grid share
  // the same month-index space (same anchor + centre), so zooming between them
  // is a direct index hand-off.
  const [viewMode, setViewMode] = useState<'day' | 'month' | 'year'>('day');
  const { resetMinimize } = useBottomNavMinimize();
  useEffect(() => {
    resetMinimize();
  }, [resetMinimize, viewMode]);
  // The year overview (a paged list of 12-mini-month grids) is expensive to
  // mount with a lot of data (~900ms on a cold start) and is never visible in
  // the default 'day' home view. Keep it off the cold-start critical path by
  // mounting it lazily the first time the user zooms out of the list. Zoom-out
  // always steps day → month → year, so mounting once we leave 'day' guarantees
  // the layer is ready before it is ever shown.
  const [yearLayerMounted, setYearLayerMounted] = useState(false);
  useEffect(() => {
    if (viewMode !== 'day') setYearLayerMounted(true);
  }, [viewMode]);
  // The month pagers render only the month on screen until they are needed,
  // then fill in a neighbour either side: the list pager once the launch
  // splash has lifted, and the grid pager, which sits hidden behind the list,
  // once month view is first shown (the moment the year layer mounts too).
  // Rendering those pages (a month of rows or a month grid each) in the first
  // frames held the splash up, and rendering them all at once just after it
  // froze the screen the user had just seen.
  const [listNeighboursReady, setListNeighboursReady] = useState(false);
  useEffect(() => whenSplashHidden(() => setListNeighboursReady(true)), []);
  // FlatList includes the page ending exactly at the left edge of its
  // window. One viewport of overscan on each side therefore mounts TWO
  // previous months. Half a viewport still reaches both adjacent months.
  const listPagerWindowSize = listNeighboursReady ? 2 : 1;
  const gridPagerWindowSize = yearLayerMounted ? MONTH_PAGER_LIST_CONFIG.windowSize : 1;
  // The focused day — used by the year view, the grid→list scroll target, and
  // "today". The list view itself is paged by month (see the list month pager).
  const [selectedDayKey, setSelectedDayKey] = useState<string>(todayDayKey);
  // Render-synced so the async go-to-day give-up can tell whether the user has
  // since selected a different day (and thus should not be yanked away).
  const selectedDayKeyRef = useRef(selectedDayKey);
  selectedDayKeyRef.current = selectedDayKey;

  const [searchMode, setSearchMode] = useState<'search' | 'tags' | null>(null);
  const isSearchOpen = searchMode !== null;
  const browsingTags = searchMode === 'tags';
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  // Debounced copy that actually drives the (potentially expensive) filtering,
  // so typing stays responsive instead of re-filtering on every keystroke.
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const searchInputRef = useRef<TextInputInstance | null>(null);

  const [showFilters, setShowFilters] = useState(false);
  const [activeFilterPicker, setActiveFilterPicker] = useState<FilterPickerKind | null>(null);
  const [excludedAccountIds, setExcludedAccountIds] = useState<string[]>([]);
  const [excludedIncomeCategoryIds, setExcludedIncomeCategoryIds] = useState<string[]>([]);
  const [excludedExpenseCategoryIds, setExcludedExpenseCategoryIds] = useState<string[]>([]);
  const [accountFilterMode, setAccountFilterMode] = useState<SelectionFilterMode>(
    DEFAULT_SELECTION_FILTER_MODE,
  );
  const [incomeCategoryFilterMode, setIncomeCategoryFilterMode] = useState<SelectionFilterMode>(
    DEFAULT_SELECTION_FILTER_MODE,
  );
  const [expenseCategoryFilterMode, setExpenseCategoryFilterMode] = useState<SelectionFilterMode>(
    DEFAULT_SELECTION_FILTER_MODE,
  );
  // The calendar mounts only after AppContext finishes loading, so initialize
  // these privacy-sensitive values from the stored snapshot. Hydrating them in
  // an effect would expose a hidden amount for one painted frame on cold start.
  const [leftSummaryHidden, setLeftSummaryHidden] = useState(
    () => parseCalendarPreferencesSnapshot(calendarPreferencesJson)?.homeSummaryLeftHidden ?? false,
  );
  const [rightSummaryHidden, setRightSummaryHidden] = useState(
    () =>
      parseCalendarPreferencesSnapshot(calendarPreferencesJson)?.homeSummaryRightHidden ?? false,
  );
  const homeSummaryPreferences = useMemo(
    () => getHomeSummaryPreferences(calendarPreferencesJson),
    [calendarPreferencesJson],
  );

  // dayMonthZoom: 0 = day view, 1 = month view
  const dayMonthZoom = useSharedValue(0);
  // monthYearZoom: 0 = month view, 1 = year view
  const monthYearZoom = useSharedValue(0);

  // zIndex stays static per layer (month > day > year) in the View styles below.
  // Animating zIndex inside a worklet causes a native view-reorder flicker mid-crossfade,
  // so the worklets only drive opacity, layout, and transforms.
  const dayLayerStyle = useAnimatedStyle(() => {
    const t = Math.min(1, Math.max(0, dayMonthZoom.value));
    return { opacity: 1 - t };
  });

  const centerYear = useMemo(() => new Date().getFullYear(), []);
  const yearViewListRef = useRef<FlatList<number> | null>(null);

  const [pickedTransactionIds, setPickedTransactionIds] = useState<string[]>([]);
  const [showDuplicatePicker, setShowDuplicatePicker] = useState(false);
  const [showBulkUpdate, setShowBulkUpdate] = useState(false);
  const closeFilterPicker = useCallback(() => setActiveFilterPicker(null), []);
  useEffect(() => {
    if (!showFilters) setActiveFilterPicker(null);
  }, [showFilters]);

  const applyCalendarPreferencesSnapshot = useCallback(
    (saved: Partial<CalendarPreferencesSnapshot>) => {
      if (saved.excludedAccountIds) setExcludedAccountIds(saved.excludedAccountIds);
      if (saved.excludedIncomeCategoryIds) {
        setExcludedIncomeCategoryIds(saved.excludedIncomeCategoryIds);
      }
      if (saved.excludedExpenseCategoryIds) {
        setExcludedExpenseCategoryIds(saved.excludedExpenseCategoryIds);
      }
      if (saved.accountFilterMode) setAccountFilterMode(saved.accountFilterMode);
      if (saved.incomeCategoryFilterMode) {
        setIncomeCategoryFilterMode(saved.incomeCategoryFilterMode);
      }
      if (saved.expenseCategoryFilterMode) {
        setExpenseCategoryFilterMode(saved.expenseCategoryFilterMode);
      }
      if (saved.homeSummaryLeftHidden !== undefined) {
        setLeftSummaryHidden(saved.homeSummaryLeftHidden);
      }
      if (saved.homeSummaryRightHidden !== undefined) {
        setRightSummaryHidden(saved.homeSummaryRightHidden);
      }
    },
    [],
  );

  const calendarPreferencesSnapshot = useMemo<CalendarPreferencesSnapshot>(
    () => ({
      version: CALENDAR_PREFERENCES_VERSION,
      excludedAccountIds,
      excludedIncomeCategoryIds,
      excludedExpenseCategoryIds,
      accountFilterMode,
      incomeCategoryFilterMode,
      expenseCategoryFilterMode,
      homeSummaryLeft: homeSummaryPreferences.left,
      homeSummaryRight: homeSummaryPreferences.right,
      homeSummaryLeftHidden: leftSummaryHidden,
      homeSummaryRightHidden: rightSummaryHidden,
    }),
    [
      excludedAccountIds,
      excludedIncomeCategoryIds,
      excludedExpenseCategoryIds,
      accountFilterMode,
      incomeCategoryFilterMode,
      expenseCategoryFilterMode,
      homeSummaryPreferences.left,
      homeSummaryPreferences.right,
      leftSummaryHidden,
      rightSummaryHidden,
    ],
  );

  usePersistedJsonSnapshot<CalendarPreferencesSnapshot, Partial<CalendarPreferencesSnapshot>>({
    isLoading,
    storedJson: calendarPreferencesJson,
    snapshot: calendarPreferencesSnapshot,
    parseStoredJson: parseCalendarPreferencesSnapshot,
    applyParsedSnapshot: applyCalendarPreferencesSnapshot,
    writeStoredJson: updateCalendarPreferencesJson,
  });

  // Month-grid pager (the 'month' view).
  const horizontalListRef = useRef<FlatList<number> | null>(null);
  // Monthly-list pager (the 'day' / home view). Separate FlatList, but shares
  // the grid's month-index space so zooming hands the index straight across.
  const listPagerRef = useRef<FlatList<number> | null>(null);

  const pageWidth = Math.max(1, screenWidth);
  const monthPagerAnchorDate = useMemo(
    () => financialMonthAnchorForToday(monthCycle),
    [monthCycle],
  );
  const monthPageStyle = useMemo(() => ({ width: pageWidth }), [pageWidth]);
  const listHorizontalPadding = CALENDAR_HORIZONTAL_PADDING;

  // Per-page scroll handlers for the monthly-list pages, keyed by slot index, so
  // we can scroll a given month's list to the top or to a specific day's header.
  const getPageScrollToTopRef = useIndexedScrollToTopRefs();
  const getPageScrollToDayRef = useIndexedNotifyingHandlerRefs<(dayKey: string) => void>();

  const {
    activeIndex: activeMonthIndex,
    slots: monthPagerSlots,
    clampIndex: clampMonthIndex,
    setActiveIndex: setActiveMonthIndex,
    handleMomentumEnd: handleHorizontalMomentumEnd,
    handleScrollEndDrag: handleHorizontalScrollEndDrag,
    handleScrollToIndexFailed: handleHorizontalScrollToIndexFailed,
    getItemLayout: getHorizontalItemLayout,
    keyExtractor: monthPagerKeyExtractor,
  } = useMonthPager({
    listRef: horizontalListRef,
    pageWidth,
    totalSlots: MONTH_PAGER_TOTAL_SLOTS,
    initialIndex: MONTH_PAGER_CENTER_INDEX,
  });

  const {
    activeIndex: activeListMonthIndex,
    slots: listMonthPagerSlots,
    setActiveIndex: setActiveListMonthIndex,
    handleMomentumEnd: handleListMonthMomentumEndRaw,
    handleScrollEndDrag: handleListMonthScrollEndDrag,
    handleScrollToIndexFailed: handleListMonthScrollToIndexFailed,
    getItemLayout: getListItemLayout,
    keyExtractor: listMonthPagerKeyExtractor,
  } = useMonthPager({
    listRef: listPagerRef,
    pageWidth,
    totalSlots: MONTH_PAGER_TOTAL_SLOTS,
    initialIndex: MONTH_PAGER_CENTER_INDEX,
  });

  const activeMonthDate = useMemo(
    () =>
      addFinancialMonths(
        monthPagerAnchorDate,
        activeMonthIndex - MONTH_PAGER_CENTER_INDEX,
        monthCycle,
      ),
    [activeMonthIndex, monthPagerAnchorDate, monthCycle],
  );

  const activeListMonthDate = useMemo(
    () =>
      addFinancialMonths(
        monthPagerAnchorDate,
        activeListMonthIndex - MONTH_PAGER_CENTER_INDEX,
        monthCycle,
      ),
    [activeListMonthIndex, monthPagerAnchorDate, monthCycle],
  );

  const monthToYearGeometry = useMemo(
    () =>
      getMonthToYearZoomGeometry({
        screenWidth,
        contentWidth,
        monthIndex: activeMonthDate.getMonth(),
        sourceOffsetY: YEAR_HEADER_OVERLAP,
      }),
    [activeMonthDate, contentWidth, screenWidth],
  );

  // The destination year is already laid out at full size under the active
  // month. The month itself stays legible for most of the flight, lands on the
  // exact mini-month slot, then dissolves into that destination. This avoids
  // the old two-unrelated-scales effect where the month collapsed toward the
  // screen centre while the whole year grew up from underneath it.
  const monthLayerStyle = useAnimatedStyle(() => {
    const dm = Math.min(1, Math.max(0, dayMonthZoom.value));
    const my = Math.min(1, Math.max(0, monthYearZoom.value));
    const scale = 1 + (monthToYearGeometry.scale - 1) * my;
    const translateX = monthToYearGeometry.translateX * my;
    const translateY = monthToYearGeometry.translateY * my;
    const landingFade = my <= 0.72 ? 1 : Math.max(0, (1 - my) / 0.28);
    return {
      opacity: dm * landingFade,
      transformOrigin: 'top left',
      transform: [{ translateX }, { translateY }, { scale }],
    };
  });

  const yearLayerStyle = useAnimatedStyle(() => {
    const my = Math.min(1, Math.max(0, monthYearZoom.value));
    return { opacity: Math.min(1, my * 2.5) };
  });

  const monthHeaderChromeStyle = useAnimatedStyle(() => {
    const my = Math.min(1, Math.max(0, monthYearZoom.value));
    return {
      opacity: Math.max(0, 1 - my * 2.2),
      transform: [{ translateY: -16 * my }],
    };
  });

  const zoomOutButtonStyle = useAnimatedStyle(() => {
    const my = Math.min(1, Math.max(0, monthYearZoom.value));
    return {
      opacity: Math.max(0, 1 - my * 2.5),
      transform: [{ translateX: -8 * my }],
    };
  });

  // Fire pager haptics only for user-driven scrolls. Programmatic settles
  // (mount, prev/next buttons, zoom hand-off) also emit onMomentumScrollEnd; a
  // haptic there is a stray buzz. Armed on drag-begin, consumed on momentum end.
  const userDraggingPagerRef = useRef(false);
  const handlePagerScrollBeginDrag = useCallback(() => {
    userDraggingPagerRef.current = true;
  }, []);

  // requestAnimationFrame with unmount cleanup, so deferred pager scrolls never
  // fire into a dead screen.
  const pendingFramesRef = useRef<Set<number>>(new Set());
  const scheduleFrame = useCallback((callback: () => void) => {
    const id = requestAnimationFrame(() => {
      pendingFramesRef.current.delete(id);
      callback();
    });
    pendingFramesRef.current.add(id);
  }, []);
  useEffect(() => {
    const pendingFrames = pendingFramesRef.current;
    return () => {
      pendingFrames.forEach((id) => cancelAnimationFrame(id));
      pendingFrames.clear();
    };
  }, []);

  // Scroll a destination month's list to a day's section header. The page may
  // not be mounted yet (a far-away month has to render after the pager jump);
  // `whenReady` runs the scroll the instant that page registers its handler —
  // no polling, no fixed give-up. Waiters are per-page-index, so a request for
  // one month can never cancel a pending request for another (the old shared
  // timer list did). A late-mounting page whose request has aged out is skipped
  // so a much-later mount doesn't yank the user to a day they've moved on from.
  const scrollListToDay = useCallback(
    (monthIndex: number, dayKey: string) => {
      const requestedAt = Date.now();
      getPageScrollToDayRef(monthIndex).whenReady((handler) => {
        if (Date.now() - requestedAt > DAY_SCROLL_TARGET_TTL_MS) return;
        handler(dayKey);
      });
    },
    [getPageScrollToDayRef],
  );

  // Forget picks whose account or category has been deleted. A stale id was
  // harmless when every filter excluded, but an inclusion holding only a
  // deleted category would hide every row of that type, and the picker can no
  // longer list it to untick. Keyed on the lists too, so it re-runs right after
  // the saved preferences hydrate; returning the same array stops it looping.
  useEffect(() => {
    const keepLive = (previous: string[], liveIds: Set<string>) => {
      const next = previous.filter((id) => liveIds.has(id));
      return next.length === previous.length ? previous : next;
    };
    const liveIdsOfType = (type: CategoryType) =>
      new Set(categories.filter((category) => category.type === type).map((c) => c.id));
    if (excludedAccountIds.length > 0) {
      const liveAccountIds = new Set(accounts.map((account) => account.id));
      setExcludedAccountIds((previous) => keepLive(previous, liveAccountIds));
    }
    if (excludedIncomeCategoryIds.length > 0) {
      const liveIncomeIds = liveIdsOfType('income');
      setExcludedIncomeCategoryIds((previous) => keepLive(previous, liveIncomeIds));
    }
    if (excludedExpenseCategoryIds.length > 0) {
      const liveExpenseIds = liveIdsOfType('expense');
      setExcludedExpenseCategoryIds((previous) => keepLive(previous, liveExpenseIds));
    }
  }, [
    accounts,
    categories,
    excludedAccountIds,
    excludedIncomeCategoryIds,
    excludedExpenseCategoryIds,
  ]);

  const selectionFilters = useMemo<TransactionSelectionFilters>(
    () => ({
      excludedAccountIds,
      excludedExpenseCategoryIds,
      excludedIncomeCategoryIds,
      accountMode: accountFilterMode,
      expenseCategoryMode: expenseCategoryFilterMode,
      incomeCategoryMode: incomeCategoryFilterMode,
    }),
    [
      excludedAccountIds,
      excludedExpenseCategoryIds,
      excludedIncomeCategoryIds,
      accountFilterMode,
      expenseCategoryFilterMode,
      incomeCategoryFilterMode,
    ],
  );
  const parentIdByCategoryId = useMemo(
    () => new Map(categories.map((category) => [category.id, category.parentId])),
    [categories],
  );
  // Same rules as the review page's filters (one shared implementation), and
  // the same array back when nothing is picked.
  const filteredTransactions = useMemo(
    () => applyTransactionSelectionFilters(transactions, selectionFilters, parentIdByCategoryId),
    [transactions, selectionFilters, parentIdByCategoryId],
  );

  const incomeCategoryPickerDataRef = useRef<InsightsCategoryPickerData | null>(null);
  const expenseCategoryPickerDataRef = useRef<InsightsCategoryPickerData | null>(null);
  if (showFilters) {
    incomeCategoryPickerDataRef.current = buildInsightsCategoryPickerData(categories, 'income');
    expenseCategoryPickerDataRef.current = buildInsightsCategoryPickerData(categories, 'expense');
  }
  const incomeCategoryPickerData = incomeCategoryPickerDataRef.current;
  const expenseCategoryPickerData = expenseCategoryPickerDataRef.current;

  const activeFilterCount =
    excludedAccountIds.length +
    excludedIncomeCategoryIds.length +
    excludedExpenseCategoryIds.length;

  const search = useMemo(
    () => (searchMode === 'search' ? createCalendarSearch(filteredTransactions) : null),
    [searchMode, filteredTransactions],
  );
  const allTags = useMemo(
    () => (browsingTags ? suggestedTags(filteredTransactions) : []),
    [browsingTags, filteredTransactions],
  );
  const tagQuery = browsingTags
    ? searchQuery.trim().normalize().toLowerCase().replace(/^#/, '')
    : '';
  const tagOptions = useMemo(
    () => [
      ...selectedTags,
      ...allTags.filter((tag) => !selectedTags.includes(tag) && tag.includes(tagQuery)),
    ],
    [allTags, selectedTags, tagQuery],
  );
  const textResults = useMemo(() => search?.(debouncedSearchQuery), [search, debouncedSearchQuery]);
  const searchResults = useMemo(
    () =>
      browsingTags
        ? taggedTransactions(filteredTransactions, selectedTags, tagQuery)
        : (textResults ?? []),
    [browsingTags, filteredTransactions, selectedTags, tagQuery, textResults],
  );
  const tagList = useRef<FlatList<string>>(null);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    // Apply the empty query immediately (instant clear / browse-all on open);
    // debounce only the keystrokes that trigger real filtering.
    if (trimmed.length === 0) {
      setDebouncedSearchQuery('');
      return;
    }
    const handle = setTimeout(() => setDebouncedSearchQuery(trimmed), 180);
    return () => clearTimeout(handle);
  }, [searchQuery]);

  // Group the newest-first ledger by financial month.
  // Built from the (non-search) filtered set so the calendar grids/day pages
  // stay stable while searching — the search overlay covers them anyway.
  // Months whose rows did not change keep their previous array, so saving one
  // transaction re-renders its own month page and grid rather than every page
  // the pagers have mounted.
  const previousMonthGroupsRef = useRef<Map<string, TransactionWithRelations[]> | null>(null);
  const transactionsByMonthKey = useMemo(
    () =>
      perfSpan('calendar_months', () => {
        const stable = groupLedgerMonths(
          filteredTransactions,
          monthCycle,
          previousMonthGroupsRef.current,
        );
        previousMonthGroupsRef.current = stable;
        return stable;
      }),
    [filteredTransactions, monthCycle],
  );

  // Totals only — the week strip never needs the transaction arrays. Only the
  // year view reads these, and it mounts on the first zoom out, so skip the
  // pass over every transaction until then.
  const globalDailyByDayKey = useMemo(() => {
    const map = new Map<string, CalendarDayAggregate>();
    if (!yearLayerMounted) return map;
    for (const tx of filteredTransactions) {
      const dayKey = dayKeyFromIsoLocal(tx.date);
      let agg = map.get(dayKey);
      if (!agg) {
        agg = { dayKey, income: 0, expense: 0, net: 0, transactionCount: 0, transactions: [] };
        map.set(dayKey, agg);
      }
      // Match the monthly calendar's treatment of transfers and reimbursements.
      if (
        (countsAsIncomeRow(tx) || countsAsExpenseRow(tx)) &&
        countsTowardSpending(tx, settings.reimbursementsCountAsExpense)
      ) {
        const value = isTimeMode
          ? getDisplayValueForTransaction(tx)
          : (tx.reportingAmount ?? tx.amount);
        if (countsAsIncomeRow(tx)) {
          agg.income += value;
        } else {
          agg.expense += value;
        }
      }
      agg.transactionCount += 1;
    }
    map.forEach((agg) => {
      agg.net = agg.income - agg.expense;
    });
    return map;
  }, [
    yearLayerMounted,
    filteredTransactions,
    isTimeMode,
    getDisplayValueForTransaction,
    settings.reimbursementsCountAsExpense,
  ]);

  const weekdayLabels = useMemo(
    () => getCalendarWeekdayLabels(activeLocale, settings.weekStartsOn),
    [activeLocale, settings.weekStartsOn],
  );

  // Header month label / key (list view tracks its own month pager)
  const activeMonthLabel = useMemo(
    () => formatMonthYearLabel(activeMonthDate, activeLocale),
    [activeMonthDate, activeLocale],
  );
  const activeListMonthLabel = useMemo(
    () => formatMonthYearLabel(activeListMonthDate, activeLocale),
    [activeListMonthDate, activeLocale],
  );

  // With two panes the header always describes the month grid in the left
  // pane, which follows the list's month, even while the year shows on the
  // right. On one pane it follows whichever pager is showing.
  const headerFollowsList = viewMode === 'day' || twoPane !== null;
  const displayedMonthLabel = headerFollowsList ? activeListMonthLabel : activeMonthLabel;

  // Build month data (header summary + month grid). `activeMonthData` is the
  // grid month; `activeListMonthData` feeds the list-view summary. Each month's
  // data is kept while its rows and the inputs below are unchanged, so the grid
  // pages of months a save did not touch get the same object back and their
  // memoized grids skip the re-render.
  const monthDataInputs = useMemo(
    () => ({
      locale: activeLocale,
      isTimeMode,
      getDisplayValueForTransaction,
      todayDayKey,
      weekStartsOn: settings.weekStartsOn,
      monthCycle,
      reimbursementsCountAsExpense: settings.reimbursementsCountAsExpense,
    }),
    [
      activeLocale,
      isTimeMode,
      getDisplayValueForTransaction,
      todayDayKey,
      settings.weekStartsOn,
      monthCycle,
      settings.reimbursementsCountAsExpense,
    ],
  );
  const monthDataCacheRef = useRef(
    new Map<
      string,
      {
        inputs: typeof monthDataInputs;
        anchorTime: number;
        rows: TransactionWithRelations[];
        data: CalendarMonthData;
      }
    >(),
  );
  const buildMonthData = useCallback(
    (anchor: Date) => {
      const mk = financialMonthKeyForDate(anchor, monthDataInputs.monthCycle);
      const rows = transactionsByMonthKey.get(mk) ?? EMPTY_MONTH_ROWS;
      const anchorTime = anchor.getTime();
      const cached = monthDataCacheRef.current.get(mk);
      if (
        cached &&
        cached.inputs === monthDataInputs &&
        cached.rows === rows &&
        cached.anchorTime === anchorTime
      ) {
        return cached.data;
      }
      const data = buildCalendarMonthFromGrouped({
        monthAnchor: anchor,
        transactions: rows,
        ...monthDataInputs,
      });
      monthDataCacheRef.current.set(mk, { inputs: monthDataInputs, anchorTime, rows, data });
      return data;
    },
    [monthDataInputs, transactionsByMonthKey],
  );

  const activeMonthData = useMemo(
    () => buildMonthData(activeMonthDate),
    [buildMonthData, activeMonthDate],
  );
  const activeListMonthData = useMemo(
    () => buildMonthData(activeListMonthDate),
    [buildMonthData, activeListMonthDate],
  );

  const summaryMonthData = headerFollowsList ? activeListMonthData : activeMonthData;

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

  // Bulk actions must use the same rows as the list, even on the render
  // before the effect below prunes picks hidden by a new tag or search.
  const selectionRows = isSearchOpen ? searchResults : filteredTransactions;
  const selectedTransactionById = useMemo(
    () => transactionsForIds(selectionRows, new Set(pickedTransactionIds)),
    [selectionRows, pickedTransactionIds],
  );
  const selectedTransactionIds = useMemo(
    () =>
      pickedTransactionIds.length === selectedTransactionById.size
        ? pickedTransactionIds
        : pickedTransactionIds.filter((id) => selectedTransactionById.has(id)),
    [pickedTransactionIds, selectedTransactionById],
  );
  const isSelectionMode = selectedTransactionIds.length > 0;
  const isSelectionModeRef = useRef(isSelectionMode);
  isSelectionModeRef.current = isSelectionMode;
  const selectedTransactionCount = selectedTransactionIds.length;

  const selectedTransactions = useMemo(
    () => [...selectedTransactionById.values()],
    [selectedTransactionById],
  );
  const selectedTransactionTotalLabel = useMemo(() => {
    if (selectedTransactions.length === 0) return '';
    const total = selectedTransactions.reduce(
      (sum, transaction) => sum + (transaction.reportingAmount ?? transaction.amount),
      0,
    );
    return formatAmount(
      Math.abs(total),
      { currencySymbol: settings.currencySymbol, displayMode: 'money' },
      { showSign: false, trueHourlyRate: 0 },
    );
  }, [selectedTransactions, settings.currencySymbol]);

  const duplicableSelectedTransactions = useMemo(
    () => selectedTransactions.filter(canDuplicateTransaction),
    [selectedTransactions],
  );
  const selectionCanChangeAccount = selectedTransactions.some(canBulkChangeAccount);

  useEffect(() => {
    if (pickedTransactionIds === selectedTransactionIds) return;
    // A reload or a filter removed a selected row. Leave newer taps alone.
    setPickedTransactionIds((previous) =>
      previous === pickedTransactionIds ? selectedTransactionIds : previous,
    );
  }, [pickedTransactionIds, selectedTransactionIds]);

  useEffect(() => {
    if (!isSelectionMode) {
      setShowBulkUpdate(false);
      setShowDuplicatePicker(false);
    }
  }, [isSelectionMode]);

  useLayoutEffect(() => {
    onSelectionModeChange?.(isSelectionMode);
    return () => {
      onSelectionModeChange?.(false);
    };
  }, [isSelectionMode, onSelectionModeChange]);

  const getMonthIndexForDay = useCallback(
    (dayKey: string) => {
      const anchorMonthKey = financialMonthKeyForDate(monthPagerAnchorDate, monthCycle);
      const offset = financialMonthOffsetForDayKey(anchorMonthKey, dayKey, monthCycle);
      if (offset === null) return MONTH_PAGER_CENTER_INDEX;
      return clampMonthIndex(MONTH_PAGER_CENTER_INDEX + offset);
    },
    [clampMonthIndex, monthPagerAnchorDate, monthCycle],
  );

  const handleMonthListRef = useCallback((ref: FlatList<number> | null) => {
    (horizontalListRef as React.MutableRefObject<FlatList<number> | null>).current = ref;
  }, []);

  const handleYearListRef = useCallback((ref: FlatList<number> | null) => {
    yearViewListRef.current = ref;
  }, []);

  // Back / zoom out: list → month grid → year
  const handleZoomOut = useCallback(() => {
    void triggerHaptic('selection');
    if (viewMode === 'day') {
      // The list and the grid share a month-index space, so the grid opens on
      // exactly the month the list is showing.
      const idx = activeListMonthIndex;
      setActiveMonthIndex(idx);
      scheduleFrame(() => {
        horizontalListRef.current?.scrollToIndex({ index: idx, animated: false });
      });
      dayMonthZoom.value = withTiming(1, ZOOM_TIMING);
      // With two panes the month grid is already showing in the left pane, so
      // zooming out of the list goes straight on to the year.
      if (!twoPane) {
        setViewMode('month');
        return;
      }
    }
    if (viewMode !== 'year') {
      const yr = (viewMode === 'day' ? activeListMonthDate : activeMonthDate).getFullYear();
      const yearIdx = yearViewIndexForYear(yr, centerYear, CENTER_YEAR_INDEX, TOTAL_YEAR_SLOTS);
      setViewMode('year');
      scheduleFrame(() => {
        yearViewListRef.current?.scrollToIndex({ index: yearIdx, animated: false });
        // Let the native list commit the destination year before revealing it.
        // The source month remains unchanged during these setup frames.
        scheduleFrame(() => {
          monthYearZoom.value = withTiming(1, ZOOM_TIMING);
        });
      });
    }
  }, [
    viewMode,
    twoPane,
    activeMonthDate,
    activeListMonthDate,
    activeListMonthIndex,
    scheduleFrame,
    setActiveMonthIndex,
    centerYear,
    dayMonthZoom,
    monthYearZoom,
  ]);

  // Day selection from month grid — zoom in to the monthly list and scroll
  // to that day's section.
  const handleSelectDayFromMonth = useCallback(
    (dayKey: string) => {
      void triggerHaptic('selection');
      const idx = getMonthIndexForDay(dayKey);
      setSelectedDayKey(dayKey);
      setActiveListMonthIndex(idx);
      scheduleFrame(() => {
        listPagerRef.current?.scrollToIndex({ index: idx, animated: false });
        scrollListToDay(idx, dayKey);
      });
      setViewMode('day');
      dayMonthZoom.value = withTiming(0, ZOOM_TIMING);
      // With two panes the left grid stays tappable while the year shows on
      // the right, so come back from the year as well. A no-op on a phone,
      // where the grid is only reachable with the year closed.
      monthYearZoom.value = withTiming(0, ZOOM_TIMING);
    },
    [
      getMonthIndexForDay,
      scheduleFrame,
      setActiveListMonthIndex,
      scrollListToDay,
      dayMonthZoom,
      monthYearZoom,
    ],
  );

  const handleSelectMonthFromYear = useCallback(
    (year: number, monthIndex: number) => {
      void triggerHaptic('selection');
      const offset =
        (year - monthPagerAnchorDate.getFullYear()) * 12 +
        (monthIndex - monthPagerAnchorDate.getMonth());
      const idx = clampMonthIndex(MONTH_PAGER_CENTER_INDEX + offset);
      const m = String(monthIndex + 1).padStart(2, '0');
      const dayKey = `${year}-${m}-01`;
      setSelectedDayKey(dayKey);
      setActiveMonthIndex(idx);
      scheduleFrame(() => {
        horizontalListRef.current?.scrollToIndex({ index: idx, animated: false });
        // Let the destination page mount before the UI-thread zoom starts.
        // Rendering it during the flight can make the first frames stutter.
        scheduleFrame(() => {
          monthYearZoom.value = withTiming(0, ZOOM_TIMING);
        });
      });
      if (!twoPane) {
        setViewMode('month');
        return;
      }
      // Two panes: the month lands in the left pane, so the right one goes
      // back to the list, on that month.
      setActiveListMonthIndex(idx);
      scheduleFrame(() => {
        listPagerRef.current?.scrollToIndex({ index: idx, animated: false });
      });
      setViewMode('day');
      dayMonthZoom.value = withTiming(0, ZOOM_TIMING);
    },
    [
      monthPagerAnchorDate,
      clampMonthIndex,
      scheduleFrame,
      setActiveMonthIndex,
      setActiveListMonthIndex,
      twoPane,
      monthYearZoom,
      dayMonthZoom,
    ],
  );

  // When active month changes in month view, pick a day inside it
  useEffect(() => {
    if (viewMode !== 'month') return;
    setSelectedDayKey((prev) => {
      if (prev && prev >= activeMonthData.firstDayKey && prev <= activeMonthData.lastDayKey) {
        return prev;
      }
      const inMonth =
        activeMonthData.firstDayKey <= todayDayKey && activeMonthData.lastDayKey >= todayDayKey;
      return inMonth ? todayDayKey : activeMonthData.firstDayKey;
    });
  }, [viewMode, activeMonthData.firstDayKey, activeMonthData.lastDayKey, todayDayKey]);

  const handleMonthMomentumEnd = useCallback(
    (e: Parameters<typeof handleHorizontalMomentumEnd>[0]) => {
      // Skip the buzz for programmatic settles (mount, prev/next buttons) —
      // only a user swipe should produce the month-change haptic.
      if (userDraggingPagerRef.current) void triggerHaptic('selection');
      userDraggingPagerRef.current = false;
      handleHorizontalMomentumEnd(e);
    },
    [handleHorizontalMomentumEnd],
  );

  const handleListMonthMomentumEnd = useCallback(
    (e: Parameters<typeof handleListMonthMomentumEndRaw>[0]) => {
      if (userDraggingPagerRef.current) void triggerHaptic('selection');
      userDraggingPagerRef.current = false;
      handleListMonthMomentumEndRaw(e);
    },
    [handleListMonthMomentumEndRaw],
  );

  // The header's prev/next arrows drive whichever pager is showing: the
  // monthly list in the day view (and always with two panes, where the left
  // grid follows it), the month grid otherwise.
  const stepVisibleMonth = (delta: number) => {
    void triggerHaptic('selection');
    const onList = headerFollowsList;
    const nextIdx = clampMonthIndex((onList ? activeListMonthIndex : activeMonthIndex) + delta);
    (onList ? setActiveListMonthIndex : setActiveMonthIndex)(nextIdx);
    (onList ? listPagerRef : horizontalListRef).current?.scrollToIndex({
      index: nextIdx,
      animated: true,
    });
  };

  // Tapping the month label jumps straight to a month instead of paging to it.
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const pagerAnchorMonth = useMemo(
    () => yearMonthFromKey(financialMonthKeyForDate(monthPagerAnchorDate, monthCycle)),
    [monthPagerAnchorDate, monthCycle],
  );
  const visibleMonth = shiftYearMonth(
    pagerAnchorMonth,
    (headerFollowsList ? activeListMonthIndex : activeMonthIndex) - MONTH_PAGER_CENTER_INDEX,
  );
  const handleMonthPicked = (year: number, monthIndex: number) => {
    setIsMonthPickerOpen(false);
    const onList = headerFollowsList;
    const nextIdx = clampMonthIndex(
      MONTH_PAGER_CENTER_INDEX + monthsBetween(pagerAnchorMonth, { year, monthIndex }),
    );
    (onList ? setActiveListMonthIndex : setActiveMonthIndex)(nextIdx);
    (onList ? listPagerRef : horizontalListRef).current?.scrollToIndex({
      index: nextIdx,
      animated: false,
    });
  };

  const handleOpenSearch = useCallback(() => {
    void triggerHaptic('light');
    if (searchMode === 'search') {
      searchInputRef.current?.focus();
      return;
    }
    setSearchQuery('');
    setSelectedTags([]);
    setSearchMode('search');
  }, [searchMode]);

  const handleCloseSearch = useCallback(() => {
    void triggerHaptic('light');
    setSearchQuery('');
    searchInputRef.current?.blur();
    setSelectedTags([]);
    setSearchMode(null);
  }, []);

  const handleResetFilters = useCallback(() => {
    void triggerHaptic('selection');
    setExcludedAccountIds([]);
    setExcludedIncomeCategoryIds([]);
    setExcludedExpenseCategoryIds([]);
    setAccountFilterMode(DEFAULT_SELECTION_FILTER_MODE);
    setIncomeCategoryFilterMode(DEFAULT_SELECTION_FILTER_MODE);
    setExpenseCategoryFilterMode(DEFAULT_SELECTION_FILTER_MODE);
  }, []);

  const handleOpenFilters = useCallback(() => {
    setShowFilters(true);
  }, []);

  const handleCloseFilters = useCallback(() => {
    if (activeFilterPicker) {
      setActiveFilterPicker(null);
      return;
    }
    setShowFilters(false);
  }, [activeFilterPicker]);

  const handleDoneFilters = useCallback(() => {
    void triggerHaptic('selection');
    setShowFilters(false);
  }, []);

  // Reset to current month/today — re-centre the list (and the grid/year if
  // they're showing) and scroll the list to today's section.
  // A ref guards against acting twice on the same token: `viewMode` is a dep,
  // so without it every zoom in/out after the first reset would re-fire the
  // whole reset — clobbering selectedDayKey/activeListMonthIndex right after a
  // grid day-tap or a go-to-day jump switches back to the day view.
  const lastResetTokenRef = useRef(0);
  useEffect(() => {
    if (!resetToCurrentMonthToken || resetToCurrentMonthToken === lastResetTokenRef.current) {
      return;
    }
    lastResetTokenRef.current = resetToCurrentMonthToken;
    setSelectedDayKey(todayDayKey);
    setActiveListMonthIndex(MONTH_PAGER_CENTER_INDEX);
    listPagerRef.current?.scrollToIndex({ index: MONTH_PAGER_CENTER_INDEX, animated: false });
    if (viewMode === 'year') {
      yearViewListRef.current?.scrollToIndex({ index: CENTER_YEAR_INDEX, animated: false });
    } else if (viewMode === 'month') {
      setActiveMonthIndex(MONTH_PAGER_CENTER_INDEX);
      horizontalListRef.current?.scrollToIndex({
        index: MONTH_PAGER_CENTER_INDEX,
        animated: false,
      });
    } else {
      scrollListToDay(MONTH_PAGER_CENTER_INDEX, todayDayKey);
    }
  }, [
    resetToCurrentMonthToken,
    setActiveMonthIndex,
    setActiveListMonthIndex,
    scrollListToDay,
    todayDayKey,
    viewMode,
  ]);

  // Jump to a specific day when asked (e.g. the shell just created a
  // transaction dated in an earlier month and wants the list to land on it).
  // The transaction that triggered the request is written asynchronously (the
  // editor defers the create behind its dismiss animation), so its day's section
  // usually doesn't exist in the list yet when the request arrives — scrolling
  // now would just fall back to the top. So move the pager to the right month
  // immediately, then stash the target and let the follow-up effect run the
  // in-list scroll once that day's transactions have actually landed.
  // A ref guards against acting twice on the same token when the effect re-runs
  // for unrelated dependency changes.
  const lastGoToDayTokenRef = useRef(0);
  const [pendingGoToDay, setPendingGoToDay] = useState<{ dayKey: string; index: number } | null>(
    null,
  );
  useEffect(() => {
    const token = goToDayRequest?.token ?? 0;
    if (!token || token === lastGoToDayTokenRef.current) return;
    lastGoToDayTokenRef.current = token;
    const { dayKey, onlyIfShowing } = goToDayRequest!;
    if (onlyIfShowing && (viewMode !== 'day' || isSearchOpen || isSelectionModeRef.current)) return;
    const index = getMonthIndexForDay(dayKey);
    setSelectedDayKey(dayKey);
    setActiveListMonthIndex(index);
    if (viewMode !== 'day') {
      setViewMode('day');
      dayMonthZoom.value = withTiming(0, ZOOM_TIMING);
      monthYearZoom.value = withTiming(0, ZOOM_TIMING);
    }
    scheduleFrame(() => {
      listPagerRef.current?.scrollToIndex({ index, animated: false });
    });
    setPendingGoToDay({ dayKey, index });
  }, [
    goToDayRequest,
    getMonthIndexForDay,
    isSearchOpen,
    scheduleFrame,
    setActiveListMonthIndex,
    viewMode,
    dayMonthZoom,
    monthYearZoom,
  ]);

  // Fulfil a pending day jump once that day actually has transactions in the
  // (filtered) list, then scroll its section to the top. A timeout gives up if
  // it never lands (e.g. an active filter hides the new transaction) so the
  // pending state clears instead of lingering.
  useEffect(() => {
    if (!pendingGoToDay) return;
    const { dayKey, index } = pendingGoToDay;
    const monthKey = dayKey.slice(0, 7);
    const dayHasRows = transactionsByMonthKey
      .get(monthKey)
      ?.some((tx) => dayKeyFromIsoLocal(tx.date) === dayKey);
    if (dayHasRows) {
      scrollListToDay(index, dayKey);
      setPendingGoToDay(null);
      return;
    }
    const timeout = setTimeout(() => {
      // Only scroll if the user is still on this day; if they've since tapped a
      // different day (or gone to today), don't override their navigation.
      if (selectedDayKeyRef.current === dayKey) {
        scrollListToDay(index, dayKey);
      }
      setPendingGoToDay(null);
    }, CREATED_ROW_WAIT_MS);
    return () => clearTimeout(timeout);
  }, [pendingGoToDay, transactionsByMonthKey, scrollListToDay]);

  // "Today" = the current month's list. The pill hides once we're there.
  const isOnToday = viewMode === 'day' && activeListMonthIndex === MONTH_PAGER_CENTER_INDEX;

  const handleGoToToday = useCallback(() => {
    void triggerHaptic('selection');
    setSelectedDayKey(todayDayKey);
    setActiveListMonthIndex(MONTH_PAGER_CENTER_INDEX);
    scheduleFrame(() => {
      listPagerRef.current?.scrollToIndex({ index: MONTH_PAGER_CENTER_INDEX, animated: false });
      scrollListToDay(MONTH_PAGER_CENTER_INDEX, todayDayKey);
    });
    if (viewMode === 'year') {
      yearViewListRef.current?.scrollToIndex({ index: CENTER_YEAR_INDEX, animated: false });
      monthYearZoom.value = withTiming(0, ZOOM_TIMING);
      dayMonthZoom.value = withTiming(0, ZOOM_TIMING);
    } else if (viewMode === 'month') {
      dayMonthZoom.value = withTiming(0, ZOOM_TIMING);
    }
    setViewMode('day');
  }, [
    todayDayKey,
    viewMode,
    scheduleFrame,
    setActiveListMonthIndex,
    scrollListToDay,
    dayMonthZoom,
    monthYearZoom,
  ]);

  // The "Today" pill is rendered by the shell (next to the Add button) so it
  // anchors to the bottom of the screen reliably on Android. Report when it
  // should be visible, and run the jump when the shell pill is pressed.
  const showTodayButton = !isOnToday && !isSelectionMode && !isSearchOpen;
  useEffect(() => {
    onShowTodayButtonChange?.(showTodayButton);
  }, [showTodayButton, onShowTodayButtonChange]);
  useEffect(
    () => () => {
      onShowTodayButtonChange?.(false);
    },
    [onShowTodayButtonChange],
  );
  useEffect(() => subscribeCalendarGoToToday(handleGoToToday), [handleGoToToday]);

  // Both branches shrink to one line inside the summary card. Time values stay
  // short by construction (`formatHours` caps at "1000y 364d"), so only the
  // money branch needs the abbreviated fallback.
  const formatSummaryValue = useCallback(
    (value: number) =>
      isTimeMode ? (
        <TimeValueInline
          value={formatSummaryHours(value, settings)}
          variant="mono"
          textClassName="text-foreground"
          iconSize={11}
          {...IN_OUT_VALUE_TEXT_PROPS}
        />
      ) : (
        formatSummaryAmount(value, settings)
      ),
    [isTimeMode, settings],
  );

  // The selection bar's Cancel plays its own haptic.
  const clearSelection = useCallback(() => setPickedTransactionIds([]), []);

  const toggleDaySelection = useCallback((transactionIds: string[]) => {
    if (transactionIds.length === 0) return;
    setPickedTransactionIds((previous) => {
      const allSelected = transactionIds.every((id) => previous.includes(id));
      if (allSelected) {
        const toRemove = new Set(transactionIds);
        return previous.filter((id) => !toRemove.has(id));
      }
      const next = new Set(previous);
      transactionIds.forEach((id) => next.add(id));
      return Array.from(next);
    });
  }, []);

  const toggleTransactionSelection = useCallback((transactionId: string) => {
    setPickedTransactionIds((previous) => {
      const index = previous.indexOf(transactionId);
      if (index === -1) return [...previous, transactionId];
      if (previous.length === 1) return [];
      const next = [...previous];
      next.splice(index, 1);
      return next;
    });
  }, []);

  const handleTransactionPress = useCallback(
    (transaction: TransactionWithRelations) => {
      if (isSelectionModeRef.current) {
        toggleTransactionSelection(transaction.id);
        return;
      }
      onOpenTransaction(transaction);
    },
    [onOpenTransaction, toggleTransactionSelection],
  );

  const handleTransactionSplitBadgePress = useCallback(
    (transaction: TransactionWithRelations) => {
      if (isSelectionModeRef.current) {
        toggleTransactionSelection(transaction.id);
        return;
      }
      onOpenTransactionSplitBadge?.(transaction);
    },
    [onOpenTransactionSplitBadge, toggleTransactionSelection],
  );

  const handleTransactionLongPress = useCallback(
    (transaction: TransactionWithRelations) => {
      if (isSelectionModeRef.current) {
        toggleTransactionSelection(transaction.id);
        return;
      }
      setPickedTransactionIds([transaction.id]);
    },
    [toggleTransactionSelection],
  );

  const handleOpenDuplicatePicker = useCallback(() => {
    if (duplicableSelectedTransactions.length === 0) return;
    setShowDuplicatePicker(true);
  }, [duplicableSelectedTransactions.length]);

  const handleDuplicated = useCallback(() => {
    setPickedTransactionIds([]);
  }, []);

  const handleOpenBulkUpdate = useCallback(() => {
    if (selectedTransactionCount === 0) return;
    setShowBulkUpdate(true);
  }, [selectedTransactionCount]);

  const handleCloseBulkUpdate = useCallback(() => {
    setShowBulkUpdate(false);
  }, []);

  // The album the bulk edit can move the selection into (none of a group's).
  const bulkAlbum = useBulkTransactionAlbum(selectedTransactionIds, selectedTransactionById);
  const applyBulkAlbum = bulkAlbum.apply;
  const handleApplyBulkUpdate = useCallback(
    (changes: BulkTransactionChanges) => {
      if (selectedTransactionIds.length === 0) return;
      updateTransactionsBulk(
        buildBulkUpdateInputs(selectedTransactionIds, changes, (id) =>
          selectedTransactionById.get(id),
        ),
      );
      if (changes.albumId !== undefined) applyBulkAlbum(changes.albumId);
      void triggerHaptic('success');
      setShowBulkUpdate(false);
      setPickedTransactionIds([]);
    },
    [applyBulkAlbum, selectedTransactionById, selectedTransactionIds, updateTransactionsBulk],
  );

  const handleDeleteSelectedTransactions = useCallback(() => {
    if (selectedTransactionIds.length === 0) return;
    const idsToDelete = [...selectedTransactionIds];
    const single = idsToDelete.length === 1;
    Alert.alert(
      I18n.t(
        single ? 'transactions.editor.delete_transaction' : 'transactions.selection.delete_title',
      ),
      single
        ? I18n.t('transactions.editor.delete_confirm')
        : I18n.t('transactions.selection.delete_message', { count: idsToDelete.length }),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('common.delete'),
          style: 'destructive',
          onPress: () => {
            deleteTransactionsBulk(idsToDelete);
            setShowBulkUpdate(false);
            setPickedTransactionIds([]);
          },
        },
      ],
    );
  }, [deleteTransactionsBulk, selectedTransactionIds]);

  const handleToggleLeftSummary = useCallback(() => {
    void triggerHaptic('selection');
    setLeftSummaryHidden((hidden) => !hidden);
  }, []);

  const handleToggleRightSummary = useCallback(() => {
    void triggerHaptic('selection');
    setRightSummaryHidden((hidden) => !hidden);
  }, []);

  const valueForSummaryMetric = useCallback(
    (metric: HomeSummaryMetric) => {
      if (metric === 'income') return summaryMonthData.totalIncome;
      if (metric === 'expense') return summaryMonthData.totalExpense;
      return summaryMonthData.totalNet;
    },
    [summaryMonthData],
  );

  const gridChartWidth = useMemo(() => {
    const horizontal = CALENDAR_GRID_HORIZONTAL_PADDING * 2;
    return Math.max(280, contentWidth - horizontal);
  }, [contentWidth]);

  const renderMonthPage = useCallback(
    ({ item }: { item: number }) => {
      const offset = item - MONTH_PAGER_CENTER_INDEX;
      const pageMonth = addFinancialMonths(monthPagerAnchorDate, offset, monthCycle);
      return (
        <View style={{ width: pageWidth }}>
          <View
            style={[
              styles.calendarWrapper,
              { paddingHorizontal: CALENDAR_GRID_HORIZONTAL_PADDING },
            ]}
          >
            <CalendarMonthGrid
              monthData={buildMonthData(pageMonth)}
              weekdayLabels={weekdayLabels}
              selectedDayKey={null}
              isTimeMode={isTimeMode}
              locale={activeLocale}
              onSelectDay={handleSelectDayFromMonth}
              chartWidth={gridChartWidth}
            />
          </View>
        </View>
      );
    },
    [
      activeLocale,
      buildMonthData,
      gridChartWidth,
      handleSelectDayFromMonth,
      isTimeMode,
      monthPagerAnchorDate,
      pageWidth,
      monthCycle,
      weekdayLabels,
    ],
  );

  // Selecting search results must not mount the sortable list behind them.
  const visibleLayer = isSearchOpen ? 'search' : viewMode;
  const monthSelection =
    visibleLayer === 'day' && isSelectionMode ? selectedTransactionIds : undefined;
  const renderListMonthPage = useCallback(
    ({ item }: { item: number }) => (
      <MonthPagerPage
        item={item}
        monthPagerAnchorDate={monthPagerAnchorDate}
        centerIndex={MONTH_PAGER_CENTER_INDEX}
        monthCycle={monthCycle}
        localeKey={activeLocale}
        monthPageStyle={monthPageStyle}
        monthTransactionsMap={transactionsByMonthKey}
        displaySettings={transactionDisplaySettings}
        getDisplayValueForTransaction={getDisplayValueForTransaction}
        getTrueHourlyRateForDate={getTrueHourlyRateForDate}
        reimbursementsCountAsExpense={settings.reimbursementsCountAsExpense}
        onTransactionPress={handleTransactionPress}
        onTransactionLongPress={handleTransactionLongPress}
        onTransactionSplitBadgePress={handleTransactionSplitBadgePress}
        selectedTransactionIds={item === activeListMonthIndex ? monthSelection : undefined}
        selectionMode={item === activeListMonthIndex && !!monthSelection?.length}
        active={item === activeListMonthIndex}
        onToggleDaySelection={toggleDaySelection}
        getScrollToTopRef={getPageScrollToTopRef}
        getScrollToDayRef={getPageScrollToDayRef}
        contentPaddingHorizontal={listHorizontalPadding}
        fillLastSectionToViewport
        highlightOnCreate
        listHeaderComponent={activeAlbumCard}
        contentPaddingBottom={LIST_BOTTOM_PADDING}
      />
    ),
    [
      activeAlbumCard,
      activeLocale,
      activeListMonthIndex,
      getDisplayValueForTransaction,
      getPageScrollToDayRef,
      getPageScrollToTopRef,
      getTrueHourlyRateForDate,
      handleTransactionLongPress,
      handleTransactionPress,
      handleTransactionSplitBadgePress,
      listHorizontalPadding,
      monthPageStyle,
      monthPagerAnchorDate,
      monthSelection,
      monthCycle,
      settings.reimbursementsCountAsExpense,
      toggleDaySelection,
      transactionDisplaySettings,
      transactionsByMonthKey,
    ],
  );

  // The button names where it zooms out to: the month, or with two panes
  // (month already beside the list) the year.
  // The tags and spending map buttons take the header room a long month name needs,
  // so the phone header uses a short date ("Nov 2026").
  const showSpendingMapButton = settings.transactionLocationsEnabled || hasLocatedTransaction;
  const shortMonthLabel = useMemo(() => {
    const date = headerFollowsList ? activeListMonthDate : activeMonthDate;
    try {
      return new Intl.DateTimeFormat(activeLocale, { month: 'short', year: 'numeric' }).format(
        date,
      );
    } catch {
      return displayedMonthLabel;
    }
  }, [headerFollowsList, activeListMonthDate, activeMonthDate, activeLocale, displayedMonthLabel]);
  const backButtonLabel =
    viewMode === 'day'
      ? twoPane
        ? String(activeListMonthDate.getFullYear())
        : shortMonthLabel
      : String(activeMonthDate.getFullYear());

  const BackButton = useMemo(
    () =>
      isSearchOpen ? null : (
        <Reanimated.View
          style={zoomOutButtonStyle}
          pointerEvents={viewMode === 'year' ? 'none' : 'auto'}
        >
          <Pressable
            onPress={handleZoomOut}
            accessibilityRole="button"
            accessibilityLabel={backButtonLabel}
            accessibilityElementsHidden={viewMode === 'year'}
            className="flex-row items-center gap-0.5 active:opacity-70"
            hitSlop={8}
          >
            <ChevronLeft size={22} color={themeColors.primary} />
            <Text variant="bodyStrong" style={{ color: themeColors.primary }}>
              {backButtonLabel}
            </Text>
          </Pressable>
        </Reanimated.View>
      ),
    [
      viewMode,
      isSearchOpen,
      handleZoomOut,
      backButtonLabel,
      themeColors.primary,
      zoomOutButtonStyle,
    ],
  );

  return (
    // Use an explicit top padding from the safe-area context (seeded by
    // `initialWindowMetrics`) instead of a `SafeAreaView`. The `SafeAreaView`
    // component derives its padding from its own measured frame, so on the
    // very first frame after launch it paints with a 0 inset and then jumps
    // down once measured — the visible "button starts at the top, then snaps"
    // shift on first open. Reading the context value avoids that flash.
    <View
      className="flex-1 bg-background"
      // Two panes: the padding keeps the header and the grid in the left pane;
      // the absolutely positioned layers below take the right one.
      style={[{ paddingTop: safeAreaInsets.top }, twoPane && { paddingRight: twoPane.right }]}
    >
      {/* --- Header --- */}
      <TabletContentContainer>
        <View className="bg-background pb-1.5 pt-1">
          <View className="px-5 pt-1.5 gap-2.5">
            {/* Title row — replaced in-place by the selection toolbar while
                multi-selecting so the header height stays constant (no layout
                shift when entering/leaving selection mode). */}
            <View className="flex-row items-center justify-between gap-2" style={{ minHeight: 40 }}>
              {isSelectionMode ? (
                <TransactionSelectionActions
                  selectedCount={selectedTransactionCount}
                  totalNode={
                    <Text variant="label" className="text-foreground">
                      {selectedTransactionTotalLabel}
                    </Text>
                  }
                  onCancel={clearSelection}
                  onDuplicate={
                    duplicableSelectedTransactions.length > 0
                      ? handleOpenDuplicatePicker
                      : undefined
                  }
                  onEdit={handleOpenBulkUpdate}
                  onDelete={handleDeleteSelectedTransactions}
                />
              ) : (
                <>
                  <View className="flex-row items-center gap-2 flex-1">
                    {browsingTags ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={I18n.t('common.back')}
                        onPress={handleCloseSearch}
                        className="flex-row items-center gap-1"
                        hitSlop={6}
                      >
                        <ChevronLeft size={22} color={themeColors.primary} />
                        <Text
                          variant="bodyStrong"
                          tone="primary"
                          numberOfLines={1}
                          className="shrink"
                        >
                          {I18n.t('transactions.tags.title')}
                        </Text>
                      </Pressable>
                    ) : (
                      BackButton
                    )}
                  </View>
                  <View className="flex-row items-center gap-2">
                    {!browsingTags ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={I18n.t('transactions.tags.title')}
                        onPress={() => {
                          searchInputRef.current?.blur();
                          setSearchQuery('');
                          setSearchMode('tags');
                        }}
                        className="h-10 w-10 items-center justify-center rounded-full border border-border/30 bg-card active:opacity-85"
                      >
                        <Hash size={18} color={themeColors.primary} />
                      </Pressable>
                    ) : null}
                    {showSpendingMapButton ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={I18n.t('locations.map_title')}
                        onPress={() => {
                          void triggerHaptic('selection');
                          rootNavigation.navigate('SpendingMap');
                        }}
                        className="h-10 w-10 items-center justify-center rounded-full border border-border/30 bg-card active:opacity-85"
                      >
                        <ClayIcon
                          name="ui/map"
                          size={24}
                          flatSize={16}
                          flatColor={themeColors.textMuted}
                        />
                      </Pressable>
                    ) : null}
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={I18n.t('transactions.filters.search')}
                      onPress={handleOpenSearch}
                      className={cn(
                        'h-10 w-10 items-center justify-center rounded-full border active:opacity-85',
                        isSearchOpen
                          ? 'border-primary/30 bg-primary/10'
                          : 'border-border/30 bg-card',
                      )}
                    >
                      {/* Clay carries its own colour, so the open state is the
                          tinted plate behind it rather than a recolour. The
                          flat glyph shows the open state the way it always
                          did, by tinting. */}
                      <ClayIcon
                        name="ui/search"
                        size={24}
                        flatSize={15}
                        flatColor={isSearchOpen ? themeColors.primary : themeColors.textMuted}
                      />
                    </Pressable>
                    <FilterIconButton onPress={handleOpenFilters} count={activeFilterCount} />
                  </View>
                </>
              )}
              {/* Background activity (receipt and screenshot scans, payment
                  alerts to review): a bell with a red count, which opens the
                  Activity sheet. Hidden, not unmounted, while selecting, so
                  leaving selection does not reset its count and ring it again. */}
              <View style={isSelectionMode ? { display: 'none' } : undefined}>
                <HomeActivity />
              </View>
            </View>

            {/* Search row */}
            <ActivitySearchRow
              key={searchMode}
              autoFocus={!browsingTags}
              placeholder={browsingTags ? I18n.t('transactions.tags.search') : undefined}
              inputRef={searchInputRef}
              visible={isSearchOpen}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onClose={handleCloseSearch}
            />

            {browsingTags ? (
              <>
                {tagOptions.length ? (
                  <FlatList
                    ref={tagList}
                    horizontal
                    data={tagOptions}
                    keyExtractor={(tag) => tag}
                    keyboardShouldPersistTaps="handled"
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8 }}
                    renderItem={({ item: tag }) => (
                      <TagChip
                        tag={tag}
                        selected={selectedTags.includes(tag)}
                        onPress={() => {
                          searchInputRef.current?.blur();
                          tagList.current?.scrollToOffset({ offset: 0, animated: false });
                          setSelectedTags((current) => toggleTag(current, tag));
                          setSearchQuery('');
                        }}
                      />
                    )}
                  />
                ) : null}
                <Text variant="caption" tone="muted">
                  {I18n.t(
                    searchResults.length === 1 ? 'ledgers.entries_one' : 'ledgers.entries_other',
                    {
                      count: searchResults.length,
                    },
                  )}
                </Text>
              </>
            ) : null}
            {!isSearchOpen ? (
              <Reanimated.View
                style={[styles.monthHeaderChrome, !twoPane && monthHeaderChromeStyle]}
                pointerEvents={viewMode === 'year' && !twoPane ? 'none' : 'auto'}
              >
                <View style={styles.monthHeaderChromeContent}>
                  {/* Month nav capsule — shown in both the monthly list and the month
                      grid; the prev/next + label drive whichever pager is active. */}
                  <View className="rounded-pill bg-secondary/40 px-1.5 py-1.5">
                    <View className="flex-row items-center justify-between">
                      <Pressable
                        onPress={() => stepVisibleMonth(-1)}
                        className="h-9 w-9 rounded-full items-center justify-center bg-card shadow-soft active:scale-95"
                      >
                        <ChevronLeft size={16} color={themeColors.textSoft} />
                      </Pressable>
                      <View className="flex-1 items-center">
                        <Pressable
                          onPress={() => {
                            void triggerHaptic('selection');
                            setIsMonthPickerOpen(true);
                          }}
                          accessibilityRole="button"
                          accessibilityLabel={displayedMonthLabel}
                          accessibilityHint={I18n.t('settings.select_year_month')}
                          className="px-2 active:opacity-80"
                        >
                          <Text variant="bodyStrong" className="text-foreground tracking-tight">
                            {displayedMonthLabel}
                          </Text>
                        </Pressable>
                      </View>
                      <Pressable
                        onPress={() => stepVisibleMonth(1)}
                        className="h-9 w-9 rounded-full items-center justify-center bg-card shadow-soft active:scale-95"
                      >
                        <ChevronRight size={16} color={themeColors.textSoft} />
                      </Pressable>
                    </View>
                  </View>

                  {/* Summary row — income/expense cards for the active month. */}
                  <View style={styles.summarySlot}>
                    <InOutHeader
                      left={{
                        metric: homeSummaryPreferences.left,
                        value: formatSummaryValue(
                          valueForSummaryMetric(homeSummaryPreferences.left),
                        ),
                        hidden: leftSummaryHidden,
                        onPress: handleToggleLeftSummary,
                      }}
                      right={{
                        metric: homeSummaryPreferences.right,
                        value: formatSummaryValue(
                          valueForSummaryMetric(homeSummaryPreferences.right),
                        ),
                        hidden: rightSummaryHidden,
                        onPress: handleToggleRightSummary,
                      }}
                    />
                  </View>
                </View>
              </Reanimated.View>
            ) : null}
          </View>
        </View>
      </TabletContentContainer>

      {/* --- Two panes: the month at a glance under the header, in step with
          the list beside it. Tapping a day scrolls the list to it. --- */}
      {twoPane ? (
        <View style={styles.monthOverviewPane} onLayout={handleMonthOverviewLayout}>
          <CalendarMonthGrid
            monthData={activeListMonthData}
            weekdayLabels={weekdayLabels}
            selectedDayKey={selectedDayKey}
            isTimeMode={isTimeMode}
            locale={activeLocale}
            onSelectDay={handleSelectDayFromMonth}
            chartWidth={twoPane.left - MONTH_OVERVIEW_HORIZONTAL_PADDING * 2}
            fillHeight={monthOverviewFillHeight}
          />
        </View>
      ) : null}

      {/* --- Calendar area: three stacked reanimated layers --- */}
      <View
        className="flex-1"
        style={
          twoPane
            ? [styles.twoPaneLayers, { top: safeAreaInsets.top + spacing.sm, left: twoPane.left }]
            : !isSearchOpen
              ? styles.yearCalendarOverlap
              : undefined
        }
      >
        {/* List layer — the monthly transaction list (home view) */}
        <Reanimated.View
          style={[
            styles.zoomLayer,
            styles.dayLayerZ,
            !isSearchOpen && !twoPane && styles.normalCalendarLayerOffset,
            dayLayerStyle,
          ]}
          aria-hidden={visibleLayer !== 'day'}
          pointerEvents={visibleLayer === 'day' ? 'auto' : 'none'}
        >
          <FlatList
            ref={listPagerRef}
            data={listMonthPagerSlots}
            keyExtractor={listMonthPagerKeyExtractor}
            {...MONTH_PAGER_LIST_CONFIG}
            windowSize={listPagerWindowSize}
            renderItem={renderListMonthPage}
            initialScrollIndex={MONTH_PAGER_CENTER_INDEX}
            getItemLayout={getListItemLayout}
            onScrollBeginDrag={handlePagerScrollBeginDrag}
            onScrollEndDrag={handleListMonthScrollEndDrag}
            onMomentumScrollEnd={handleListMonthMomentumEnd}
            onScrollToIndexFailed={handleListMonthScrollToIndexFailed}
            style={styles.flexOne}
          />
        </Reanimated.View>

        {/* Month layer */}
        <Reanimated.View
          style={[
            styles.zoomLayer,
            styles.monthLayerZ,
            !isSearchOpen && !twoPane && styles.normalCalendarLayerOffset,
            monthLayerStyle,
          ]}
          aria-hidden={visibleLayer !== 'month'}
          pointerEvents={visibleLayer === 'month' ? 'auto' : 'none'}
        >
          <FlatList
            ref={handleMonthListRef}
            data={monthPagerSlots}
            keyExtractor={monthPagerKeyExtractor}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            bounces={false}
            directionalLockEnabled
            decelerationRate="fast"
            overScrollMode="never"
            renderItem={renderMonthPage}
            initialScrollIndex={MONTH_PAGER_CENTER_INDEX}
            getItemLayout={getHorizontalItemLayout}
            onScrollBeginDrag={handlePagerScrollBeginDrag}
            onScrollEndDrag={handleHorizontalScrollEndDrag}
            onMomentumScrollEnd={handleMonthMomentumEnd}
            onScrollToIndexFailed={handleHorizontalScrollToIndexFailed}
            initialNumToRender={1}
            maxToRenderPerBatch={1}
            windowSize={gridPagerWindowSize}
            removeClippedSubviews
            style={styles.flexOne}
          />
        </Reanimated.View>

        {/* Year layer */}
        <Reanimated.View
          style={[styles.zoomLayer, styles.yearLayerZ, yearLayerStyle]}
          aria-hidden={visibleLayer !== 'year'}
          pointerEvents={visibleLayer === 'year' ? 'auto' : 'none'}
        >
          {yearLayerMounted ? (
            <CalendarYearView
              width={screenWidth}
              centerYear={centerYear}
              todayDayKey={todayDayKey}
              dailyByDayKey={globalDailyByDayKey}
              weekStartsOn={settings.weekStartsOn}
              locale={activeLocale}
              onSelectMonth={handleSelectMonthFromYear}
              onListRef={handleYearListRef}
            />
          ) : null}
        </Reanimated.View>

        {/* Search results — overlays every calendar layer the moment search
            opens, so the week strip / day-month-year views are hidden right
            away. Shows matching transactions across all history, grouped by
            date (newest first); an empty query browses everything. */}
        {isSearchOpen ? (
          <View style={[StyleSheet.absoluteFill, styles.searchLayerZ]} className="bg-background">
            <ActivityTransactionList
              transactions={searchResults}
              displaySettings={transactionDisplaySettings}
              getDisplayValueForTransaction={getDisplayValueForTransaction}
              getTrueHourlyRateForDate={getTrueHourlyRateForDate}
              reimbursementsCountAsExpense={settings.reimbursementsCountAsExpense}
              onTransactionPress={handleTransactionPress}
              onTransactionLongPress={handleTransactionLongPress}
              onTransactionSplitBadgePress={handleTransactionSplitBadgePress}
              selectedTransactionIds={selectedTransactionIds}
              selectionMode={isSelectionMode}
              // An empty query lists every transaction ever logged, and the
              // sortable list cannot virtualize, so reordering stays on the
              // month pages.
              reorderActive={false}
              onToggleDaySelection={toggleDaySelection}
              emptyTitle={I18n.t('transactions.empty_search_title')}
              emptyMessage={
                browsingTags && !allTags.length
                  ? I18n.t('transactions.quick_add.placeholder_expense')
                  : I18n.t('transactions.empty_search_message')
              }
              locale={activeLocale}
              compactItems
              disableItemAnimations
              extendUnderBottomNav
            />
          </View>
        ) : null}
      </View>

      <MonthYearWheelPicker
        visible={isMonthPickerOpen}
        year={visibleMonth.year}
        monthIndex={visibleMonth.monthIndex}
        baseYear={pagerAnchorMonth.year}
        locale={activeLocale}
        onSelect={handleMonthPicked}
        onClose={() => setIsMonthPickerOpen(false)}
      />

      <BulkEditTransactionsSheet
        visible={showBulkUpdate}
        selectedCount={selectedTransactionCount}
        categoryTypes={NO_BULK_CATEGORY_TYPES}
        offerAccount={selectionCanChangeAccount}
        onClose={handleCloseBulkUpdate}
        albumChoice={bulkAlbum.choice}
        onApply={handleApplyBulkUpdate}
      />

      <ThemeModal
        visible={showFilters}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCloseFilters}
      >
        <SafeAreaView className="flex-1 bg-background" edges={['top']}>
          <View style={styles.modalHeaderRow}>
            <View>
              <Text variant="subheading">{I18n.t('insights.filters.title')}</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={handleResetFilters}
                className="rounded-full bg-secondary/70"
                style={styles.modalActionButton}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('common.reset')}
              >
                <Text variant="caption" tone="muted">
                  {I18n.t('common.reset')}
                </Text>
              </Pressable>
              <Pressable
                onPress={handleDoneFilters}
                className="rounded-full bg-secondary"
                style={styles.modalActionButton}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('common.done')}
              >
                <Text variant="caption" tone="muted">
                  {I18n.t('common.done')}
                </Text>
              </Pressable>
            </View>
          </View>

          <ScrollView className="flex-1" contentContainerStyle={FILTER_MODAL_CONTENT_STYLE}>
            {(
              [
                [
                  'accounts',
                  'insights.filters.accounts',
                  excludedAccountIds,
                  accountFilterMode,
                  setAccountFilterMode,
                ],
                [
                  'incomeCategories',
                  'insights.filters.income_categories',
                  excludedIncomeCategoryIds,
                  incomeCategoryFilterMode,
                  setIncomeCategoryFilterMode,
                ],
                [
                  'expenseCategories',
                  'insights.filters.expense_categories',
                  excludedExpenseCategoryIds,
                  expenseCategoryFilterMode,
                  setExpenseCategoryFilterMode,
                ],
              ] as const
            ).map(([kind, labelKey, pickedIds, mode, setMode]) => (
              <SelectionFilterField
                key={kind}
                label={I18n.t(labelKey)}
                mode={mode}
                count={pickedIds.length}
                emptyLabel={I18n.t('common.none')}
                onModeChange={setMode}
                onPress={() => setActiveFilterPicker(kind)}
              />
            ))}
          </ScrollView>

          <AccountPickerSheet
            overlay
            visible={activeFilterPicker === 'accounts'}
            onClose={closeFilterPicker}
            accounts={accounts}
            accountGroups={accountGroups}
            selectedIds={excludedAccountIds}
            onToggleSelect={(accountId) =>
              setExcludedAccountIds((previous) => toggleStringId(previous, accountId))
            }
            onClear={() => setExcludedAccountIds([])}
          />
          {incomeCategoryPickerData ? (
            <CategoryPickerSheet
              overlay
              allowParentSelection
              visible={activeFilterPicker === 'incomeCategories'}
              onClose={closeFilterPicker}
              parents={incomeCategoryPickerData.parents}
              childByParent={incomeCategoryPickerData.childByParent}
              selectedCategoryIds={excludedIncomeCategoryIds}
              onToggleSelect={(categoryId) =>
                setExcludedIncomeCategoryIds((previous) => toggleStringId(previous, categoryId))
              }
              onClear={() => setExcludedIncomeCategoryIds([])}
            />
          ) : null}
          {expenseCategoryPickerData ? (
            <CategoryPickerSheet
              overlay
              allowParentSelection
              visible={activeFilterPicker === 'expenseCategories'}
              onClose={closeFilterPicker}
              parents={expenseCategoryPickerData.parents}
              childByParent={expenseCategoryPickerData.childByParent}
              selectedCategoryIds={excludedExpenseCategoryIds}
              onToggleSelect={(categoryId) =>
                setExcludedExpenseCategoryIds((previous) => toggleStringId(previous, categoryId))
              }
              onClear={() => setExcludedExpenseCategoryIds([])}
            />
          ) : null}
        </SafeAreaView>
      </ThemeModal>

      <DuplicateTransactionsDatePicker
        visible={showDuplicatePicker}
        transactions={duplicableSelectedTransactions}
        onClose={() => setShowDuplicatePicker(false)}
        onDuplicated={handleDuplicated}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  zoomLayer: {
    ...StyleSheet.absoluteFill,
  },
  yearCalendarOverlap: {
    marginTop: -YEAR_HEADER_OVERLAP,
  },
  twoPaneLayers: {
    position: 'absolute',
    right: 0,
    bottom: 0,
  },
  monthOverviewPane: {
    flex: 1,
    paddingHorizontal: MONTH_OVERVIEW_HORIZONTAL_PADDING,
    paddingTop: spacing.sm,
  },
  normalCalendarLayerOffset: {
    top: YEAR_HEADER_OVERLAP,
  },
  // Static stacking order so zIndex never animates (avoids crossfade flicker).
  // The month sits above the already-laid-out year while it flies into place.
  monthLayerZ: {
    zIndex: 4,
  },
  dayLayerZ: {
    zIndex: 3,
  },
  yearLayerZ: {
    zIndex: 2,
  },
  searchLayerZ: {
    zIndex: 5,
  },
  summarySlot: {
    minHeight: 56,
    justifyContent: 'center',
  },
  monthHeaderChrome: {
    overflow: 'hidden',
    height: MONTH_HEADER_CHROME_HEIGHT,
  },
  monthHeaderChromeContent: {
    height: MONTH_HEADER_CHROME_HEIGHT,
    gap: HEADER_CONTENT_GAP,
  },
  calendarWrapper: {
    paddingTop: spacing.xs,
    alignItems: 'center',
  },
  modalHeaderRow: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingTop: spacing.xl + spacing.xs,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalActionButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
