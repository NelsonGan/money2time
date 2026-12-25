import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { EmptyState } from '~/components/feedback/EmptyState';
import { ColumnGrid } from '~/components/layout/ColumnGrid';
import { useBottomNavScrollReporter } from '~/components/navigation/BottomNavMinimize';
import {
  SETTINGS_LIST_BOTTOM_PADDING,
  SettingsPageLayout,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { GoalCard } from '~/features/goals/components/GoalCard';
import { useGoals } from '~/features/goals/useGoals';
import { AssetsHeader } from '~/features/items/components/AssetsHeader';
import { MONEY_PAGE_META } from '~/features/money/lib/moneyPages';
import { useProGate } from '~/hooks/useProGate';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { amountMaskOf } from '~/utils/amountMask';
import { formatAmount } from '~/utils/formatters';

const GOAL_CARD_GAP = 10;
const MASKED_VALUE = '••••';

interface GoalsScreenProps {
  onOpenGoal: (accountId: string) => void;
  onOpenGoalEditor: (params?: { accountId?: string }) => void;
}

/**
 * The Goals pane of the Money tab. Mirrors the
 * Items pane's structure — pinned header over an inset scroll of cards,
 * EmptyState when there is nothing yet — so switching sub-tabs lines up.
 */
export function GoalsScreen({ onOpenGoal, onOpenGoalEditor }: GoalsScreenProps) {
  const { settings, currentMonthWage, convertToReporting } = useApp();
  const mask = amountMaskOf(settings);
  const hideBalances = mask === 'all';
  const { active, archived } = useGoals();
  const { checkLimit } = useProGate();
  const listNavInset = useSettingsBottomNavInset(SETTINGS_LIST_BOTTOM_PADDING);
  const reportBottomNavScroll = useBottomNavScrollReporter();
  const [showArchived, setShowArchived] = useState(false);

  // Each goal's saved amount is native to its own currency; convert before
  // summing so a USD goal and a JPY goal don't add face values.
  const totalSaved = useMemo(
    () =>
      active.reduce(
        (sum, goal) =>
          sum + Math.max(0, convertToReporting(goal.progress.saved, goal.account.currency)),
        0,
      ),
    [active, convertToReporting],
  );
  const achievedCount = useMemo(
    () => active.filter((goal) => goal.progress.pace === 'achieved').length,
    [active],
  );

  // iPad and the open Duo: goals in two columns, under the wide tab header.
  const wideColumns = useWideTabColumns();

  const handleAdd = () => {
    if (!checkLimit('goals', active.length)) return;
    void triggerHaptic('selection');
    onOpenGoalEditor();
  };

  const trueHourlyRate = currentMonthWage?.trueHourlyRate ?? 0;
  const totalSavedLabel =
    mask !== 'none'
      ? MASKED_VALUE
      : formatAmount(totalSaved, settings, {
          trueHourlyRate,
        });

  const header = (
    <AssetsHeader
      label={String(I18n.t('goals.summary_total_saved'))}
      value={totalSavedLabel}
      timeValue={settings.displayMode === 'time' && trueHourlyRate > 0 && mask === 'none'}
      stats={[
        { label: String(I18n.t('goals.summary_active')), value: String(active.length) },
        { label: String(I18n.t('goals.pace_achieved')), value: String(achievedCount) },
      ]}
    />
  );

  if (active.length === 0 && archived.length === 0) {
    return (
      <SettingsPageLayout edges={[]} contentMaxWidth={wideColumns.maxWidth}>
        {header}
        <EmptyState
          title={I18n.t('goals.empty_title')}
          message={I18n.t('goals.empty_message')}
          tutorial={MONEY_PAGE_META.goals.tutorial}
          mascotMood="curious"
          animateIn={false}
          action={{ label: I18n.t('goals.new_goal'), onPress: handleAdd }}
        />
      </SettingsPageLayout>
    );
  }

  return (
    <SettingsPageLayout edges={[]} contentMaxWidth={wideColumns.maxWidth}>
      {header}

      <ScrollView
        className="flex-1"
        onScroll={reportBottomNavScroll}
        scrollEventThrottle={32}
        contentContainerStyle={[
          { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
          listNavInset,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ColumnGrid columns={wideColumns.columns} gap={GOAL_CARD_GAP}>
          {active.map((goal) => (
            <GoalCard
              key={goal.account.id}
              goal={goal}
              hideBalances={hideBalances}
              onPress={onOpenGoal}
            />
          ))}
        </ColumnGrid>

        {archived.length > 0 ? (
          <View className="mt-2.5">
            <Pressable
              onPress={() => {
                void triggerHaptic('selection');
                setShowArchived((v) => !v);
              }}
              accessibilityRole="button"
              className="items-center py-1.5"
            >
              <Text variant="caption" tone="muted">
                {showArchived
                  ? I18n.t('goals.hide_archived')
                  : I18n.t('goals.show_archived', { count: archived.length })}
              </Text>
            </Pressable>
            {showArchived ? (
              <View className="mt-1 opacity-70">
                <ColumnGrid columns={wideColumns.columns} gap={GOAL_CARD_GAP}>
                  {archived.map((goal) => (
                    <GoalCard
                      key={goal.account.id}
                      goal={goal}
                      hideBalances={hideBalances}
                      onPress={onOpenGoal}
                    />
                  ))}
                </ColumnGrid>
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </SettingsPageLayout>
  );
}
