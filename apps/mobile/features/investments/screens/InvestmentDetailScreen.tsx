import {
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  Coins,
  Ellipsis,
  Gift,
  type LucideIcon,
  Pencil,
  Percent,
  Plus,
  RefreshCw,
  Split,
  TrendingUp,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
} from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { ActionCircles, type CircleAction } from '~/features/investments/components/ActionCircles';
import { CashRow } from '~/features/investments/components/CashRow';
import { ContributionRow } from '~/features/investments/components/ContributionRow';
import { EarnedRows } from '~/features/investments/components/EarnedRows';
import { GainPill } from '~/features/investments/components/GainPill';
import { HistoryRow } from '~/features/investments/components/HistoryRow';
import {
  type HoldingMenuItem,
  HoldingMenuSheet,
} from '~/features/investments/components/HoldingMenuSheet';
import { InterestCard } from '~/features/investments/components/InterestCard';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import { PriceChart } from '~/features/investments/components/PriceChart';
import { useDeleteEntry } from '~/features/investments/hooks/useDeleteEntry';
import { useHolding } from '~/features/investments/hooks/useInvestmentAccounts';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import { useMoveTargets } from '~/features/investments/hooks/useMoveTargets';
import { isJoinedPrice, marketPriceHistory } from '~/features/investments/lib/autoPrice';
import { dueContributions } from '~/features/investments/lib/contributions';
import type { EntryTone } from '~/features/investments/lib/entryTone';
import {
  interestByMonth,
  isJoinedInterest,
  onlyCarries,
} from '~/features/investments/lib/interestLines';
import {
  formatQuantity,
  formatRate,
  formatUnitPrice,
} from '~/features/investments/lib/investmentFormat';
import {
  gainByLine,
  isFreeUnits,
  priceChangeByLine,
  sortInvestmentEntries,
  tradeTotal,
} from '~/features/investments/lib/investmentMath';
import { keepsPayouts, paidOutName, payoutOf } from '~/features/investments/lib/payouts';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { useThemeColors } from '~/hooks/useThemeColors';
import { useToday } from '~/hooks/useToday';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentEntry, InvestmentEntryType } from '~/types';
import {
  dateFromDayKeyLocal,
  dayKeyFromDateLocal,
  formatShortDate,
  normalizeMoneyAmount,
} from '~/utils/formatters';

interface InvestmentDetailScreenProps {
  holdingId: string;
  onClose: () => void;
  onEdit: () => void;
  /** Record a new entry, or open one from the history (`entryId`). */
  onOpenEntry: (type: Exclude<InvestmentEntryType, 'move'>, entryId?: string) => void;
  /** Set how it earns interest by itself. */
  onOpenInterest: () => void;
  /** Put right interest that was worked out for a day it was due. */
  onCorrectInterest: (due: { date: string; amount: number }) => void;
  /** Record units got for nothing. */
  onAddFreeUnits: () => void;
  /** Change or stop the money it is given by itself. */
  onOpenContribution: () => void;
  onMove: () => void;
  /** Fill in what it was worth on earlier days. */
  onAddPastPrices: () => void;
  /** The account's own transactions, for one that is its own account and was sent money. */
  onOpenCash: (accountId: string) => void;
}

