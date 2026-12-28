import { Eye, EyeOff, Moon, Sun } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { getThemeColorSwatch, THEME_COLOR_OPTIONS } from '~/constants/designSystem';
import { useResolvedTheme } from '~/context/ThemeContext';
import { useRound } from '~/features/news/useRound';
import { useThemeColors } from '~/hooks/useThemeColors';

import { WidgetShowcase } from './WidgetShowcase';

interface ShowcaseProps {
  width: number;
}

const HIDDEN = {
  pointerEvents: 'none',
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
} as const;
const GAP = 12;

/** Three of the new widgets, as they sit on a home screen. */
export function NewWidgetsShowcase({ width }: ShowcaseProps) {
  const small = (width - GAP) / 2;
  return (
    <View {...HIDDEN} style={{ width, gap: GAP }}>
      <View className="flex-row justify-between">
        <WidgetShowcase kind="today" width={small} hidePro />
        <WidgetShowcase kind="nextBill" width={small} hidePro />
      </View>
      <WidgetShowcase kind="goal" width={width} hidePro />
    </View>
  );
}

const LOOKS = [
  { color: 'ocean', theme: 'light', hideAmounts: false },
  { color: 'emerald', theme: 'dark', hideAmounts: false },
  { color: 'terracotta', theme: 'light', hideAmounts: true },
  { color: 'indigo', theme: 'dark', hideAmounts: true },
] as const;

/** One widget going through a few looks, over the choices each is made of. */
export function CustomizeWidgetsShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const resolvedTheme = useResolvedTheme();
  const step = useRound(LOOKS.length, 2000);
  const look = LOOKS[step]!;
  const HideIcon = look.hideAmounts ? EyeOff : Eye;
  return (
    <View {...HIDDEN} style={{ width, gap: GAP }}>
      <Animated.View key={step} entering={FadeIn.duration(260)}>
        <WidgetShowcase kind="monthly" width={width} look={look} />
      </Animated.View>
      <View className="h-12 flex-row items-center justify-between rounded-2xl border border-border/30 bg-card px-3">
        {THEME_COLOR_OPTIONS.map((option) => {
          const swatch = getThemeColorSwatch(option, resolvedTheme);
          return (
            <View
              key={option}
              style={[styles.ring, option === look.color && { borderColor: swatch }]}
            >
              <View style={[styles.swatch, { backgroundColor: swatch }]} />
            </View>
          );
        })}
        <View className="h-6 w-px bg-border/60" />
        {(['light', 'dark'] as const).map((theme) => {
          const Icon = theme === 'light' ? Sun : Moon;
          return (
            <Icon
              key={theme}
              size={18}
              color={theme === look.theme ? colors.primary : colors.textMuted}
            />
          );
        })}
        <View className="h-6 w-px bg-border/60" />
        <HideIcon size={18} color={look.hideAmounts ? colors.primary : colors.textMuted} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { padding: 2, borderRadius: 999, borderWidth: 2, borderColor: 'transparent' },
  swatch: { width: 15, height: 15, borderRadius: 999 },
});
