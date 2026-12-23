import { useIsFocused } from '@react-navigation/native';
import React, { useCallback, useContext, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState } from '~/components/feedback/EmptyState';
import { EdgeSwipeBackContainer } from '~/components/navigation/EdgeSwipeBackContainer';
import { TabActiveContext } from '~/components/navigation/TabActiveContext';
import {
  AddIconButton,
  SETTINGS_HORIZONTAL_PADDING,
  SETTINGS_LIST_BOTTOM_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { FigureHeadline, type HeadlineStat } from '~/components/ui/FigureHeadline';
import { useApp } from '~/context/AppContext';
import { useResolvedTheme } from '~/context/ThemeContext';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { I18n } from '~/lib/i18n';
import {
  financialMonthKeyForDate,
  financialMonthRange,
  monthCycleOf,
} from '~/utils/financialMonth';
import { dayKeyFromDateLocal, formatAmount } from '~/utils/formatters';

import { CardPile } from '../components/CardPile';
import { PaymentCard } from '../components/PaymentCard';
import { usePayNext } from '../hooks/usePayNext';
import { usePile } from '../hooks/usePile';
import { formatPlanDay, formatPlanMonth } from '../lib/format';
import { instalmentDueBetween, type InstalmentProgress } from '../lib/instalmentPlan';
import { CARD_MAX_WIDTH, cardStocks, lastPaymentDate, stockIndexes } from '../lib/paymentCard';

interface InstalmentPlansScreenProps {
  onBack?: () => void;
  onOpenPlan: (planId: string) => void;
  /** Opens the add form, where an expense becomes a plan. */
  onAddPlan: () => void;
  useNativeBackGesture?: boolean;
}

/**
 * Settings › Instalments: what is left to pay in all, over a pile of payment
 * cards, one for each plan. The one due next is open. A plan is started from
 * the add form (the Instalments chip), so the add button here opens that form.
 */
export function InstalmentPlansScreen({
  onBack,
  onOpenPlan,
  onAddPlan,
  useNativeBackGesture = false,
}: InstalmentPlansScreenProps) {
  const bottomNavInset = useSettingsBottomNavInset(SETTINGS_LIST_BOTTOM_PADDING);
  const { settings, instalmentPlans, convertToReporting } = useApp();
  const { contentWidth } = useDeviceLayout();
  const width = Math.min(contentWidth - SETTINGS_HORIZONTAL_PADDING * 2, CARD_MAX_WIDTH);
  const isFocused = useIsFocused();
  const isTabActive = useContext(TabActiveContext);
  const isShown = isFocused && isTabActive;

  const stocks = cardStocks(useResolvedTheme() === 'dark');
  const stockOf = useMemo(() => stockIndexes(instalmentPlans), [instalmentPlans]);
  const { pile, finished } = usePile(instalmentPlans, isShown);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const openId = (pile.find((plan) => plan.rule.id === chosenId) ?? pile[0])?.rule.id ?? null;

  const active = useMemo(() => instalmentPlans.filter((plan) => !plan.complete), [instalmentPlans]);
  // "This month" follows the user's month cycle (a payday month can start on the 25th).
  const { dueThisMonth, leftToPay } = useMemo(() => {
    const cycle = monthCycleOf(settings);
    const range = financialMonthRange(financialMonthKeyForDate(new Date(), cycle), cycle);
    return {
      dueThisMonth: instalmentDueBetween(
        active,
        dayKeyFromDateLocal(range.start),
        dayKeyFromDateLocal(range.endInclusive),
        convertToReporting,
      ),
      leftToPay: active.reduce(
        (sum, plan) => sum + convertToReporting(plan.leftAmount, plan.rule.currency),
        0,
      ),
    };
  }, [active, convertToReporting, settings]);

  const lastPayment = lastPaymentDate(active);
  const stats: HeadlineStat[] = [
    {
      icon: 'insights/calendar-clock',
      value: formatAmount(dueThisMonth, settings),
      label: I18n.t('instalments.due_this_month'),
    },
    ...(lastPayment
      ? [
          {
            icon: 'status/goal-target' as const,
            value: formatPlanMonth(lastPayment),
            label: I18n.t('instalments.last_payment'),
          },
        ]
      : []),
  ];

  const payNext = usePayNext();
  const renderCard = useCallback(
    (plan: InstalmentProgress) => {
      const { id } = plan.rule;
      const isOpen = id === openId;
      const money = (amount: number) =>
        formatAmount(amount, settings, { currencyCode: plan.rule.currency });
      return (
        <PaymentCard
          plan={plan}
          stock={stocks[stockOf.get(id) ?? 0]!}
          width={width}
          isOpen={isOpen}
          isShown={isShown}
          meta={
            plan.next
              ? I18n.t('instalments.next_payment_short', {
                  date: formatPlanDay(plan.next.dateIso),
                  amount: money(plan.next.amount),
                })
              : ''
          }
          figure={{ amount: money(plan.leftAmount), label: I18n.t('instalments.left_label') }}
          onPress={() => (isOpen || plan.complete ? onOpenPlan(id) : setChosenId(id))}
          onPay={() => payNext(plan)}
        />
      );
    },
    [isShown, onOpenPlan, openId, payNext, settings, stockOf, stocks, width],
  );

  const content = (
    <SettingsPageLayout>
      <View style={styles.headerWrap}>
        <SettingsHeader
          className="px-0 pb-3 pt-5"
          onBack={onBack}
          title={I18n.t('instalments.title')}
          rightAccessory={
            <AddIconButton
              onPress={onAddPlan}
              accessibilityLabel={I18n.t('instalments.new_plan')}
            />
          }
        />
      </View>
      <ScrollView
        contentContainerStyle={[styles.listContent, bottomNavInset]}
        showsVerticalScrollIndicator={false}
      >
        {instalmentPlans.length === 0 ? (
          <EmptyState
            title={I18n.t('instalments.empty_title')}
            message={I18n.t('instalments.empty_message')}
            mascotMood="curious"
            action={{ label: I18n.t('instalments.empty_action'), onPress: onAddPlan }}
          />
        ) : (
          <View className="items-center pt-1">
            {pile.length > 0 ? (
              <>
                <FigureHeadline
                  amount={formatAmount(leftToPay, settings)}
                  caption={I18n.t('instalments.left_label')}
                  stats={stats}
                  width={width}
                />
                <View className="pt-6">
                  <CardPile plans={pile} openId={openId} width={width} renderCard={renderCard} />
                </View>
              </>
            ) : null}
            {finished.length > 0 ? (
              <>
                <Text variant="subheading" className="pb-3 pt-7" style={{ width }}>
                  {I18n.t('instalments.section_finished')}
                </Text>
                <CardPile plans={finished} openId={null} width={width} renderCard={renderCard} />
              </>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SettingsPageLayout>
  );

  if (useNativeBackGesture || !onBack) return content;
  return <EdgeSwipeBackContainer onBack={onBack}>{content}</EdgeSwipeBackContainer>;
}

const styles = StyleSheet.create({
  headerWrap: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
  },
  listContent: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
    paddingBottom: SETTINGS_LIST_BOTTOM_PADDING,
  },
});
