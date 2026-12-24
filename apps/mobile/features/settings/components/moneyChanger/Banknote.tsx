import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import type { PlaceId } from '~/components/postcard/scenes.generated';
import { Text } from '~/components/ui/text';
import { useResolvedTheme } from '~/context/ThemeContext';

import {
  ENGRAVINGS,
  NOTE_HEIGHT,
  NOTE_WIDTH,
  PICTURE,
  PLATE,
  SMALL_ENGRAVINGS,
  SMALL_PLATE,
  SMALL_WIDTH,
} from './engravings.generated';
import { type NoteStock, noteStock } from './noteStock';

/** A note `width` wide is this tall. */
export function noteHeight(width: number): number {
  return Math.round((width * NOTE_HEIGHT) / NOTE_WIDTH);
}

/** The printed paper: one ink on two tints, with the place its money is used in. */
export const Banknote = memo(function BanknoteImpl({
  stock,
  place,
  width,
  corner = 9,
  shadow = '0 -2px 12px rgba(58, 44, 24, 0.16)',
}: {
  stock: NoteStock;
  place: PlaceId;
  width: number;
  corner?: number;
  shadow?: string;
}) {
  const scale = width / NOTE_WIDTH;
  const isSmall = width <= SMALL_WIDTH;
  return (
    <View style={{ width, height: noteHeight(width), borderRadius: corner, boxShadow: shadow }}>
      <LinearGradient
        colors={stock.paper}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.4 }}
        style={[StyleSheet.absoluteFill, { borderRadius: corner }]}
      />
      <Image
        source={isSmall ? SMALL_PLATE : PLATE}
        tintColor={stock.ink}
        contentFit="fill"
        style={StyleSheet.absoluteFill}
      />
      <Image
        source={(isSmall ? SMALL_ENGRAVINGS : ENGRAVINGS)[place]}
        tintColor={stock.ink}
        contentFit="fill"
        style={{
          position: 'absolute',
          right: PICTURE.right * scale,
          bottom: PICTURE.bottom * scale,
          width: PICTURE.width * scale,
          height: PICTURE.height * scale,
        }}
      />
    </View>
  );
});

function symbolSize(symbol: string): number {
  const { length } = [...symbol];
  if (length <= 1) return 13;
  return length <= 3 ? 11 : 9;
}

/** The same money seen from across the counter: its colour and its symbol. */
export const SmallNote = memo(function SmallNoteImpl({
  symbol,
  stock,
  scale = 1,
}: {
  symbol: string;
  stock: NoteStock;
  scale?: number;
}) {
  return (
    <LinearGradient
      colors={stock.paper}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0.4 }}
      style={[styles.small, { width: 42 * scale, height: 23 * scale }]}
    >
      <View style={[styles.smallFrame, { borderColor: stock.ink }]} />
      <Text
        variant="title"
        numberOfLines={1}
        style={{
          color: stock.ink,
          fontSize: symbolSize(symbol) * scale,
          lineHeight: 18 * scale,
        }}
      >
        {symbol}
      </Text>
    </LinearGradient>
  );
});

function CurrencyNote({ code, symbol }: { code: string; symbol: string }) {
  return <SmallNote symbol={symbol} stock={noteStock(code, useResolvedTheme() === 'dark')} />;
}

/** For a list to pick a currency from: each by its own note. */
export const renderCurrencyNote = (currency: { code: string; symbol: string }) => (
  <CurrencyNote {...currency} />
);

const styles = StyleSheet.create({
  small: {
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallFrame: {
    position: 'absolute',
    top: 2.5,
    right: 2.5,
    bottom: 2.5,
    left: 2.5,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderRadius: 2,
    opacity: 0.45,
  },
});
