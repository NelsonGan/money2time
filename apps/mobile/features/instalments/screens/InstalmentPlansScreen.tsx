import { useIsFocused } from '@react-navigation/native';
import React, { useContext, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState } from '~/components/feedback/EmptyState';
import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { TabActiveContext } from '~/components/navigation/TabActiveContext';
import {
  SETTINGS_HORIZONTAL_PADDING,
  SETTINGS_LIST_BOTTOM_PADDING,
  SettingsPageLayout,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useResolvedTheme } from '~/context/ThemeContext';
import { AssetsHeader, type AssetsHeaderStat } from '~/features/items/components/AssetsHeader';
import { MONEY_PAGE_META } from '~/features/money/lib/moneyPages';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useWideTabColumns } from '~/hooks/useWideTabColumns';
import { I18n } from '~/lib/i18n';
import { amountMaskOf, MASKED_AMOUNT } from '~/utils/amountMask';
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

/** The card's words for its figure, as a heading. */
const capitalized = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1);

interface InstalmentPlansScreenProps {
  onOpenPlan: (planId: string) => void;
  /** Opens the add form, where an expense becomes a plan. */
  onAddPlan: () => void;
}

/**
 * Instalments: what is left to pay in all, over a pile of payment
 * cards, one for each plan. The one due next is open. A plan is started from
 * the add form (the Instalments chip), so the add button here opens that form.
 */
export function InstalmentPlansScreen({ onOpenPlan, onAddPlan }: InstalmentPlansScreenProps) {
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

  const { maxWidth } = useWideTabColumns();
  const mask = amountMaskOf(settings);
  const figure = (amount: number) =>
    mask === 'none' ? formatAmount(amount, settings) : MASKED_AMOUNT;
  const lastPayment = lastPaymentDate(active);
  const stats: AssetsHeaderStat[] = [
    { label: String(I18n.t('instalments.due_this_month')), value: figure(dueThisMonth) },
    ...(lastPayment
      ? [
          {
            label: String(I18n.t('instalments.last_payment')),
            value: formatPlanMonth(lastPayment),
          },
        ]
      : []),
  ];

  const payNext = usePayNext();
  const renderCard = (plan: InstalmentProgress) => {
    const { id } = plan.rule;
    const isOpen = id === openId;
    const money = (amount: number) =>
      mask === 'all'
        ? MASKED_AMOUNT
        : formatAmount(amount, settings, { currencyCode: plan.rule.currency });
    return (
      <PaymentCard
        plan={plan}
        stock={stocks[stockOf.get(id) ?? 0]!}
        width={width}
        isOpen={isOpen}
        isShown={isShown}
        hideAmounts={mask === 'all'}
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
  };

  return (
    <SettingsPageLayout
      edges={[]}
      // The header is as wide as on the tab's other pages; the rest keeps to a column.
      contentMaxWidth={maxWidth}
    >
      <AssetsHeader
        label={capitalized(I18n.t('instalments.left_label'))}
        value={figure(leftToPay)}
        stats={stats}
      />
      <TabletContentContainer style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={[styles.listContent, bottomNavInset]}
          showsVerticalScrollIndicator={false}
        >
          {instalmentPlans.length === 0 ? (
            <EmptyState
              title={I18n.t('instalments.empty_title')}
              message={I18n.t('instalments.empty_message')}
              tutorial={MONEY_PAGE_META.instalments.tutorial}
              mascotMood="curious"
              action={{ label: I18n.t('instalments.empty_action'), onPress: onAddPlan }}
            />
          ) : (
            <View className="items-center pt-3">
              {pile.length > 0 ? (
                <CardPile plans={pile} openId={openId} width={width} renderCard={renderCard} />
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
      </TabletContentContainer>
    </SettingsPageLayout>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
    paddingBottom: SETTINGS_LIST_BOTTOM_PADDING,
  },
});