/** One holding: its worth, how the market moved it, and every buy, sale and price. */
export function InvestmentDetailScreen({
  holdingId,
  onClose,
  onEdit,
  onOpenEntry,
  onOpenInterest,
  onCorrectInterest,
  onAddFreeUnits,
  onOpenContribution,
  onMove,
  onAddPastPrices,
  onOpenCash,
}: InvestmentDetailScreenProps) {
  const { settings, isLoading } = useApp();
  const { money, inHours } = useInvestmentMoney();
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const today = useToday();

  const found = useHolding(holdingId);

  useDismissWhenMissing(found == null && !isLoading, onClose);

  const [scrubbing, setScrubbing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const confirmDelete = useDeleteEntry();
  const { portfolios, canBeSingle } = useMoveTargets(
    found?.view ?? null,
    found?.item.holding ?? null,
  );
  // The market's prices are in the chart; a line each would bury what the user did.
  const history = useMemo(
    () =>
      sortInvestmentEntries(found?.item.entries ?? []).filter(
        (entry, _index, all) =>
          !isJoinedPrice(entry) && !isJoinedInterest(entry) && !onlyCarries(entry, all),
      ),
    [found],
  );
  const gains = useMemo(
    () => gainByLine(found?.item.holding ?? { unit: 'unit' }, found?.item.entries ?? []),
    [found],
  );
  const changes = useMemo(
    // Typed prices against each other: the market's between them are not listed.
    () => priceChangeByLine(found?.item.holding ?? { unit: 'unit' }, history),
    [found, history],
  );
  const prices = useMemo(
    () => (found ? marketPriceHistory(found.item.holding, found.item.entries) : []),
    [found],
  );
  if (!found) return <SettingsPageLayout>{null}</SettingsPageLayout>;

  const {
    view: { account, solo, cash },
    item,
  } = found;
  const { holding, live, earning, position } = item;
  const byValue = holding.unit === 'value';

  const figures: { label: string; value: string; live?: boolean }[] = byValue
    ? [
        { label: 'investments.invested', value: money(position.invested, holding.currency) },
        earning
          ? {
              label: 'investments.interest.earned',
              value: money(position.income, holding.currency, true),
            }
          : {
              label: 'investments.last_updated',
              value: position.priceDate
                ? formatShortDate(position.priceDate, settings.locale)
                : '-',
            },
      ]
    : [
        { label: 'investments.units', value: formatQuantity(position.quantity, holding) },
        {
          label: 'investments.last_price',
          live,
          value: formatUnitPrice(position.price, holding.currency),
        },
        {
          label: 'investments.average_cost',
          value: formatUnitPrice(position.averageCost, holding.currency),
        },
        { label: 'investments.invested', value: money(position.invested, holding.currency) },
      ];

  const payout = payoutOf(holding);
  const monthLabel = (day: string) =>
    new Intl.DateTimeFormat(settings.locale, { month: 'short', year: 'numeric' }).format(
      dateFromDayKeyLocal(day),
    );
  // Newest first. Interest is added before anything else happens that day.
  const lines: (
    | { date: string; interest: ReturnType<typeof interestByMonth>[number]; entry?: undefined }
    | { date: string; entry: InvestmentEntry; interest?: undefined }
  )[] = [
    ...interestByMonth(item.entries).map((interest) => ({ date: interest.date, interest })),
    ...history.map((entry) => ({ date: entry.date, entry })),
  ]
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    .reverse();
  const describe = (
    entry: InvestmentEntry,
  ): { icon: LucideIcon; tone: EntryTone; title: string; amount?: string } => {
    const units = formatQuantity(Math.abs(entry.quantity), holding);
    switch (entry.type) {
      case 'price':
        return {
          icon: TrendingUp,
          tone: 'note',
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
          tone: 'paid',
          title: String(I18n.t(`investments.payout.${paidOutName(holding)}`)),
          amount: money(entry.price, holding.currency, true),
        };
      case 'split':
        return {
          icon: Split,
          tone: 'note',
          title: String(
            I18n.t('investments.split_line', {
              to: formatQuantity(entry.quantity, { unit: 'unit', symbol: null }),
              from: formatQuantity(entry.price, { unit: 'unit', symbol: null }),
            }),
          ),
        };
      case 'rate':
        return {
          icon: Percent,
          tone: 'note',
          title: String(
            I18n.t('investments.interest.rate_line', { rate: formatRate(entry.price) }),
          ),
        };
      case 'move':
        return {
          icon: ArrowRightLeft,
          tone: 'note',
          title: String(
            I18n.t(entry.quantity > 0 ? 'investments.moved_in' : 'investments.moved_out', {
              quantity: byValue ? money(Math.abs(entry.quantity), holding.currency) : units,
            }),
          ),
        };
      default: {
        const bought = entry.type === 'buy';
        if (isFreeUnits(entry)) {
          return {
            icon: Gift,
            tone: 'paid',
            title: String(
              byValue
                ? I18n.t('investments.payout.rewards')
                : I18n.t('investments.got_free', { quantity: units }),
            ),
          };
        }
        const amount = money(tradeTotal({ ...entry, type: entry.type }), holding.currency);
        const icon = bought ? ArrowDownLeft : ArrowUpRight;
        const tone = bought ? 'in' : 'out';
        if (byValue) {
          return {
            icon,
            tone,
            title: String(I18n.t(bought ? 'investments.money_added' : 'investments.money_taken')),
            amount,
          };
        }
        return {
          icon,
          tone,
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
  const holds = position.quantity > 0;
  const actions: CircleAction[] = [
    {
      key: 'buy',
      label: String(I18n.t(byValue ? 'investments.add_money' : 'investments.buy')),
      icon: ArrowDownLeft,
      tone: 'in',
      onPress: () => onOpenEntry('buy'),
    },
    {
      key: 'sell',
      label: String(I18n.t(byValue ? 'investments.take_out' : 'investments.sell')),
      icon: ArrowUpRight,
      tone: 'out',
      disabled: !holds,
      onPress: () => onOpenEntry('sell'),
    },
    ...(earning
      ? [
          {
            key: 'rate',
            label: String(I18n.t('investments.interest.change_rate')),
            icon: Percent,
            tone: 'paid' as const,
            onPress: () => onOpenEntry('rate'),
          },
        ]
      : []),
    ...(payout && !earning
      ? [
          {
            key: 'payout',
            label: String(I18n.t(`investments.payout.${payout}`)),
            icon: payout === 'rewards' ? Gift : Coins,
            tone: 'paid' as const,
            onPress: () => (payout === 'rewards' ? onAddFreeUnits() : onOpenEntry('dividend')),
          },
        ]
      : []),
    ...(live
      ? []
      : [
          {
            key: 'price',
            label: String(
              I18n.t(byValue ? 'investments.update_value' : 'investments.update_price'),
            ),
            icon: RefreshCw,
            disabled: !holds,
            onPress: () => onOpenEntry('price'),
          },
        ]),
  ];
  const menu: HoldingMenuItem[] = [];
  if (earning) {
    // What the bank paid on top, such as a bonus.
    menu.push({
      key: 'payout',
      label: String(I18n.t(`investments.payout.${payout ?? 'interest'}`)),
      icon: Coins,
      onPress: () => onOpenEntry('dividend'),
    });
  } else if (keepsPayouts(holding)) {
    menu.push({
      key: 'interest',
      label: String(I18n.t('investments.interest.earn')),
      icon: Percent,
      onPress: onOpenInterest,
    });
  }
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
            onPress={() => {
              void triggerHaptic('selection');
              onEdit();
            }}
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
        scrollEnabled={!scrubbing}
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center">
          <InvestmentLogo logoId={holding.logoId} kind={holding.kind} size={64} />
          <Text variant="title" className="mt-3" adjustsFontSizeToFit numberOfLines={1}>
            {money(item.value, account.currency)}
          </Text>
          {holding.currency !== account.currency && !inHours ? (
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

        <ActionCircles actions={actions} />

        {prices.length > 1 ? (
          <View>
            <PriceChart
              points={prices}
              currency={holding.currency}
              locale={settings.locale}
              onScrub={setScrubbing}
            />
          </View>
        ) : null}

        {earning ? (
          <InterestCard
            holding={earning}
            entries={item.entries}
            today={today}
            locale={settings.locale}
            money={(amount, showSign) => money(amount, holding.currency, showSign)}
            onPress={onOpenInterest}
          />
        ) : null}

        <View className="mt-5 flex-row flex-wrap rounded-[20px] border border-border/40 bg-card">
          {figures.map(({ label, value, live: fetched }, index) => (
            <View
              key={label}
              className={`px-4 py-3.5 ${index % 2 === 1 ? 'border-l border-border/30' : ''} ${index > 1 ? 'border-t border-border/30' : ''}`}
              style={{ width: '50%' }}
            >
              <View className="flex-row items-center gap-1.5">
                <Text variant="label" tone="muted" className="shrink" numberOfLines={1}>
                  {I18n.t(label)}
                </Text>
                {fetched ? (
                  <View accessible accessibilityLabel={String(I18n.t('investments.market_price'))}>
                    <RefreshCw size={11} strokeWidth={2.5} color={themeColors.textMuted} />
                  </View>
                ) : null}
              </View>
              <Text variant="mono" className="mt-1.5" adjustsFontSizeToFit numberOfLines={1}>
                {value}
              </Text>
            </View>
          ))}
        </View>

        <EarnedRows
          holding={holding}
          income={earning ? 0 : position.income}
          realisedGain={position.realisedGain}
          money={(amount) => money(amount, holding.currency, true)}
        />

        {holding.contribution ? (
          <ContributionRow
            amount={money(holding.contribution.amount, holding.currency, true)}
            when={formatShortDate(
              dueContributions(holding.contribution, dayKeyFromDateLocal(new Date())).nextDate,
              settings.locale,
            )}
            onPress={onOpenContribution}
          />
        ) : null}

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
            {earning ? null : (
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
            )}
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
          {lines.map((line, index) => {
            if (line.interest) {
              const { date, amount, payments } = line.interest;
              return (
                <HistoryRow
                  key={`interest-${date}`}
                  icon={Coins}
                  tone="paid"
                  title={String(I18n.t('investments.payout.interest'))}
                  date={payments > 1 ? monthLabel(date) : formatShortDate(date, settings.locale)}
                  amount={money(amount, holding.currency, true)}
                  first={index === 0}
                  onPress={
                    payments > 1
                      ? undefined
                      : () => {
                          void triggerHaptic('selection');
                          onCorrectInterest({ date, amount: normalizeMoneyAmount(amount) });
                        }
                  }
                />
              );
            }
            const { entry } = line;
            const gained = gains.get(entry.id);
            return (
              <HistoryRow
                key={entry.id}
                {...describe(entry)}
                date={formatShortDate(entry.date, settings.locale)}
                gain={
                  gained && {
                    amount: money(gained.gain, holding.currency, true),
                    up: gained.gain > 0,
                  }
                }
                ratio={gained ? gained.ratio : changes.get(entry.id)}
                first={index === 0}
                onPress={() => open(entry)}
              />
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
