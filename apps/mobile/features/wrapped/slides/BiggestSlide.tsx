import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { I18n } from '~/lib/i18n';
import { FONT } from '~/utils/fonts';

import { Note } from '../components/Note';
import { PosterText } from '../components/PosterText';
import { useBeats } from '../hooks/useBeats';
import { INK } from '../lib/palette';
import { layOutPoster } from '../lib/posterText';
import { otherWords, wholeValue } from '../lib/wrappedFormat';
import { useWrappedStory } from '../story';

/** The tag as it is drawn, before it is scaled: its string hangs from the top edge. */
const TAG = { width: 260, height: 470, string: 74, hole: 96 };
const HANG_AT = 500;
const REST = -6;

/** The biggest thing bought, on a price tag. */
export function BiggestSlide() {
  const { stage, stats, other, settings, still } = useWrappedStory();
  const { u, left, measure } = stage;
  const { label, value } = stats.biggest ?? { label: '', value: 0 };
  const name = layOutPoster(label, { width: measure, max: 104 * u, lines: 2 });
  useBeats([[HANG_AT + 500, 'medium']]);

  const top = stage.top + (17 * 1.32 + 20 + 22) * u + name.height;
  const room = stage.height - top - stage.bottom;
  const r = Math.max(0.3, Math.min((room / TAG.height) * 0.97, (measure * 0.76) / TAG.width));
  const price = layOutPoster(wholeValue(value, stats.unit, settings), {
    width: TAG.width * 0.82 * r,
    max: 92 * r,
  });

  // Pulled up on its string, it swings a few times and hangs at a slant.
  const angle = useSharedValue(still ? REST : 24);
  const fall = useSharedValue(still ? 0 : 1);
  React.useEffect(() => {
    if (still) {
      angle.value = REST;
      fall.value = 0;
      return;
    }
    fall.value = withDelay(
      HANG_AT,
      withTiming(0, { duration: 420, easing: Easing.out(Easing.cubic) }),
    );
    angle.value = withDelay(
      HANG_AT,
      withSequence(
        withTiming(-18, { duration: 420, easing: Easing.inOut(Easing.quad) }),
        withSpring(REST, { damping: 5, stiffness: 42, mass: 1 }),
      ),
    );
  }, [angle, fall, still]);
  const swing = useAnimatedStyle(() => ({
    transform: [{ translateY: fall.value * stage.height * 0.8 }, { rotate: `${angle.value}deg` }],
  }));

  return (
    <View style={[StyleSheet.absoluteFill, { paddingTop: stage.top, left, width: measure }]}>
      <Note color={INK.white}>{I18n.t('wrapped.biggest_intro')}</Note>
      <View style={{ height: 20 * u }} />
      <PosterText layout={name} color={INK.white} delay={100} still={still} />
      <Animated.View
        style={[
          styles.tag,
          {
            marginTop: 22 * u,
            // Hung by its top, it leans out to the right: half of that is taken back.
            left: (TAG.height * r * Math.sin((REST * Math.PI) / 180)) / 2,
            width: TAG.width * r,
            height: TAG.height * r,
          },
          swing,
        ]}
      >
        <Svg
          width={TAG.width * r}
          height={TAG.height * r}
          viewBox={`0 0 ${TAG.width} ${TAG.height}`}
          style={StyleSheet.absoluteFill}
        >
          <Path
            d={`M62 ${TAG.string}H198L260 134V${TAG.height}H0V134ZM130 ${TAG.hole - 14}a14 14 0 1 0 .1 0Z`}
            fill={INK.yellow}
            fillRule="evenodd"
          />
          <Path
            d={`M130 ${TAG.hole}C122 66 132 34 130 0`}
            stroke={INK.white}
            strokeWidth={3}
            fill="none"
          />
        </Svg>
        <View style={[styles.price, { top: 262 * r }]}>
          <PosterText layout={price} color={INK.black} align="center" />
          {!other?.biggest ? null : (
            <Text
              allowFontScaling={false}
              style={[
                styles.hours,
                { fontSize: 15 * r, marginTop: 22 * r, paddingHorizontal: 20 * r },
              ]}
            >
              {otherWords(other.biggest.value, other.unit, settings)}
            </Text>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { alignSelf: 'center', transformOrigin: 'top' },
  price: { position: 'absolute', left: 0, right: 0 },
  hours: {
    color: INK.black,
    fontFamily: FONT.semibold,
    fontWeight: '600',
    opacity: 0.65,
    textAlign: 'center',
  },
});
