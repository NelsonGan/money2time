import { MoreHorizontal } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeaderIconButton, SettingsHeader, SettingsPageLayout, Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { chartCategoryColor } from '~/constants/chartColors';
import { useApp, useTransactions } from '~/context/AppContext';
import { inPeriod, type MapPeriod } from '~/features/places/lib/mapPeriod';
import { ActivityTransactionList } from '~/features/transactions/components/ActivityTransactionList';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { TransactionWithRelations } from '~/types';
import { choiceAlertButtons } from '~/utils/choiceAlert';
import { withColorAlpha } from '~/utils/color';
import { monthCycleOf } from '~/utils/financialMonth';
import { FONT } from '~/utils/fonts';
import { normalizeTagName, tagKey } from '~/utils/tags';

import { TagPeriodBar } from '../components/TagPeriodBar';
import { useTagActions } from '../hooks/useTagActions';
import { useTagUsage } from '../hooks/useTagUsage';
import { useTagValues } from '../hooks/useTagValues';
import { tagCategoryShares, totalsByTag, transactionsWithTag } from '../lib/tagStats';

interface TagDetailScreenProps {
  tag: string;
  initialPeriod?: MapPeriod;
  onBack: () => void;
  /** After a rename, the page follows the tag to its new name. */
  onRenamed: (name: string) => void;
  onOpenTransaction: (transaction: TransactionWithRelations) => void;
}

const SHOWN_CATEGORIES = 4;

function formatDay(dateIso: string, withYear: boolean): string {
  const date = new Date(dateIso.length > 10 ? dateIso : `${dateIso}T00:00:00`);
  const options: Intl.DateTimeFormatOptions = withYear
    ? { day: 'numeric', month: 'short', year: 'numeric' }
    : { day: 'numeric', month: 'short' };
  try {
    return new Intl.DateTimeFormat(I18n.locale, options).format(date);
  } catch {
    return new Intl.DateTimeFormat('en', options).format(date);
  }
}

/**
 * One tag's page: what its entries cost (money and hours of work), how that
 * splits across categories, and the entries themselves by day. The menu
 * renames or deletes the tag.
 */
