import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { I18n } from '~/lib/i18n';

import { ClayArt, ClayClock, CLOCK_REST } from '../components/ClayClock';
import { Confetti, Sparkles, type SparkleSpot } from '../components/Party';
import { Headline, HeavyText } from '../components/RecapText';
import { useBeats } from '../hooks/useBeats';
import { BIRD_ART, BIRD_CARD, BIRD_PAD, CLAY } from '../lib/recapArt';
import { wholeNumber } from '../lib/recapFormat';
import { skyInk } from '../lib/recapSky';
import { useRecapStory } from '../story';

const FLIP_AT = 1500;
const SHOW_AT = FLIP_AT + 480;
const HOLO = [
  'rgba(255, 120, 200, 0)',
  'rgba(255, 140, 210, 0.6)',
  'rgba(150, 170, 255, 0.6)',
  'rgba(130, 255, 215, 0.6)',
  'rgba(255, 250, 150, 0.6)',
  'rgba(255, 250, 150, 0)',
] as const;

const SPARKLES: SparkleSpot[] = [
  { x: 0.07, y: 0.2, size: 34, kind: 'ribbon' },
  { x: 0.92, y: 0.19, size: 28 },
  { x: 0.05, y: 0.5, size: 20 },
  { x: 0.95, y: 0.56, size: 36, kind: 'crescent' },
  { x: 0.09, y: 0.8, size: 24 },
  { x: 0.88, y: 0.84, size: 34, kind: 'ribbon' },
];

