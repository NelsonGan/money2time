import {
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  Coins,
  Ellipsis,
  Gift,
  type LucideIcon,
  Pencil,
  Plus,
  Split,
  TrendingUp,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Button,
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
} from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { CashRow } from '~/features/investments/components/CashRow';
import { EarnedRows } from '~/features/investments/components/EarnedRows';
import { GainPill } from '~/features/investments/components/GainPill';
import {
  type HoldingMenuItem,
  HoldingMenuSheet,
} from '~/features/investments/components/HoldingMenuSheet';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import { PriceChart } from '~/features/investments/components/PriceChart';
import { useDeleteEntry } from '~/features/investments/hooks/useDeleteEntry';
import { useHolding } from '~/features/investments/hooks/useInvestmentAccounts';
import { useMoveTargets } from '~/features/investments/hooks/useMoveTargets';
import {
  formatGain,
  formatQuantity,
  formatUnitPrice,
} from '~/features/investments/lib/investmentFormat';
import {
  gainByLine,
  isFreeUnits,
  priceHistory,
  sortInvestmentEntries,
  tradeTotal,
} from '~/features/investments/lib/investmentMath';
import { paidOutName, payoutOf } from '~/features/investments/lib/payouts';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentEntry, InvestmentEntryType } from '~/types';
import { formatAmount, formatShortDate } from '~/utils/formatters';

interface InvestmentDetailScreenProps {
  holdingId: string;
  onClose: () => void;
  onEdit: () => void;
  /** Record a new entry, or open one from the history (`entryId`). */
  onOpenEntry: (type: Exclude<InvestmentEntryType, 'move'>, entryId?: string) => void;
  /** Record units got for nothing. */
  onAddFreeUnits: () => void;
  onMove: () => void;
  /** Fill in what it was worth on earlier days. */
  onAddPastPrices: () => void;
  /** The account's own transactions, for one that is its own account and was sent money. */
  onOpenCash: (accountId: string) => void;
}

