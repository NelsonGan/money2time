import { FlashList } from '@shopify/flash-list';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { ActivityIndicator, Alert, Platform, Pressable, View } from 'react-native';

import { EmptyState } from '~/components/feedback/EmptyState';
import { ClayIcon, Text } from '~/components/ui';
import {
  SettingsHeader,
  SettingsPageLayout,
  useSettingsBottomNavInset,
} from '~/components/ui/settings';
import { useApp, useTransactions } from '~/context/AppContext';
import { AlbumDateRangeFields } from '~/features/albums/components/AlbumDateRangeFields';
import { ActivitySearchRow } from '~/features/transactions/components/ActivitySearchRow';
import { ReceiptViewerModal } from '~/features/transactions/components/editor';
import { removeReceiptAt, replaceReceiptAt } from '~/features/transactions/lib/receiptDraft';
import { useThemeColors } from '~/hooks/useThemeColors';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { exportReceiptsZip, ReceiptExportError } from '~/services/receiptExportService';
import { pickAndSaveReceiptImage, type ReceiptSource } from '~/services/receiptPicker';
import { deleteReceiptImage, getReceiptUri, saveReceiptImage } from '~/services/userAssets';
import type { TransactionWithRelations } from '~/types';
import { choiceAlertButtons } from '~/utils/choiceAlert';
import { financialMonthKeyForIso, monthCycleOf } from '~/utils/financialMonth';
import {
  dayKeyFromIsoLocal,
  formatAmount,
  formatHours,
  formatMonthYearLabel,
  parseMonthKey,
} from '~/utils/formatters';
import { allReceipts, splitReceipts } from '~/utils/receiptList';
import { transactionSearchText } from '~/utils/transactions';

import { ReceiptCard } from '../components/ReceiptCard';

interface ReceiptsScreenProps {
  /** Omitted when the page sits in the bottom bar, which hides the back button. */
  onBack?: () => void;
  onOpenEditTransaction: (transaction: TransactionWithRelations) => void;
  onOpenSettings: () => void;
}

const PAGE_SIZE = 20;

interface ReceiptTile {
  transaction: TransactionWithRelations;
  /** The first receipt, resolved once here (off the recycle path) so the card renders no sync FS stat. */
  receiptFileUri: string | null;
  /** How many receipts the entry keeps (the card shows the first). */
  receiptCount: number;
}

type ReceiptRow =
  | { kind: 'header'; id: string; monthLabel: string }
  // Up to `tilesPerRow` tiles side by side; headers span the full width.
  | { kind: 'row'; id: string; tiles: ReceiptTile[] };

/** Receipts per row: two on a phone, four across a wide iPad page. */
const TILES_PER_ROW = 2;
const WIDE_TILES_PER_ROW = 4;

