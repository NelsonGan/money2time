import { ChevronRight, PencilLine, RefreshCw } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { newestPrice } from '~/features/investments/lib/autoPrice';
import { formatPastDay, formatPriceTime } from '~/features/investments/lib/investmentFormat';
import type { InvestmentOverview } from '~/features/investments/lib/investmentOverview';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

/**
 * The prices behind a total, in one row: the ones to type open their page, with
 * how old they are, and the ones that come by themselves say when they last did
 * and are fetched by a tap.
 */
export function PricesRow({
  overview: { hasPrices, oldestPriceDate, liveAssetIds },
  divider,
  onUpdatePrices,
}: {
  overview: InvestmentOverview;
  /** A line above, when something sits over it in the card. */
  divider: boolean;
  onUpdatePrices: () => void;
}) {
  const { marketPrices, refreshMarketPrices, settings } = useApp();
  const themeColors = useThemeColors();
  const [busy, setBusy] = useState(false);
  const newest = newestPrice(marketPrices, liveAssetIds);
  if (!hasPrices && !newest) return null;
  const when = newest && formatPriceTime(newest.asOf, settings.locale);
  return (
    <View
      className={cn(
        'min-h-[52px] flex-row items-center gap-3 px-5',
        divider && 'border-t border-border/30',
      )}
    >
      {hasPrices ? (
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            onUpdatePrices();
          }}
          accessibilityRole="button"
          className="min-w-0 flex-1 flex-row items-center gap-2.5 py-3.5 active:opacity-70"
        >
          <PencilLine size={16} strokeWidth={2.4} color={themeColors.primary} />
          <Text variant="bodyStrong" tone="primary" className="flex-1" numberOfLines={1}>
            {I18n.t('investments.update_prices')}
          </Text>
          {newest ? null : (
            <>
              {oldestPriceDate ? (
                <Text variant="caption" tone="muted" className="shrink" numberOfLines={1}>
                  {I18n.t('investments.oldest_price', {
                    date: formatPastDay(oldestPriceDate, settings.locale),
                  })}
                </Text>
              ) : null}
              <ChevronRight size={16} color={themeColors.textMuted} />
            </>
          )}
        </Pressable>
      ) : (
        <Text variant="bodyStrong" className="min-w-0 flex-1" numberOfLines={1}>
          {I18n.t('investments.market_prices')}
        </Text>
      )}
      {newest ? (
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            setBusy(true);
            void refreshMarketPrices().finally(() => setBusy(false));
          }}
          disabled={busy}
          hitSlop={10}
          accessibilityRole="button"
          className="flex-row items-center gap-1.5 rounded-full bg-secondary/60 px-3 py-1.5 active:opacity-70"
        >
          {busy ? (
            <ActivityIndicator size={12} color={themeColors.textMuted} />
          ) : (
            <RefreshCw size={12} strokeWidth={2.5} color={themeColors.textMuted} />
          )}
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {when}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
