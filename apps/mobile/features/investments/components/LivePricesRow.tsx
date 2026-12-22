import { RefreshCw } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { newestPrice } from '~/features/investments/lib/autoPrice';
import { formatPriceTime } from '~/features/investments/lib/investmentFormat';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { marketProvider } from '~/services/marketPrices';

/** The prices that come by themselves: when they are from, and by whom. A tap fetches them. */
export function LivePricesRow({ assetIds }: { assetIds: readonly string[] }) {
  const { marketPrices, refreshMarketPrices, settings } = useApp();
  const themeColors = useThemeColors();
  const [busy, setBusy] = useState(false);
  const newest = newestPrice(marketPrices, assetIds);
  if (!newest) return null;
  const provider = marketProvider(newest.provider);
  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        setBusy(true);
        void refreshMarketPrices().finally(() => setBusy(false));
      }}
      disabled={busy}
      accessibilityRole="button"
      className="flex-row items-center gap-2.5 border-t border-border/30 px-5 py-3 active:bg-secondary/40"
    >
      {busy ? (
        <ActivityIndicator size={16} color={themeColors.primary} />
      ) : (
        <RefreshCw size={16} strokeWidth={2.4} color={themeColors.primary} />
      )}
      <View className="min-w-0 flex-1">
        <Text variant="bodyStrong" numberOfLines={1}>
          {I18n.t('investments.auto_prices')}
        </Text>
        {provider ? (
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {`Powered by ${provider.name}`}
          </Text>
        ) : null}
      </View>
      <Text variant="caption" tone="muted" numberOfLines={1}>
        {formatPriceTime(newest.asOf, settings.locale)}
      </Text>
    </Pressable>
  );
}