export function TagDetailScreen({
  tag,
  initialPeriod,
  onBack,
  onRenamed,
  onOpenTransaction,
}: TagDetailScreenProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { transactions } = useTransactions();
  const { getDisplayValueForTransaction, getTrueHourlyRateForDate } = useApp();
  const { settings, isTime, readers, formatValue, formatWork } = useTagValues();
  const { spellings } = useTagUsage();
  const { renameTag, deleteTag } = useTagActions();
  const monthCycle = useMemo(() => monthCycleOf(settings), [settings]);
  const [period, setPeriod] = useState<MapPeriod>(
    initialPeriod ?? { kind: 'all', anchor: new Date() },
  );
  const [renaming, setRenaming] = useState(false);
  const [draftName, setDraftName] = useState(tag);

  const tagged = useMemo(() => transactionsWithTag(transactions, tag), [tag, transactions]);
  const shown = useMemo(
    () => tagged.filter((tx) => inPeriod(tx.date, period, monthCycle)),
    [monthCycle, period, tagged],
  );
  const name = spellings.get(tagKey(tag)) ?? tag;
  const totals = useMemo(
    () => totalsByTag(shown, readers).find((t) => tagKey(t.name) === tagKey(tag)) ?? null,
    [readers, shown, tag],
  );
  const shares = useMemo(
    () => tagCategoryShares(shown, readers, I18n.t('tags.uncategorized')),
    [readers, shown],
  );
  const barShares = useMemo(() => {
    if (shares.length <= SHOWN_CATEGORIES) return shares;
    const head = shares.slice(0, SHOWN_CATEGORIES - 1);
    const rest = shares.slice(SHOWN_CATEGORIES - 1);
    return [
      ...head,
      {
        id: null,
        label: I18n.t('tags.uncategorized'),
        value: rest.reduce((sum, s) => sum + s.value, 0),
        share: rest.reduce((sum, s) => sum + s.share, 0),
      },
    ];
  }, [shares]);

  // A tag taken off its last entry (deleted, or renamed elsewhere) is gone.
  useEffect(() => {
    if (tagged.length === 0 && !renaming) onBack();
  }, [onBack, renaming, tagged.length]);

  const openMenu = () => {
    Alert.alert(
      `#${name}`,
      undefined,
      choiceAlertButtons(
        Platform.OS,
        [
          {
            text: I18n.t('tags.rename'),
            onPress: () => {
              setDraftName(name);
              setRenaming(true);
            },
          },
          {
            text: I18n.t('tags.delete'),
            style: 'destructive',
            onPress: () => {
              const count = tagged.length;
              Alert.alert(
                I18n.t('tags.delete_title', { tag: name }),
                I18n.t(count === 1 ? 'tags.delete_message_one' : 'tags.delete_message_other', {
                  count,
                }),
                [
                  { text: I18n.t('common.cancel'), style: 'cancel' },
                  {
                    text: I18n.t('common.delete'),
                    style: 'destructive',
                    onPress: () => {
                      void triggerHaptic('success');
                      deleteTag(name);
                    },
                  },
                ],
              );
            },
          },
        ],
        { text: I18n.t('common.cancel'), style: 'cancel' },
      ),
      { cancelable: true },
    );
  };

  const nextName = normalizeTagName(draftName);
  const mergesInto =
    nextName && tagKey(nextName) !== tagKey(name) ? spellings.get(tagKey(nextName)) : undefined;
  const saveRename = () => {
    if (!nextName) return;
    const saved = renameTag(name, mergesInto ?? nextName);
    setRenaming(false);
    if (saved && saved !== name) {
      void triggerHaptic('success');
      onRenamed(saved);
    }
  };

  const spent = totals?.spent ?? 0;
  const earned = totals?.earned ?? 0;
  const incomeOnly = spent === 0 && earned > 0;
  const firstDate = totals?.firstDate;
  const lastDate = totals?.lastDate;
  const sameYear = !!firstDate && !!lastDate && firstDate.slice(0, 4) === lastDate.slice(0, 4);
  const dateRange =
    firstDate && lastDate
      ? firstDate.slice(0, 10) === lastDate.slice(0, 10)
        ? formatDay(firstDate, true)
        : `${formatDay(firstDate, !sameYear)} – ${formatDay(lastDate, true)}`
      : null;
  const countLabel = I18n.t(shown.length === 1 ? 'tags.entries_one' : 'tags.entries_other', {
    count: shown.length,
  });

  const summary = (
    <View className="gap-3 pb-4">
      <TagPeriodBar period={period} onChange={setPeriod} monthCycle={monthCycle} />
      <View
        {...REPLAY_PRIVATE}
        className="gap-3 rounded-3xl border bg-card p-4"
        style={{ borderColor: withColorAlpha(colors.primary, 0.18) }}
      >
        <View className="gap-1">
          <Text variant="label" tone="primary">
            {I18n.t('tags.total_spent')}
          </Text>
          <View className="flex-row flex-wrap items-center gap-x-2.5 gap-y-1">
            <Text
              variant="heading"
              style={{ color: incomeOnly ? colors.success : colors.text }}
              numberOfLines={1}
            >
              {incomeOnly ? `+${formatValue(earned)}` : formatValue(spent)}
            </Text>
            {!isTime && (totals?.hours ?? 0) > 0 ? (
              <View
                className="rounded-full px-2.5 py-1"
                style={{ backgroundColor: withColorAlpha(colors.primary, 0.1) }}
              >
                <Text variant="caption" tone="primary">
                  {I18n.t('tags.work_time', { time: formatWork(totals?.hours ?? 0) })}
                </Text>
              </View>
            ) : null}
          </View>
          <Text variant="caption" tone="muted">
            {[countLabel, dateRange].filter(Boolean).join(' · ')}
            {spent > 0 && earned > 0
              ? ` · ${I18n.t('tags.earned', { amount: formatValue(earned) })}`
              : ''}
          </Text>
        </View>
        {barShares.length > 0 ? (
          <View className="gap-2.5">
            <View className="h-2 flex-row gap-[3px] overflow-hidden rounded-full">
              {barShares.map((share, index) => (
                <View
                  key={share.id ?? `other-${index}`}
                  style={{
                    flex: Math.max(share.share, 0.02),
                    backgroundColor:
                      share.id === null && index === barShares.length - 1
                        ? withColorAlpha(colors.textMuted, 0.5)
                        : chartCategoryColor(index),
                  }}
                />
              ))}
            </View>
            <View className="flex-row flex-wrap gap-1.5">
              {barShares.map((share, index) => (
                <View
                  key={share.id ?? `other-${index}`}
                  className="flex-row items-center gap-1.5 rounded-full bg-secondary/60 px-2.5 py-1"
                >
                  <View
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor:
                        share.id === null && index === barShares.length - 1
                          ? withColorAlpha(colors.textMuted, 0.5)
                          : chartCategoryColor(index),
                    }}
                  />
                  <Text variant="caption" numberOfLines={1}>
                    {`${share.label} ${Math.round(share.share * 100)}%`}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );

  return (
    <SettingsPageLayout>
      <SettingsHeader
        title={`#${name}`}
        onBack={onBack}
        rightAccessory={
          <HeaderIconButton
            onPress={openMenu}
            icon={<MoreHorizontal size={20} color={colors.text} />}
            label={I18n.t('tags.options')}
          />
        }
      />
      <View className="flex-1">
        <ActivityTransactionList
          transactions={shown}
          displaySettings={settings}
          getDisplayValueForTransaction={getDisplayValueForTransaction}
          getTrueHourlyRateForDate={getTrueHourlyRateForDate}
          reimbursementsCountAsExpense={settings.reimbursementsCountAsExpense}
          onTransactionPress={onOpenTransaction}
          emptyTitle={I18n.t('tags.detail_empty_title')}
          emptyMessage={I18n.t('tags.detail_empty_message', { tag: name })}
          listHeaderComponent={summary}
          contentPaddingTop={4}
          contentPaddingBottom={insets.bottom + 24}
          locale={I18n.locale}
          // The same rows as the Calendar, without the accent strip.
          compactItems
          listKey={`tag-${tagKey(tag)}-${period.kind}-${period.anchor.getTime()}`}
        />
      </View>

      <BottomSheetModal
        visible={renaming}
        onClose={() => setRenaming(false)}
        avoidKeyboard
        style={{ paddingBottom: Math.max(insets.bottom, 16) + 4 }}
      >
        <View className="items-center pt-2.5">
          <View className="h-1 w-10 rounded-full bg-border/60" />
        </View>
        <View className="gap-3 px-5 pt-3">
          <Text variant="subheading">{I18n.t('tags.rename_title', { tag: name })}</Text>
          <View
            className="flex-row items-center rounded-2xl border bg-card px-3.5"
            style={{ borderColor: withColorAlpha(colors.border, 0.6) }}
          >
            <Text variant="bodyStrong" tone="primary">
              #
            </Text>
            <TextInput
              value={draftName}
              onChangeText={(text) => setDraftName(text.replace(/^#+/, ''))}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={saveRename}
              accessibilityLabel={I18n.t('tags.rename_title', { tag: name })}
              style={{
                flex: 1,
                paddingVertical: 12,
                paddingLeft: 4,
                fontFamily: FONT.medium,
                fontSize: 16,
                color: colors.text,
              }}
            />
          </View>
          {mergesInto ? (
            <Text variant="caption" tone="muted">
              {I18n.t('tags.rename_merge', { tag: mergesInto })}
            </Text>
          ) : null}
          <Pressable
            onPress={saveRename}
            disabled={!nextName}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('common.save')}
            className="mt-1 items-center rounded-2xl bg-primary py-3.5 active:opacity-85"
            style={{ opacity: nextName ? 1 : 0.5 }}
          >
            <Text variant="bodyStrong" tone="inverse">
              {I18n.t('common.save')}
            </Text>
          </Pressable>
        </View>
      </BottomSheetModal>
    </SettingsPageLayout>
  );
}
