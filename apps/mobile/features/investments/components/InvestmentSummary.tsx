import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { AllocationBar } from '~/features/investments/components/AllocationBar';
import { GainPill } from '~/features/investments/components/GainPill';
import { PricesRow } from '~/features/investments/components/PricesRow';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import { newestPrice } from '~/features/investments/lib/autoPrice';
import type { InvestmentOverview } from '~/features/investments/lib/investmentOverview';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

const MASKED = '••••';

/**
 * What investments come to: one portfolio's, or everything on the Investments
 * tab, whose header already has the total.
 */
export function InvestmentSummary({
  overview,
  hideBalances = false,
  hideTotal = false,
  className,
  onUpdatePrices,
  onOpenInsights,
}: {
  overview: InvestmentOverview;
  hideBalances?: boolean;
  /** Leaves out the total, for a page that shows it itself. */
  hideTotal?: boolean;
  className?: string;
  onUpdatePrices: () => void;
  onOpenInsights: () => void;
}) {
  const { marketPrices } = useApp();
  const investmentMoney = useInvestmentMoney();
  const themeColors = useThemeColors();
  const opens = overview.hasHistory;
  const { currency, balance, invested, gain, gainRatio, slices } = overview;
  const money = (amount: number, showSign = false) =>
    hideBalances ? MASKED : investmentMoney.money(amount, currency, showSign);
  const showFigures = gain !== 0 || gainRatio !== null;
  // Hidden balances hide whether they are up or down, too.
  const gainTone =
    hideBalances || gain === 0 ? undefined : gain > 0 ? 'text-success' : 'text-destructive';
  const showBreakdown = !hideTotal || showFigures || slices.length > 0;
  // Accounts left out of the totals still have prices to update.
  const showPrices =
    overview.hasPrices || newestPrice(marketPrices, overview.liveAssetIds) !== null;
  if (!showBreakdown && !showPrices) return null;
  return (
    <View
      className={cn('overflow-hidden rounded-[24px] border border-border/40 bg-card', className)}
    >
      {showBreakdown ? (
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            onOpenInsights();
          }}
          // With nothing ever bought there is nothing to look into.
          disabled={!opens}
          accessibilityRole={opens ? 'button' : undefined}
          accessibilityHint={opens ? String(I18n.t('nav.tab_insights')) : undefined}
          className="p-5 active:bg-secondary/30"
        >
          {hideTotal ? null : (
            <>
              <View className="flex-row items-center justify-between">
                <Text variant="label" tone="muted">
                  {I18n.t('investments.total_value')}
                </Text>
                {opens ? <ChevronRight size={18} color={themeColors.textMuted} /> : null}
              </View>
              <View className="mt-1 flex-row items-center gap-2.5">
                <Text variant="title" className="shrink" adjustsFontSizeToFit numberOfLines={1}>
                  {money(balance)}
                </Text>
                {hideBalances || gainRatio === null ? null : (
                  // The pill holds to the top of its parent, so this centres it on the total.
                  <View>
                    <GainPill ratio={gainRatio} />
                  </View>
                )}
              </View>
            </>
          )}
          {showFigures ? (
            <View className={cn('flex-row', !hideTotal && 'mt-4 border-t border-border/40 pt-4')}>
              <Figure label={String(I18n.t('investments.invested'))} value={money(invested)} />
              <View className="mx-4 w-px bg-border/40" />
              <Figure
                label={String(I18n.t('investments.gain'))}
                value={money(gain, true)}
                tone={gainTone}
              />
            </View>
          ) : null}
          {slices.length > 0 ? (
            <View className={hideTotal && !showFigures ? undefined : 'mt-5'}>
              <AllocationBar slices={slices} />
            </View>
          ) : null}
        </Pressable>
      ) : null}
      <PricesRow overview={overview} divider={showBreakdown} onUpdatePrices={onUpdatePrices} />
    </View>
  );
}

/** One of the two figures the total is made of; a long one shrinks to its half. */
function Figure({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <View className="min-w-0 flex-1">
      <Text variant="caption" tone="muted" numberOfLines={1}>
        {label}
      </Text>
      <Text
        variant="bodyStrong"
        className={cn('mt-0.5', tone)}
        adjustsFontSizeToFit
        minimumFontScale={0.6}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}
