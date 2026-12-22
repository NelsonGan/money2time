import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import { CategoryArt } from '../components/CategoryArt';
import { Enter } from '../components/Enter';
import { Confetti } from '../components/Party';
import { Headline, HeavyText } from '../components/RecapText';
import { clayShadow } from '../lib/clay';
import { CLAY } from '../lib/recapArt';
import { skyInk } from '../lib/recapSky';
import { guessOptions } from '../lib/recapSlides';
import type { RecapCategory } from '../lib/recapStats';
import { useRecapStory } from '../story';

const TILE_COLORS = [CLAY.cream, '#FFE0B8', '#FFF3DF', '#FFD9C2'];
/** Long enough to enjoy being right before the answer slide plays. */
const ANSWER_MS = 1900;

/** "What took the most of your time?" The story waits here for a guess. */
export function GuessSlide() {
  const { stage, stats, next, reading } = useRecapStory();
  const { column } = stage;
  const ink = skyInk('guess');
  const options = useMemo(
    () => guessOptions(stats.categories, stats.year),
    [stats.categories, stats.year],
  );
  const answer = stats.categories[0];
  const [picked, setPicked] = useState<string | null>(null);
  const isRight = picked === answer.id;

  const result = isRight
    ? I18n.t('recap.guess_right')
    : I18n.t('recap.guess_wrong', { name: answer.label });

  const nextRef = useRef(next);
  nextRef.current = next;
  useEffect(() => {
    if (picked === null) return undefined;
    if (reading) {
      AccessibilityInfo.announceForAccessibility(result);
      return undefined;
    }
    const timer = setTimeout(() => nextRef.current(), ANSWER_MS);
    return () => clearTimeout(timer);
  }, [picked, reading, result]);

  const title =
    picked === null
      ? I18n.t(stats.unit === 'hours' ? 'recap.guess_title' : 'recap.guess_title_money')
      : result;
  const tile = Math.min(column * 0.42, stage.height * 0.21);

  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.slide,
        { paddingTop: stage.top, paddingBottom: stage.bottom, gap: column * 0.07 },
      ]}
    >
      <View style={{ height: column * 0.34, justifyContent: 'flex-end' }}>
        <Headline
          key={title}
          text={title}
          color={ink}
          width={column * 0.88}
          max={column * 0.105}
          delay={picked === null ? undefined : 0}
        />
      </View>
      <View style={{ gap: column * 0.05 }}>
        {[options.slice(0, 2), options.slice(2)].map((row, line) => (
          <View key={line} style={[styles.row, { gap: column * 0.05 }]}>
            {row.map((option, place) => (
              <Enter key={option.id} kind="pop" delay={450 + (line * 2 + place) * 110}>
                <GuessTile
                  option={option}
                  size={tile}
                  color={TILE_COLORS[line * 2 + place]}
                  state={
                    picked === null
                      ? 'open'
                      : option.id === answer.id
                        ? 'answer'
                        : option.id === picked
                          ? 'missed'
                          : 'other'
                  }
                  onPick={() => {
                    if (picked !== null) return;
                    void triggerHaptic(option.id === answer.id ? 'success' : 'medium');
                    setPicked(option.id);
                  }}
                />
              </Enter>
            ))}
          </View>
        ))}
      </View>
      <View style={{ height: column * 0.1, justifyContent: 'center' }}>
        {picked === null ? (
          <Enter delay={1000}>
            <HeavyText size={column * 0.046} color={ink} width={column * 0.9}>
              {I18n.t('recap.guess_hint')}
            </HeavyText>
          </Enter>
        ) : null}
      </View>
      {isRight ? <Confetti x={stage.width / 2} y={stage.height * 0.55} /> : null}
    </View>
  );
}

function GuessTile({
  option,
  size,
  color,
  state,
  onPick,
}: {
  option: RecapCategory;
  size: number;
  color: string;
  state: 'open' | 'answer' | 'missed' | 'other';
  onPick: () => void;
}) {
  const { claimTouch, reduceMotion } = useRecapStory();
  const press = useSharedValue(0);
  const result = useSharedValue(0);
  const shake = useSharedValue(0);

  useEffect(() => {
    if (state === 'open') return;
    result.value = state === 'answer' ? withDelay(120, withSpring(1)) : withTiming(-1);
    if (state === 'missed' && !reduceMotion) {
      shake.value = withSequence(
        withTiming(1, { duration: 60 }),
        withTiming(-1, { duration: 90 }),
        withTiming(0.6, { duration: 80 }),
        withTiming(0, { duration: 80 }),
      );
    }
  }, [reduceMotion, result, shake, state]);

  const style = useAnimatedStyle(() => ({
    opacity: result.value < 0 ? 1 + result.value * 0.55 : 1,
    transform: reduceMotion
      ? []
      : [
          { translateX: shake.value * 9 },
          { scale: 1 - press.value * 0.06 + Math.max(0, result.value) * 0.09 },
          { rotate: `${Math.max(0, result.value) * -3}deg` },
        ],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={option.label}
      accessibilityState={{ selected: state === 'answer', disabled: state !== 'open' }}
      onPressIn={() => {
        claimTouch();
        press.value = withSpring(1);
      }}
      onPressOut={() => {
        press.value = withSpring(0);
      }}
      onPress={onPick}
    >
      <Animated.View
        style={[
          styles.tile,
          {
            width: size,
            height: size,
            borderRadius: size * 0.2,
            padding: size * 0.08,
            gap: size * 0.06,
            backgroundColor: state === 'answer' ? CLAY.mustard : color,
            boxShadow: clayShadow(size * 0.42),
          },
          style,
        ]}
      >
        <CategoryArt category={option} size={size * 0.44} />
        <HeavyText size={size * 0.128} color={CLAY.ink} width={size * 0.84}>
          {option.label}
        </HeavyText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  slide: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', justifyContent: 'center' },
  tile: { alignItems: 'center', justifyContent: 'center' },
});
