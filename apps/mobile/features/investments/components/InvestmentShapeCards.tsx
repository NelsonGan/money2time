import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

/**
 * A new investment account is either a portfolio (what a broker, an exchange or
 * a wallet holds), which the form below makes, or a single investment, which
 * starts from the list of things to own.
 */
export function InvestmentShapeCards({ onPickSolo }: { onPickSolo: () => void }) {
  const themeColors = useThemeColors();
  return (
    <View className="flex-row gap-2.5">
      <View
        accessible
        accessibilityState={{ selected: true }}
        accessibilityLabel={`${I18n.t('investments.portfolio')}, ${I18n.t('investments.portfolio_hint')}`}
        className="flex-1 gap-3 rounded-[20px] border border-primary/50 bg-primary/15 p-3.5"
      >
        <View className="flex-row">
          <InvestmentLogo logoId="stock/apple" kind="stock" size={30} />
          <View className="-ml-2">
            <InvestmentLogo logoId="crypto/bitcoin" kind="crypto" size={30} />
          </View>
          <View className="-ml-2">
            <InvestmentLogo logoId="metal/gold" kind="metal" size={30} />
          </View>
        </View>
        <View>
          <Text variant="bodyStrong" tone="primary">
            {I18n.t('investments.portfolio')}
          </Text>
          <Text variant="caption" tone="muted">
            {I18n.t('investments.portfolio_hint')}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          onPickSolo();
        }}
        accessibilityRole="button"
        accessibilityLabel={`${I18n.t('investments.single')}, ${I18n.t('investments.single_hint')}`}
        className="flex-1 gap-3 rounded-[20px] border border-border/40 bg-card p-3.5 active:opacity-80"
      >
        <View className="flex-row items-center justify-between">
          <InvestmentLogo logoId="metal/gold" kind="metal" size={30} />
          <ChevronRight size={16} color={themeColors.textMuted} />
        </View>
        <View>
          <Text variant="bodyStrong">{I18n.t('investments.single')}</Text>
          <Text variant="caption" tone="muted">
            {I18n.t('investments.single_hint')}
          </Text>
        </View>
      </Pressable>
    </View>
  );
}
