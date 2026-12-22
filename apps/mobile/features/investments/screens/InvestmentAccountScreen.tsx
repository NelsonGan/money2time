import { Pencil, Plus } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '~/components/feedback/EmptyState';
import {
  Button,
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
} from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { AllocationBar } from '~/features/investments/components/AllocationBar';
import { CashRow } from '~/features/investments/components/CashRow';
import { GainPill } from '~/features/investments/components/GainPill';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import {
  type HoldingView,
  useInvestmentAccounts,
} from '~/features/investments/hooks/useInvestmentAccounts';
import {
  formatGainRatio,
  formatQuantity,
  formatUnitPrice,
} from '~/features/investments/lib/investmentFormat';
import { allocationOf } from '~/features/investments/lib/investmentMath';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { formatAmount, formatRelativeDate } from '~/utils/formatters';

interface InvestmentAccountScreenProps {
  accountId: string;
  onClose: () => void;
  onEditAccount: () => void;
  onAddInvestment: () => void;
  onOpenHolding: (holdingId: string) => void;
  onUpdatePrices: () => void;
  /** The account's own transactions: what moved its cash. */
  onOpenCash: () => void;
}

/** One investment account: what it is worth, how it splits, and everything in it. */
export function InvestmentAccountScreen({
  accountId,
  onClose,
  onEditAccount,
  onAddInvestment,
  onOpenHolding,
  onUpdatePrices,
  onOpenCash,
}: InvestmentAccountScreenProps) {
  const { settings, currentMonthWage, isLoading } = useApp();
  const view = useInvestmentAccounts().get(accountId) ?? null;
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();

  useDismissWhenMissing(view == null && !isLoading, onClose);

  const slices = useMemo(
    () =>
      view
        ? allocationOf(
            view.holdings.map(({ holding, value }) => ({ kind: holding.kind, value })),
            view.cash,
          )
        : [],
    [view],
  );
  if (!view) return <SettingsPageLayout>{null}</SettingsPageLayout>;

  const { account, holdings, totals, cash, balance, oldestPriceDate } = view;
  const money = (amount: number, showSign = false) =>
    formatAmount(amount, settings, {
      showSign,
      currencyCode: account.currency,
      trueHourlyRate: currentMonthWage?.trueHourlyRate ?? 0,
    });
  const earned = [
    { label: 'insights.filters.income', amount: totals.income },
    { label: 'investments.realised', amount: totals.realisedGain },
  ].filter(({ amount }) => amount !== 0);
  const held = holdings.filter(({ position }) => position.quantity > 0);
  const sold = holdings.filter(({ position }) => position.quantity <= 0);

  const renderHolding = (item: HoldingView, index: number) => (
    <HoldingRow
      key={item.holding.id}
      item={item}
      value={money(item.value)}
      divided={index > 0}
      onPress={() => {
        void triggerHaptic('selection');
        onOpenHolding(item.holding.id);
      }}
    />
  );

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onClose}
        title={account.name}
        rightAccessory={
          <Pressable
            onPress={onEditAccount}
            hitSlop={8}
            className="h-10 w-10 items-center justify-center rounded-full border border-border/30 bg-card"
            accessibilityRole="button"
            accessibilityLabel={I18n.t('accounts.edit_account')}
          >
            <Pencil size={18} color={themeColors.textMuted} />
          </Pressable>
        }
      />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
          paddingBottom: insets.bottom + spacing.xl,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="rounded-[24px] border border-border/40 bg-card p-5">
          <Text variant="label" tone="muted">
            {I18n.t('investments.total_value')}
          </Text>
          <Text variant="title" className="mt-1" adjustsFontSizeToFit numberOfLines={1}>
            {money(balance)}
          </Text>
          {held.length > 0 ? (
            <>
              <View className="mt-2.5">
                <GainPill amount={money(totals.gain, true)} ratio={totals.gainRatio} />
              </View>
              <View className="mt-5">
                <AllocationBar slices={slices} />
              </View>
              <Button className="mt-5" onPress={onUpdatePrices}>
                <Text>{I18n.t('investments.update_prices')}</Text>
              </Button>
              {oldestPriceDate ? (
                <Text variant="caption" tone="muted" className="mt-3 text-center">
                  {I18n.t('investments.oldest_price', {
                    date: formatRelativeDate(oldestPriceDate, settings.locale),
                  })}
                </Text>
              ) : null}
            </>
          ) : null}
        </View>

        {earned.length > 0 ? (
          <View className="mt-4 flex-row rounded-[20px] border border-border/40 bg-card">
            {earned.map(({ label, amount }, index) => (
              <View
                key={label}
                className={`flex-1 px-4 py-3.5 ${index > 0 ? 'border-l border-border/30' : ''}`}
              >
                <Text variant="label" tone="muted" numberOfLines={1}>
                  {I18n.t(label)}
                </Text>
                <Text variant="mono" className="mt-1.5" adjustsFontSizeToFit numberOfLines={1}>
                  {money(amount, true)}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {holdings.length === 0 ? (
          <EmptyState
            title={String(I18n.t('investments.empty_title'))}
            message={String(I18n.t('investments.empty_message'))}
            mascotMood="curious"
            action={{ label: String(I18n.t('investments.add')), onPress: onAddInvestment }}
          />
        ) : null}
        {holdings.length > 0 ? (
          <Section
            title={String(I18n.t('investments.holdings'))}
            action={
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  onAddInvestment();
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={String(I18n.t('investments.add'))}
                className="h-9 w-9 items-center justify-center rounded-full bg-primary/15 active:opacity-70"
              >
                <Plus size={18} strokeWidth={2.6} color={themeColors.primary} />
              </Pressable>
            }
          >
            {held.length > 0 ? held.map(renderHolding) : null}
          </Section>
        ) : null}

        <CashRow amount={money(cash)} negative={cash < 0} onPress={onOpenCash} />

        {sold.length > 0 ? (
          <Section title={String(I18n.t('investments.sold'))}>{sold.map(renderHolding)}</Section>
        ) : null}
      </ScrollView>
    </SettingsPageLayout>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  /** The rows; none leaves just the heading and its action. */
  children?: React.ReactNode;
}) {
  return (
    <View className="mt-5">
      <View className="mb-2 min-h-9 flex-row items-center justify-between px-1">
        <Text variant="label" tone="muted">
          {title}
        </Text>
        {action}
      </View>
      {children ? (
        <View className="overflow-hidden rounded-[20px] border border-border/40 bg-card">
          {children}
        </View>
      ) : null}
    </View>
  );
}

function HoldingRow({
  item,
  value,
  divided,
  onPress,
}: {
  item: HoldingView;
  value: string;
  divided: boolean;
  onPress: () => void;
}) {
  const { holding, position } = item;
  const ratio = position.quantity > 0 ? position.gainRatio : null;
  // A thing tracked by its worth has no units to show; its kind says more.
  const detail =
    holding.unit === 'value'
      ? String(I18n.t(`investments.kind.${holding.kind}`))
      : `${formatQuantity(position.quantity, holding)} × ${formatUnitPrice(position.price, holding.currency)}`;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="flex-row items-center gap-3 px-4 active:bg-secondary/40"
    >
      <InvestmentLogo logoId={holding.logoId} kind={holding.kind} size={42} />
      <View
        className={`flex-1 flex-row items-center gap-3 py-3.5 ${divided ? 'border-t border-border/30' : ''}`}
      >
        <View className="min-w-0 flex-1">
          <Text variant="bodyStrong" numberOfLines={1}>
            {holding.name}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {detail}
          </Text>
        </View>
        <View className="items-end">
          <Text variant="mono">{value}</Text>
          {ratio !== null ? (
            <Text
              variant="caption"
              tone={ratio > 0 ? 'success' : ratio < 0 ? 'error' : 'muted'}
              className="mt-0.5"
            >
              {formatGainRatio(ratio)}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}
