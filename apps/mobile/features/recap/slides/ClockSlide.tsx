import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolateColor,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { I18n } from '~/lib/i18n';

import { ClayArt } from '../components/ClayClock';
import { Enter } from '../components/Enter';
import { Headline, HeavyText } from '../components/RecapText';
import { useBeats } from '../hooks/useBeats';
import { clayShadow } from '../lib/clay';
import { CLAY, RECAP_ART } from '../lib/recapArt';
import { monthMarks, monthName, recapValue } from '../lib/recapFormat';
import { skyInk } from '../lib/recapSky';
import { useRecapStory } from '../story';

const MONTHS = Array.from({ length: 12 }, (_, index) => index);
const SWEEP_AT = 700;
const SWEEP_MS = 3000;
const REVEAL_AT = SWEEP_AT + SWEEP_MS + 150;

/** The hour a month sits at: January at 1, December at 12. */
const hourOf = (month: number) => month + 1;

/** The month nearest an hour, 0 and 12 both being December. */
function monthAt(hour: number): number {
  'worklet';
  return (Math.round(hour) + 11) % 12;
}

/**
 * Twelve months around a twelve-hour clock. The hand sweeps through the year
 * and pushes each month's bar out from behind the clock as it passes, then
 * swings back to the biggest one. After that it can be dragged to any month.
 */
export function ClockSlide() {
  const { stage, stats, settings, reduceMotion, hold, release, haptic } = useRecapStory();
  const { column } = stage;
  const ink = skyInk('clock');
  const reach = Math.min(column * 0.48, stage.height * 0.28);
  const size = reach * 1.22;
  const peakHour = hourOf(stats.peakMonth);

  const hour = useSharedValue(reduceMotion ? peakHour : 0);
  const swept = useSharedValue(reduceMotion ? 12 : 0);
  const [month, setMonth] = useState(reduceMotion ? stats.peakMonth : 0);
  const [revealed, setRevealed] = useState(reduceMotion);

  useEffect(() => {
    if (reduceMotion) return;
    const sweep = { duration: SWEEP_MS, easing: Easing.inOut(Easing.quad) };
    hour.value = withDelay(SWEEP_AT, withTiming(12, sweep));
    swept.value = withDelay(SWEEP_AT, withTiming(12.6, sweep));
  }, [hour, reduceMotion, swept]);

  useBeats(
    reduceMotion
      ? []
      : [
          [
            REVEAL_AT,
            () => {
              setRevealed(true);
              // Never past it, or the hub would flash the next month.
              hour.value = withSpring(peakHour, { damping: 13, stiffness: 45, mass: 1 });
            },
          ],
          [REVEAL_AT + 420, 'success'],
        ],
  );

  const showMonth = useCallback(
    (next: number) => {
      setMonth(next);
      haptic('selection');
    },
    [haptic],
  );
  useAnimatedReaction(
    () => (hour.value < 0.5 && swept.value < 1 ? 0 : monthAt(hour.value)),
    (next, previous) => {
      if (previous !== null && next !== previous) scheduleOnRN(showMonth, next);
    },
  );

  const turned = useSharedValue(false);
  const drag = useMemo(() => {
    const point = (x: number, y: number) => {
      'worklet';
      const angle = Math.atan2(x - reach, reach - y);
      hour.value = ((angle / (Math.PI * 2)) * 12 + 12) % 12;
    };
    return (
      Gesture.Pan()
        .minDistance(0)
        .enabled(revealed)
        // Only a drag turns the hand: a tap here moves the story on, as anywhere.
        .onBegin(() => {
          turned.value = false;
          scheduleOnRN(hold);
        })
        .onUpdate((event) => {
          turned.value = true;
          point(event.x, event.y);
        })
        .onFinalize(() => {
          scheduleOnRN(release);
          // Untouched, it may still be on its way to the biggest month.
          if (!turned.value) return;
          hour.value = withSpring(Math.round(hour.value), {
            damping: 14,
            stiffness: 160,
            mass: 1,
          });
        })
    );
  }, [hold, hour, reach, release, revealed, turned]);

  const marks = useMemo(() => monthMarks(settings.locale), [settings.locale]);
  const peak = stats.months[stats.peakMonth] || 1;
  const spoken = `${monthName(month, settings.locale)}, ${recapValue(stats.months[month], stats.unit, settings)}`;

  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        { paddingTop: stage.top, paddingBottom: stage.bottom, alignItems: 'center' },
      ]}
    >
      <View style={{ height: column * 0.27, justifyContent: 'center' }}>
        <Headline
          key={revealed ? 'peak' : 'intro'}
          text={
            revealed
              ? I18n.t('recap.clock_title', { month: monthName(stats.peakMonth, settings.locale) })
              : I18n.t('recap.clock_intro')
          }
          color={ink}
          width={column * 0.88}
          max={column * 0.1}
          delay={revealed && !reduceMotion ? 0 : undefined}
        />
      </View>
      <View style={styles.hero}>
        <GestureDetector gesture={drag}>
          <View
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={spoken}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={({ nativeEvent }) => {
              const step = nativeEvent.actionName === 'increment' ? 1 : 11;
              hour.value = hourOf((month + step) % 12);
            }}
            style={{ width: reach * 2, height: reach * 2 }}
          >
            <Enter kind="pop" delay={150} style={[StyleSheet.absoluteFill, styles.center]}>
              {MONTHS.map((index) => (
                <MonthBar
                  key={index}
                  index={index}
                  share={stats.months[index] / peak}
                  reach={reach}
                  clock={size}
                  swept={swept}
                  hour={hour}
                  revealed={revealed}
                  still={reduceMotion}
                />
              ))}
              <View style={{ width: size, height: size }}>
                <ClayArt source={RECAP_ART.clock} size={size} />
                {marks.map((mark, index) => {
                  const angle = (hourOf(index) / 12) * Math.PI * 2;
                  const box = size * 0.12;
                  return (
                    <View
                      key={index}
                      style={[
                        styles.center,
                        {
                          position: 'absolute',
                          width: box,
                          height: box,
                          left: size / 2 + Math.sin(angle) * size * 0.262 - box / 2,
                          top: size / 2 - Math.cos(angle) * size * 0.262 - box / 2,
                        },
                      ]}
                    >
                      <HeavyText size={size * 0.054} color={index === month ? '#C2442B' : ink}>
                        {mark}
                      </HeavyText>
                    </View>
                  );
                })}
                <SweepHand size={size} hour={hour} />
                <View style={[StyleSheet.absoluteFill, styles.center]}>
                  <View
                    style={[
                      styles.center,
                      {
                        width: size * 0.4,
                        height: size * 0.4,
                        borderRadius: size * 0.2,
                        backgroundColor: CLAY.plum,
                        boxShadow: clayShadow(size * 0.34),
                        paddingHorizontal: size * 0.035,
                      },
                    ]}
                  >
                    <HeavyText size={size * 0.056} color="#FFD98F" width={size * 0.33}>
                      {monthName(month, settings.locale, 'short')}
                    </HeavyText>
                    <HeavyText size={size * 0.104} color={CLAY.cream} width={size * 0.34}>
                      {recapValue(stats.months[month], stats.unit, settings)}
                    </HeavyText>
                  </View>
                </View>
              </View>
            </Enter>
          </View>
        </GestureDetector>
      </View>
      <View style={{ height: column * 0.1, justifyContent: 'center' }}>
        {revealed ? (
          <Enter delay={500}>
            <HeavyText size={column * 0.046} color={ink} width={column * 0.94}>
              {I18n.t('recap.clock_hint')}
            </HeavyText>
          </Enter>
        ) : null}
      </View>
    </View>
  );
}

