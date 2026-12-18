import { NavigationContext } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { FlashListRef } from '@shopify/flash-list';
import { FlashList } from '@shopify/flash-list';
import React, { memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollViewInstance,
} from 'react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { type SharedValue, useAnimatedRef, useScrollOffset } from 'react-native-reanimated';

import { EmptyState } from '~/components/feedback/EmptyState';
import { useContentFrame } from '~/components/layout/ContentFrame';
import {
  useBottomNavContentInset,
  useBottomNavScrollReporter,
} from '~/components/navigation/BottomNavMinimize';
import { Text, TimeValueInline } from '~/components/ui';
import { LIST_BOTTOM_PADDING } from '~/constants/designSystem';
import { useApp, usePaybackIndex, useTransferFeeIndex } from '~/context/AppContext';
import { countsTowardSpending } from '~/features/reimbursements/lib/reimbursementMath';
import { PaybackGroupRow } from '~/features/transactions/components/PaybackGroupRow';
import { PaybackSettlementRow } from '~/features/transactions/components/PaybackSettlementRow';
import { TransactionItem } from '~/features/transactions/components/TransactionItem';
import {
  GHOST_SHADOW_OPACITY,
  ReorderGhost,
  ReorderShiftView,
  TransactionReorderProvider,
  useTransactionReorder,
} from '~/features/transactions/components/transactionReorder';
import {
  foldPaybackRows,
  isPaybackRow,
  type PaybackDayEntry,
} from '~/features/transactions/lib/paybackGroups';
import {
  applyReorderUpdates,
  type ReorderRow,
  type ReorderUpdate,
  reorderUpdatesKeepingFee,
} from '~/features/transactions/lib/reorderTransactionDate';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { subscribeHighlightTransaction } from '~/services/transactionsNavigation';
import type { TransactionWithRelations, UserSettings } from '~/types';
import { cn } from '~/utils';
import { readableColumnPadding } from '~/utils/adaptiveLayout';
import { currencySymbolForCode } from '~/utils/currency';
import { formatDayHeaderParts } from '~/utils/dayHeader';
import { dayKeyFromIsoLocal, formatAmount, formatCurrency, formatHours } from '~/utils/formatters';
import { isRecurringRunTransaction } from '~/utils/recurringRules';
import { countsAsExpenseRow, countsAsIncomeRow, isCountedTransfer } from '~/utils/spending';
import { sortTransactions } from '~/utils/transactionSorting';

export type TransactionDisplaySettings = Pick<
  UserSettings,
  'currencySymbol' | 'displayMode' | 'workdayDisplayEnabled' | 'workingHoursPerDay'
>;

// The grouped list renders ONE cell per day (header + that day's transactions),
// not a flat stream of header/item rows. Days are the unit users navigate by,
// so scroll-to-day targets a real cell — and with at most ~31 cells per month,
// FlashList's estimate-then-converge scrollToIndex lands reliably. The trailing
// spacer that lets the oldest day reach the top of the viewport is also a real
// row (kind 'spacer'), NOT contentContainer padding and NOT a ListFooterComponent:
// FlashList clamps scrollToIndex targets to its child-container layout size,
// which excludes both container padding and the footer (rendered as a sibling
// after the item container), so either would make near-bottom days stop short of
// the top — the "June 2 doesn't scroll while June 1 does" bug. Its height rides
// in the row's own data so a resize repaints only the spacer, not every cell.
type ActivityRow =
  | {
      kind: 'day';
      id: string;
      dayKey: string;
      dateLabel: string;
      weekdayLabel: string;
      incomeSubtotal: number;
      expenseSubtotal: number;
      /** The day's net when the list sums one (`subtotalNet`), else undefined. */
      netSubtotal?: number;
      transactions: TransactionWithRelations[];
    }
  | { kind: 'item'; id: string; transaction: TransactionWithRelations }
  | { kind: 'spacer'; id: 'trailing-spacer'; height: number };

type DayRow = Extract<ActivityRow, { kind: 'day' }>;

const OFFSCREEN_LIST_PROPS = { initialDrawBatchSize: 1 };
const MAINTAIN_VISIBLE_CONTENT_DISABLED = { disabled: true } as const;
// Shared so an unselected list keeps one `selectedTransactionIds` identity.
const NO_SELECTED_IDS: string[] = [];
// How long the just-created row stays flagged as highlighted, counted from the
// moment the row actually lands in this list (not from the create request).
// Comfortably longer than the row's own fade; the fade itself runs on the UI
// thread and self-completes.
const HIGHLIGHT_CLEAR_MS = 1500;
// How long a highlight request stays pending while waiting for its row to
// appear. The create can trail the request by a while (the editor defers the
// write behind its dismiss animation), but a row landing much later than this
// (e.g. a hidden list catching up on tab activation) shouldn't flash.
const HIGHLIGHT_PENDING_TTL_MS = 5000;
// After a scroll-to-day request, re-issue the scroll (instantly) if the trailing
// spacer settles within this window — a near-bottom day requested before the
// viewport or the oldest cell was measured otherwise lands short and, without a
// re-issue, never corrects.
const SCROLL_SETTLE_WINDOW_MS = 1200;