/** The finale: a card turns over to the bird the year was. It tilts under a finger. */
export function BirdSlide() {
  const { stage, stats, reduceMotion, hold, release } = useRecapStory();
  const { column } = stage;
  const { bird } = stats;
  const card = BIRD_CARD[bird.id];
  const height = Math.max(
    80,
    Math.min(column * 1.2, (stage.height - stage.top - stage.bottom) * 0.8),
  );
  const width = height * 0.7;

  // Half turns are the back of the card, whole ones its face.
  const flip = useSharedValue(reduceMotion ? 2 : 0.5);
  const arrive = useSharedValue(reduceMotion ? 1 : 0);
  const sway = useSharedValue(0.5);
  const tiltX = useSharedValue(0);
  const tiltY = useSharedValue(0);
  const back = useSharedValue(CLOCK_REST);

  useEffect(() => {
    if (reduceMotion) return;
    arrive.value = withDelay(200, withSpring(1, { damping: 11, stiffness: 50, mass: 1 }));
    back.value = withTiming(2 + CLOCK_REST, { duration: FLIP_AT + 300, easing: Easing.linear });
    flip.value = withDelay(
      FLIP_AT,
      withTiming(2, { duration: 1150, easing: Easing.bezier(0.3, 0, 0.1, 1) }),
    );
    sway.value = withDelay(
      FLIP_AT + 1200,
      withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
  }, [arrive, back, flip, reduceMotion, sway]);

  useBeats([
    [FLIP_AT, 'medium'],
    [SHOW_AT + 420, 'success'],
  ]);

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .onBegin(() => scheduleOnRN(hold))
        .onUpdate((event) => {
          tiltY.value = Math.max(-1, Math.min(1, event.translationX / (width * 0.6)));
          tiltX.value = Math.max(-1, Math.min(1, event.translationY / (height * 0.6)));
        })
        .onFinalize(() => {
          tiltX.value = withSpring(0, { damping: 8, stiffness: 90, mass: 1.5 });
          tiltY.value = withSpring(0, { damping: 8, stiffness: 90, mass: 1.5 });
          scheduleOnRN(release);
        }),
    [height, hold, release, tiltX, tiltY, width],
  );

  const frame = useAnimatedStyle(() => {
    const swing = (sway.value - 0.5) * 12;
    return {
      transform: [
        { translateY: (1 - arrive.value) * stage.height * 0.8 },
        { perspective: 1100 },
        { rotateX: `${tiltX.value * -20}deg` },
        { rotateY: `${flip.value * 360 + tiltY.value * 26 + swing}deg` },
        { rotate: `${(1 - arrive.value) * 16 - 2}deg` },
      ],
    };
  });
  // The sides swap when the card is edge on, and only on its last turn: until
  // then both sides are its back, so the spin gives nothing away.
  const faceStyle = useAnimatedStyle(() => ({ opacity: flip.value > 1.75 ? 1 : 0 }));
  const backStyle = useAnimatedStyle(() => ({ opacity: flip.value > 1.75 ? 0 : 1 }));
  const holoStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX:
          (tiltY.value * 0.75 + (sway.value - 0.5) * 1.1 + (flip.value - 2) * 1.2) * width,
      },
      { translateY: tiltX.value * height * 0.3 },
      { rotate: '24deg' },
    ],
  }));

  const line = I18n.t(`recap.bird.${bird.id}.line`, { figure: wholeNumber(bird.figure) });
  const name = I18n.t(`recap.bird.${bird.id}.name`);
  const border = width * 0.045;
  const picture = width * 0.8;
  const words = (width - border * 2) * 0.9;

  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.slide,
        { paddingTop: stage.top, paddingBottom: stage.bottom, gap: column * 0.05 },
      ]}
    >
      <Sparkles spots={SPARKLES} />
      <Headline
        text={I18n.t('recap.bird_intro')}
        color={skyInk('bird')}
        width={column * 0.88}
        max={column * 0.082}
      />
      <GestureDetector gesture={pan}>
        <Animated.View
          accessible
          accessibilityLabel={`${name}. ${line}`}
          style={[{ width, height }, frame]}
        >
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              styles.card,
              styles.turned,
              { borderRadius: width * 0.1, padding: border, backgroundColor: CLAY.cream },
              backStyle,
            ]}
          >
            <LinearGradient
              colors={['#6B3A8C', '#3B1D63']}
              style={[styles.panel, { borderRadius: width * 0.068 }]}
            >
              <ClayClock size={width * 0.5} turn={back} />
            </LinearGradient>
          </Animated.View>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              styles.card,
              { borderRadius: width * 0.1, padding: border, backgroundColor: CLAY.cream },
              faceStyle,
            ]}
          >
            <LinearGradient
              colors={card.colors}
              style={[styles.panel, { borderRadius: width * 0.068, paddingBottom: border }]}
            >
              <Animated.View
                pointerEvents="none"
                style={[styles.holo, { height: height * 1.7, width: width * 0.6 }, holoStyle]}
              >
                <LinearGradient
                  colors={HOLO}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
              {/* The foil fades out under the words, which have to stay readable. */}
              <LinearGradient
                colors={[`${card.colors[1]}00`, card.colors[1]]}
                style={styles.shade}
                pointerEvents="none"
              />
              <View style={{ width: picture, height: picture }}>
                <ClayArt source={BIRD_ART[bird.id]} size={picture} pad={BIRD_PAD} />
              </View>
              <View style={{ width: words, alignItems: 'center', gap: width * 0.012 }}>
                <HeavyText size={width * 0.145} color={card.ink} width={words}>
                  {name}
                </HeavyText>
                <HeavyText size={width * 0.064} color={card.ink} lines={2} width={words}>
                  {line}
                </HeavyText>
              </View>
            </LinearGradient>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
      <Confetti x={stage.width / 2} y={stage.height * 0.5} delay={SHOW_AT} />
    </View>
  );
}

const styles = StyleSheet.create({
  slide: { alignItems: 'center', justifyContent: 'center' },
  card: {
    boxShadow: [
      { offsetX: 0, offsetY: 18, blurRadius: 40, color: 'rgba(20, 4, 40, 0.5)' },
      { inset: true, offsetX: -3, offsetY: -4, blurRadius: 8, color: 'rgba(120, 70, 30, 0.35)' },
      { inset: true, offsetX: 3, offsetY: 3, blurRadius: 6, color: 'rgba(255, 255, 255, 0.8)' },
    ],
  },
  // The back is painted mirrored, so it reads right once the card is turned.
  turned: { transform: [{ scaleX: -1 }] },
  panel: { flex: 1, alignItems: 'center', justifyContent: 'space-evenly', overflow: 'hidden' },
  holo: { position: 'absolute' },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '52%' },
});
