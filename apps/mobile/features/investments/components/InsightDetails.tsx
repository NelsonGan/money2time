import React from 'react';

import { Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { InsightCard } from '~/features/insights/components/InsightCard';
import { GainBars } from '~/features/investments/components/GainBars';
import { HoldingsHeatmap } from '~/features/investments/components/HoldingsHeatmap';
import { PayoutBars } from '~/features/investments/components/PayoutBars';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import type { InvestmentInsights } from '~/features/investments/lib/investmentInsights';
import { I18n } from '~/lib/i18n';
import { cn } from '~/utils';
import { dateFromDayKeyLocal, formatCompactNumber, normalizeMoneyAmount } from '~/utils/formatters';

/** What is under the chart: how each investment did in the period, and what they paid out. */
export function InsightDetails({
  insights: { made, results, payouts },
  currency,
  onOpenHolding,
}: {
  insights: InvestmentInsights;
  currency: string;
  onOpenHolding: (holdingId: string) => void;
}) {
  const { settings } = useApp();
  const { money, inHours } = useInvestmentMoney();
  const compact = (amount: number) => money(amount, currency, false, true);
  const signed = (amount: number) => money(normalizeMoneyAmount(amount), currency, true);
  const total = (amount: number) => (
    <Text
      variant="mono"
      className={cn(
        'min-w-0 flex-1 text-right',
        amount > 0 && 'text-success',
        amount < 0 && 'text-destructive',
      )}
      numberOfLines={1}
    >
      {signed(amount)}
    </Text>
  );
  const held = results.filter(({ worth }) => worth > 0);
  return (
    <>
      {held.length > 0 ? (
        <InsightCard title={String(I18n.t('investments.heatmap'))}>
          <HoldingsHeatmap
            tiles={held.map(({ holding, worth, ratio }) => ({
              id: holding.id,
              name: holding.name,
              worth,
              worthText: compact(worth),
              ratio,
            }))}
            onPress={onOpenHolding}
          />
        </InsightCard>
      ) : null}

      {results.length > 0 ? (
        <InsightCard
          title={String(I18n.t('investments.gain_by_investment'))}
          metaNode={total(made)}
        >
          <GainBars
            bars={results.map((result) => ({ ...result, madeText: signed(result.made) }))}
            onPress={onOpenHolding}
          />
        </InsightCard>
      ) : null}

      {payouts.bars.length > 0 ? (
        <InsightCard title={String(I18n.t('investments.paid_out'))} metaNode={total(payouts.total)}>
          <PayoutBars
            bars={payouts.bars}
            // The total above has the currency; twelve bars leave no room for it.
            amount={(value) => (inHours ? compact(value) : formatCompactNumber(value))}
            label={(key) =>
              key.length === 4
                ? key
                : new Intl.DateTimeFormat(settings.locale, { month: 'short' }).format(
                    dateFromDayKeyLocal(`${key}-01`),
                  )
            }
          />
        </InsightCard>
      ) : null}
    </>
  );
}