interface ActivityTransactionListProps {
  transactions: TransactionWithRelations[];
  displaySettings: TransactionDisplaySettings;
  /**
   * When set (single-account view), day subtotals are summed in this account's
   * native currency and shown with its symbol, rather than converted to the
   * reporting currency.
   */
  subtotalCurrencyCode?: string | null;
  /**
   * The account this list is scoped to, when it is scoped to one.
   *
   * A counted transfer belongs to the sending account for spending and to
   * the receiving account for income. The unscoped list includes either.
   */
  subtotalAccountId?: string | null;
  /**
   * The part of each row a day's subtotal counts, 0 to 1: a shared album's
   * list counts the user's share of each bill. All of it when not given.
   */
  subtotalShareOf?: (transaction: TransactionWithRelations) => number;
  /** What each day's subtotal is ("Your share"), read out with it, when it is not plain spending. */
  subtotalLabel?: string;
  /**
   * Each day sums this instead of its income and spending, money in the
   * reporting currency, and shows the net in green above zero or red below:
   * a shared album's list adds up what is still owed on each bill.
   */
  subtotalNet?: SubtotalNet;
  getDisplayValueForTransaction: (transaction: TransactionWithRelations) => number;
  getTrueHourlyRateForDate: (dateIso: string) => number;
  /**
   * `settings.reimbursementsCountAsExpense`. When false, a reimbursable expense
   * (and the refund row paired with it) still appears in the list but is left
   * out of the day-header subtotals, matching every other spending total.
   */
  reimbursementsCountAsExpense?: boolean;
  onTransactionPress?: (transaction: TransactionWithRelations) => void;
  onTransactionLongPress?: (transaction: TransactionWithRelations) => void;
  /** Tap on the unpaid-splits notification badge — overrides the row tap so
   *  the caller can route directly to the Split Bill modal. */
  onTransactionSplitBadgePress?: (transaction: TransactionWithRelations) => void;
  selectedTransactionIds?: string[];
  selectionMode?: boolean;
  /**
   * Whether selection mode here offers drag-to-reorder. Pagers keep several
   * pages mounted, so only the visible page should; hidden pages can still
   * render selection state.
   */
  reorderActive?: boolean;
  /** Adjacent pager pages need only enough rows to fill the viewport. */
  offscreen?: boolean;
  /** Toggle selection of every transaction under a day header (select-all). */
  onToggleDaySelection?: (transactionIds: string[]) => void;
  /**
   * Rows the user can pick. The others are listed read-only and step aside
   * while selecting, as payback rows do, so selection, a day's select-all and
   * reordering never reach them. Every row when unset.
   */
  isSelectable?: (transaction: TransactionWithRelations) => boolean;
  emptyTitle: string;
  emptyMessage: string;
  listHeaderComponent?: React.ReactNode;
  contentPaddingBottom?: number;
  contentPaddingHorizontal?: number;
  contentPaddingTop?: number;
  listKey?: string;
  disableItemAnimations?: boolean;
  disableScrollBounce?: boolean;
  compactItems?: boolean;
  disableVirtualization?: boolean;
  groupByDate?: boolean;
  scrollToTopRef?: React.MutableRefObject<(() => void) | null>;
  /** Scrolls the list to an offset at once (a page under a shared header keeping its place). */
  scrollToOffsetRef?: React.MutableRefObject<((offset: number) => void) | null>;
  /**
   * Kept up to date with the list's scroll offset on the UI thread, for a
   * header that moves with it.
   */
  scrollOffset?: SharedValue<number>;
  /**
   * The least the content is tall, padding included: a short list is padded
   * at its foot to this, so a header over it can still scroll away.
   */
  minContentHeight?: number;
  scrollIndicatorInsets?: { top?: number; bottom?: number };
  /** Scrolls the list to a given day's section header (YYYY-MM-DD). */
  scrollToDayRef?: React.MutableRefObject<((dayKey: string) => void) | null>;
  locale?: string;
  /**
   * Set when this list is a tab screen's main scrollable behind the floating
   * nav bar: adds the bar's reserved inset to the bottom padding
   * and reports scroll so the bar can minimize.
   */
  extendUnderBottomNav?: boolean;
  /**
   * When set (grouped monthly list, newest-first), a trailing spacer row is
   * appended and sized so the oldest day's cell — which sorts to the bottom —
   * can be scrolled up until its header sits at the top of the viewport,
   * filling one page. Only useful for pagers that scroll to days (the calendar
   * home list); leave off elsewhere to skip the measuring and the blank.
   */
  fillLastSectionToViewport?: boolean;
  /**
   * Subscribe to post-create highlight requests and briefly flash the matching
   * row so the user can spot a transaction they just added. Off by default; the
   * calendar month list opts in.
   */
  highlightOnCreate?: boolean;
}

export interface SubtotalNet {
  of: (transaction: TransactionWithRelations) => number;
  /** Read out before a net above zero ("You lend") and below it ("You owe"). */
  positiveLabel: string;
  negativeLabel: string;
}

interface DayHeaderRowProps {
  dateLabel: string;
  weekdayLabel: string;
  incomeSubtotal: number;
  expenseSubtotal: number;
  /** What the spending subtotal is when it is not plain spending ("Your share"), read out with it. */
  subtotalLabel?: string;
  /** Shown instead of the income and spending subtotals when set; see `subtotalNet`. */
  netSubtotal?: number;
  subtotalNet?: SubtotalNet;
  isTimeMode: boolean;
  settings: TransactionDisplaySettings;
  selectionMode: boolean;
  allSelected: boolean;
  /** The day's transactions — single source of truth. Select-all derives ids
   *  from these only on tap (no per-render id array), and the array identity is
   *  stable across renders (built once in the rows memo) so the memo holds. */
  transactions: TransactionWithRelations[];
  onToggleSelectAll?: (transactionIds: string[]) => void;
}

export const DayHeaderRow = memo(function DayHeaderRowImpl({
  dateLabel,
  weekdayLabel,
  incomeSubtotal,
  expenseSubtotal,
  subtotalLabel,
  netSubtotal,
  subtotalNet,
  isTimeMode,
  settings,
  selectionMode,
  allSelected,
  transactions,
  onToggleSelectAll,
}: DayHeaderRowProps) {
  const themeColors = useThemeColors();

  return (
    <View className="pt-2 pb-1.5 flex-row items-center justify-between">
      <View className="flex-row items-center gap-2">
        {selectionMode ? (
          <Pressable
            onPress={() => onToggleSelectAll?.(transactions.map((tx) => tx.id))}
            hitSlop={8}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: allSelected }}
            className={cn(
              'mr-0.5 h-5 w-5 rounded-full border items-center justify-center',
              allSelected ? 'border-primary bg-primary/20' : 'border-border/50 bg-secondary/35',
            )}
          >
            {allSelected ? (
              <Text variant="label" className="text-primary">
                ✓
              </Text>
            ) : null}
          </Pressable>
        ) : null}
        <Text variant="caption" tone="muted">
          {dateLabel}
        </Text>
        <View className="rounded-full border border-border/45 bg-secondary/55 px-2 py-0.5">
          <Text variant="label" tone="muted">
            {weekdayLabel}
          </Text>
        </View>
      </View>
      <View className="flex-row items-center gap-2">
        {netSubtotal !== undefined && subtotalNet ? (
          Math.round(netSubtotal * 100) !== 0 ? (
            <View
              accessible
              accessibilityLabel={`${
                netSubtotal > 0 ? subtotalNet.positiveLabel : subtotalNet.negativeLabel
              } ${formatCurrency(Math.abs(netSubtotal), settings.currencySymbol)}`}
              className={cn(
                'px-2 py-0.5 rounded-full',
                netSubtotal > 0 ? 'bg-success/10' : 'bg-destructive/8',
              )}
            >
              <Text
                variant="caption"
                className={netSubtotal > 0 ? 'text-success' : 'text-destructive'}
              >
                {formatCurrency(Math.abs(netSubtotal), settings.currencySymbol)}
              </Text>
            </View>
          ) : null
        ) : null}
        {netSubtotal === undefined && incomeSubtotal !== 0 ? (
          <View className="px-2 py-0.5 rounded-full bg-success/10">
            {isTimeMode ? (
              <TimeValueInline
                value={formatHours(Math.abs(incomeSubtotal), settings)}
                variant="caption"
                textClassName="text-success"
                iconColor={themeColors.success}
                iconSize={10}
              />
            ) : (
              <Text variant="caption" className="text-success">
                {formatAmount(incomeSubtotal, settings, { showSign: false })}
              </Text>
            )}
          </View>
        ) : null}
        {netSubtotal === undefined && expenseSubtotal !== 0 ? (
          <View
            accessible={Boolean(subtotalLabel)}
            accessibilityLabel={
              subtotalLabel
                ? `${subtotalLabel} ${
                    isTimeMode
                      ? formatHours(Math.abs(expenseSubtotal), settings)
                      : formatAmount(expenseSubtotal, settings, { showSign: false })
                  }`
                : undefined
            }
            className="px-2 py-0.5 rounded-full bg-destructive/8"
          >
            {isTimeMode ? (
              <TimeValueInline
                value={formatHours(Math.abs(expenseSubtotal), settings)}
                variant="caption"
                textClassName="text-destructive"
                iconColor={themeColors.error}
                iconSize={10}
              />
            ) : (
              <Text variant="caption" className="text-destructive">
                {formatAmount(expenseSubtotal, settings, { showSign: false })}
              </Text>
            )}
          </View>
        ) : null}
      </View>
    </View>
  );
});

