import { Image } from 'expo-image';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

import { useResolvedTheme } from '~/context/ThemeContext';
import type { CardStock } from '~/features/instalments/lib/paymentCard';
import {
  minutesPath,
  NOTE_HEIGHT,
  NOTE_WIDTH,
  noteEngraving,
  PORTRAIT,
  PRINT,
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

/** The face `words` are printed in, and the size that keeps them clear of the strap. */
function setWords(words: string): { fontFamily: string | undefined; fontSize: number } {
  const isMoneyFace = Platform.OS !== 'ios' || IN_MONEY_FACE.test(words);
  return {
    fontFamily: isMoneyFace ? MONEY_FACE : undefined,
    // Its capitals are narrower than the heavy ones the size is worked out for.
    fontSize: fitFontSize(words, PRINT.width * (isMoneyFace ? 1.2 : 1), 19),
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
  const { waves, ripples, lace, rosette } = noteEngraving();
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
        </Defs>
        <Rect width={NOTE_WIDTH} height={NOTE_HEIGHT} fill="url(#paper)" />
        <Path d={waves} fill="none" stroke={stock.edge} strokeWidth={0.7} />
        <Path d={ripples} fill="none" stroke={stock.ink} strokeWidth={0.45} opacity={0.2} />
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
          x={14}
          y={14}
          width={NOTE_WIDTH - 28}
          height={NOTE_HEIGHT - 28}
          rx={4}
          fill="none"
          stroke={stock.ink}
          strokeWidth={0.8}
          opacity={0.45}
        />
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
      <NoteFoil scale={scale} tilt={tilt} />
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
