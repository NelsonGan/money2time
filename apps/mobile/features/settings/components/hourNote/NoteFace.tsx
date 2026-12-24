import { Image } from 'expo-image';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

import { useResolvedTheme } from '~/context/ThemeContext';
import type { CardStock } from '~/features/instalments/lib/paymentCard';
import {
  FRAME,
  minutesPath,
  NOTE_HEIGHT,
  NOTE_WIDTH,
  noteEngraving,
  PORTRAIT,
  PRINT,
  THREAD,
} from '~/features/settings/lib/hourNote';
import { fitFontSize } from '~/utils/fitFontSize';

import { NoteFoil } from './NoteFoil';

const PORTRAIT_ART = require('../../../../assets/illustrations/hour-note-portrait.webp');

/** The fat, fine-serifed face of printed money, the same as the Kalendar Kuda's. */
const MONEY_FACE = Platform.select({ ios: 'BodoniSvtyTwoITCTT-Bold', default: 'serif' });
/** What it has letters for on an iPhone. Anything else is set in the system's bold. */
const IN_MONEY_FACE = /^[A-ZÀ-ÖØ-ÞŒ'’ ]+$/;
/** Brings the numeral's stem in line with the words: each face leaves its own space beside a 1. */
const NUMERAL_SHIFT = Platform.select({ ios: -6, default: -2 });
const SERIAL_FACE = Platform.select({ ios: 'Menlo-Bold', default: 'monospace' });

export const NOTE_CORNER = 12;
/** The marks of the minutes, round the lace. */
const PAID_MARKS = { inner: 60.5, outer: 66.5 };
const UNPAID_MARKS = { inner: 61.5, outer: 65.5 };

/** The red a note's number is printed in. */
const SERIAL_INK = { light: '#B93A28', dark: '#FF9A85' };

/** Everything that differs from one hour note to the next. */
export interface NotePrint {
  stock: CardStock;
  /** "ONE HOUR", in the user's language. */
  words: string;
  /** The month it is from, where a real note has its number. */
  serial: string;
  /** How many of its 60 minutes are paid. */
  paidMinutes: number;
}

/** Capitals are set apart, as on real money. Scripts without them join up or stand alone. */
const IS_CAPITALS = /^[\p{Lu}'’ ]+$/u;
/** The money face's capitals are narrower on an iPhone than those a size is worked out for. */
const MONEY_FACE_ROOM = Platform.select({ ios: 1.12, default: 1 });

/** How `words` are printed, at the size that keeps them clear of the strap. */
function setWords(words: string) {
  const isMoneyFace = Platform.OS !== 'ios' || IN_MONEY_FACE.test(words);
  const isCapitals = IS_CAPITALS.test(words);
  return {
    fontFamily: isMoneyFace ? MONEY_FACE : undefined,
    fontSize: fitFontSize(words, PRINT.width * (isMoneyFace ? MONEY_FACE_ROOM : 1), 19),
    letterSpacing: isCapitals ? 0.7 : 0,
    wordSpacing: isCapitals ? 2 : 0,
  };
}

/**
 * One hour of the user's work, printed as a banknote: the chick's portrait in
 * a clock whose marks are the hour's minutes, the unpaid ones faint.
 */
export const NoteFace = React.memo(function NoteFaceImpl({
  print,
  width,
  tilt,
}: {
  print: NotePrint;
  width: number;
  /** How far the phone leans, -1 to 1, which the security thread shows. */
  tilt?: SharedValue<number>;
}) {
  const { stock, words, serial, paidMinutes } = print;
  const theme = useResolvedTheme();
  const isDark = theme === 'dark';
  const { paper, windows, waves, ripples, lace, corners, rosette } = noteEngraving();
  const scale = width / NOTE_WIDTH;
  const portrait = PORTRAIT.radius * 2 * scale;

  return (
    <View
      style={[
        styles.face,
        {
          width,
          height: NOTE_HEIGHT * scale,
          borderRadius: NOTE_CORNER * scale,
          backgroundColor: stock.paper,
        },
      ]}
    >
      {/* Under the paper, seen through its windows. */}
      <NoteFoil scale={scale} tilt={tilt} />
      <Svg
        width={width}
        height={NOTE_HEIGHT * scale}
        viewBox={`0 0 ${NOTE_WIDTH} ${NOTE_HEIGHT}`}
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="paper" x1="0" y1="0" x2="1" y2="0.3">
            <Stop offset="0" stopColor={stock.paper} />
            <Stop offset="0.48" stopColor={stock.blank} />
            <Stop offset="1" stopColor={stock.paper} />
          </LinearGradient>
          <ClipPath id="sheet">
            <Path d={paper} />
          </ClipPath>
        </Defs>
        <Path d={paper} fill="url(#paper)" fillRule="evenodd" />
        <Rect
          x={THREAD.x}
          y={FRAME}
          width={THREAD.width}
          height={NOTE_HEIGHT - FRAME * 2}
          fill={stock.ink}
          opacity={0.08}
        />
        <Path d={windows} fill="none" stroke={stock.ink} strokeWidth={0.5} opacity={0.3} />
        <G clipPath="url(#sheet)" clipRule="evenodd">
          <Path d={waves} fill="none" stroke={stock.edge} strokeWidth={0.7} />
          <Path d={ripples} fill="none" stroke={stock.ink} strokeWidth={0.45} opacity={0.2} />
        </G>
        <Path d={lace} fill="none" stroke={stock.ink} strokeWidth={0.7} opacity={0.5} />
        <Rect
          x={5}
          y={5}
          width={NOTE_WIDTH - 10}
          height={NOTE_HEIGHT - 10}
          rx={8}
          fill="none"
          stroke={stock.ink}
          opacity={0.45}
        />
        <Rect
          x={FRAME}
          y={FRAME}
          width={NOTE_WIDTH - FRAME * 2}
          height={NOTE_HEIGHT - FRAME * 2}
          rx={4}
          fill="none"
          stroke={stock.ink}
          strokeWidth={0.8}
          opacity={0.45}
        />
        <G strokeLinecap="round">
          <Path d={corners} stroke={stock.paper} strokeWidth={9.6} />
          <Path d={corners} stroke={stock.ink} strokeWidth={9.6} opacity={0.5} />
          <Path d={corners} stroke={stock.paper} strokeWidth={8} />
          <Path d={corners} stroke={stock.ink} strokeWidth={3} opacity={0.6} />
        </G>
        <Circle cx={PORTRAIT.x} cy={PORTRAIT.y} r={69} fill={stock.paper} />
        <Path d={rosette} fill="none" stroke={stock.ink} strokeWidth={0.55} opacity={0.75} />
        <Path
          d={minutesPath(PORTRAIT, PAID_MARKS, 0, paidMinutes)}
          stroke={stock.ink}
          strokeWidth={1.9}
          strokeLinecap="round"
        />
        <Path
          d={minutesPath(PORTRAIT, UNPAID_MARKS, paidMinutes, 60)}
          stroke={stock.ink}
          strokeWidth={1.6}
          strokeLinecap="round"
          opacity={0.26}
        />
        {/* Light behind the portrait in both themes: dark lines on it, never a negative. */}
        <Circle
          cx={PORTRAIT.x}
          cy={PORTRAIT.y}
          r={PORTRAIT.radius}
          fill={isDark ? stock.ink : stock.blank}
          stroke={stock.ink}
          strokeWidth={1.4}
        />
        <SvgText
          x={PRINT.x + NUMERAL_SHIFT}
          y={76}
          fontFamily={MONEY_FACE}
          fontWeight="700"
          fontSize={66}
          fill={stock.ink}
        >
          1
        </SvgText>
        <SvgText x={PRINT.x} y={104} {...setWords(words)} fontWeight="700" fill={stock.ink}>
          {words}
        </SvgText>
        <SvgText
          x={PRINT.x}
          y={142}
          fontFamily={SERIAL_FACE}
          fontWeight="700"
          fontSize={fitFontSize(serial, PRINT.width, 11)}
          fill={SERIAL_INK[theme]}
        >
          {serial}
        </SvgText>
      </Svg>
      <Image
        source={PORTRAIT_ART}
        tintColor={isDark ? stock.paper : stock.ink}
        contentFit="fill"
        style={[
          styles.portrait,
          {
            width: portrait,
            height: portrait,
            left: (PORTRAIT.x - PORTRAIT.radius) * scale,
            top: (PORTRAIT.y - PORTRAIT.radius) * scale,
          },
        ]}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  face: {
    overflow: 'hidden',
  },
  portrait: {
    position: 'absolute',
  },
});
