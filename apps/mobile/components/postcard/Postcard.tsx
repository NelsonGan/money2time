import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { Text } from '~/components/ui/text';
import { TurningText } from '~/components/ui/turning-text';
import { useResolvedTheme } from '~/context/ThemeContext';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { translateIn } from '~/lib/i18n';

import { FallingPetals } from './FallingPetals';
import { placeNameKey } from './places';
import { PostageStamp } from './PostageStamp';
import { PostcardScene, SCENE_GROUND, SCENE_HEIGHT, SCENE_WIDTH } from './PostcardScene';
import { type PlaceId, POSTCARD_CHICK, POSTCARD_SCENES } from './scenes.generated';

const NIGHT_SKY = ['#1B2550', '#36446F'] as const;
const SKY_MS = 520;
/** How far below the horizon the chick's feet are: it stands nearer than the place. */
const CHICK_NEARER = 6;
/** On a tablet the card stops growing here, and gets a wider sky instead. */
const MAX_HEIGHT = 236;
/** What is left of the card above the keyboard. */
const LOW_HEIGHT = 74;

/** `[x, y, size, opacity]`: x and y as shares of the sky. */
const STARS = [
  [0.05, 0.62, 1.1, 0.5],
  [0.1, 0.44, 0.8, 0.4],
  [0.17, 0.7, 0.9, 0.55],
  [0.24, 0.5, 1.2, 0.65],
  [0.31, 0.62, 0.8, 0.4],
  [0.37, 0.42, 1, 0.5],
  [0.42, 0.56, 1.3, 0.7],
  [0.46, 0.34, 0.8, 0.45],
  [0.58, 0.12, 1.1, 0.6],
  [0.63, 0.3, 0.8, 0.4],
  [0.72, 0.1, 1.3, 0.7],
  [0.77, 0.26, 0.9, 0.5],
  [0.8, 0.44, 1, 0.55],
  [0.86, 0.5, 0.8, 0.4],
  [0.94, 0.46, 1.2, 0.6],
  [0.97, 0.58, 0.9, 0.45],
] as const;

/** The sun by day, the moon and the stars by night, in the same corner of the sky. */
function SkyLights({ night, width, height }: { night: boolean; width: number; height: number }) {
  const x = width * 0.465;
  const y = height * 0.14;
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      {night ? (
        <>
          {STARS.map(([sx, sy, size, opacity]) => (
            <Circle
              key={`${sx}`}
              cx={sx * width}
              cy={sy * height}
              r={size}
              fill="#FFFFFF"
              opacity={opacity}
            />
          ))}
          <Circle cx={x} cy={y} r={19} fill="#FFF4CF" opacity={0.08} />
          <Circle cx={x} cy={y} r={14} fill="#FFF4CF" opacity={0.1} />
          <Path
            d={`M${x + 3.4} ${y - 9.4}A9.6 9.6 0 1 0 ${x + 9.4} ${y + 3.6}A7.6 7.6 0 0 1 ${x + 3.4} ${y - 9.4}Z`}
            fill="#FFF1C4"
          />
        </>
      ) : (
        <>
          <Circle cx={x} cy={y} r={22} fill="#FFFFFF" opacity={0.22} />
          <Circle cx={x} cy={y} r={15} fill="#FFFFFF" opacity={0.3} />
          <Circle cx={x} cy={y} r={9.4} fill="#FFFBEF" opacity={0.95} />
        </>
      )}
    </Svg>
  );
}

/** The chick has come along: two hops for every new place. */
function Traveller({ hop, night, scale }: { hop: number; night: boolean; scale: number }) {
  const reduceMotion = useReducedMotion();
  const jump = useSharedValue(0);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduceMotion) return;
    jump.set(
      withDelay(
        260,
        withSequence(
          withTiming(1, { duration: 190, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 170, easing: Easing.in(Easing.quad) }),
          withTiming(0.46, { duration: 140, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 130, easing: Easing.in(Easing.quad) }),
        ),
      ),
    );
  }, [hop, jump, reduceMotion]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -jump.get() * 17 }, { rotateZ: `${jump.get() * -5}deg` }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.chick,
        {
          left: (11 - POSTCARD_CHICK.margin) * scale,
          bottom: (SCENE_GROUND - CHICK_NEARER - POSTCARD_CHICK.margin) * scale,
        },
        style,
      ]}
    >
      <Image
        source={night ? POSTCARD_CHICK.night : POSTCARD_CHICK.day}
        contentFit="fill"
        style={{ width: POSTCARD_CHICK.w * scale, height: POSTCARD_CHICK.h * scale }}
      />
    </Animated.View>
  );
}

