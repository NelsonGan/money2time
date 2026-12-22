import { RefreshCw } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import type { InvestmentAsset } from '~/constants/investmentAssets';
import { useApp } from '~/context/AppContext';
import { AutoPriceRow } from '~/features/investments/components/AutoPriceRow';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import { PriceCredit } from '~/features/investments/components/PriceCredit';
import { useMarketSnapshot } from '~/features/investments/hooks/useMarketPrices';
import { followsMarket, marketPriceFor, newestPrice } from '~/features/investments/lib/autoPrice';
import { formatPriceTime, formatUnitPrice } from '~/features/investments/lib/investmentFormat';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentHolding } from '~/types';

/** Whether an investment's price comes by itself, and when it last did. Opens the sheet that says so. */
export function AutoPriceChip({
  holding,
  onPress,
}: {
  holding: InvestmentHolding;
  onPress: () => void;
}) {
  const { marketPrices, settings } = useApp();
  const themeColors = useThemeColors();
  const on = followsMarket(holding);
  const price = on ? newestPrice(marketPrices, [holding.assetId!]) : null;
  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      hitSlop={8}
      accessibilityRole="button"
      className="mt-2 flex-row items-center gap-1.5 rounded-full bg-secondary/60 px-3 py-1 active:opacity-70"
    >
      <RefreshCw size={12} strokeWidth={2.5} color={themeColors.textMuted} />
      <Text variant="caption" tone="muted">
        {!on
          ? I18n.t('investments.auto_off')
          : price
            ? I18n.t('investments.auto_at', { when: formatPriceTime(price.asOf, settings.locale) })
            : I18n.t('investments.auto')}
      </Text>
    </Pressable>
  );
}

/** Turns the automatic price of an investment on or off, showing what it is before it counts. */
export function AutoPriceSheet({
  visible,
  holding,
  asset,
  onClose,
}: {
  visible: boolean;
  holding: InvestmentHolding;
  /** The listed asset it follows, or would. */
  asset: InvestmentAsset;
  onClose: () => void;
}) {
  const { followMarketPrice, marketPrices, rateTable, settings } = useApp();
  const insets = useSafeAreaInsets();
  const on = followsMarket(holding);
  const kept = newestPrice(marketPrices, [asset.id]);
  const quote = useMarketSnapshot(visible)?.prices[asset.id];
  const latest = quote ? { ...quote, asOf: new Date(quote.asOf).toISOString() } : kept;
  const price = latest && marketPriceFor(holding, latest, rateTable);
  const rows = [
    {
      label: 'investments.market_price',
      value: price === null ? '-' : formatUnitPrice(price, holding.currency),
    },
    {
      label: 'investments.last_updated',
      value: latest ? formatPriceTime(latest.asOf, settings.locale) : '-',
    },
  ];
  return (
    <BottomSheetModal visible={visible} onClose={onClose} className="px-5 pt-5">
      <View style={{ paddingBottom: insets.bottom + 16 }}>
        <View className="mb-4 flex-row items-center gap-3 px-1">
          <InvestmentLogo logoId={asset.logoId} kind={asset.kind} size={42} />
          <Text variant="subheading" numberOfLines={1} className="flex-1">
            {asset.name}
          </Text>
        </View>
        <AutoPriceRow
          value={on}
          onChange={(next) => followMarketPrice(holding.id, next ? asset.id : null)}
        />
        <View className="mb-4 mt-3 rounded-[20px] border border-border/40 bg-card">
          {rows.map(({ label, value }, index) => (
            <View
              key={label}
              className={`flex-row items-center justify-between gap-3 px-4 py-3.5 ${index > 0 ? 'border-t border-border/30' : ''}`}
            >
              <Text variant="body" tone="muted" className="shrink" numberOfLines={1}>
                {I18n.t(label)}
              </Text>
              <Text variant="mono">{value}</Text>
            </View>
          ))}
        </View>
        {latest ? <PriceCredit provider={latest.provider} /> : null}
      </View>
    </BottomSheetModal>
  );
}
