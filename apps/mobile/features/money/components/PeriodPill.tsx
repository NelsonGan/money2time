import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

/** The month a page is on, in one pill: an arrow each way, and a wheel behind its name. */
export function PeriodPill({
  label,
  rangeLabel,
  onPrevious,
  onNext,
  onPressLabel,
  disablePrevious,
  disableNext,
}: {
  label: string;
  /** The days it covers, when it does not start on the 1st. */
  rangeLabel?: string | null;
  onPrevious: () => void;
  onNext: () => void;
  onPressLabel: () => void;
  disablePrevious: boolean;
  disableNext: boolean;
}) {
  const themeColors = useThemeColors();
  const arrow = (Icon: LucideIcon, name: string, onPress: () => void, isOff: boolean) => (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      disabled={isOff}
      hitSlop={{ top: 8, bottom: 6 }}
      accessibilityRole="button"
      accessibilityLabel={I18n.t(name)}
      style={[styles.arrow, isOff && styles.off]}
      className="active:opacity-60"
    >
      <Icon size={16} color={themeColors.primary} strokeWidth={2.6} />
    </Pressable>
  );
  return (
    <View className="shrink flex-row items-center rounded-full bg-secondary/70">
      {arrow(ChevronLeft, 'common.previous', onPrevious, disablePrevious)}
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          onPressLabel();
        }}
        accessibilityRole="button"
        accessibilityLabel={[label, rangeLabel].filter(Boolean).join(', ')}
        accessibilityHint={I18n.t('settings.select_year_month')}
        className="shrink active:opacity-60"
      >
        <Text variant="bodyStrong" numberOfLines={1} style={styles.label}>
          {label}
          {rangeLabel ? (
            <Text variant="caption" tone="muted">
              {`  ${rangeLabel}`}
            </Text>
          ) : null}
        </Text>
      </Pressable>
      {arrow(ChevronRight, 'common.next', onNext, disableNext)}
    </View>
  );
}

const styles = StyleSheet.create({
  arrow: { width: 30, height: 28, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.3 },
  label: { fontSize: 13.5, lineHeight: 28 },
});
