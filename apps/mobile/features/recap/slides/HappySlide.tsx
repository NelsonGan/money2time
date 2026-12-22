import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { CategoryEmoji } from '~/components/ui';
import { I18n } from '~/lib/i18n';

import { ClayArt } from '../components/ClayClock';
import { Enter } from '../components/Enter';
import { Headline, HeavyText } from '../components/RecapText';
import { useBeats } from '../hooks/useBeats';
import { clayShadow } from '../lib/clay';
import { LEADING } from '../lib/fitText';
import { CLAY, RECAP_ART } from '../lib/recapArt';
import { recapValue } from '../lib/recapFormat';
import { skyInk } from '../lib/recapSky';
import { useRecapStory } from '../story';

const RAYS = Array.from({ length: 12 }, (_, index) => index);
const RISE_AT = 250;
const PICKS_AT = 1700;
/** Of the column. */
const PICK_PADDING = 0.026;
const PICK_GAP = 0.026;

/** What the person marked as happy: a sun that comes up smiling. */
export function HappySlide() {
  const { stage, stats, settings, reduceMotion } = useRecapStory();
  const { column } = stage;
  const ink = skyInk('happy');
  const happy = stats.happy;
  const row = column * (0.088 + 2 * PICK_PADDING);
  const words = column * 0.098 * LEADING * 3;
  // The sun gets the room the words and the rows leave it, rays included.
  const room =
    stage.height - stage.top - stage.bottom - words - column * 0.1 - (row + PICK_GAP * column) * 3;
  const sun = Math.max(column * 0.2, Math.min(column * 0.5, room / 1.6));

  const risen = useSharedValue(reduceMotion ? 1 : 0);
  const shine = useSharedValue(reduceMotion ? 1 : 0);
  const spin = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    risen.value = withDelay(RISE_AT, withSpring(1, { damping: 13, stiffness: 55, mass: 1.1 }));
    shine.value = withDelay(
      RISE_AT + 750,
      withSpring(1, { damping: 9, stiffness: 120, mass: 1.2 }),
    );
    spin.value = withRepeat(withTiming(1, { duration: 26000, easing: Easing.linear }), -1);
  }, [reduceMotion, risen, shine, spin]);
  useBeats([
    [RISE_AT + 700, 'success'],
    [PICKS_AT, 'light'],
  ]);

  const riseStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: (1 - risen.value) * stage.height * 0.7 },
      { rotate: `${(1 - risen.value) * -40}deg` },
    ],
  }));
  const raysStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value * 360}deg` }],
  }));

  if (!happy) return null;
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.slide,
        { paddingTop: stage.top, paddingBottom: stage.bottom, gap: column * 0.05 },
      ]}
    >
      <Animated.View
        style={[{ width: sun, height: sun, marginVertical: sun * 0.3 }, riseStyle]}
        pointerEvents="none"
      >
        <Animated.View style={[StyleSheet.absoluteFill, raysStyle]}>
          {RAYS.map((ray) => (
            <Ray key={ray} index={ray} sun={sun} shine={shine} />
          ))}
        </Animated.View>
        <ClayArt source={RECAP_ART.sun} size={sun} />
      </Animated.View>
      <Headline
        text={I18n.t('recap.happy_title', {
          value: recapValue(happy.value, stats.unit, settings),
        })}
        color={ink}
        width={column * 0.88}
        max={column * 0.098}
        lines={3}
        delay={800}
      />
      <View style={{ gap: column * PICK_GAP, width: column * 0.84 }}>
        {happy.picks.map((pick, index) => (
          <Enter key={pick.label} delay={PICKS_AT + index * 160}>
            <View
              style={[
                styles.pick,
                {
                  borderRadius: column * 0.055,
                  padding: column * PICK_PADDING,
                  paddingRight: column * 0.045,
                  gap: column * 0.03,
                  boxShadow: clayShadow(column * 0.12),
                },
              ]}
            >
              <CategoryEmoji icon={pick.icon} size={column * 0.088} />
              <View style={styles.pickLabel}>
                <HeavyText size={column * 0.046} color={CLAY.ink} style={styles.left}>
                  {pick.label}
                </HeavyText>
              </View>
              <HeavyText size={column * 0.046} color="#C2442B">
                {recapValue(pick.value, stats.unit, settings)}
              </HeavyText>
            </View>
          </Enter>
        ))}
      </View>
    </View>
  );
}

function Ray({ index, sun, shine }: { index: number; sun: number; shine: SharedValue<number> }) {
  const long = index % 2 === 0;
  const width = sun * 0.085;
  const length = sun * (long ? 0.22 : 0.15);
  const style = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${index * 30}deg` },
      { translateY: -(sun * 0.5 + sun * 0.09 + (length / 2) * shine.value) },
      { scale: Math.max(0, shine.value) },
    ],
  }));
  return (
    <View style={[StyleSheet.absoluteFill, styles.center]}>
      <Animated.View
        style={[
          {
            width,
            height: length,
            borderRadius: width / 2,
            backgroundColor: long ? CLAY.mustard : '#FFD766',
            boxShadow: clayShadow(width),
          },
          style,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  slide: { alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  pick: { flexDirection: 'row', alignItems: 'center', backgroundColor: CLAY.cream },
  pickLabel: { flex: 1 },
  left: { textAlign: 'left' },
});
