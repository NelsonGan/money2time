import { Hash, Search, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '~/components/feedback/EmptyState';
import { SettingsHeader, SettingsPageLayout, Text, TimeValueInline } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useTransactions } from '~/context/AppContext';
import { inPeriod, type MapPeriod, periodLabel } from '~/features/places/lib/mapPeriod';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';
import { withColorAlpha } from '~/utils/color';
import { monthCycleOf } from '~/utils/financialMonth';
import { FONT } from '~/utils/fonts';
import { tagKey } from '~/utils/tags';

import { TagPeriodBar } from '../components/TagPeriodBar';
import { useTagValues } from '../hooks/useTagValues';
import { type TagTotals, totalsByTag } from '../lib/tagStats';

interface TagsScreenProps {
  onBack: () => void;
  onOpenTag: (name: string, period: MapPeriod) => void;
}

/**
 * Every tag in use, with what its entries cost in the period: the biggest
 * spending first, a bar for its share of the biggest, its entries and the
 * hours of work it took. Tapping one opens its page.
 */
export function TagsScreen({ onBack, onOpenTag }: TagsScreenProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { transactions } = useTransactions();
  const { settings, isTime, readers, formatValue, formatWork } = useTagValues();
  const monthCycle = useMemo(() => monthCycleOf(settings), [settings]);
  const [period, setPeriod] = useState<MapPeriod>({ kind: 'all', anchor: new Date() });
  const [query, setQuery] = useState('');

  const anyTags = useMemo(() => transactions.some((tx) => tx.tags.length > 0), [transactions]);
  const totals = useMemo(
    () =>
      totalsByTag(
        transactions.filter((tx) => tx.tags.length > 0 && inPeriod(tx.date, period, monthCycle)),
        readers,
      ),
    [monthCycle, period, readers, transactions],
  );
  // Once a visit, with the tags the first period shows.
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    void trackEvent(AnalyticsEvents.TAGS_OPENED, { count: totals.length });
  }, [totals.length]);

  const needle = tagKey(query.trim().replace(/^#+/, ''));
  const shown = useMemo(
    () => (needle ? totals.filter((tag) => tagKey(tag.name).includes(needle)) : totals),
    [needle, totals],
  );
  const biggest = useMemo(
    () => totals.reduce((max, tag) => Math.max(max, tag.spent || tag.earned), 0),
    [totals],
  );

  const renderRow = ({ item, index }: { item: TagTotals; index: number }) => {
    const value = item.spent > 0 ? item.spent : item.earned;
    const share = biggest > 0 ? value / biggest : 0;
    const incomeOnly = item.spent === 0 && item.earned > 0;
    return (
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          onOpenTag(item.name, period);
        }}
        accessibilityRole="button"
        accessibilityLabel={`#${item.name}, ${formatValue(value)}, ${I18n.t(
          item.count === 1 ? 'tags.entries_one' : 'tags.entries_other',
          { count: item.count },
        )}`}
        className={cn(
          'flex-row items-center gap-3 bg-card px-4 py-3.5 active:opacity-80',
          index === 0 && 'rounded-t-3xl',
          index === shown.length - 1 && 'rounded-b-3xl',
        )}
        style={
          index > 0
            ? { borderTopWidth: 1, borderTopColor: withColorAlpha(colors.border, 0.45) }
            : undefined
        }
      >
        <View
          className="h-10 w-10 items-center justify-center rounded-full"
          style={{ backgroundColor: withColorAlpha(colors.primary, 0.1) }}
        >
          <Hash size={18} color={colors.primary} strokeWidth={2.4} />
        </View>
        <View className="min-w-0 flex-1 gap-1">
          <View className="flex-row items-start gap-2">
            <View className="min-w-0 flex-1">
              <Text variant="bodyStrong" numberOfLines={1}>
                {`#${item.name}`}
              </Text>
              <Text variant="caption" tone="muted" numberOfLines={1}>
                {I18n.t(item.count === 1 ? 'tags.entries_one' : 'tags.entries_other', {
                  count: item.count,
                })}
              </Text>
            </View>
            <View className="items-end" {...REPLAY_PRIVATE}>
              <Text
                variant="bodyStrong"
                numberOfLines={1}
                style={{ color: incomeOnly ? colors.success : colors.text }}
              >
                {incomeOnly ? `+${formatValue(value)}` : formatValue(value)}
              </Text>
              {!isTime && item.hours > 0 ? (
                <TimeValueInline
                  value={formatWork(item.hours)}
                  variant="caption"
                  tone="primary"
                  iconColor={colors.primary}
                  iconSize={11}
                />
              ) : null}
            </View>
          </View>
          <View
            className="h-1.5 overflow-hidden rounded-full"
            style={{ backgroundColor: withColorAlpha(colors.primary, 0.1) }}
          >
            <View
              className="h-full rounded-full"
              style={{
                width: `${Math.max(share * 100, value > 0 ? 3 : 0)}%`,
                backgroundColor: incomeOnly ? colors.success : colors.primary,
              }}
            />
          </View>
        </View>
      </Pressable>
    );
  };

  const header = (
    <View className="gap-3 pb-3">
      {totals.length > 6 || query ? (
        <View
          className="flex-row items-center gap-2 rounded-2xl border bg-card px-3.5"
          style={{ borderColor: withColorAlpha(colors.border, 0.6) }}
        >
          <Search size={16} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={I18n.t('tags.search_placeholder')}
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            accessibilityLabel={I18n.t('tags.search_placeholder')}
            style={{
              flex: 1,
              paddingVertical: 11,
              fontFamily: FONT.medium,
              fontSize: 16,
              color: colors.text,
            }}
          />
          {query ? (
            <Pressable
              onPress={() => setQuery('')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('common.clear')}
            >
              <X size={16} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
      <TagPeriodBar period={period} onChange={setPeriod} monthCycle={monthCycle} />
    </View>
  );

  return (
    <SettingsPageLayout>
      <SettingsHeader title={I18n.t('tags.title')} onBack={onBack} />
      {!anyTags ? (
        <EmptyState
          title={I18n.t('tags.empty_title')}
          message={I18n.t('tags.empty_message')}
          mascotMood="curious"
        />
      ) : (
        <FlatList
          data={shown}
          keyExtractor={(item) => tagKey(item.name)}
          renderItem={renderRow}
          ListHeaderComponent={header}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 24 }}
          ListEmptyComponent={
            <EmptyState
              compact
              title={
                query
                  ? I18n.t('tags.no_match', { query: query.trim() })
                  : I18n.t('tags.empty_period', {
                      period: periodLabel(
                        period,
                        I18n.locale,
                        I18n.t('tags.period_all'),
                        monthCycle,
                      ),
                    })
              }
              mascotMood="thinking"
            />
          }
        />
      )}
    </SettingsPageLayout>
  );
}
