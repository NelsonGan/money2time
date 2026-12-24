import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { Text } from '~/components/ui/text';
import { useResolvedTheme } from '~/context/ThemeContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { darkenColor } from '~/utils/color';

const WIDTH = 44;
const HEIGHT = 52;
/** The perforation: bites of this radius, this many along each side. */
const BITE = 1.9;
const BITES_ACROSS = 6;
const BITES_DOWN = 7;

/** The outline of a stamp torn from its sheet. */
const OUTLINE = (() => {
  const across = WIDTH / BITES_ACROSS;
  const down = HEIGHT / BITES_DOWN;
  const flatX = across - BITE * 2;
  const flatY = down - BITE * 2;
  const bite = (dx: number, dy: number) => `a${BITE} ${BITE} 0 0 0 ${dx} ${dy}`;
  const side = (count: number, line: string, cut: string, half: string) =>
    `${half}${Array.from({ length: count - 1 }, () => cut + line).join('')}${cut}${half}`;
  return [
    'M0 0',
    side(BITES_ACROSS, `h${flatX}`, bite(BITE * 2, 0), `h${flatX / 2}`),
    side(BITES_DOWN, `v${flatY}`, bite(0, BITE * 2), `v${flatY / 2}`),
    side(BITES_ACROSS, `h${-flatX}`, bite(-BITE * 2, 0), `h${-flatX / 2}`),
    side(BITES_DOWN, `v${-flatY}`, bite(0, -BITE * 2), `v${-flatY / 2}`),
    'Z',
  ].join('');
})();

function sizeFor(symbol: string): number {
  const length = [...symbol].length;
  if (length <= 1) return 24;
  if (length === 2) return 19;
  return length === 3 ? 14.5 : 11.5;
}

/**
 * The stamp on the postcard. As on a real one, what it is worth is written in
 * the money of the country: the currency's symbol, and its code below.
 */
export function PostageStamp({ code, symbol }: { code: string; symbol: string }) {
  const { primary } = useThemeColors();
  // The dark theme's lighter shade is too pale behind white, as on the app's buttons.
  const ink = useResolvedTheme() === 'dark' ? darkenColor(primary, 0.32) : primary;
  const reduceMotion = useReducedMotion();
  const [face, setFace] = useState({ code, symbol });
  const flip = useSharedValue(0);

  useEffect(() => {
    if (face.code === code && face.symbol === symbol) return undefined;
    if (reduceMotion) {
      setFace({ code, symbol });
      return undefined;
    }
    // Over to its edge, and changed while it cannot be seen.
    flip.set(
      withTiming(1, { duration: 170, easing: Easing.in(Easing.quad) }, (finished) => {
        if (finished) scheduleOnRN(setFace, { code, symbol });
      }),
    );
    // On round with the new face, or back the way it came when the change is
    // undone before the edge.
    return () => {
      if (flip.get() === 1) flip.set(-1);
      flip.set(withSpring(0, { mass: 1, stiffness: 170, damping: 13 }));
    };
  }, [code, face, flip, reduceMotion, symbol]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { perspective: 500 },
      { rotateZ: '5deg' },
      { rotateY: `${flip.get() * 90}deg` },
      { scale: 1 + Math.min(1, Math.abs(flip.get())) * 0.1 },
    ],
  }));

  return (
    <Animated.View style={[styles.stamp, style]}>
      <Svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <Path d={OUTLINE} fill="#FFFDF8" />
      </Svg>
      <View style={[styles.face, { backgroundColor: ink }]}>
        <Text
          style={[styles.symbol, { fontSize: sizeFor(face.symbol) }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
        >
          {face.symbol}
        </Text>
        {/* CHF and AED are their own symbol. */}
        {face.code === face.symbol ? null : <Text style={styles.code}>{face.code}</Text>}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stamp: {
    width: WIDTH,
    height: HEIGHT,
    shadowColor: '#1A2238',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  face: {
    position: 'absolute',
    top: 5,
    right: 5,
    bottom: 5,
    left: 5,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  symbol: { color: '#FFFFFF', fontWeight: '800', lineHeight: 29 },
  code: { color: '#FFFFFF', fontSize: 7.5, lineHeight: 9, letterSpacing: 0.8, opacity: 0.86 },
});
