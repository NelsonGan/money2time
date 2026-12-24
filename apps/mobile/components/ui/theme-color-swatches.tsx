import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { getThemeColorSwatch, THEME_COLOR_OPTIONS } from '~/constants/designSystem';
import { useResolvedTheme } from '~/context/ThemeContext';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { ThemeColor } from '~/types';

const SWATCH_SIZE = 25;
/** Under this the eight colors take two lines, or their label would be cut. */
const NARROW_WIDTH = 390;

/** The app's colors, one tap each, at the end of a row. */
export function ThemeColorSwatches({
  value,
  onChange,
}: {
  value: ThemeColor;
  onChange: (value: ThemeColor) => void;
}) {
  const resolvedTheme = useResolvedTheme();
  const { contentWidth } = useDeviceLayout();
  return (
    <View
      className="-mr-1 flex-row flex-wrap"
      style={{ width: SWATCH_SIZE * (contentWidth < NARROW_WIDTH ? 4 : 8) }}
    >
      {THEME_COLOR_OPTIONS.map((option) => {
        const selected = option === value;
        const swatch = getThemeColorSwatch(option, resolvedTheme);
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={I18n.t(`settings.theme_color_${option}`)}
            accessibilityState={{ selected }}
            hitSlop={{ top: 8, bottom: 8 }}
            onPress={() => {
              void triggerHaptic('selection');
              onChange(option);
            }}
            style={[styles.swatchRing, selected && { borderColor: swatch }]}
          >
            <View style={[styles.swatch, { backgroundColor: swatch }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  swatchRing: {
    width: SWATCH_SIZE,
    height: SWATCH_SIZE,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: {
    width: 17,
    height: 17,
    borderRadius: 999,
  },
});
