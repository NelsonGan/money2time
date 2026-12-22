import { RefreshCw } from 'lucide-react-native';
import React from 'react';
import { Switch, View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

/** The switch that has an investment's price come from the market; `detail` is what it is there. */
export function AutoPriceRow({
  value,
  detail,
  onChange,
}: {
  value: boolean;
  detail: string;
  onChange: (value: boolean) => void;
}) {
  const themeColors = useThemeColors();
  const label = String(I18n.t('investments.market_price'));
  return (
    <View className="flex-row items-center gap-3 rounded-[20px] border border-border/40 bg-card px-4 py-3">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-primary/10">
        <RefreshCw size={18} strokeWidth={2.3} color={themeColors.primary} />
      </View>
      <View className="min-w-0 flex-1">
        <Text variant="bodyStrong" numberOfLines={1}>
          {label}
        </Text>
        {detail ? (
          <Text variant="caption" tone="muted" className="mt-0.5" numberOfLines={1}>
            {detail}
          </Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={(next) => {
          void triggerHaptic('selection');
          onChange(next);
        }}
        accessibilityLabel={label}
        style={{ alignSelf: 'center' }}
        trackColor={{ false: themeColors.border, true: themeColors.primary }}
      />
    </View>
  );
}