/** One holding: its worth, how its price moved, and every buy, sale and price. */
export function InvestmentDetailScreen({
  holdingId,
  onClose,
  onEdit,
  onOpenEntry,
  onAddFreeUnits,
  onMove,
  onAddPastPrices,
  onOpenCash,
}: InvestmentDetailScreenProps) {
  const { settings, currentMonthWage, isLoading } = useApp();
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();

  const found = useHolding(holdingId);

  useDismissWhenMissing(found == null && !isLoading, onClose);

  const [menuOpen, setMenuOpen] = useState(false);
  const confirmDelete = useDeleteEntry();
  const { portfolios, canBeSingle } = useMoveTargets(
    found?.view ?? null,
    found?.item.holding ?? null,
  );
  const history = useMemo(() => (found ? sortInvestmentEntries(found.item.entries) : []), [found]);
  const gains = useMemo(
    () => gainByLine(found?.item.holding ?? { unit: 'unit' }, found?.item.entries ?? []),
    [found],
  );
  const prices = useMemo(
    () => (found ? priceHistory(found.item.holding, found.item.entries) : []),
    [found],
  );
  if (!found) return <SettingsPageLayout>{null}</SettingsPageLayout>;

  const {
    view: { account, solo, cash },
    item,
  } = found;
  const { holding, position } = item;
  const byValue = holding.unit === 'value';
  const money = (amount: number, currencyCode: string, showSign = false) =>
    formatAmount(amount, settings, {
      showSign,
      currencyCode,
      trueHourlyRate: currentMonthWage?.trueHourlyRate ?? 0,
    });

  const figures: { label: string; value: string }[] = byValue
    ? [
        { label: 'investments.invested', value: money(position.invested, holding.currency) },
        {
          label: 'investments.last_updated',
          value: position.priceDate ? formatShortDate(position.priceDate, settings.locale) : '-',
        },
      ]
    : [
        { label: 'investments.units', value: formatQuantity(position.quantity, holding) },
        {
          label: 'investments.last_price',
          value: formatUnitPrice(position.price, holding.currency),
        },
        {
          label: 'investments.average_cost',
          value: formatUnitPrice(position.averageCost, holding.currency),
        },
        { label: 'investments.invested', value: money(position.invested, holding.currency) },
      ];

  const payout = payoutOf(holding);
  const describe = (
    entry: InvestmentEntry,
  ): { icon: LucideIcon; title: string; amount?: string; earned?: boolean } => {
    const units = formatQuantity(Math.abs(entry.quantity), holding);
    switch (entry.type) {
      case 'price':
        return {
          icon: TrendingUp,
          title: String(
            I18n.t(byValue ? 'investments.value_updated' : 'investments.price_updated'),
          ),
          amount: byValue
            ? money(entry.price, holding.currency)
            : formatUnitPrice(entry.price, holding.currency),
        };
      case 'dividend':
        return {
          icon: Coins,
          title: String(I18n.t(`investments.payout.${paidOutName(holding)}`)),
          amount: money(entry.price, holding.currency, true),
          earned: true,
        };
      case 'split':
        return {
          icon: Split,
          title: String(
            I18n.t('investments.split_line', {
              to: formatQuantity(entry.quantity, { unit: 'unit', symbol: null }),
              from: formatQuantity(entry.price, { unit: 'unit', symbol: null }),
            }),
          ),
        };
      case 'move':
        return {
          icon: ArrowRightLeft,
          title: String(
            I18n.t(entry.quantity > 0 ? 'investments.moved_in' : 'investments.moved_out', {
              quantity: byValue ? money(Math.abs(entry.quantity), holding.currency) : units,
            }),
          ),
        };
      default: {
        const bought = entry.type === 'buy';
        if (isFreeUnits(entry) && !byValue) {
          return {
            icon: Gift,
            title: String(I18n.t('investments.got_free', { quantity: units })),
          };
        }
        const amount = money(tradeTotal({ ...entry, type: entry.type }), holding.currency);
        const icon = bought ? ArrowDownLeft : ArrowUpRight;
        if (byValue) {
          return {
            icon,
            title: String(I18n.t(bought ? 'investments.money_added' : 'investments.money_taken')),
            amount,
          };
        }
        return {
          icon,
          title: String(
            I18n.t(bought ? 'investments.bought_units' : 'investments.sold_units', {
              quantity: units,
            }),
          ),
          amount,
        };
      }
    }
  };

  const open = (entry: InvestmentEntry) => {
    void triggerHaptic('selection');
    // A move has another line in the other account, so it is taken back or kept.
    if (entry.type === 'move') confirmDelete(entry);
    else onOpenEntry(entry.type, entry.id);
  };
  const act = (type: 'buy' | 'sell' | 'price' | 'dividend') => {
    void triggerHaptic('selection');
    if (type === 'dividend' && payout === 'rewards') onAddFreeUnits();
    else onOpenEntry(type);
  };

  const holds = position.quantity > 0;
  const menu: HoldingMenuItem[] = [];
  if (!byValue && payout !== 'rewards') {
    menu.push({
      key: 'free',
      label: String(I18n.t('investments.free_units')),
      icon: Gift,
      onPress: onAddFreeUnits,
    });
  }
  if (!byValue && holds && holding.kind !== 'metal') {
    menu.push({
      key: 'split',
      label: String(I18n.t('investments.split')),
      icon: Split,
      onPress: () => onOpenEntry('split'),
    });
  }
  if (holds && (canBeSingle || portfolios.length > 0)) {
    menu.push({
      key: 'move',
      label: String(I18n.t('investments.move')),
      icon: ArrowRightLeft,
      onPress: onMove,
    });
  }

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onClose}
        title={holding.name}
        rightAccessory={
          <Pressable
            onPress={onEdit}
            hitSlop={8}
            className="h-10 w-10 items-center justify-center rounded-full border border-border/30 bg-card"
            accessibilityRole="button"
            accessibilityLabel={I18n.t('investments.edit')}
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
        <View className="items-center">
          <InvestmentLogo logoId={holding.logoId} kind={holding.kind} size={64} />
          <Text variant="title" className="mt-3" adjustsFontSizeToFit numberOfLines={1}>
            {money(item.value, account.currency)}
          </Text>
          {holding.currency !== account.currency ? (
            <Text variant="caption" tone="muted" className="mt-0.5">
              {money(position.value, holding.currency)}
            </Text>
          ) : null}
          {position.quantity > 0 ? (
            <View className="mt-2.5">
              <GainPill
                amount={money(item.gain, account.currency, true)}
                ratio={position.gainRatio}
              />
            </View>
          ) : null}
        </View>

        {prices.length > 1 ? (
          <View className="mt-5">
            <PriceChart points={prices} locale={settings.locale} />
          </View>
        ) : null}

        <View className="mt-5 flex-row flex-wrap rounded-[20px] border border-border/40 bg-card">
          {figures.map(({ label, value }, index) => (
            <View
              key={label}
              className={`px-4 py-3.5 ${index % 2 === 1 ? 'border-l border-border/30' : ''} ${index > 1 ? 'border-t border-border/30' : ''}`}
              style={{ width: '50%' }}
            >
              <Text variant="label" tone="muted" numberOfLines={1}>
                {I18n.t(label)}
              </Text>
              <Text variant="mono" className="mt-1.5" adjustsFontSizeToFit numberOfLines={1}>
                {value}
              </Text>
            </View>
          ))}
        </View>

        <EarnedRows
          income={position.income}
          realisedGain={position.realisedGain}
          money={(amount) => money(amount, holding.currency, true)}
        />

        <View className="mt-5 flex-row gap-2.5">
          <Button variant="secondary" className="h-[48px] flex-1 px-2" onPress={() => act('buy')}>
            <Text numberOfLines={1}>
              {I18n.t(byValue ? 'investments.add_money' : 'investments.buy')}
            </Text>
          </Button>
          <Button
            variant="secondary"
            className="h-[48px] flex-1 px-2"
            onPress={() => act('sell')}
            disabled={position.quantity <= 0}
          >
            <Text numberOfLines={1}>
              {I18n.t(byValue ? 'investments.take_out' : 'investments.sell')}
            </Text>
          </Button>
        </View>
        <View className="mt-2.5 flex-row gap-2.5">
          {payout ? (
            <Button
              variant="secondary"
              className="h-[48px] flex-1 px-2"
              onPress={() => act('dividend')}
            >
              <Text numberOfLines={1}>{I18n.t(`investments.payout.${payout}`)}</Text>
            </Button>
          ) : null}
          <Button
            className="h-[48px] flex-1 px-2"
            onPress={() => act('price')}
            disabled={position.quantity <= 0}
          >
            <Text numberOfLines={1}>
              {I18n.t(byValue ? 'investments.update_value' : 'investments.update_price')}
            </Text>
          </Button>
        </View>

        {/* Its account's balance counts this money, so it has to show here. */}
        {solo && cash !== 0 ? (
          <CashRow
            amount={money(cash, account.currency)}
            negative={cash < 0}
            onPress={() => onOpenCash(account.id)}
          />
        ) : null}

        <View className="mb-2 mt-6 min-h-9 flex-row items-center justify-between gap-3 px-1">
          <Text variant="label" tone="muted">
            {I18n.t('investments.history')}
          </Text>
          <View className="shrink flex-row items-center gap-2">
            <Pressable
              onPress={() => {
                void triggerHaptic('selection');
                onAddPastPrices();
              }}
              hitSlop={8}
              accessibilityRole="button"
              className="shrink flex-row items-center gap-1 rounded-full bg-primary/15 px-3 py-1.5 active:opacity-70"
            >
              <Plus size={14} strokeWidth={2.6} color={themeColors.primary} />
              <Text variant="caption" tone="primary" numberOfLines={1}>
                {I18n.t('investments.past_prices')}
              </Text>
            </Pressable>
            {menu.length > 0 ? (
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  setMenuOpen(true);
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={String(I18n.t('tax_relief.more_actions'))}
                className="h-8 w-8 items-center justify-center rounded-full bg-primary/15 active:opacity-70"
              >
                <Ellipsis size={16} strokeWidth={2.6} color={themeColors.primary} />
              </Pressable>
            ) : null}
          </View>
        </View>
        <View className="overflow-hidden rounded-[20px] border border-border/40 bg-card">
          {[...history].reverse().map((entry, index) => {
            const { icon: Icon, title, amount, earned } = describe(entry);
            const gained = gains.get(entry.id);
            return (
              <Pressable
                key={entry.id}
                onPress={() => open(entry)}
                accessibilityRole="button"
                className={`flex-row items-center gap-3 px-4 py-3 active:bg-secondary/40 ${index > 0 ? 'border-t border-border/30' : ''}`}
              >
                <View
                  className={`h-9 w-9 items-center justify-center rounded-full ${entry.type === 'price' ? 'bg-primary/10' : 'bg-secondary/60'}`}
                >
                  <Icon
                    size={17}
                    color={entry.type === 'price' ? themeColors.primary : themeColors.textMuted}
                  />
                </View>
                <View className="min-w-0 flex-1">
                  <Text variant="bodyStrong" className="text-[15px]" numberOfLines={1}>
                    {title}
                  </Text>
                  <Text variant="caption" tone="muted">
                    {formatShortDate(entry.date, settings.locale)}
                  </Text>
                </View>
                <View className="items-end">
                  {amount ? (
                    <Text variant="mono" className={`text-[15px] ${earned ? 'text-success' : ''}`}>
                      {amount}
                    </Text>
                  ) : null}
                  {gained ? (
                    <Text
                      variant="caption"
                      className={gained.gain > 0 ? 'text-success' : 'text-destructive'}
                    >
                      {formatGain(money(gained.gain, holding.currency, true), gained.ratio)}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <HoldingMenuSheet
        visible={menuOpen}
        title={holding.name}
        items={menu}
        onClose={() => setMenuOpen(false)}
      />
    </SettingsPageLayout>
  );
}
