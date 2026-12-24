import { Image } from 'expo-image';
import React, { memo, useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import {
  type PlaceId,
  POSTCARD_SCENES,
  type PostcardPiece,
  type PostcardPieceKind,
  type PostcardScene as Scene,
} from './scenes.generated';

/** The card every scene is drawn for. */
export const SCENE_WIDTH = 360;
export const SCENE_HEIGHT = 190;
export const SCENE_GROUND = 10;

/** From the back of the card to the front, each a little after the one behind it. */
const RISE_DELAY: Record<PostcardPieceKind, number> = {
  sky: 0,
  back: 0,
  hero: 110,
  side: 220,
  front: 320,
  fly: 420,
  ride: 480,
};
const RISE = { mass: 1, stiffness: 118, damping: 13.5 };
const SINK_MS = 210;
/** How long a scene takes to go, the last piece included. */
const GONE_MS = 330;
/** The next scene comes up as the last one goes down. */
const HANDOVER_MS = 190;
const TURN_MS = 26_000;
/** Shows a scene whose picture never reports in. */
const LOAD_TIMEOUT_MS = 700;

type Stage = 'waiting' | 'up' | 'down';

/** One piece of the scene's picture. */
export const Cutout = memo(function CutoutImpl({
  scene,
  night,
  ax,
  ay,
  w,
  h,
  scale,
  onLoad,
}: {
  scene: Scene;
  night: boolean;
  ax: number;
  ay: number;
  w: number;
  h: number;
  scale: number;
  onLoad?: () => void;
}) {
  return (
    <View style={{ width: w * scale, height: h * scale, overflow: 'hidden' }}>
      <Image
        source={night ? scene.night : scene.day}
        contentFit="fill"
        onLoad={onLoad}
        style={{
          position: 'absolute',
          left: -ax * scale,
          top: -ay * scale,
          width: scene.size[0] * scale,
          height: scene.size[1] * scale,
        }}
      />
    </View>
  );
});

/** Stands a piece up from the ground, drives it in, or lets it hang in the air. */
function Piece({
  piece,
  stage,
  left,
  scale,
  width,
  children,
}: {
  piece: PostcardPiece;
  stage: Stage;
  left: number;
  scale: number;
  width: number;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const kind = piece.kind === 'spin' ? (piece.on ?? 'back') : piece.kind;
  /** 0 away, 1 in place. A `ride` goes on to 2 as it drives off. */
  const shown = useSharedValue(0);
  const sway = useSharedValue(0);
  const spin = useSharedValue(0);
  const hangs = kind === 'fly' || kind === 'sky';

  useEffect(() => {
    if (stage === 'waiting') return;
    if (reduceMotion) {
      shown.set(
        withTiming(stage === 'up' ? 1 : 0, { duration: 220, reduceMotion: ReduceMotion.Never }),
      );
      return;
    }
    if (stage === 'down') {
      // A ride that has not set out yet stays where it is, off the card.
      const drivesOff = kind === 'ride' && shown.get() > 0;
      shown.set(
        withTiming(drivesOff ? 2 : 0, {
          duration: drivesOff ? GONE_MS : SINK_MS,
          easing: Easing.in(Easing.quad),
        }),
      );
      return;
    }
    const delay = RISE_DELAY[kind];
    if (kind === 'ride') {
      shown.set(
        withDelay(delay, withTiming(1, { duration: 1700, easing: Easing.out(Easing.cubic) })),
      );
    } else if (hangs) {
      shown.set(
        withDelay(delay, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) })),
      );
    } else {
      shown.set(withDelay(delay, withSpring(1, RISE)));
    }
  }, [hangs, kind, reduceMotion, shown, stage]);

  useEffect(() => {
    if (reduceMotion || stage !== 'up') return undefined;
    if (kind === 'fly') {
      sway.set(
        withRepeat(withTiming(1, { duration: 3400, easing: Easing.inOut(Easing.sin) }), -1, true),
      );
    }
    if (piece.kind === 'spin') {
      spin.set(withRepeat(withTiming(360, { duration: TURN_MS, easing: Easing.linear }), -1));
    }
    return () => {
      cancelAnimation(sway);
      cancelAnimation(spin);
    };
  }, [kind, piece.kind, reduceMotion, spin, stage, sway]);

  const x = left + piece.x * scale;
  const height = piece.h * scale;
  const pieceWidth = piece.w * scale;
  // A turning piece hangs above the ground: it has further to sink.
  const drop = height + piece.y * scale + SCENE_GROUND * scale;

  const style = useAnimatedStyle(() => {
    const at = shown.get();
    if (reduceMotion) return { opacity: at, transform: [] };
    if (kind === 'ride') {
      const move = at <= 1 ? (at - 1) * (x + pieceWidth) : (at - 1) * (width - x);
      return { opacity: 1, transform: [{ translateX: move }] };
    }
    if (hangs) {
      const swing = sway.get() - 0.5;
      return {
        opacity: at,
        transform: [{ translateY: (1 - at) * 22 + swing * 6 }, { rotateZ: `${swing * 3.4}deg` }],
      };
    }
    return {
      opacity: 1,
      transform: [
        { translateY: Math.max(0, 1 - at) * drop },
        // Past its height it stretches, so its foot never leaves the ground.
        { scaleY: at > 1 ? 1 + (at - 1) * 0.7 : 1 },
      ],
    };
  });
  const spinStyle = useAnimatedStyle(() => ({ transform: [{ rotateZ: `${spin.get()}deg` }] }));

  return (
    <Animated.View
      style={[
        styles.piece,
        {
          left: x,
          bottom: (piece.y + SCENE_GROUND) * scale,
          width: pieceWidth,
          height,
        },
        style,
      ]}
    >
      {piece.kind === 'spin' ? (
        <Animated.View style={spinStyle}>{children}</Animated.View>
      ) : (
        children
      )}
    </Animated.View>
  );
}

