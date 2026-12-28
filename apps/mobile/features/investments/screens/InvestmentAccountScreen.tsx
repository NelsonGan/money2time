import { Plus } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '~/components/feedback/EmptyState';
import {
  ACCOUNT_HERO_LOGO_SIZE,
  AccountEditButton,
  AccountHero,
  AccountLogo,
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
} from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { CashRow } from '~/features/investments/components/CashRow';
import { GainPill } from '~/features/investments/components/GainPill';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import { InvestmentSummary } from '~/features/investments/components/InvestmentSummary';
import { useHoldingGate } from '~/features/investments/hooks/useHoldingGate';
import {
  type HoldingView,
  useInvestmentAccounts,
} from '~/features/investments/hooks/useInvestmentAccounts';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import { interestSummary } from '~/features/investments/lib/interestSummary';
import {
  formatGainRatio,
  formatQuantity,
  formatUnitPrice,
} from '~/features/investments/lib/investmentFormat';
import { overviewOf } from '~/features/investments/lib/investmentOverview';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { useThemeColors } from '~/hooks/useThemeColors';
import { useToday } from '~/hooks/useToday';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

interface InvestmentAccountScreenProps {
  accountId: string;
  onClose: () => void;
  onEditAccount: () => void;
  onAddInvestment: () => void;
  onOpenHolding: (holdingId: string) => void;
  onUpdatePrices: () => void;
  onOpenInsights: () => void;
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
  onOpenInsights,
  onOpenCash,
}: InvestmentAccountScreenProps) {
  const { isLoading, settings } = useApp();
  const today = useToday();
  const investmentMoney = useInvestmentMoney();
  const view = useInvestmentAccounts().get(accountId) ?? null;
  const canAddHolding = useHoldingGate();
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();

  useDismissWhenMissing(view == null && !isLoading, onClose);

  const overview = useMemo(
    () => view && overviewOf([view], view.account.currency, (amount) => amount),
    [view],
  );
  if (!view || !overview) return <SettingsPageLayout>{null}</SettingsPageLayout>;

  const { account, holdings, cash } = view;
  const money = (amount: number, showSign = false) =>
    investmentMoney.money(amount, account.currency, showSign);
  const held = holdings.filter(({ position }) => position.quantity > 0);
  const sold = holdings.filter(({ position }) => position.quantity <= 0);

  const renderHolding = (item: HoldingView, index: number) => (
    <HoldingRow
      key={item.holding.id}
      item={item}
      today={today}
      locale={settings.locale}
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
          <AccountEditButton
            label={String(I18n.t('accounts.edit_account'))}
            onPress={onEditAccount}
          />
        }
      />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
          paddingBottom: insets.bottom + spacing.xl,
        }}
        showsVerticalScrollIndicator={false}
      >
        <AccountHero
          logo={
            <AccountLogo
              logoId={account.logoId}
              type={account.type}
              size={ACCOUNT_HERO_LOGO_SIZE}
            />
          }
          amount={money(overview.balance)}
        >
          {overview.gainRatio === null ? null : (
            <View className="mt-2.5">
              <GainPill amount={money(overview.gain, true)} ratio={overview.gainRatio} />
            </View>
          )}
        </AccountHero>
        <InvestmentSummary
          className="mt-5"
          hideTotal
          overview={overview}
          onUpdatePrices={onUpdatePrices}
          onOpenInsights={onOpenInsights}
        />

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
                  if (canAddHolding(accountId)) onAddInvestment();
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
  today,
  locale,
  value,
  divided,
  onPress,
}: {
  item: HoldingView;
  today: string;
  locale: string;
  value: string;
  divided: boolean;
  onPress: () => void;
}) {
  const { holding, earning, position } = item;
  const ratio = position.quantity > 0 ? position.gainRatio : null;
  // A thing tracked by its worth has no units to show; its kind says more.
  const detail = earning
    ? interestSummary(earning, item.entries, today, locale)
    : holding.unit === 'value'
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
