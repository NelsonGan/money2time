import { Image } from 'expo-image';
import React, { useEffect, useRef, useState } from 'react';
import { type GestureResponderEvent, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  FadeOutUp,
  SensorType,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedSensor,
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import type { PlaceId } from '~/components/postcard/scenes.generated';
import { Text } from '~/components/ui/text';
import { Banknote } from '~/features/settings/components/moneyChanger/Banknote';
import type { NoteStock } from '~/features/settings/components/moneyChanger/noteStock';
import { type Period, slicePath } from '~/features/settings/lib/hourlyValue';
import {
  ARM,
  CLOCK_SIZE,
  isAtRest,
  leanOf,
  lengthOf,
  MOST,
  NEW_PAY_LANDS_MS,
  NOTE_SIZE,
  PAN_FLOOR,
  PILE,
  PIVOT,
  type Pose,
  poseOf,
  restOf,
  SCENE,
  type Side,
  type Swing,
  swingOn,
  type Weighing,
} from '~/features/settings/lib/scales';
import { triggerHaptic } from '~/services/haptics';
import { fitFontSize } from '~/utils/fitFontSize';

// Made by scripts/render-scales.py, which also has the frames below.
const STAND = require('../../../../assets/scales/stand.webp');
const BEAM = require('../../../../assets/scales/beam.webp');
const PAN = require('../../../../assets/scales/pan.webp');
/** The pan's front again, over what lies in it. */
const PAN_FRONT = require('../../../../assets/scales/pan-front.webp');
const CLOCK = require('../../../../assets/scales/clock.webp');

interface Frame {
  x: number;
  y: number;
  width: number;
  height: number;
}
/** Each picture round its pivot, or for a pan round the hook it hangs from. */
const STAND_FRAME: Frame = { x: -60, y: -34, width: 120, height: 248 };
const BEAM_FRAME: Frame = { x: -124, y: -24, width: 248, height: 48 };
const PAN_FRAME: Frame = { x: -68, y: -2, width: 136, height: 152 };
/** A clock's picture has room round it for its shadow. */
const CLOCK_FRAME = CLOCK_SIZE * 1.24;

/** The brass plate on the foot, with the sign on it. The labels stand beside it. */
const PLATE_Y = PIVOT.y + 184.8;
const PLATE_INK = '#4B2C1B';
const LABEL = { width: 121, size: 27, inset: 1.5 } as const;
/** The unpaid part of the hour, on the clock's own scale. */
const DIAL = 39.6;
const UNPAID_INK = '#9E3140';

/** The first hour is weighed by then, so building the rest of the pile slows nothing. */
const PILE_READY_MS = 2800;
/** How far the beam and the pans follow the phone as it is tilted. */
const LEAN = { beam: 16, mostBeam: 5, pan: 24, mostPan: 8 } as const;
const SWAY = { mass: 1, stiffness: 55, damping: 7 };

type Poses = Record<Side, Pose[]>;
const NOWHERE: Pose[] = Array.from({ length: MOST + 1 }, () => ({
  x: 0,
  y: 0,
  scale: 1,
  turn: 0,
  opacity: 0,
}));

function leaning(lean: number, by: number, most: number): number {
  'worklet';
  return -Math.max(-most, Math.min(most, lean * by));
}

function Part({ source, frame, scale }: { source: number; frame: Frame; scale: number }) {
  return (
    <Image
      source={source}
      contentFit="fill"
      style={{ width: frame.width * scale, height: frame.height * scale }}
    />
  );
}

/** Tells the scales how the phone is held. Mounted only while they are on screen. */
function LeanSensor({ lean }: { lean: SharedValue<number> }) {
  const { sensor } = useAnimatedSensor(SensorType.GRAVITY);
  useAnimatedReaction(
    () => leanOf(sensor.value.x),
    (now, before) => {
      if (now !== before) lean.value = withSpring(now, SWAY);
    },
  );
  return null;
}

interface Motion {
  weighing: SharedValue<Weighing>;
  time: SharedValue<number>;
  start: SharedValue<Poses>;
  swing: SharedValue<Swing>;
  lean: SharedValue<number>;
}

/** One clock or note, wherever the weighing has it. */
function Load({
  side,
  index,
  motion: { weighing, time, start },
  scale,
  size,
  children,
}: {
  side: Side;
  index: number;
  motion: Motion;
  scale: number;
  size: { width: number; height: number };
  children: React.ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    const from = start.value[side][index]!;
    const pose = poseOf(weighing.value, side, index, time.value, from);
    return {
      opacity: pose.opacity,
      transform: [
        { translateX: pose.x * scale },
        { translateY: pose.y * scale },
        { rotate: `${pose.turn}deg` },
        { scale: pose.scale },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        styles.load,
        {
          left: (-PAN_FRAME.x - size.width / 2) * scale,
          top: (-PAN_FRAME.y + PAN_FLOOR - size.height / 2) * scale,
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

/** A pan on its chains, with what lies in it between its back and its front. */
function Pan({
  side,
  motion: { swing, lean },
  scale,
  children,
}: {
  side: Side;
  motion: Motion;
  scale: number;
  children: React.ReactNode;
}) {
  const arm = side === 'money' ? ARM : -ARM;
  const style = useAnimatedStyle(() => {
    const turn = swing.value.tilt + leaning(lean.value, LEAN.beam, LEAN.mostBeam);
    const angle = (turn * Math.PI) / 180;
    const hang = swing.value.hang + leaning(lean.value, LEAN.pan, LEAN.mostPan);
    return {
      transform: [
        { translateX: arm * (Math.cos(angle) - 1) * scale },
        { translateY: arm * Math.sin(angle) * scale },
        { rotate: `${hang}deg` },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        styles.part,
        {
          left: (PIVOT.x + arm + PAN_FRAME.x) * scale,
          top: (PIVOT.y + PAN_FRAME.y) * scale,
          transformOrigin: ['50%', -PAN_FRAME.y * scale, 0],
        },
        style,
      ]}
    >
      <Part source={PAN} frame={PAN_FRAME} scale={scale} />
      {children}
      <View style={StyleSheet.absoluteFill}>
        <Part source={PAN_FRONT} frame={PAN_FRAME} scale={scale} />
      </View>
    </Animated.View>
  );
}

function Beam({ motion: { swing, lean }, scale }: { motion: Motion; scale: number }) {
  const style = useAnimatedStyle(() => {
    const turn = swing.value.tilt + leaning(lean.value, LEAN.beam, LEAN.mostBeam);
    return { transform: [{ rotate: `${turn}deg` }] };
  });
  return (
    <Animated.View
      style={[
        styles.part,
        { left: (PIVOT.x + BEAM_FRAME.x) * scale, top: (PIVOT.y + BEAM_FRAME.y) * scale },
        style,
      ]}
    >
      <Part source={BEAM} frame={BEAM_FRAME} scale={scale} />
    </Animated.View>
  );
}

/** Half of the sign on the plate: "=" while the scales are level, ">" or "<" while they tip. */
function SignStroke({
  half,
  swing,
  scale,
}: {
  half: -1 | 1;
  swing: SharedValue<Swing>;
  scale: number;
}) {
  const style = useAnimatedStyle(() => {
    const { sign } = swing.value;
    return {
      transform: [
        { translateY: half * (3.4 - 0.7 * Math.abs(sign)) * scale },
        { rotate: `${half * sign * 22}deg` },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        styles.stroke,
        {
          left: (PIVOT.x - 6.8) * scale,
          top: (PLATE_Y - 1.35) * scale,
          width: 13.6 * scale,
          height: 2.7 * scale,
          borderRadius: 1.35 * scale,
        },
        style,
      ]}
    />
  );
}

/** The money in the pan: the user's own, as on the Multi currency page. */
export interface PanMoney {
  symbol: string;
  stock: NoteStock;
  place: PlaceId;
}

const PanNote = React.memo(function PanNoteImpl({
  money,
  scale,
}: {
  money: PanMoney;
  scale: number;
}) {
  const { length } = [...money.symbol];
  const size = length <= 1 ? 24 : length === 2 ? 19 : 14;
  return (
    <View>
      <Banknote
        stock={money.stock}
        place={money.place}
        width={NOTE_SIZE.width * scale}
        corner={3.5 * scale}
        shadow="0 1px 4px rgba(58, 38, 24, 0.32)"
      />
      <Text
        variant="title"
        numberOfLines={1}
        allowFontScaling={false}
        style={[
          styles.symbol,
          {
            left: 11 * scale,
            top: 11 * scale,
            color: money.stock.ink,
            fontSize: size * scale,
            lineHeight: 26 * scale,
          },
        ]}
      >
        {money.symbol}
      </Text>
    </View>
  );
});

function Label({
  text,
  size,
  side,
  scale,
}: {
  text: string;
  size: number;
  side: Side;
  scale: number;
}) {
  const width = LABEL.width * scale;
  const inset = LABEL.inset * scale;
  return (
    <View
      style={[
        styles.label,
        { top: PLATE_Y * scale - 30, width },
        side === 'time' ? { left: inset } : { right: inset },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View
        key={text}
        entering={FadeInDown.duration(280).withInitialValues({ transform: [{ translateY: 12 }] })}
        exiting={FadeOutUp.duration(140)}
      >
        <Text
          variant="display"
          numberOfLines={1}
          allowFontScaling={false}
          style={{ fontSize: size, lineHeight: size * 1.24 }}
        >
          {text}
        </Text>
      </Animated.View>
    </View>
  );
}

interface ScalesProps {
  period: Period;
  /** Changes with the pay that was saved, which puts new money in the pan. */
  payKey: string;
  /** What an hour is worth, to tell a raise from a cut. */
  rate: number;
  /** "188h" and "RM4,800", beside the foot. */
  hours: string;
  pay: string;
  money: PanMoney;
  /** How many minutes of the hour are paid. The rest is tinted on a single clock. */
  paidMinutes: number;
  /** Whether there is any pay. Without it, time alone tips the scales. */
  hasPay?: boolean;
  width: number;
  /** On screen, so the scales follow the phone as it is tilted. */
  isShown: boolean;
}

/**
 * A pair of scales with the user's time in one pan and the money it pays in
 * the other. A longer period puts more clocks in, which tips it, until as many
 * notes bring it level again. New pay changes the money for heavier or lighter.
 */
export function Scales({
  period,
  payKey,
  rate,
  hours,
  pay,
  money,
  paidMinutes,
  hasPay = true,
  width,
  isShown,
}: ScalesProps) {
  const reduceMotion = useReducedMotion();
  const scale = width / SCENE.width;

  const [scene, setScene] = useState(() => {
    const kind = reduceMotion ? 'still' : 'open';
    const weighing: Weighing = { kind, from: period, to: period, hasPay, isRaise: false };
    return { period, payKey, rate, weighing };
  });
  if (scene.payKey !== payKey || scene.period !== period) {
    const kind = reduceMotion ? 'still' : scene.payKey !== payKey ? 'pay' : 'count';
    const isRaise = rate >= scene.rate;
    const weighing: Weighing = { kind, from: scene.period, to: period, hasPay, isRaise };
    setScene({ period, payKey, rate, weighing });
  }
  const { weighing: next } = scene;

  const weighing = useSharedValue(next);
  const start = useSharedValue<Poses>({ time: NOWHERE, money: NOWHERE });
  const length = useSharedValue(lengthOf(next));
  const time = useSharedValue(reduceMotion ? lengthOf(next) : 0);
  const swing = useSharedValue<Swing>(
    reduceMotion ? restOf(next) : { time: 0, tilt: 0, speed: 0, hang: 0, hangSpeed: 0, sign: 0 },
  );
  const lean = useSharedValue(0);
  const push = useSharedValue(0);
  const motion: Motion = { weighing, time, start, swing, lean };

  // The loop runs only while something moves. `woken` tells an old wish to stop
  // it from the one that followed a new tap.
  const woken = useRef(0);
  const wake = useSharedValue(0);
  const stop = (since: number) => {
    if (since === woken.current) loop.setActive(false);
  };
  const loop = useFrameCallback(({ timeSincePreviousFrame }) => {
    const ms = Math.min(32, timeSincePreviousFrame ?? 16);
    const now = swingOn(swing.value, weighing.value, ms, push.value);
    time.value = Math.min(length.value, now.time);
    if (push.value === 0 && isAtRest(now, weighing.value)) {
      swing.value = restOf(weighing.value);
      scheduleOnRN(stop, wake.value);
    } else {
      swing.value = now;
    }
  }, false);
  const run = () => {
    woken.current += 1;
    wake.value = woken.current;
    loop.setActive(true);
  };

  useEffect(() => {
    const sides: Side[] = ['time', 'money'];
    scheduleOnUI(() => {
      'worklet';
      // From where everything is now, which is in the air after a quick second tap.
      const [timeNow, moneyNow] = sides.map((side) =>
        start.value[side].map((from, index) =>
          poseOf(weighing.value, side, index, time.value, from),
        ),
      );
      start.value = { time: timeNow!, money: moneyNow! };
      weighing.value = next;
      length.value = lengthOf(next);
      time.value = next.kind === 'still' ? length.value : 0;
      swing.value = next.kind === 'still' ? restOf(next) : { ...swing.value, time: 0 };
    });
    if (next.kind !== 'still') run();
    if (next.kind !== 'pay') return undefined;
    const lands = setTimeout(() => void triggerHaptic('medium'), NEW_PAY_LANDS_MS);
    return () => clearTimeout(lands);
    // Everything else here is shared values and a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next]);

  const [isPileReady, setIsPileReady] = useState(false);
  useEffect(() => {
    const ready = setTimeout(() => setIsPileReady(true), PILE_READY_MS);
    return () => clearTimeout(ready);
  }, []);
  const most = isPileReady ? MOST : PILE[period];

  const pushPan = ({ nativeEvent }: GestureResponderEvent) => {
    if (reduceMotion) return;
    push.value = nativeEvent.locationX < width / 2 ? -1 : 1;
    run();
  };

  const clockSize = { width: CLOCK_FRAME, height: CLOCK_FRAME };
  // Both sides in one size, as the two halves of a sum.
  const labelSize = Math.min(
    ...[hours, pay].map((text) => fitFontSize(text, LABEL.width * scale, LABEL.size * scale)),
  );
  return (
    <Pressable
      onPressIn={pushPan}
      onPressOut={() => {
        push.value = 0;
      }}
      accessibilityRole="image"
      accessibilityLabel={hasPay ? `${hours} = ${pay}` : hours}
      style={{ width, height: SCENE.height * scale }}
    >
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View
          style={[
            styles.part,
            { left: (PIVOT.x + STAND_FRAME.x) * scale, top: (PIVOT.y + STAND_FRAME.y) * scale },
          ]}
        >
          <Part source={STAND} frame={STAND_FRAME} scale={scale} />
        </View>
        <SignStroke half={-1} swing={swing} scale={scale} />
        <SignStroke half={1} swing={swing} scale={scale} />
        <Pan side="time" motion={motion} scale={scale}>
          {Array.from({ length: most }, (_, index) => (
            <Load
              key={index}
              side="time"
              index={index}
              motion={motion}
              scale={scale}
              size={clockSize}
            >
              <Image
                source={CLOCK}
                contentFit="fill"
                style={{ width: CLOCK_FRAME * scale, height: CLOCK_FRAME * scale }}
              />
              {index === 0 && period === 'hour' && paidMinutes < 60 ? (
                <Animated.View
                  entering={FadeIn.delay(300).duration(200)}
                  exiting={FadeOut.duration(100)}
                  style={StyleSheet.absoluteFill}
                >
                  <Svg width="100%" height="100%" viewBox="-62 -62 124 124">
                    <Path
                      d={slicePath({ x: 0, y: 0 }, DIAL, paidMinutes)}
                      fill={UNPAID_INK}
                      opacity={0.2}
                    />
                  </Svg>
                </Animated.View>
              ) : null}
            </Load>
          ))}
        </Pan>
        <Pan side="money" motion={motion} scale={scale}>
          {/* The first note lies in front, and the one it replaces leaves over the others. */}
          {hasPay
            ? [...Array.from({ length: most - 1 }, (_, i) => most - 1 - i), MOST, 0].map(
                (index) => (
                  <Load
                    key={index}
                    side="money"
                    index={index}
                    motion={motion}
                    scale={scale}
                    size={NOTE_SIZE}
                  >
                    <PanNote money={money} scale={scale} />
                  </Load>
                ),
              )
            : null}
        </Pan>
        <Beam motion={motion} scale={scale} />
        <Label text={hours} size={labelSize} side="time" scale={scale} />
        <Label text={pay} size={labelSize} side="money" scale={scale} />
      </View>
      {isShown && !reduceMotion ? <LeanSensor lean={lean} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  part: {
    position: 'absolute',
  },
  load: {
    position: 'absolute',
  },
  stroke: {
    position: 'absolute',
    backgroundColor: PLATE_INK,
  },
  symbol: {
    position: 'absolute',
  },
  label: {
    position: 'absolute',
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
