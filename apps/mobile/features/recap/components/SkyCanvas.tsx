import { Fill, Shader, Skia, useClock } from '@shopify/react-native-skia';
import React, { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { Easing, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';

import { RECAP_SKIES, shaderColor } from '../lib/recapSky';
import type { RecapSlideId } from '../lib/recapSlides';
import { RecapCanvas } from './RecapCanvas';

/** One full turn of the hand from one sky to the next. */
export const WIPE_MS = 720;

/**
 * Both skies, and the clock hand that sweeps from one to the other: every
 * pixel the hand has passed shows the new sky. Going back turns the hand the
 * other way. Also draws the rays, the stars and a little film grain, which
 * keeps the wide gradients from banding.
 */
const SKY = Skia.RuntimeEffect.Make(`
uniform float2 size;
uniform float2 center;
uniform float turn;
uniform float forward;
uniform float fade;
uniform float seconds;
uniform float3 a0; uniform float3 a1; uniform float3 a2;
uniform float3 b0; uniform float3 b1; uniform float3 b2;
uniform float2 rays;
uniform float2 stars;

const float TAU = 6.2831853;

float hash(float2 p) {
  float3 q = fract(float3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float3 gradient(float3 top, float3 middle, float3 bottom, float t) {
  return t < 0.55 ? mix(top, middle, smoothstep(0.0, 0.55, t))
                  : mix(middle, bottom, smoothstep(0.55, 1.0, t));
}

float starField(float2 p) {
  float2 cell = floor(p / 44.0);
  float2 at = fract(p / 44.0);
  float seed = hash(cell);
  float2 spot = float2(hash(cell + 3.7), hash(cell + 9.2)) * 0.8 + 0.1;
  float twinkle = 0.55 + 0.45 * sin(seconds * (0.8 + seed * 1.8) + seed * 40.0);
  return step(0.6, seed) * twinkle * smoothstep(1.5, 0.3, length(at - spot) * 44.0);
}

half4 main(float2 p) {
  float t = p.y / size.y;
  float2 d = p - center;
  float r = length(d);
  float angle = atan(d.x, -d.y);
  angle = angle < 0.0 ? angle + TAU : angle;

  float swept = forward > 0.5 ? angle : TAU - angle;
  float ahead = (turn * TAU - swept) * r;
  float inside = turn >= 1.0 ? 1.0 : turn <= 0.0 ? 0.0 : smoothstep(-0.8, 0.8, ahead);
  inside = mix(inside, turn, fade);

  float3 color = mix(gradient(a0, a1, a2, t), gradient(b0, b1, b2, t), inside);
  float ray = smoothstep(-0.25, 0.25, sin(angle * 13.0 + seconds * 0.12));
  // Fades in from the middle, where the rays are too thin to draw cleanly.
  float glow = mix(rays.x, rays.y, inside) * exp(-r / (size.x * 0.62)) * smoothstep(0.0, size.x * 0.26, r);
  color += float3(1.0, 0.62, 0.38) * (ray * 0.28 + 0.16) * glow;
  color += float3(1.0, 0.95, 0.85) * starField(p) * mix(stars.x, stars.y, inside) * (1.0 - t * 0.75);

  // The hand itself: a bright edge that thins towards its tip.
  float hand = (1.0 - fade) * sin(turn * 3.14159);
  float edge = abs(ahead);
  color += float3(1.0, 0.93, 0.78) * hand * (smoothstep(3.2, 0.6, edge) + 0.35 * exp(-edge / 16.0));

  color += (hash(floor(p * 2.0)) - 0.5) * 0.05;
  return half4(half3(clamp(color, 0.0, 1.0)), 1.0);
}`)!;

function skyUniforms(slide: RecapSlideId) {
  const sky = RECAP_SKIES[slide];
  return {
    stops: sky.stops.map(shaderColor),
    rays: sky.rays,
    stars: sky.stars,
    focus: sky.focus,
  };
}

export const SkyCanvas = React.memo(function SkyCanvasImpl({
  slide,
  forward,
  width,
  height,
  reduceMotion,
}: {
  slide: RecapSlideId;
  /** Whether the hand turns clockwise into this slide. */
  forward: boolean;
  width: number;
  height: number;
  reduceMotion: boolean;
}) {
  const clock = useClock();
  const from = useSharedValue(skyUniforms(slide));
  const to = useSharedValue(skyUniforms(slide));
  const turn = useSharedValue(1);
  const clockwise = useSharedValue(1);
  const shownRef = useRef(slide);

  useEffect(() => {
    from.value = skyUniforms(shownRef.current);
    to.value = skyUniforms(slide);
    shownRef.current = slide;
    clockwise.value = forward ? 1 : 0;
    turn.value = 0;
    turn.value = withTiming(1, {
      duration: reduceMotion ? 260 : WIPE_MS,
      easing: Easing.inOut(Easing.cubic),
    });
  }, [clockwise, forward, from, reduceMotion, slide, to, turn]);

  const uniforms = useDerivedValue(() => ({
    size: [width, height],
    center: [
      width / 2,
      height * (from.value.focus + (to.value.focus - from.value.focus) * turn.value),
    ],
    turn: turn.value,
    forward: clockwise.value,
    fade: reduceMotion ? 1 : 0,
    seconds: reduceMotion ? 0 : clock.value / 1000,
    a0: from.value.stops[0],
    a1: from.value.stops[1],
    a2: from.value.stops[2],
    b0: to.value.stops[0],
    b1: to.value.stops[1],
    b2: to.value.stops[2],
    rays: [from.value.rays, to.value.rays],
    stars: [from.value.stars, to.value.stars],
  }));

  return (
    <RecapCanvas style={StyleSheet.absoluteFill}>
      <Fill>
        <Shader source={SKY} uniforms={uniforms} />
      </Fill>
    </RecapCanvas>
  );
});
