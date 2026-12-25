import { ArrowUp, GripVertical, History } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, LinearTransition, useReducedMotion } from 'react-native-reanimated';

import { DEFAULT_NAV_TABS } from '~/components/navigation/navTabs';
import { ClayIcon, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { MoneyTabStrip } from '~/features/money/components/MoneyTabStrip';
import { MONEY_PAGE_META, MONEY_PAGES, type MoneyPage } from '~/features/money/lib/moneyPages';
import { useRound } from '~/features/news/useRound';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { formatAmount } from '~/utils/formatters';

import { BarShowcase } from './AppUpdatesShowcases';

interface ShowcaseProps {
  width: number;
}

const HIDDEN = {
  pointerEvents: 'none',
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
} as const;

/** What each page's header leads with, on sample amounts. */
const FIGURES: readonly { page: MoneyPage; label: string; amount: number }[] = [
  { page: 'accounts', label: 'accounts.net_assets', amount: 12500 },
  { page: 'investments', label: 'investments.total_value', amount: 8400 },
  { page: 'recurring', label: 'recurring.left_this_month', amount: 185 },
  { page: 'goals', label: 'goals.summary_total_saved', amount: 3200 },
];

/** The row of icons going through a few of its pages, each with its figure. */
export function MoneyTabShowcase({ width }: ShowcaseProps) {
  const { settings } = useApp();
  const { page, label, amount } = FIGURES[useRound(FIGURES.length, 1700)]!;
  return (
    <View
      {...HIDDEN}
      className="overflow-hidden rounded-[22px] border border-border/30 bg-background pb-4 shadow-soft"
      style={{ width }}
    >
      <MoneyTabStrip pages={MONEY_PAGES} selected={page} onSelect={() => undefined} />
      <Animated.View key={page} entering={FadeIn.duration(220)} className="px-5 pt-2">
        <Text variant="body" tone="muted" numberOfLines={1}>
          {I18n.t(label)}
        </Text>
        <Text variant="title" numberOfLines={1} style={{ fontSize: 30, lineHeight: 38 }}>
          {formatAmount(amount, { ...settings, displayMode: 'money' })}
        </Text>
      </Animated.View>
    </View>
  );
}

const ORDERS: readonly (readonly MoneyPage[])[] = [
  ['accounts', 'investments', 'recurring'],
  ['recurring', 'accounts', 'investments'],
];

/** One page moving to the front, over the switch that stays on the last one. */
export function MoneyOrderShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const reduceMotion = useReducedMotion();
  const pages = ORDERS[useRound(ORDERS.length, 2000)]!;
  return (
    <View {...HIDDEN} className="gap-2" style={{ width }}>
      {pages.map((page) => (
        <Animated.View
          key={page}
          layout={reduceMotion ? undefined : LinearTransition.duration(320)}
          className="h-12 flex-row items-center gap-3 rounded-2xl border border-border/30 bg-card px-3.5"
        >
          <ClayIcon name={MONEY_PAGE_META[page].icon} size={26} flatSize={18} />
          <Text variant="bodyStrong" numberOfLines={1} className="flex-1">
            {I18n.t(MONEY_PAGE_META[page].labelKey)}
          </Text>
          <GripVertical size={17} color={colors.textMuted} />
        </Animated.View>
      ))}
      <View className="mt-1 h-12 flex-row items-center gap-3 rounded-2xl border border-border/30 bg-card px-3.5">
        <History size={19} color={colors.primary} />
        <Text variant="body" numberOfLines={1} className="flex-1">
          {I18n.t('settings.stay_on_last_page')}
        </Text>
        <View className="h-6 w-10 items-end justify-center rounded-full bg-primary px-0.5">
          <View className="h-5 w-5 rounded-full bg-white" />
        </View>
      </View>
    </View>
  );
}

const MOVED: readonly MoneyPage[] = ['goals', 'recurring', 'instalments', 'taxRelief'];

/** The pages that left the bar, over the default one. */
export function BarDefaultShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  return (
    <View {...HIDDEN} className="gap-3" style={{ width }}>
      <View className="flex-row flex-wrap justify-center gap-2">
        {MOVED.map((page) => (
          <View
            key={page}
            className="flex-row items-center gap-1.5 rounded-full border border-border/40 bg-card px-2.5 py-1.5"
          >
            <ClayIcon
              name={MONEY_PAGE_META[page].icon}
              size={18}
              flatSize={14}
              flatColor={colors.textMuted}
            />
            <Text variant="caption" numberOfLines={1}>
              {I18n.t(MONEY_PAGE_META[page].labelKey)}
            </Text>
            <ArrowUp size={12} color={colors.primary} strokeWidth={2.6} />
          </View>
        ))}
      </View>
      <BarShowcase tabs={DEFAULT_NAV_TABS} />
    </View>
  );
}
