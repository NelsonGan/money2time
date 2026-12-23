import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Cutout } from './PostcardScene';
import { type PlaceId, POSTCARD_SCENES } from './scenes.generated';

const COUNT = 16;
/** The last one has landed by then, and the card lies still again. */
const SHOWER_MS = 8600;

/** The same shower every time: `n` picks a number from 0 to 1 for a petal. */
const chance = (petal: number, n: number) => {
  const value = Math.sin(petal * 127.1 + n * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

const Petal = memo(function PetalImpl({
  index,
  clock,
  width,
  height,
  children,
}: {
  index: number;
  clock: SharedValue<number>;
  width: number;
  height: number;
  children: React.ReactNode;
}) {
  const start = chance(index, 1) * 4000;
  const duration = 3300 + chance(index, 2) * 1300;
  const from = (index + chance(index, 3)) * (width / COUNT) + 20;
  const drift = 18 + chance(index, 4) * 34;
  const swing = 5 + chance(index, 5) * 9;
  const turns = (chance(index, 6) - 0.5) * 620;
  const size = 0.62 + chance(index, 7) * 0.46;

  const style = useAnimatedStyle(() => {
    const share = (clock.get() - start) / duration;
    const falling = share > 0 && share < 1;
    return {
      opacity: falling ? Math.min(1, (1 - share) * 6) : 0,
      transform: [
        { translateX: from - drift * share + Math.sin(share * 9 + index) * swing },
        { translateY: -16 + share * (height + 8) },
        { rotateZ: `${index * 40 + share * turns}deg` },
        { scale: size },
      ],
    };
  });
  return <Animated.View style={[styles.petal, style]}>{children}</Animated.View>;
});

/** What falls when a place has just arrived: its blossom, its leaves or its snow, once. */
export function FallingPetals({
  place,
  night,
  width,
  height,
  scale,
  onDone,
}: {
  place: PlaceId;
  night: boolean;
  width: number;
  height: number;
  scale: number;
  onDone: () => void;
}) {
  const clock = useSharedValue(0);
  const scene = POSTCARD_SCENES[place];

  React.useEffect(() => {
    clock.set(0);
    clock.set(
      withTiming(SHOWER_MS, { duration: SHOWER_MS, easing: Easing.linear }, (finished) => {
        if (finished) scheduleOnRN(onDone);
      }),
    );
  }, [clock, onDone]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: COUNT }, (_, index) => (
        <Petal key={index} index={index} clock={clock} width={width} height={height}>
          <Cutout
            scene={scene}
            night={night}
            ax={scene.petal.ax}
            ay={scene.petal.ay}
            w={scene.petal.size}
            h={scene.petal.size}
            scale={scale}
          />
        </Petal>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  petal: { position: 'absolute', left: 0, top: 0 },
});