interface PostcardProps {
  place: PlaceId;
  /** The language it is written in, which can be ahead of the app's while one is being picked. */
  locale: string;
  currencyCode: string;
  currencySymbol: string;
  /** Room for a sheet's grabber above the greeting. */
  topInset?: number;
  /** Only the foot of the scene, without the words: for when the keyboard is up. */
  low?: boolean;
}

/**
 * A postcard from where the chosen language or currency is at home: the place
 * stands up out of the ground piece by piece, the greeting is in the language,
 * and the stamp is in the currency. In the dark theme it is night there, with
 * the lights on.
 */
export function Postcard({
  place,
  locale,
  currencyCode,
  currencySymbol,
  topInset = 0,
  low = false,
}: PostcardProps) {
  const night = useResolvedTheme() === 'dark';
  const reduceMotion = useReducedMotion();
  const { contentWidth } = useDeviceLayout();
  const [width, setWidth] = useState(0);
  const [shower, setShower] = useState<{ id: number; place: PlaceId } | null>(null);
  const [skies, setSkies] = useState([{ id: 0, place }]);
  const topSky = skies.at(-1)!;
  if (topSky.place !== place) setSkies([topSky, { id: topSky.id + 1, place }]);

  // The guess holds the card's place until it has been laid out.
  const height = Math.min(MAX_HEIGHT, ((width || contentWidth) / SCENE_WIDTH) * SCENE_HEIGHT);
  const scale = height / SCENE_HEIGHT;
  const scene = POSTCARD_SCENES[place];
  const nameKey = placeNameKey(place);
  const name = nameKey ? translateIn(locale, nameKey) : '';
  const greeting = translateIn(locale, 'postcard.greeting');

  const handleArrive = useCallback(
    (arrived: PlaceId) => {
      if (!reduceMotion) setShower((last) => ({ id: (last?.id ?? 0) + 1, place: arrived }));
    },
    [reduceMotion],
  );
  const handleShowered = useCallback(() => setShower(null), []);

  const groundColor = scene.ground[night ? 1 : 0];
  const groundStyle = useAnimatedStyle(
    () => ({ backgroundColor: withTiming(groundColor, { duration: SKY_MS }) }),
    [groundColor],
  );

  return (
    <View
      className="w-full overflow-hidden"
      style={{ height: low ? LOW_HEIGHT : height + topInset }}
      onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={[greeting, name].filter(Boolean).join(' ')}
    >
      {night ? (
        <LinearGradient colors={NIGHT_SKY} style={StyleSheet.absoluteFill} />
      ) : (
        skies.map((sky, index) => (
          <Animated.View
            key={sky.id}
            style={StyleSheet.absoluteFill}
            entering={index === 0 ? undefined : FadeIn.duration(SKY_MS)}
          >
            <LinearGradient
              colors={POSTCARD_SCENES[sky.place].sky}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        ))
      )}
      {width > 0 ? (
        <View style={[styles.stage, { height }]}>
          <SkyLights night={night} width={width} height={height} />
          <PostcardScene
            place={place}
            night={night}
            width={width}
            height={height}
            onArrive={handleArrive}
          />
          <Animated.View style={[styles.ground, { height: SCENE_GROUND * scale }, groundStyle]} />
          <Traveller hop={topSky.id} night={night} scale={scale} />
          {shower ? (
            <FallingPetals
              key={shower.id}
              place={shower.place}
              night={night}
              width={width}
              height={height}
              scale={scale}
              onDone={handleShowered}
            />
          ) : null}
        </View>
      ) : null}

      <View pointerEvents="none" style={[styles.words, { top: topInset + 13 }, low && styles.gone]}>
        <TurningText
          variant="headingSm"
          className={night ? 'text-white' : 'text-[#2A2F3E]'}
          numberOfLines={1}
        >
          {greeting}
        </TurningText>
        {name ? (
          <TurningText
            variant="caption"
            className={night ? 'text-white/75' : 'text-[#2A2F3E]/70'}
            numberOfLines={1}
            delay={90}
          >
            {name}
          </TurningText>
        ) : (
          <Text variant="caption"> </Text>
        )}
      </View>
      <View pointerEvents="none" style={[styles.stamp, { top: topInset + 13 }, low && styles.gone]}>
        <PostageStamp code={currencyCode} symbol={currencySymbol} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  ground: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  chick: { position: 'absolute' },
  words: { position: 'absolute', left: 16, right: '46%' },
  stamp: { position: 'absolute', right: 15 },
  gone: { opacity: 0 },
});