/** A month's bar: a clay capsule pushed out from behind the clock. */
const MonthBar = React.memo(function MonthBarImpl({
  index,
  share,
  reach,
  clock,
  swept,
  hour,
  revealed,
  still,
}: {
  index: number;
  share: number;
  reach: number;
  clock: number;
  swept: SharedValue<number>;
  hour: SharedValue<number>;
  revealed: boolean;
  still: boolean;
}) {
  const at = hourOf(index);
  const thickness = clock * 0.15;
  const rim = clock / 2;
  // Longest bar to the edge of the dial; a month with nothing stays hidden.
  const out = share > 0 ? (reach - rim) * (0.12 + 0.88 * share) : -thickness * 0.4;
  const length = reach - rim + thickness * 1.6;
  const pushed = useSharedValue(still ? 1 : 0);
  const lit = useSharedValue(0);

  useAnimatedReaction(
    () => swept.value >= at - 0.15,
    (passed, before) => {
      if (passed && !before)
        pushed.value = withSpring(1, { damping: 9, stiffness: 170, mass: 0.6 });
    },
  );
  useAnimatedReaction(
    () => swept.value >= 1 && monthAt(hour.value) === index,
    (on, before) => {
      if (on !== before) lit.value = withTiming(on ? 1 : 0, { duration: on ? 120 : 260 });
    },
  );

  const style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      lit.value,
      [0, 1],
      [CLAY.cream, revealed ? CLAY.mustard : '#FFDD8C'],
    ),
    transform: [
      { rotate: `${at * 30}deg` },
      { translateY: -(rim + out * pushed.value - length / 2) + (1 - pushed.value) * thickness },
      { scaleX: 1 + lit.value * 0.1 },
    ],
  }));

  return (
    <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
      <Animated.View
        style={[
          {
            width: thickness,
            height: length,
            borderRadius: thickness / 2,
            boxShadow: clayShadow(thickness * 1.7),
          },
          style,
        ]}
      />
    </View>
  );
});

/** From the hub to the rim, where its knob can be grabbed. */
function SweepHand({ size, hour }: { size: number; hour: SharedValue<number> }) {
  const knob = size * 0.125;
  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${hour.value * 30}deg` }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { alignItems: 'center' }, style]}>
      <View
        style={{
          position: 'absolute',
          top: size * 0.05,
          width: size * 0.042,
          height: size * 0.3,
          borderRadius: size * 0.021,
          backgroundColor: CLAY.plum,
          boxShadow: clayShadow(size * 0.042),
        }}
      />
      <View
        style={{
          marginTop: -size * 0.006,
          width: knob,
          height: knob,
          borderRadius: knob / 2,
          backgroundColor: CLAY.mustard,
          boxShadow: clayShadow(knob),
        }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
});
