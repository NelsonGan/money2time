import { CircleCheck, Target } from 'lucide-react-native';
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
import { AssetsHeader, balancesEye, useAssetsPane } from '~/features/items/components/AssetsHeader';
import { useProGate } from '~/hooks/useProGate';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { formatAmount } from '~/utils/formatters';

const GOAL_CARD_GAP = 10;
const MASKED_VALUE = '••••';

interface GoalsScreenProps {
  /** The saved eye, shared with the Accounts and Investments panes. */
  hideBalances: boolean;
  onOpenGoal: (accountId: string) => void;
  onOpenGoalEditor: (params?: { accountId?: string }) => void;
}

/**
 * The Goals pane of the assets page (Accounts | Goals | Items). Mirrors the
 * Items pane's structure — pinned header over an inset scroll of cards,
 * EmptyState when there is nothing yet — so switching sub-tabs lines up.
 */
export function GoalsScreen({ hideBalances, onOpenGoal, onOpenGoalEditor }: GoalsScreenProps) {
  const { settings, currentMonthWage, convertToReporting, toggleHideAccountBalances } = useApp();
  const inAssetsTab = useAssetsPane() !== null;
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

  const totalSavedLabel = hideBalances
    ? MASKED_VALUE
    : formatAmount(totalSaved, settings, {
        trueHourlyRate: currentMonthWage?.trueHourlyRate ?? 0,
      });

  const count = (label: string, value: number) => `${label} ${value}`;
  const header = (
    <AssetsHeader
      label={String(I18n.t('goals.summary_total_saved'))}
      value={totalSavedLabel}
      timeValue={settings.displayMode === 'time' && !hideBalances}
      stats={[
        { icon: Target, text: count(String(I18n.t('goals.summary_active')), active.length) },
        { icon: CircleCheck, text: count(String(I18n.t('goals.pace_achieved')), achievedCount) },
      ]}
      // On its own in the bottom bar the page always shows its amounts.
      {...(inAssetsTab ? balancesEye(hideBalances, toggleHideAccountBalances) : null)}
    />
  );

  if (active.length === 0 && archived.length === 0) {
    return (
      <SettingsPageLayout edges={[]} contentMaxWidth={wideColumns.maxWidth}>
        {inAssetsTab ? header : null}
        <EmptyState
          title={I18n.t('goals.empty_title')}
          message={I18n.t('goals.empty_message')}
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