export function ReceiptsScreen({
  onBack,
  onOpenEditTransaction,
  onOpenSettings,
}: ReceiptsScreenProps) {
  const { settings, getDisplayValueForTransaction, updateTransaction } = useApp();
  const monthCycle = monthCycleOf(settings);
  const { transactions } = useTransactions();
  const themeColors = useThemeColors();
  const bottomNavInset = useSettingsBottomNavInset();
  const locale = I18n.locale ?? 'en';
  const wideColumns = useWideTabColumns();
  const tilesPerRow = wideColumns.columns > 1 ? WIDE_TILES_PER_ROW : TILES_PER_ROW;

  const searchInputRef = useRef<TextInputInstance | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [viewerTxId, setViewerTxId] = useState<string | null>(null);
  // Which of the open entry's receipts the viewer shows.
  const [viewerIndex, setViewerIndex] = useState(0);

  // The receipt viewer reads the live transaction from the reactive list so its
  // image updates after a Replace and it closes itself after a Remove.
  const viewerTx = useMemo(
    () => (viewerTxId ? (transactions.find((tx) => tx.id === viewerTxId) ?? null) : null),
    [transactions, viewerTxId],
  );
  const viewerReceipts = useMemo(
    () => (viewerTx ? allReceipts(viewerTx.receiptUri, viewerTx.extraReceiptUris) : []),
    [viewerTx],
  );
  // Kept in range when a receipt is removed from under it.
  const shownIndex = Math.min(viewerIndex, Math.max(0, viewerReceipts.length - 1));
  const viewerFileUri = useMemo(
    () => getReceiptUri(viewerReceipts[shownIndex] ?? null),
    [viewerReceipts, shownIndex],
  );

  const openReceiptViewer = useCallback((tx: TransactionWithRelations) => {
    setViewerIndex(0);
    setViewerTxId(tx.id);
  }, []);

  // Swap the shown receipt for a picked one on the already-persisted
  // transaction, then delete the old file. Eager (no draft/commit machinery:
  // the row is already saved).
  const pickReceiptFrom = useCallback(
    async (source: ReceiptSource, tx: TransactionWithRelations, index: number) => {
      const result = await pickAndSaveReceiptImage(source);
      if (result.status !== 'saved') return;
      const next = result.path;
      const list = allReceipts(tx.receiptUri, tx.extraReceiptUris);
      const previous = list[index] ?? null;
      updateTransaction(tx.id, splitReceipts(replaceReceiptAt(list, index, next)));
      if (previous && previous !== next) deleteReceiptImage(previous);
    },
    [updateTransaction],
  );

  const handleReplaceReceipt = useCallback(() => {
    const tx = viewerTx;
    if (!tx) return;
    const index = shownIndex;
    void triggerHaptic('selection');
    Alert.alert(
      I18n.t('transactions.editor.receipt.label'),
      undefined,
      choiceAlertButtons(
        Platform.OS,
        [
          {
            text: I18n.t('transactions.editor.receipt.take_photo'),
            onPress: () => void pickReceiptFrom('camera', tx, index),
          },
          {
            text: I18n.t('transactions.editor.receipt.choose_from_library'),
            onPress: () => void pickReceiptFrom('library', tx, index),
          },
          {
            text: I18n.t('transactions.editor.receipt.choose_file'),
            onPress: () => void pickReceiptFrom('file', tx, index),
          },
        ],
        { text: I18n.t('common.cancel'), style: 'cancel' },
      ),
      { cancelable: true },
    );
  }, [pickReceiptFrom, shownIndex, viewerTx]);

  const handleRemoveReceipt = useCallback(() => {
    const tx = viewerTx;
    if (!tx) return;
    const index = shownIndex;
    void triggerHaptic('warning');
    Alert.alert(
      I18n.t('transactions.editor.receipt.remove_title'),
      I18n.t('transactions.editor.receipt.remove_message'),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('transactions.editor.receipt.remove'),
          style: 'destructive',
          onPress: () => {
            const list = allReceipts(tx.receiptUri, tx.extraReceiptUris);
            const previous = list[index] ?? null;
            const next = removeReceiptAt(list, index);
            updateTransaction(tx.id, splitReceipts(next));
            if (previous) deleteReceiptImage(previous);
            // The entry's other receipts stay open; the last one closes it.
            if (next.length === 0) setViewerTxId(null);
            else setViewerIndex(Math.min(index, next.length - 1));
          },
        },
      ],
    );
  }, [shownIndex, updateTransaction, viewerTx]);

  const handleCropReceipt = useCallback(
    (croppedFileUri: string) => {
      const tx = viewerTx;
      if (!tx) return;
      const list = allReceipts(tx.receiptUri, tx.extraReceiptUris);
      const previous = list[shownIndex];
      if (!previous) return;
      const next = saveReceiptImage(croppedFileUri);
      updateTransaction(tx.id, splitReceipts(replaceReceiptAt(list, shownIndex, next)));
      deleteReceiptImage(previous);
    },
    [shownIndex, updateTransaction, viewerTx],
  );

  // Debounce the search term so filtering doesn't run on every keystroke.
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed.length === 0) {
      setSearch('');
      return;
    }
    const handle = setTimeout(() => setSearch(trimmed), 180);
    return () => clearTimeout(handle);
  }, [searchInput]);

  // Every transaction with a receipt, filtered by search + date range, newest first.
  // Search matches the note, the details and the category name, so a card shown under its
  // category title (when the note is empty) is still findable by that title.
  const filteredReceipts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = transactions.filter((tx) => {
      if (allReceipts(tx.receiptUri, tx.extraReceiptUris).length === 0) return false;
      if (query) {
        const haystack = `${transactionSearchText(tx)}\n${(tx.categoryName ?? '').toLowerCase()}`;
        if (!haystack.includes(query)) return false;
      }
      if (startDate || endDate) {
        const dayKey = dayKeyFromIsoLocal(tx.date);
        if (startDate && dayKey < startDate) return false;
        if (endDate && dayKey > endDate) return false;
      }
      return true;
    });
    result.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    return result;
  }, [transactions, search, startDate, endDate]);

  // Restart paging from the top whenever the active filters change.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, startDate, endDate]);

  const hasMore = visibleCount < filteredReceipts.length;

  // Windowed slice → month-grouped rows: a full-width header per month change,
  // then rows of up to `tilesPerRow` tiles each.
  const rows = useMemo(() => {
    const visible = filteredReceipts.slice(0, visibleCount);
    const built: ReceiptRow[] = [];
    let currentMonthKey: string | null = null;
    let pending: ReceiptTile[] = [];
    let rowSeq = 0;
    const flushRow = () => {
      if (pending.length === 0) return;
      built.push({ kind: 'row', id: `row-${currentMonthKey}-${rowSeq}`, tiles: pending });
      rowSeq += 1;
      pending = [];
    };
    for (const transaction of visible) {
      const monthKey = financialMonthKeyForIso(transaction.date, monthCycle);
      if (monthKey !== currentMonthKey) {
        flushRow();
        currentMonthKey = monthKey;
        rowSeq = 0;
        const monthDate = parseMonthKey(monthKey);
        built.push({
          kind: 'header',
          id: `header-${monthKey}`,
          monthLabel: monthDate ? formatMonthYearLabel(monthDate, locale) : monthKey,
        });
      }
      const receipts = allReceipts(transaction.receiptUri, transaction.extraReceiptUris);
      pending.push({
        transaction,
        receiptFileUri: getReceiptUri(receipts[0] ?? null),
        receiptCount: receipts.length,
      });
      if (pending.length === tilesPerRow) flushRow();
    }
    flushRow();
    return built;
  }, [filteredReceipts, visibleCount, locale, monthCycle, tilesPerRow]);

  const handleEndReached = useCallback(() => {
    setVisibleCount((count) => (count < filteredReceipts.length ? count + PAGE_SIZE : count));
  }, [filteredReceipts.length]);

  const isTimeMode = settings.displayMode === 'time';

  const renderItem = useCallback(
    ({ item, index }: { item: ReceiptRow; index: number }) => {
      if (item.kind === 'header') {
        // The first header hugs the filters above it; later ones get top space
        // to separate the months.
        return (
          <Text
            variant="label"
            tone="muted"
            className={`px-1 pb-2 uppercase ${index === 0 ? 'pt-1' : 'pt-5'}`}
          >
            {item.monthLabel}
          </Text>
        );
      }
      return (
        <View className="flex-row gap-3 pb-3">
          {item.tiles.map((tile) => {
            const displayValue = getDisplayValueForTransaction(tile.transaction);
            // No forced sign: only genuinely negative amounts show a "-"; the
            // amount color carries the expense/income direction instead.
            const amountText = isTimeMode
              ? formatHours(displayValue, settings)
              : formatAmount(displayValue, settings);
            return (
              <View key={tile.transaction.id} className="flex-1">
                <ReceiptCard
                  transaction={tile.transaction}
                  receiptFileUri={tile.receiptFileUri}
                  receiptCount={tile.receiptCount}
                  amountText={amountText}
                  isTimeMode={isTimeMode}
                  onOpenReceipt={openReceiptViewer}
                  onOpenTransaction={onOpenEditTransaction}
                />
              </View>
            );
          })}
          {/* Pad a short last row so its tiles keep the grid's column width. */}
          {Array.from({ length: tilesPerRow - item.tiles.length }, (_, padIndex) => (
            <View key={`pad-${padIndex}`} className="flex-1" />
          ))}
        </View>
      );
    },
    [
      getDisplayValueForTransaction,
      isTimeMode,
      settings,
      openReceiptViewer,
      onOpenEditTransaction,
      tilesPerRow,
    ],
  );

  const isFiltering = search.trim().length > 0 || startDate !== null || endDate !== null;

  // Every receipt the page lists (all of them, or what the search and dates
  // leave), in one ZIP with a folder per year and month.
  const [isExporting, setIsExporting] = useState(false);
  // Set at once, unlike the state, so a double tap cannot start two exports
  // into the same file.
  const exportingRef = useRef(false);
  const handleExport = useCallback(async () => {
    if (exportingRef.current || filteredReceipts.length === 0) return;
    exportingRef.current = true;
    void triggerHaptic('selection');
    setIsExporting(true);
    try {
      const result = await exportReceiptsZip(filteredReceipts);
      if (result.shared) {
        void trackEvent(AnalyticsEvents.RECEIPTS_EXPORTED, {
          count: result.count,
          missing: result.missing,
          filtered: isFiltering,
        });
      }
      if (result.shared && result.missing > 0) {
        Alert.alert(
          I18n.t('receipts.export_missing_title'),
          I18n.t('receipts.export_missing_message', { count: result.missing }),
        );
      }
    } catch (error) {
      Alert.alert(
        I18n.t('receipts.export_error_title'),
        error instanceof ReceiptExportError
          ? error.message
          : I18n.t('receipts.export_error_message'),
      );
    } finally {
      exportingRef.current = false;
      setIsExporting(false);
    }
  }, [filteredReceipts, isFiltering]);

  return (
    <SettingsPageLayout contentMaxWidth={wideColumns.maxWidth}>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onBack}
        title={I18n.t('receipts.title')}
        rightAccessory={
          <View className="flex-row items-center gap-4">
            {/* Kept while an export runs, even if the filters now list nothing. */}
            {filteredReceipts.length > 0 || isExporting ? (
              <Pressable
                onPress={() => void handleExport()}
                disabled={isExporting}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('receipts.export_label')}
                accessibilityState={{ disabled: isExporting, busy: isExporting }}
                testID="receipts-export"
                className="h-[26px] w-[26px] items-center justify-center"
              >
                {isExporting ? (
                  <ActivityIndicator size="small" color={themeColors.primary} />
                ) : (
                  <ClayIcon name="ui/share" size={26} flatSize={20} />
                )}
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => {
                void triggerHaptic('selection');
                onOpenSettings();
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('receipts.settings_title')}
            >
              <ClayIcon name="ui/settings" size={26} flatSize={20} />
            </Pressable>
          </View>
        }
      />

      <View className="gap-2.5 px-5 pb-2">
        <ActivitySearchRow
          inputRef={searchInputRef}
          visible
          autoFocus={false}
          value={searchInput}
          onChangeText={setSearchInput}
          onClose={() => setSearchInput('')}
        />
        <AlbumDateRangeFields
          startDate={startDate}
          endDate={endDate}
          onChangeStart={setStartDate}
          onChangeEnd={setEndDate}
        />
      </View>

      <FlashList
        data={rows}
        keyExtractor={(item) => item.id}
        getItemType={(item) => item.kind}
        renderItem={renderItem}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, ...bottomNavInset }}
        ListEmptyComponent={
          <View className="pt-10">
            <EmptyState
              mascotMood={isFiltering ? 'curious' : 'sleepy'}
              title={isFiltering ? I18n.t('receipts.no_matches') : I18n.t('receipts.empty_title')}
              message={isFiltering ? undefined : I18n.t('receipts.empty_message')}
              animateIn={false}
            />
          </View>
        }
        ListFooterComponent={
          hasMore ? (
            <View className="items-center py-5">
              <ActivityIndicator color={themeColors.primary} />
            </View>
          ) : null
        }
      />

      <ReceiptViewerModal
        visible={viewerTx !== null}
        fileUri={viewerFileUri}
        onClose={() => setViewerTxId(null)}
        onReplace={handleReplaceReceipt}
        onCrop={handleCropReceipt}
        onRemove={handleRemoveReceipt}
        index={shownIndex}
        count={viewerReceipts.length}
        onChangeIndex={setViewerIndex}
      />
    </SettingsPageLayout>
  );
}