/** One place, from the moment it is asked for until it has gone. */
function SceneLayer({
  id,
  place,
  night,
  width,
  scale,
  left,
  leaving,
  after,
  onArrive,
  onGone,
}: {
  id: number;
  place: PlaceId;
  night: boolean;
  width: number;
  scale: number;
  left: number;
  leaving: boolean;
  /** Waits for the scene before it to be most of the way down. */
  after: boolean;
  onArrive: (id: number, place: PlaceId) => void;
  onGone: (id: number) => void;
}) {
  const scene = POSTCARD_SCENES[place];
  const [loaded, setLoaded] = useState(false);
  const [free, setFree] = useState(!after);
  const handleLoad = useCallback(() => setLoaded(true), []);

  useEffect(() => {
    if (free) return undefined;
    const timer = setTimeout(() => setFree(true), HANDOVER_MS);
    return () => clearTimeout(timer);
  }, [free]);

  useEffect(() => {
    if (loaded) return undefined;
    const timer = setTimeout(handleLoad, LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [handleLoad, loaded]);

  const up = loaded && free;
  useEffect(() => {
    if (up) onArrive(id, place);
  }, [id, onArrive, place, up]);

  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => onGone(id), GONE_MS);
    return () => clearTimeout(timer);
  }, [id, leaving, onGone]);

  const stage: Stage = leaving ? 'down' : up ? 'up' : 'waiting';
  return scene.pieces.map((piece, index) => (
    <Piece
      key={`${piece.kind}-${piece.x}-${piece.y}`}
      piece={piece}
      stage={stage}
      left={left}
      scale={scale}
      width={width}
    >
      <Cutout
        scene={scene}
        night={night}
        ax={piece.ax}
        ay={piece.ay}
        w={piece.w}
        h={piece.h}
        scale={scale}
        onLoad={index === 0 ? handleLoad : undefined}
      />
    </Piece>
  ));
}

/**
 * The place itself. A new `place` lets the one that is standing sink back into
 * the ground and drive off, and stands the next one up piece by piece, back to
 * front.
 */
export function PostcardScene({
  place,
  night,
  width,
  height,
  onArrive,
}: {
  place: PlaceId;
  night: boolean;
  width: number;
  height: number;
  /** The new place starts to stand up. Keep it the same function between renders. */
  onArrive: (place: PlaceId) => void;
}) {
  const [stack, setStack] = useState([{ id: 0, place, arrived: false }]);
  const handleArrive = useCallback(
    (id: number, arrivedPlace: PlaceId) => {
      setStack((current) =>
        current.map((layer) => (layer.id === id ? { ...layer, arrived: true } : layer)),
      );
      onArrive(arrivedPlace);
    },
    [onArrive],
  );
  const handleGone = useCallback(
    (gone: number) => setStack((current) => current.filter(({ id }) => id !== gone)),
    [],
  );
  const top = stack.at(-1)!;
  if (top.place !== place) {
    // A place still waiting for its turn is passed over, so tapping through a
    // list neither piles them up nor cuts short the one that is sinking.
    setStack([
      ...stack.filter(({ arrived }) => arrived),
      { id: top.id + 1, place, arrived: false },
    ]);
  }

  const scale = height / SCENE_HEIGHT;
  // Against the right edge, where every scene has its landmarks. What a card is
  // wider or narrower than the drawing is sky on the left.
  const left = width - SCENE_WIDTH * scale;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {stack.map((layer, index) => (
        <SceneLayer
          key={layer.id}
          id={layer.id}
          place={layer.place}
          night={night}
          width={width}
          scale={scale}
          left={left}
          leaving={index < stack.length - 1}
          after={index > 0}
          onArrive={handleArrive}
          onGone={handleGone}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: { position: 'absolute', transformOrigin: 'bottom' },
});
