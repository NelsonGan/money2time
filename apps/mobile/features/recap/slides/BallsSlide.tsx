import React, { useCallback, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { CategoryArt } from '../components/CategoryArt';
import { Enter } from '../components/Enter';
import { Headline, HeavyText } from '../components/RecapText';
import { useBeats } from '../hooks/useBeats';
import { type Ball, ballRadii, hopTopBall, initialBalls, stepBalls } from '../lib/ballPhysics';
import { clayShadow } from '../lib/clay';
import { CLAY } from '../lib/recapArt';
import { recapValue } from '../lib/recapFormat';
import { skyInk } from '../lib/recapSky';
import type { RecapCategory } from '../lib/recapStats';
import { useRecapStory } from '../story';

const BALLS: { color: string; ink: string }[] = [
  { color: CLAY.terracotta, ink: CLAY.cream },
  { color: CLAY.teal, ink: '#FFFDF6' },
  { color: '#8E3B5E', ink: CLAY.cream },
  { color: CLAY.blue, ink: '#FFFDF6' },
  { color: CLAY.sage, ink: '#FFFDF6' },
  { color: CLAY.cream, ink: CLAY.ink },
];
const DROP_AT = 500;
const HINT_AT = 3200;

/** The top categories as clay balls, sized by what they took, to throw around. */
export function BallsSlide() {
  const { stage, stats, settings, reduceMotion } = useRecapStory();
  const { column } = stage;
  const ink = skyInk('balls');
  const top = stats.categories[0];
  const headline = column * 0.3;
  const width = Math.min(stage.width, column * 1.04);
  const height = Math.max(120, stage.height - stage.top - headline - stage.bottom * 0.55);

  const radii = useMemo(
    () =>
      ballRadii(
        stats.categories.map(({ value }) => value),
        width,
        height,
      ),
    [height, stats.categories, width],
  );
  const start = useMemo(() => {
    const balls = initialBalls(radii, width, stage.top + headline);
    if (!reduceMotion) return balls;
    // No falling: show the pile as it ends up.
    for (let frame = 0; frame < 600; frame += 1) stepBalls(balls, width, height, 1 / 60, -1);
    return balls;
  }, [headline, height, radii, reduceMotion, stage.top, width]);

  const balls = useSharedValue<Ball[]>(start);
  const held = useSharedValue(-1);
  const calm = useSharedValue(0);
  const touched = useSharedValue(false);

  // The ball on top hops by itself, to show that they can be thrown.
  const hop = useCallback(() => {
    if (reduceMotion) return;
    scheduleOnUI(() => {
      'worklet';
      if (touched.value) return;
      balls.modify((current) => {
        'worklet';
        hopTopBall(current, width);
        return current;
      });
      calm.value = 0;
    });
  }, [balls, calm, reduceMotion, touched, width]);

  useFrameCallback(({ timeSincePreviousFrame, timeSinceFirstFrame }) => {
    if (!reduceMotion && timeSinceFirstFrame < DROP_AT) return;
    // A pile that has lain still for a moment costs nothing until it is touched.
    if (calm.value > 20 && held.value < 0) return;
    let moving = true;
    balls.modify((current) => {
      'worklet';
      moving = stepBalls(current, width, height, (timeSincePreviousFrame ?? 16) / 1000, held.value);
      return current;
    });
    calm.value = moving ? 0 : calm.value + 1;
  });

  useBeats([
    [DROP_AT + 760, 'heavy'],
    [DROP_AT + 980, 'medium'],
    [DROP_AT + 1160, 'medium'],
    [DROP_AT + 1340, 'light'],
    [HINT_AT + 500, hop],
    [HINT_AT + 3700, hop],
  ]);

  return (
    <View style={[StyleSheet.absoluteFill, { paddingTop: stage.top }]}>
      <View style={{ height: headline, alignItems: 'center', gap: column * 0.015 }}>
        <Headline
          text={I18n.t(stats.unit === 'hours' ? 'recap.balls_title' : 'recap.balls_title_money', {
            name: top.label,
          })}
          color={ink}
          width={column * 0.88}
          max={column * 0.098}
        />
        <Enter delay={HINT_AT}>
          <HeavyText size={column * 0.04} color={ink} width={column * 0.9} style={styles.hint}>
            {I18n.t('recap.balls_hint')}
          </HeavyText>
        </Enter>
      </View>
      <View style={{ width, height, alignSelf: 'center' }}>
        {stats.categories.map((category, index) => (
          <CategoryBall
            key={category.id}
            category={category}
            value={recapValue(category.value, stats.unit, settings)}
            index={index}
            radius={radii[index]}
            balls={balls}
            held={held}
            calm={calm}
            touched={touched}
          />
        ))}
      </View>
    </View>
  );
}

function CategoryBall({
  category,
  value,
  index,
  radius,
  balls,
  held,
  calm,
  touched,
}: {
  category: RecapCategory;
  value: string;
  index: number;
  radius: number;
  balls: SharedValue<Ball[]>;
  held: SharedValue<number>;
  calm: SharedValue<number>;
  touched: SharedValue<boolean>;
}) {
  const { hold, release } = useRecapStory();
  const { color, ink } = BALLS[index % BALLS.length];
  const grip = useSharedValue({ x: 0, y: 0 });

  const pickedUp = useCallback(() => {
    hold();
    void triggerHaptic('light');
  }, [hold]);
  const pan = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .onBegin(() => {
          const ball = balls.value[index];
          grip.value = { x: ball.x, y: ball.y };
          held.value = index;
          calm.value = 0;
          touched.value = true;
          scheduleOnRN(pickedUp);
        })
        .onUpdate((event) => {
          balls.modify((current) => {
            'worklet';
            const ball = current[index];
            ball.x = grip.value.x + event.translationX;
            ball.y = grip.value.y + event.translationY;
            ball.vx = event.velocityX;
            ball.vy = event.velocityY;
            return current;
          });
        })
        .onFinalize(() => {
          if (held.value === index) held.value = -1;
          calm.value = 0;
          scheduleOnRN(release);
        }),
    [balls, calm, grip, held, index, pickedUp, release, touched],
  );

  useEffect(
    () => () => {
      if (held.value === index) held.value = -1;
    },
    [held, index],
  );

  const style = useAnimatedStyle(() => {
    const ball = balls.value[index];
    const grabbed = held.value === index;
    return {
      zIndex: grabbed ? 10 : 0,
      transform: [
        { translateX: ball.x - radius },
        { translateY: ball.y - radius },
        // Leans with its sideways speed, but its label always ends upright.
        { rotate: `${Math.max(-22, Math.min(22, ball.vx * 0.03))}deg` },
        { scale: grabbed ? 1.05 : 1 },
      ],
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        accessible
        accessibilityLabel={`${category.label}, ${value}`}
        style={[
          styles.ball,
          {
            width: radius * 2,
            height: radius * 2,
            borderRadius: radius,
            backgroundColor: color,
            boxShadow: clayShadow(radius * 1.5),
            paddingHorizontal: radius * 0.2,
          },
          style,
        ]}
      >
        <CategoryArt category={category} size={radius * 0.72} />
        <HeavyText
          size={radius * 0.235}
          color={ink}
          width={radius * 1.6}
          style={{ marginTop: radius * 0.03 }}
        >
          {category.label}
        </HeavyText>
        <HeavyText
          size={radius * 0.33}
          color={ink}
          width={radius * 1.6}
          style={{ marginTop: -radius * 0.04 }}
        >
          {value}
        </HeavyText>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  ball: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  hint: { opacity: 0.8 },
});
