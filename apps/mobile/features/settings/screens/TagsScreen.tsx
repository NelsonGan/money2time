import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { FlatList, Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import {
  SettingsHeader,
  SettingsPageLayout,
  useSettingsBottomNavInset,
} from '~/components/ui/settings';
import { useApp, useTransactions } from '~/context/AppContext';
import { AlbumDateRangeFields } from '~/features/albums/components/AlbumDateRangeFields';
import { createCalendarSearch } from '~/features/calendar/lib/calendarSearch';
import { ActivitySearchRow, ActivityTransactionList } from '~/features/transactions/components';
import type { TransactionDisplaySettings } from '~/features/transactions/components/ActivityTransactionList';
import { AllTagsSheet, TagChip } from '~/features/transactions/components/TagPicker';
import {
  filterTagOptions,
  tagCounts,
  taggedTransactions,
  tagsFromCounts,
  toggleTag,
  visibleTagOptions,
} from '~/features/transactions/lib/tags';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { TransactionWithRelations } from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';

interface TagsScreenProps {
  onBack?: () => void;
  onOpenEditTransaction: (transaction: TransactionWithRelations) => void;
}

export function TagsScreen({ onBack, onOpenEditTransaction }: TagsScreenProps) {
  const { settings, getDisplayValueForTransaction, getTrueHourlyRateForDate } = useApp();
  const { transactions } = useTransactions();
  const bottomNavInset = useSettingsBottomNavInset();
  const wideColumns = useWideTabColumns();
  const activeLocale = I18n.locale ?? 'en';

  const searchInputRef = useRef<TextInputInstance | null>(null);
  const tagListRef = useRef<FlatList<string>>(null);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [allTagsSheetOpen, setAllTagsSheetOpen] = useState(false);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed.length === 0) {
      setDebouncedSearch('');
      return;
    }
    const handle = setTimeout(() => setDebouncedSearch(trimmed), 180);
    return () => clearTimeout(handle);
  }, [searchInput]);

  const allTagged = useMemo(() => transactions.filter((tx) => Boolean(tx.tags)), [transactions]);

  const dateFiltered = useMemo(() => {
    if (!startDate && !endDate) return allTagged;
    return allTagged.filter((tx) => {
      const dayKey = dayKeyFromIsoLocal(tx.date);
      if (startDate && dayKey < startDate) return false;
      if (endDate && dayKey > endDate) return false;
      return true;
    });
  }, [allTagged, startDate, endDate]);

  const counts = useMemo(() => tagCounts(dateFiltered), [dateFiltered]);
  const allTags = useMemo(() => tagsFromCounts(counts), [counts]);
  const orderedTagOptions = useMemo(
    () => filterTagOptions(allTags, selectedTags, searchInput, { strictQuery: true }),
    [allTags, selectedTags, searchInput],
  );
  const { visible: tagOptions, hiddenCount: hiddenTagCount } = useMemo(
    () => visibleTagOptions(orderedTagOptions, selectedTags),
    [orderedTagOptions, selectedTags],
  );

  const search = useMemo(() => createCalendarSearch(dateFiltered), [dateFiltered]);
  const results = useMemo(() => {
    const textMatches = debouncedSearch ? search(debouncedSearch) : dateFiltered;
    return selectedTags.length ? taggedTransactions(textMatches, selectedTags) : textMatches;
  }, [dateFiltered, debouncedSearch, search, selectedTags]);

  const hasActiveFilters =
    selectedTags.length > 0 ||
    searchInput.trim().length > 0 ||
    startDate !== null ||
    endDate !== null;

  const handleReset = useCallback(() => {
    void triggerHaptic('selection');
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedTags([]);
    setStartDate(null);
    setEndDate(null);
  }, []);

  const handleToggleTag = useCallback(
    (tag: string) => {
      void triggerHaptic('selection');
      searchInputRef.current?.blur();
      tagListRef.current?.scrollToOffset({ offset: 0, animated: false });
      setSelectedTags((current) => toggleTag(current, tag));
      if (searchInput.trim().startsWith('#')) {
        setSearchInput('');
      }
    },
    [searchInput],
  );

  const transactionDisplaySettings = useMemo<TransactionDisplaySettings>(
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

  return (
    <SettingsPageLayout contentMaxWidth={wideColumns.maxWidth}>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onBack}
        title={I18n.t('transactions.tags.title')}
      />

      <View className="gap-2.5 px-5 pb-2">
        <ActivitySearchRow
          inputRef={searchInputRef}
          visible
          autoFocus={false}
          placeholder={I18n.t('transactions.tags.search')}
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
        {tagOptions.length > 0 ? (
          <FlatList
            ref={tagListRef}
            horizontal
            data={tagOptions}
            keyExtractor={(tag) => tag}
            keyboardShouldPersistTaps="handled"
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
            renderItem={({ item: tag }) => (
              <TagChip
                tag={tag}
                count={counts.get(tag) ?? 0}
                selected={selectedTags.includes(tag)}
                onPress={() => handleToggleTag(tag)}
              />
            )}
            ListFooterComponent={
              hiddenTagCount > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={I18n.t('transactions.tags.title')}
                  onPress={() => {
                    void triggerHaptic('selection');
                    searchInputRef.current?.blur();
                    setAllTagsSheetOpen(true);
                  }}
                  className="min-h-10 flex-row items-center justify-center rounded-full border border-border/50 bg-card px-3 active:opacity-70"
                >
                  <Text variant="caption" tone="primary">
                    +{hiddenTagCount}
                  </Text>
                </Pressable>
              ) : undefined
            }
          />
        ) : null}
        <View className="flex-row items-center justify-between pt-0.5">
          <Text variant="caption" tone="muted">
            {I18n.t(results.length === 1 ? 'ledgers.entries_one' : 'ledgers.entries_other', {
              count: results.length,
            })}
          </Text>
          {hasActiveFilters ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={I18n.t('common.reset')}
              onPress={handleReset}
              hitSlop={8}
              className="rounded-full bg-secondary px-2.5 py-1 active:opacity-70"
            >
              <Text variant="caption" tone="muted">
                {I18n.t('common.reset')}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <View className="flex-1">
        <ActivityTransactionList
          transactions={results}
          displaySettings={transactionDisplaySettings}
          getDisplayValueForTransaction={getDisplayValueForTransaction}
          getTrueHourlyRateForDate={getTrueHourlyRateForDate}
          reimbursementsCountAsExpense={settings.reimbursementsCountAsExpense}
          onTransactionPress={onOpenEditTransaction}
          emptyTitle={
            allTagged.length === 0
              ? I18n.t('transactions.tags.title')
              : I18n.t('transactions.empty_search_title')
          }
          emptyMessage={
            allTagged.length === 0
              ? I18n.t('transactions.quick_add.placeholder_expense')
              : I18n.t('transactions.empty_search_message')
          }
          locale={activeLocale}
          compactItems
          disableItemAnimations
          contentPaddingBottom={bottomNavInset?.paddingBottom}
        />
      </View>
      <AllTagsSheet
        visible={allTagsSheetOpen}
        tags={allTags}
        counts={counts}
        selected={selectedTags}
        onToggle={handleToggleTag}
        onClose={() => setAllTagsSheetOpen(false)}
      />
    </SettingsPageLayout>
  );
}