function dayKeyFromIso(isoDate: string) {
  return dayKeyFromIsoLocal(isoDate);
}

// Recycle pool key for a day cell, bucketed by transaction count so FlashList
// reuses a cell onto a similarly-sized day instead of swapping a 1-item cell
// for a 30-item one (which would mount/unmount dozens of rows in a single
// frame). Keeps the positional-key in-place update path cheap.
function dayItemType(count: number): string {
  if (count <= 1) return 'day-1';
  if (count <= 3) return 'day-3';
  if (count <= 6) return 'day-6';
  if (count <= 12) return 'day-12';
  return 'day-many';
}

export const ActivityTransactionList = memo(function ActivityTransactionListImpl({
  transactions: transactionsProp,
  displaySettings,
  subtotalCurrencyCode,
  subtotalAccountId,
  subtotalShareOf,
  subtotalLabel,
  subtotalNet,
  getDisplayValueForTransaction,
  getTrueHourlyRateForDate,
  reimbursementsCountAsExpense = true,
  onTransactionPress,
  onTransactionLongPress,
  onTransactionSplitBadgePress,
  selectedTransactionIds = NO_SELECTED_IDS,
  selectionMode = false,
  reorderActive = true,
  offscreen = false,
  onToggleDaySelection,
  isSelectable,
  emptyTitle,
  emptyMessage,
  listHeaderComponent,
  contentPaddingBottom = LIST_BOTTOM_PADDING,
  contentPaddingHorizontal: basePaddingHorizontal = 18,
  contentPaddingTop = 4,
  listKey,
  disableItemAnimations = false,
  disableScrollBounce = false,
  compactItems = false,
  disableVirtualization = false,
  groupByDate = true,
  scrollToTopRef,
  scrollToOffsetRef,
  scrollOffset,
  minContentHeight,
  scrollIndicatorInsets,
  scrollToDayRef,
  locale = I18n.locale ?? 'en',
  extendUnderBottomNav = false,
  fillLastSectionToViewport = false,
  highlightOnCreate = false,
}: ActivityTransactionListProps) {
  const flashListRef = useRef<FlashListRef<ActivityRow> | null>(null);
  const scrollViewRef = useRef<ScrollViewInstance | null>(null);
  // The same list, for Reanimated: a drag scrolls it from the UI thread.
  const listScrollRef = useAnimatedRef<any>();
  // Read on the UI thread, where the scroll happens. Only for a caller that
  // asked; the hook itself cannot be skipped.
  useScrollOffset(scrollOffset ? listScrollRef : null, scrollOffset);
  const { updateTransactionsBulk, settings: appSettings, instalmentPlans } = useApp();
  const bottomNavInset = useBottomNavContentInset();
  const reportBottomNavScroll = useBottomNavScrollReporter();
  const isTimeMode = displaySettings.displayMode === 'time';
  const themeColors = useThemeColors();
  const selectedTransactionIdSet = useMemo(
    () => new Set(selectedTransactionIds),
    [selectedTransactionIds],
  );

  // Selection mode on the visible page offers drag-to-reorder: the rows show a
  // grip, and a drag moves them within the list itself (see transactionReorder).
  const reorderRequested = reorderActive && selectionMode && onTransactionLongPress != null;
  const baseScrollOffsetRef = useRef(0);

  // A drop is shown here first and saved app-wide a moment later. Saving
  // re-renders every screen that reads transactions, which on a phone with a
  // real history takes hundreds of milliseconds, and until the saved order
  // renders the drag cannot finish: its lifted copy stays pinned over a list
  // that can still be scrolled underneath it, and the row cannot be picked up
  // again. Rendering just this list takes a frame or two. The local order
  // applies only while the list still has the transactions it was made from,
  // so it gives way on its own once the saved ones arrive.
  const [localDrop, setLocalDrop] = useState<{
    base: readonly TransactionWithRelations[];
    updates: ReorderUpdate[];
  } | null>(null);
  const unsavedDropRef = useRef<ReorderUpdate[]>([]);
  // Read at drop time. A dependency instead would hand the reorder context a
  // new drop handler on every transactions change, re-rendering every row.
  const transactionsPropRef = useRef(transactionsProp);
  transactionsPropRef.current = transactionsProp;
  const transactions = useMemo(
    () =>
      localDrop?.base === transactionsProp
        ? applyReorderUpdates(transactionsProp, localDrop.updates)
        : transactionsProp,
    [localDrop, transactionsProp],
  );
  const saveUnsavedDrop = useCallback(() => {
    const updates = unsavedDropRef.current;
    if (updates.length === 0) return;
    unsavedDropRef.current = [];
    updateTransactionsBulk(updates.map(({ id, ...input }) => ({ id, input })));
    setLocalDrop(null);
  }, [updateTransactionsBulk]);
  useEffect(() => {
    if (localDrop == null) return;
    // After the local order has committed, so it reaches the screen first.
    const timer = setTimeout(saveUnsavedDrop, 0);
    return () => clearTimeout(timer);
  }, [localDrop, saveUnsavedDrop]);
  // Never lose a drop to an unmount (leaving the screen mid-save).
  const saveUnsavedDropRef = useRef(saveUnsavedDrop);
  saveUnsavedDropRef.current = saveUnsavedDrop;
  useEffect(() => () => saveUnsavedDropRef.current(), []);

  // Row to briefly flash right after it's created. Every opted-in list hears
  // the request, but it's held as a pending ref (no render) until the row
  // actually arrives in THIS list's data — so the other mounted month pages
  // never re-render for it, and the flash window starts when the row is
  // actually visible instead of being eaten by a slow deferred create.
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const pendingHighlightRef = useRef<{ id: string; requestedAt: number } | null>(null);
  const highlightClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Payback rows (`buildPaybackRows`) are not stored transactions, so they
  // cannot be selected, dragged or bulk-edited: they step aside while the list
  // is selecting, as folded paybacks unfold then.
  // (Reordering only happens while selecting.)
  const listedTransactions = useMemo(() => {
    if (!selectionMode) return transactions;
    const steps = (transaction: TransactionWithRelations) =>
      isPaybackRow(transaction) || (isSelectable ? !isSelectable(transaction) : false);
    return transactions.some(steps)
      ? transactions.filter((transaction) => !steps(transaction))
      : transactions;
  }, [isSelectable, selectionMode, transactions]);
  // Reordering needs date order and day groups. A list that already has both
  // (the calendar's) keeps the same rows when selection starts, so the long
  // press re-renders its cells without rebuilding them.
  const orderedTransactions = useMemo(
    () =>
      reorderRequested ? sortTransactions(listedTransactions, 'date_desc') : listedTransactions,
    [listedTransactions, reorderRequested],
  );
  const groupRows = groupByDate || reorderRequested;
  const rows = useMemo<ActivityRow[]>(() => {
    if (!groupRows) {
      return listedTransactions.map((transaction) => ({
        kind: 'item',
        id: transaction.id,
        transaction,
      }));
    }

    // Input is date-sorted, so each day's transactions arrive contiguously;
    // grouping by key (rather than boundary detection) also tolerates stray
    // non-contiguous duplicates by merging them into the first occurrence.
    const dayRowsByKey = new Map<string, DayRow>();
    const nextRows: ActivityRow[] = [];

    orderedTransactions.forEach((transaction) => {
      const dayKey = dayKeyFromIso(transaction.date);
      let dayRow = dayRowsByKey.get(dayKey);
      if (!dayRow) {
        const { dateLabel, weekdayLabel } = formatDayHeaderParts(dayKey, locale);
        dayRow = {
          kind: 'day',
          id: `day-${dayKey}`,
          dayKey,
          dateLabel,
          weekdayLabel,
          incomeSubtotal: 0,
          expenseSubtotal: 0,
          netSubtotal: subtotalNet ? 0 : undefined,
          transactions: [],
        };
        dayRowsByKey.set(dayKey, dayRow);
        nextRows.push(dayRow);
      }
      if (subtotalNet) {
        dayRow.netSubtotal = (dayRow.netSubtotal ?? 0) + subtotalNet.of(transaction);
      }
      // Only the subtotal changes. The list still displays a transfer.
      const incomeHere =
        countsAsIncomeRow(transaction) &&
        (transaction.type !== 'transfer' ||
          subtotalAccountId == null ||
          transaction.toAccountId === subtotalAccountId);
      const countsHere =
        countsAsExpenseRow(transaction) &&
        (!isCountedTransfer(transaction) ||
          subtotalAccountId == null ||
          transaction.fromAccountId === subtotalAccountId);
      if (
        !subtotalNet &&
        (incomeHere || countsHere) &&
        countsTowardSpending(transaction, reimbursementsCountAsExpense)
      ) {
        const value =
          (isTimeMode
            ? getDisplayValueForTransaction(transaction)
            : subtotalCurrencyCode
              ? incomeHere && transaction.type === 'transfer'
                ? (transaction.toAmount ?? transaction.amount)
                : (transaction.accountAmount ?? transaction.amount)
              : (transaction.reportingAmount ?? transaction.amount)) *
          (subtotalShareOf ? subtotalShareOf(transaction) : 1);
        if (incomeHere) {
          dayRow.incomeSubtotal += value;
        } else {
          dayRow.expenseSubtotal += value;
        }
      }
      dayRow.transactions.push(transaction);
    });

    return nextRows;
  }, [
    getDisplayValueForTransaction,
    groupRows,
    isTimeMode,
    listedTransactions,
    locale,
    orderedTransactions,
    reimbursementsCountAsExpense,
    subtotalAccountId,
    subtotalCurrencyCode,
    subtotalShareOf,
    subtotalNet,
  ]);

  // Render-synced ref so long-lived imperative handlers (scroll-to-day, the
  // highlight subscription) always read the latest rows without re-creating
  // themselves on every data change.
  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  // The list as the drag sees it: every day header and row, in order.
  const reorderItems = useMemo<ReorderRow[]>(() => {
    if (!reorderRequested) return [];
    return rows.flatMap((row): ReorderRow[] =>
      row.kind === 'day'
        ? [
            { kind: 'day', id: row.id, dayKey: row.dayKey },
            ...row.transactions.map((transaction) => ({
              kind: 'transaction' as const,
              id: transaction.id,
              transaction,
            })),
          ]
        : [],
    );
  }, [reorderRequested, rows]);
  // Read at drop time, so the drop handler stays the same across writes.
  const transferFees = useTransferFeeIndex();
  const transferFeesRef = useRef(transferFees);
  transferFeesRef.current = transferFees;
  const handleReorderDrop = useCallback(
    (reordered: ReorderRow[], movedId: string) => {
      // Dropped where its day and neighbours already put it: nothing to save.
      // A transfer's fee comes along, right under it.
      const updates = reorderUpdatesKeepingFee(
        reordered,
        movedId,
        (transferId) => transferFeesRef.current.byTransferId.get(transferId)?.feeId,
      );
      if (updates.length === 0) return false;
      // A save still queued from the drop before goes first, so saves land in
      // the order they were made.
      saveUnsavedDrop();
      unsavedDropRef.current = updates;
      setLocalDrop({ base: transactionsPropRef.current, updates });
      return true;
    },
    [saveUnsavedDrop],
  );
  const reorder = useTransactionReorder({
    enabled: reorderRequested,
    items: reorderItems,
    scrollRef: listScrollRef,
    onDrop: handleReorderDrop,
  });
  const { reportScrollOffset, version: reorderVersion, remountKey } = reorder;
  useEffect(() => {
    if (reorderRequested) reportScrollOffset(baseScrollOffsetRef.current);
  }, [reorderRequested, reportScrollOffset]);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      baseScrollOffsetRef.current = event.nativeEvent.contentOffset.y;
      reportScrollOffset(baseScrollOffsetRef.current);
      if (extendUnderBottomNav) reportBottomNavScroll(event);
    },
    [extendUnderBottomNav, reportBottomNavScroll, reportScrollOffset],
  );
  // The throttle also paces the UI-thread offset (`scrollOffset`): iOS sends
  // scroll events every frame only at 16 ms or less, so a header driven by it
  // (the album page's cover and tabs) would move every other frame at 32 and
  // judder against the rows, which move every frame.
  const navScrollProps = {
    onScroll: handleScroll,
    scrollEventThrottle: scrollOffset ? 16 : 32,
  } as const;

  // Promote a pending highlight to state once its row exists in the current
  // rows; the clear timer starts here, when the flash can actually be seen.
  const promotePendingHighlight = useCallback(() => {
    const pending = pendingHighlightRef.current;
    if (!pending) return;
    if (Date.now() - pending.requestedAt > HIGHLIGHT_PENDING_TTL_MS) {
      pendingHighlightRef.current = null;
      return;
    }
    const present = rowsRef.current.some((row) =>
      row.kind === 'day'
        ? row.transactions.some((tx) => tx.id === pending.id)
        : row.kind === 'item' && row.id === pending.id,
    );
    if (!present) return;
    pendingHighlightRef.current = null;
    setHighlightedId(pending.id);
    if (highlightClearTimerRef.current) clearTimeout(highlightClearTimerRef.current);
    highlightClearTimerRef.current = setTimeout(() => {
      highlightClearTimerRef.current = null;
      setHighlightedId(null);
    }, HIGHLIGHT_CLEAR_MS);
  }, []);

  useEffect(() => {
    if (!highlightOnCreate) return;
    const unsubscribe = subscribeHighlightTransaction((id) => {
      pendingHighlightRef.current = { id, requestedAt: Date.now() };
      // The row is usually not in state yet (the request fires in the same task
      // as the optimistic insert), but check anyway in case it already landed.
      promotePendingHighlight();
    });
    return () => {
      unsubscribe();
      if (highlightClearTimerRef.current) {
        clearTimeout(highlightClearTimerRef.current);
        highlightClearTimerRef.current = null;
      }
    };
  }, [highlightOnCreate, promotePendingHighlight]);

  // The created row arrives via a data update — re-check on every rows change,
  // but only where a highlight can actually be pending (opted-in surfaces).
  useEffect(() => {
    if (!highlightOnCreate) return;
    promotePendingHighlight();
  }, [rows, highlightOnCreate, promotePendingHighlight]);

  // Day subtotals in a single-account view use that account's symbol; otherwise
  // the reporting-currency symbol from displaySettings.
  const subtotalSettings = useMemo<TransactionDisplaySettings>(
    () =>
      subtotalCurrencyCode
        ? { ...displaySettings, currencySymbol: currencySymbolForCode(subtotalCurrencyCode) }
        : displaySettings,
    [displaySettings, subtotalCurrencyCode],
  );

  // The spacer is sized to `viewport - oldestDayCellHeight` (clamped to at least
  // the base bottom padding) so the oldest day's header can land exactly at the
  // top of the viewport. Heights of ALL day cells are measured into a ref map;
  // when the trailing day changes (delete/filter) we adopt its already-known
  // height instead of waiting for an onLayout that a stable cell won't re-fire.
  const spacerEnabled = fillLastSectionToViewport && groupByDate;
  const hasTrailingSpacer = spacerEnabled && rows.length > 0;
  const [listViewportHeight, setListViewportHeight] = useState(0);
  // On a tablet the rows keep to a readable column in the middle of a wide
  // list instead of stretching edge to edge. The first frame assumes the list
  // spans the content frame, as it does on Home, so it does not jump.
  const { isTablet, panes } = useDeviceLayout();
  const { width: frameWidth } = useContentFrame();
  const [listWidth, setListWidth] = useState(frameWidth);
  const contentPaddingHorizontal =
    isTablet && !panes
      ? readableColumnPadding(listWidth, basePaddingHorizontal)
      : basePaddingHorizontal;
  const handleListLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      // Phones never use the width: no extra render at mount.
      if (isTablet) setListWidth(width);
      if (spacerEnabled) setListViewportHeight(height);
    },
    [isTablet, spacerEnabled],
  );

  const lastDayKey = useMemo(() => {
    if (!hasTrailingSpacer) return null;
    for (let i = rows.length - 1; i >= 0; i -= 1) {
      const row = rows[i];
      if (row.kind === 'day') return row.dayKey;
    }
    return null;
  }, [hasTrailingSpacer, rows]);
  const lastDayKeyRef = useRef(lastDayKey);
  lastDayKeyRef.current = lastDayKey;

  const dayHeightsRef = useRef(new Map<string, number>());
  const [lastDayHeight, setLastDayHeight] = useState(0);
  const syncLastDayHeight = useCallback(() => {
    const key = lastDayKeyRef.current;
    const next = key ? (dayHeightsRef.current.get(key) ?? 0) : 0;
    setLastDayHeight((prev) => (prev === next ? prev : next));
  }, []);

  const measureDayCell = useCallback(
    (dayKey: string, height: number) => {
      // Round to whole pixels so sub-pixel layout jitter doesn't churn state
      // (and the spacer) frame after frame.
      const rounded = Math.round(height);
      if (dayHeightsRef.current.get(dayKey) === rounded) return;
      dayHeightsRef.current.set(dayKey, rounded);
      // Only the trailing day drives the spacer; other days' heights are cached
      // so they're ready the instant they become the trailing day.
      if (dayKey === lastDayKeyRef.current) syncLastDayHeight();
    },
    [syncLastDayHeight],
  );

  // The trailing day (or the row set) changed: adopt the new trailing day's
  // cached height and prune heights for days no longer present so the map stays
  // bounded to the current month.
  useEffect(() => {
    if (!spacerEnabled) return;
    const present = new Set<string>();
    for (const row of rows) {
      if (row.kind === 'day') present.add(row.dayKey);
    }
    const heights = dayHeightsRef.current;
    for (const key of heights.keys()) {
      if (!present.has(key)) heights.delete(key);
    }
    syncLastDayHeight();
  }, [rows, spacerEnabled, syncLastDayHeight]);

  const baseBottomPadding = contentPaddingBottom + (extendUnderBottomNav ? bottomNavInset : 0);
  // Until the oldest cell measures, lastDayHeight is 0 and the spacer spans a
  // full viewport (generous); it settles to the exact size once measured.
  const trailingSpacerHeight = hasTrailingSpacer
    ? Math.max(baseBottomPadding, listViewportHeight - lastDayHeight)
    : 0;

  // The spacer's height rides in its own row object so a height change repaints
  // ONLY the spacer (a data diff on one item), leaving renderRow's identity —
  // and thus every other cell — untouched.
  const data = useMemo<ActivityRow[]>(() => {
    if (!hasTrailingSpacer) return rows;
    return [...rows, { kind: 'spacer', id: 'trailing-spacer', height: trailingSpacerHeight }];
  }, [hasTrailingSpacer, rows, trailingSpacerHeight]);

  // What a short list adds at its foot to reach `minContentHeight`, worked
  // out from the content's own height (less what was already added).
  const [fillPadding, setFillPadding] = useState(0);
  const fillPaddingRef = useRef(0);
  fillPaddingRef.current = fillPadding;
  const { handleContentSizeChange: reportReorderContentSize } = reorder;
  const handleContentSizeChange = useCallback(
    (width: number, height: number) => {
      reportReorderContentSize(width, height);
      if (minContentHeight == null) return;
      const next = Math.max(0, Math.ceil(minContentHeight - (height - fillPaddingRef.current)));
      setFillPadding((prev) => (Math.abs(prev - next) < 1 ? prev : next));
    },
    [minContentHeight, reportReorderContentSize],
  );

  const contentContainerStyle = useMemo(
    () => ({
      // The spacer row already carries at least the base bottom padding; adding
      // container padding on top would push scrollToIndex targets beyond
      // FlashList's clamped max offset (it ignores container padding).
      paddingBottom: (hasTrailingSpacer ? 0 : baseBottomPadding) + fillPadding,
      paddingHorizontal: contentPaddingHorizontal,
      paddingTop: contentPaddingTop,
    }),
    [
      baseBottomPadding,
      contentPaddingHorizontal,
      contentPaddingTop,
      fillPadding,
      hasTrailingSpacer,
    ],
  );

  // Paybacks are tinted, and fold per bill and day (see PaybackGroupRow).
  const paybackIndex = usePaybackIndex();

  // Entries a recurring rule made get a lavender card while Recurring settings
  // says so. Worked out here, once per list, so the rows read no context.
  const highlightRecurring = appSettings.highlightRecurringTransactions;
  const planRuleIds = useMemo(
    () => new Set(instalmentPlans.map((plan) => plan.rule.id)),
    [instalmentPlans],
  );
  const isRecurringRow = useCallback(
    (transaction: TransactionWithRelations) =>
      highlightRecurring && isRecurringRunTransaction(transaction, planRuleIds),
    [highlightRecurring, planRuleIds],
  );

  // A payback row has no transaction of its own to open, so it opens its
  // bill's page in Settle Up, which lists the payment and can undo it. Read
  // from context, not useNavigation, so a list outside a navigator still renders.
  const navigation = useContext(NavigationContext) as
    | NativeStackNavigationProp<RootStackParamList>
    | undefined;
  const handleTransactionPress = useMemo(() => {
    if (!onTransactionPress) return undefined;
    return (transaction: TransactionWithRelations) => {
      if (!isPaybackRow(transaction)) {
        onTransactionPress(transaction);
        return;
      }
      const billId = paybackIndex.get(transaction.id)?.billId;
      if (billId) navigation?.navigate('SettleUpTransaction', { transactionId: billId });
    };
  }, [navigation, onTransactionPress, paybackIndex]);

  const keyExtractor = useCallback((item: ActivityRow) => item.id, []);
  const getItemType = useCallback(
    (item: ActivityRow) =>
      item.kind === 'day' ? dayItemType(item.transactions.length) : item.kind,
    [],
  );

  const selectablePaybackGroupLongPress = useCallback(
    (paybacks: TransactionWithRelations[]) => {
      const selectable = paybacks.filter((tx) => !isPaybackRow(tx));
      if (selectable.length === 0) return undefined;
      if (onToggleDaySelection) return () => onToggleDaySelection(selectable.map((tx) => tx.id));
      if (onTransactionLongPress) return () => onTransactionLongPress(selectable[0]!);
      return undefined;
    },
    [onToggleDaySelection, onTransactionLongPress],
  );

  const renderRow = useCallback(
    (item: ActivityRow) => {
      if (item.kind === 'spacer') {
        return <View style={{ height: item.height }} />;
      }
      if (item.kind === 'day') {
        const allSelected =
          item.transactions.length > 0 &&
          item.transactions.every((tx) => selectedTransactionIdSet.has(tx.id));
        return (
          <View
            // Attached to every day cell (the handler caches all heights, only
            // the trailing day drives the spacer) so a cell recycled INTO the
            // trailing slot still reports its height.
            onLayout={
              spacerEnabled
                ? (event) => measureDayCell(item.dayKey, event.nativeEvent.layout.height)
                : undefined
            }
          >
            {/* Keyed like the rows below: a saved drop mounts what it moved
                afresh (see transactionReorder). */}
            <ReorderShiftView key={remountKey(item.id)} id={item.id}>
              <DayHeaderRow
                dateLabel={item.dateLabel}
                weekdayLabel={item.weekdayLabel}
                incomeSubtotal={item.incomeSubtotal}
                expenseSubtotal={item.expenseSubtotal}
                subtotalLabel={subtotalLabel}
                netSubtotal={item.netSubtotal}
                subtotalNet={subtotalNet}
                isTimeMode={isTimeMode}
                settings={subtotalSettings}
                selectionMode={selectionMode}
                allSelected={allSelected}
                transactions={item.transactions}
                onToggleSelectAll={onToggleDaySelection}
              />
            </ReorderShiftView>
            {/* A bill's paybacks on this day fold into one row, except while
                selecting or reordering, where every row must be reachable. */}
            {(selectionMode || reorderRequested
              ? item.transactions.map(
                  (transaction): PaybackDayEntry<TransactionWithRelations> => ({
                    kind: 'row',
                    transaction,
                  }),
                )
              : foldPaybackRows(item.transactions, paybackIndex)
            ).map((entry, entryIndex) => {
              const renderTx = (tx: TransactionWithRelations, key: string) => (
                <TransactionItem
                  key={`${key}:${remountKey(tx.id)}`}
                  transaction={tx}
                  onPressTransaction={handleTransactionPress}
                  onLongPressTransaction={
                    // A payback row is not stored, so it cannot be selected: no long
                    // press at all (not even the haptic).
                    isPaybackRow(tx) ? undefined : onTransactionLongPress
                  }
                  onPressSplitBadge={onTransactionSplitBadgePress}
                  selected={selectedTransactionIdSet.has(tx.id)}
                  selectionMode={selectionMode}
                  reorderHandle={reorderRequested}
                  highlighted={highlightedId === tx.id}
                  payback={paybackIndex.has(tx.id)}
                  recurring={isRecurringRow(tx)}
                  disableAnimations={disableItemAnimations}
                  compact={compactItems}
                  showDateInSubtitle={false}
                  settings={displaySettings}
                  getTrueHourlyRateForDate={getTrueHourlyRateForDate}
                />
              );
              if (entry.kind === 'row') {
                // Positional keys keep recycled cells cheap (a reused cell
                // updates row props in place instead of remounting each row);
                // stable ids are only needed when exit/layout animations run.
                return renderTx(
                  entry.transaction,
                  String(disableItemAnimations ? entryIndex : entry.transaction.id),
                );
              }
              if (entry.kind === 'settlement') {
                return (
                  <PaybackSettlementRow
                    key={`settlement:${item.dayKey}:${entry.groupKey}`}
                    personName={entry.personName}
                    personKey={entry.personKey}
                    albumGroupId={entry.albumGroupId}
                    albumName={entry.albumName}
                    billCount={entry.billCount}
                    transactions={entry.transactions}
                    paybackIndex={paybackIndex}
                    forceOpen={
                      highlightedId != null &&
                      entry.transactions.some((tx) => tx.id === highlightedId)
                    }
                    onPressTransaction={handleTransactionPress}
                    onLongPressTransaction={onTransactionLongPress}
                    onLongPress={selectablePaybackGroupLongPress(entry.transactions)}
                    onOpenAlbum={
                      entry.albumGroupId && navigation
                        ? () => navigation.navigate('AlbumDetail', { albumId: entry.albumGroupId! })
                        : undefined
                    }
                    compact={compactItems}
                    settings={displaySettings}
                  />
                );
              }
              return (
                <PaybackGroupRow
                  key={`paybacks:${item.dayKey}:${entry.billId}`}
                  billTitle={entry.billTitle}
                  personNames={entry.personNames}
                  transactions={entry.transactions}
                  forceOpen={
                    highlightedId != null &&
                    entry.transactions.some((tx) => tx.id === highlightedId)
                  }
                  // Long press selects the bill's paybacks, which unfolds them.
                  // Payback rows cannot be selected, so a group of only those
                  // has no long press.
                  onLongPress={selectablePaybackGroupLongPress(entry.transactions)}
                  compact={compactItems}
                  settings={displaySettings}
                >
                  {entry.transactions.map((tx) => renderTx(tx, tx.id))}
                </PaybackGroupRow>
              );
            })}
          </View>
        );
      }
      return (
        <TransactionItem
          key={remountKey(item.transaction.id)}
          transaction={item.transaction}
          payback={paybackIndex.has(item.transaction.id)}
          recurring={isRecurringRow(item.transaction)}
          onPressTransaction={handleTransactionPress}
          onLongPressTransaction={
            isPaybackRow(item.transaction) ? undefined : onTransactionLongPress
          }
          onPressSplitBadge={onTransactionSplitBadgePress}
          selected={selectedTransactionIdSet.has(item.transaction.id)}
          selectionMode={selectionMode}
          reorderHandle={reorderRequested}
          highlighted={highlightedId === item.transaction.id}
          disableAnimations={disableItemAnimations}
          compact={compactItems}
          showDateInSubtitle
          settings={displaySettings}
          getTrueHourlyRateForDate={getTrueHourlyRateForDate}
        />
      );
    },
    [
      compactItems,
      disableItemAnimations,
      displaySettings,
      getTrueHourlyRateForDate,
      highlightedId,
      isTimeMode,
      measureDayCell,
      navigation,
      onTransactionLongPress,
      handleTransactionPress,
      isRecurringRow,
      onToggleDaySelection,
      paybackIndex,
      onTransactionSplitBadgePress,
      remountKey,
      reorderRequested,
      selectablePaybackGroupLongPress,
      selectedTransactionIdSet,
      selectionMode,
      spacerEnabled,
      subtotalLabel,
      subtotalNet,
      subtotalSettings,
    ],
  );
  const renderListItem = useCallback(
    ({ item }: { item: ActivityRow }) => renderRow(item),
    [renderRow],
  );
  const listHeader = useMemo(
    () => (listHeaderComponent ? <>{listHeaderComponent}</> : null),
    [listHeaderComponent],
  );
  const listEmpty = useMemo(
    () => (
      <EmptyState
        title={emptyTitle}
        message={emptyMessage}
        mascotMood="curious"
        animateIn={!disableItemAnimations}
      />
    ),
    [disableItemAnimations, emptyMessage, emptyTitle],
  );

  useEffect(() => {
    if (!scrollToTopRef) return;
    scrollToTopRef.current = () => {
      if (disableVirtualization) {
        scrollViewRef.current?.scrollTo({ y: 0, animated: false });
      } else {
        flashListRef.current?.scrollToOffset({ offset: 0, animated: false });
      }
    };
    return () => {
      scrollToTopRef.current = null;
    };
  }, [disableVirtualization, scrollToTopRef]);

  useEffect(() => {
    if (!scrollToOffsetRef) return;
    scrollToOffsetRef.current = (offset: number) => {
      if (disableVirtualization) {
        scrollViewRef.current?.scrollTo({ y: offset, animated: false });
      } else {
        flashListRef.current?.scrollToOffset({ offset, animated: false });
      }
    };
    return () => {
      scrollToOffsetRef.current = null;
    };
  }, [disableVirtualization, scrollToOffsetRef]);

  // Scroll a day's cell to the top of the viewport. FlashList v2's scrollToIndex
  // converges on the target itself (it re-reads the layout as cells render and
  // restarts if the target moves), and the trailing spacer is a real row so its
  // clamped max offset is correct for every day. The request is remembered so
  // that if the spacer settles a frame or two later (viewport / oldest-cell
  // measured after the scroll), the effect below re-issues it — no retry timers.
  const lastScrollRequestRef = useRef<{ dayKey: string; at: number } | null>(null);
  const scrollToDay = useCallback((dayKey: string) => {
    lastScrollRequestRef.current = { dayKey, at: Date.now() };
    const index = rowsRef.current.findIndex((row) => row.id === `day-${dayKey}`);
    if (index < 0) {
      // The day has no transactions in this month — fall back to the top.
      flashListRef.current?.scrollToOffset({ offset: 0, animated: false });
      return;
    }
    void flashListRef.current?.scrollToIndex({ index, animated: true, viewOffset: 0 });
  }, []);

  useEffect(() => {
    if (!scrollToDayRef) return;
    scrollToDayRef.current = scrollToDay;
    return () => {
      scrollToDayRef.current = null;
    };
  }, [scrollToDay, scrollToDayRef]);

  // Re-issue the last scroll-to-day (instantly) when the trailing spacer settles
  // shortly after the request, so a near-bottom day requested before the
  // viewport/oldest cell were measured still lands its header at the top.
  useEffect(() => {
    const request = lastScrollRequestRef.current;
    if (!request || Date.now() - request.at > SCROLL_SETTLE_WINDOW_MS) return;
    const index = rowsRef.current.findIndex((row) => row.id === `day-${request.dayKey}`);
    if (index < 0) return;
    void flashListRef.current?.scrollToIndex({ index, animated: false, viewOffset: 0 });
  }, [trailingSpacerHeight]);

  // Bundle the row-state inputs FlashList must re-render on (selection, the
  // post-create highlight, a saved drop) so a change actually repaints the rows.
  const listExtraData = useMemo(
    () => ({ selectedTransactionIds, highlightedId, reorderVersion }),
    [selectedTransactionIds, highlightedId, reorderVersion],
  );

  const setFlashListRef = useCallback(
    (node: FlashListRef<ActivityRow> | null) => {
      flashListRef.current = node;
      listScrollRef(node);
    },
    [listScrollRef],
  );
  const setScrollViewRef = useCallback(
    (node: ScrollViewInstance | null) => {
      scrollViewRef.current = node;
      listScrollRef(node);
    },
    [listScrollRef],
  );

  // The lifted row. Drawn outside the reorder provider, so it is a plain copy
  // of the row rather than one that hides itself as the dragged row does.
  const renderGhostRow = useCallback(
    (id: string) => {
      const transaction = rowsRef.current
        .flatMap((row) => (row.kind === 'day' ? row.transactions : []))
        .find((candidate) => candidate.id === id);
      if (!transaction) return null;
      return (
        <>
          {/* A selected row's tint is translucent; lifted over other rows it
              needs the page behind it that it has in the list. */}
          <View
            style={[
              styles.ghostBacking,
              compactItems ? styles.ghostBackingCompact : null,
              { backgroundColor: themeColors.background },
            ]}
          />
          <TransactionItem
            transaction={transaction}
            selected={selectedTransactionIdSet.has(id)}
            selectionMode
            reorderHandle
            disableAnimations
            compact={compactItems}
            showDateInSubtitle={false}
            settings={displaySettings}
            getTrueHourlyRateForDate={getTrueHourlyRateForDate}
          />
        </>
      );
    },
    [
      compactItems,
      displaySettings,
      getTrueHourlyRateForDate,
      selectedTransactionIdSet,
      themeColors.background,
    ],
  );
  const ghostStyle = useMemo(
    () => [
      styles.ghost,
      { left: contentPaddingHorizontal, right: contentPaddingHorizontal },
      reorder.ghostStyle,
    ],
    [contentPaddingHorizontal, reorder.ghostStyle],
  );

  const baseList = disableVirtualization ? (
    <ScrollView
      ref={setScrollViewRef}
      bounces={!disableScrollBounce}
      overScrollMode={disableScrollBounce ? 'never' : 'auto'}
      nestedScrollEnabled
      keyboardShouldPersistTaps="always"
      contentContainerStyle={contentContainerStyle}
      onLayout={handleListLayout}
      onContentSizeChange={handleContentSizeChange}
      scrollIndicatorInsets={scrollIndicatorInsets}
      {...navScrollProps}
    >
      {listHeader}
      {data.length === 0
        ? listEmpty
        : data.map((item) => <React.Fragment key={item.id}>{renderRow(item)}</React.Fragment>)}
    </ScrollView>
  ) : (
    <FlashList
      ref={setFlashListRef}
      key={listKey}
      data={data}
      extraData={listExtraData}
      keyExtractor={keyExtractor}
      getItemType={getItemType}
      // FlashList can mount a whole day of transactions per item. Measure one
      // day at a time on the neighbouring pages and leave the scroll buffer
      // for the page the user can actually scroll.
      drawDistance={offscreen ? 0 : 420}
      overrideProps={offscreen ? OFFSCREEN_LIST_PROPS : undefined}
      maintainVisibleContentPosition={MAINTAIN_VISIBLE_CONTENT_DISABLED}
      removeClippedSubviews
      bounces={!disableScrollBounce}
      overScrollMode={disableScrollBounce ? 'never' : 'auto'}
      nestedScrollEnabled
      keyboardShouldPersistTaps="always"
      contentContainerStyle={contentContainerStyle}
      onLayout={handleListLayout}
      onContentSizeChange={handleContentSizeChange}
      scrollIndicatorInsets={scrollIndicatorInsets}
      renderItem={renderListItem}
      ListHeaderComponent={listHeader}
      ListEmptyComponent={listEmpty}
      {...navScrollProps}
    />
  );

  return (
    <GestureDetector gesture={reorder.trackingGesture}>
      <View ref={reorder.rootRef} style={styles.root} collapsable={false}>
        {/* Only lists with selection can reorder. The value stays put across
            pager pages (only the active one enables dragging), so swiping a
            month never re-renders rows through it. */}
        <TransactionReorderProvider
          value={onTransactionLongPress != null ? reorder.contextValue : null}
        >
          {baseList}
        </TransactionReorderProvider>
        <ReorderGhost
          store={reorder.draggedStore}
          version={reorder.version}
          style={ghostStyle}
          onLayout={reorder.handleGhostLayout}
          renderRow={renderGhostRow}
        />
      </View>
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  // A ScrollView's own flex defaults, so wrapping the list changes no layout.
  root: { flexGrow: 1, flexShrink: 1 },
  ghost: {
    position: 'absolute',
    top: 0,
    shadowColor: '#000',
    shadowOpacity: GHOST_SHADOW_OPACITY,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  // Behind the card only, not the row's bottom margin (mb-1.5, compact mb-1).
  ghostBacking: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 6, borderRadius: 22 },
  ghostBackingCompact: { bottom: 4, borderRadius: 18 },
});
