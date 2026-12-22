import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { I18n } from '~/lib/i18n';

import { CLOCK_REST } from '../components/ClayClock';
import { ClayNumber } from '../components/ClayNumber';
import { Enter } from '../components/Enter';
import { FlippingCoin, StrayCoin } from '../components/FlippingCoin';
import { Sparkles, type SparkleSpot } from '../components/Party';
import { Pill } from '../components/Pill';
import { Headline, HeavyText } from '../components/RecapText';
import { useBeats } from '../hooks/useBeats';
import { CLAY } from '../lib/recapArt';
import { countedLabel, wholeMoney, wholeNumber } from '../lib/recapFormat';
import { skyInk } from '../lib/recapSky';
import { useRecapStory } from '../story';

const FLIP_AT = 1150;
const FLIP_MS = 1900;

const SPARKLES: SparkleSpot[] = [
  { x: 0.12, y: 0.36, size: 24 },
  { x: 0.9, y: 0.43, size: 22 },
  { x: 0.2, y: 0.56, size: 18 },
];

const STRAYS = [
  { vx: -0.62, vy: -0.75, spin: 3 },
  { vx: 0.66, vy: -0.7, spin: -4 },
  { vx: -0.4, vy: -1.1, spin: -3 },
  { vx: 0.38, vy: -1.15, spin: 5 },
  { vx: -0.85, vy: -0.3, spin: 4 },
  { vx: 0.88, vy: -0.35, spin: -5 },
];

/** Money turns into time: a coin flips over into a clock and the hours roll in. */
export function TotalSlide() {
  const { stage, stats, settings, reduceMotion } = useRecapStory();
  const { column } = stage;
  const ink = skyInk('total');
  const inHours = stats.unit === 'hours';
  const coin = Math.min(column * 0.56, stage.height * 0.27);

  const turn = useSharedValue(reduceMotion && inHours ? 0.5 : 0);
  const time = useSharedValue(CLOCK_REST);
  const drop = useSharedValue(reduceMotion ? 1 : 0);
  const flight = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    drop.value = withDelay(150, withSpring(1, { damping: 12, stiffness: 110, mass: 0.9 }));
    // An odd number of half turns lands on the clock; whole turns on the coin.
    turn.value = withDelay(
      FLIP_AT,
      withTiming(inHours ? 3.5 : 3, { duration: FLIP_MS, easing: Easing.bezier(0.3, 0, 0.12, 1) }),
    );
    time.value = withDelay(
      FLIP_AT,
      withTiming(3 + CLOCK_REST, { duration: FLIP_MS + 1500, easing: Easing.out(Easing.cubic) }),
    );
    flight.value = withDelay(FLIP_AT + 120, withTiming(1, { duration: 1700 }));
  }, [drop, flight, inHours, reduceMotion, time, turn]);

  useBeats([
    [420, 'light'],
    [FLIP_AT, 'medium'],
    [FLIP_AT + FLIP_MS * 0.75, 'heavy'],
    [FLIP_AT + 2500, 'success'],
  ]);

  const coinStyle = useAnimatedStyle(() => {
    // Leaves the ground while it spins.
    const hop = Math.sin(Math.min(1, turn.value / (inHours ? 3.5 : 3)) * Math.PI);
    return {
      transform: [
        { translateY: (drop.value - 1) * stage.height * 0.7 - hop * coin * 0.08 },
        { rotate: `${-10 + drop.value * 4 + hop * 14}deg` },
        { scale: 1 + hop * 0.05 },
      ],
    };
  });

  const number = wholeNumber(stats.spent);
  const unitLabel = countedLabel('total_unit', stats.spent, settings.locale);
  const workdays = Math.round(stats.spent / Math.max(1, settings.workingHoursPerDay || 8));

  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.slide,
        { paddingTop: stage.top, paddingBottom: stage.bottom, gap: column * 0.035 },
      ]}
    >
      <Sparkles spots={SPARKLES} />
      <Headline
        text={
          inHours
            ? I18n.t('recap.total_intro_hours', {
                amount: wholeMoney(stats.spentMoney, settings),
              })
            : I18n.t('recap.total_intro_money')
        }
        color={ink}
        width={column * 0.88}
        max={column * 0.088}
      />
      <Animated.View style={[{ marginVertical: column * 0.05 }, coinStyle]}>
        {STRAYS.map(({ vx, vy, spin }) => (
          <View key={`${vx}`} style={[StyleSheet.absoluteFill, styles.center]}>
            <StrayCoin
              size={coin * 0.26}
              flight={flight}
              vx={vx * column}
              vy={vy * column}
              gravity={column * 2.5}
              spin={spin}
            />
          </View>
        ))}
        <FlippingCoin size={coin} symbol={settings.currencySymbol.trim()} turn={turn} time={time} />
      </Animated.View>
      <View
        accessible
        accessibilityLabel={
          inHours ? `${number} ${unitLabel}` : wholeMoney(stats.spentMoney, settings)
        }
        style={styles.center}
      >
        <Enter delay={FLIP_AT + 700} style={styles.number}>
          {inHours ? null : (
            <HeavyText size={column * 0.11} color={CLAY.cream}>
              {settings.currencySymbol.trim()}
            </HeavyText>
          )}
          <ClayNumber
            text={number}
            width={column * (inHours ? 0.88 : 0.72)}
            maxHeight={column * 0.3}
            color={CLAY.cream}
            delay={FLIP_AT + 700}
            still={reduceMotion}
          />
        </Enter>
        {inHours ? (
          <Enter delay={FLIP_AT + 1500}>
            <HeavyText
              size={column * 0.105}
              color={ink}
              width={column * 0.9}
              style={{ marginTop: column * 0.02 }}
            >
              {unitLabel}
            </HeavyText>
          </Enter>
        ) : null}
      </View>
      <Enter delay={FLIP_AT + 2300} kind="pop">
        <Pill
          text={
            inHours && workdays > 1
              ? I18n.t('recap.total_workdays', { number: wholeNumber(workdays) })
              : I18n.t('recap.total_entries', { number: wholeNumber(stats.entryCount) })
          }
        />
      </Enter>
    </View>
  );
}

const styles = StyleSheet.create({
  slide: { alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  number: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
