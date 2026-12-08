import type React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { getBlurNavView, getLiquidGlassNavView } from '~/components/navigation/liquidGlass';
import { useResolvedTheme } from '~/context/ThemeContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { withColorAlpha } from '~/utils/color';

/**
 * A floating glass panel, like the tab bar's: Liquid Glass where iOS has it,
 * a blur under a light tint on older iOS, and a solid floating card on Android
 * (whose blur only works inside a blur target). The chat scrolls under it.
 */
export function GlassSurface({
  radius,
  style,
  children,
}: {
  radius: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const theme = useResolvedTheme();
  const colors = useThemeColors();
  const GlassView = getLiquidGlassNavView();
  const BlurView = GlassView ? null : getBlurNavView();
  const shape: ViewStyle = { borderRadius: radius, overflow: 'hidden' };

  if (GlassView) {
    return (
      <GlassView glassEffectStyle="regular" colorScheme={theme} style={[shape, style]}>
        {children}
      </GlassView>
    );
  }

  return (
    <View
      style={{
        borderRadius: radius,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: theme === 'dark' ? 0.35 : 0.1,
        shadowRadius: 18,
        elevation: 6,
      }}
    >
      <View
        style={[
          shape,
          {
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: withColorAlpha(colors.border, 0.6),
          },
          style,
        ]}
      >
        {BlurView ? (
          <BlurView
            pointerEvents="none"
            intensity={70}
            tint={theme === 'dark' ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            // Without a blur, see-through text under the card only looks smudged.
            { backgroundColor: BlurView ? withColorAlpha(colors.card, 0.55) : colors.card },
          ]}
        />
        {children}
      </View>
    </View>
  );
}
