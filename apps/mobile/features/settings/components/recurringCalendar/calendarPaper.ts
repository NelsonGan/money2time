import { useMemo } from 'react';
import { Platform } from 'react-native';

import type { ColorPalette } from '~/constants/designSystem';
import type { RecurringCalendarDesign } from '~/constants/recurringCalendarDesigns';
import { useResolvedTheme } from '~/context/ThemeContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import type { WeekStartsOn } from '~/types';

import { DARK_TILE, WHITE_TILE } from './ChargeSticker';

/** What holds the pages at the top. All of it is drawn, so it is only numbers. */
export type CalendarBinding =
  | {
      kind: 'rings';
      count: number;
      /** From the page's side to the first ring. */
      inset: number;
      width: number;
      top: number;
      height: number;
      /** Two wires side by side at each hole. */
      isTwin?: boolean;
      hole: { size: number; top: number; color: string };
      metal: readonly string[];
    }
  | { kind: 'clips'; body: readonly string[]; wire: string }
  | {
      kind: 'strip';
      /** Top to bottom. */
      enamel: readonly string[];
      shine: string;
      /** The dents that hold it on, and its folded lower edge. */
      crimp: string;
      lip: string;
    };

/** Everything a design decides about its pages; the page turn is the same for all. */
export interface CalendarPaper {
  design: RecurringCalendarDesign;
  /** Dark paper: the turning sheet gets a lit rim, the pad's edges a deeper shade. */
  isDark: boolean;
  /** The tile under a category's icon; a brand's logo always sits on white. */
  tile: string;
  corner: number;
  page: string;
  edge: string;
  /** The back of a page, as 0 to 1 channels for the shader. */
  back: readonly [number, number, number];
  ink: string;
  soft: string;
  sunday: string;
  /** Today's mark and the Today button. */
  accent: string;
  onAccent: string;
  paid: string;
  /** A coloured band behind the month's name. */
  band: { color: string; ink: string; soft: string } | null;
  pattern: { kind: 'dots' | 'grid' | 'stars'; color: string } | null;
  font: string | undefined;
  binding: CalendarBinding;
}

const FONTS = {
  book: Platform.select({ ios: 'Georgia-Bold', default: 'serif' }),
  typewriter: Platform.select({ ios: 'Menlo-Bold', default: 'monospace' }),
  engraved: Platform.select({ ios: 'Didot-Bold', default: 'serif' }),
  /** The fat numerals of a printed Malaysian calendar. */
  poster: Platform.select({ ios: 'BodoniSvtyTwoITCTT-Bold', default: 'serif' }),
};

const STEEL = ['#7F8086', '#F7F7FA', '#A3A4AA', '#66676D'];
const STEEL_DARK = ['#6F737C', '#D9DCE3', '#8B8F99', '#4D515A'];
const BRASS = ['#8A6A2B', '#F6E3A6', '#C69B45', '#7A5A20'];
const GOLD = ['#9A7430', '#FFE9AE', '#D9AE58', '#8A6424'];
const WHITE_WIRE = ['#C9CCD3', '#FFFFFF', '#E9EBEF', '#B4B8C1'];

const HOLE = { size: 7, top: 5 };
const RINGS = { kind: 'rings', count: 12, inset: 26, width: 4.4, top: -8, height: 17 } as const;

function channels(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((part) => part / 255) as [
    number,
    number,
    number,
  ];
}

export function calendarPaper(
  design: RecurringCalendarDesign,
  colors: ColorPalette,
  isDark: boolean,
): CalendarPaper {
  const plain: CalendarPaper = {
    design,
    isDark,
    tile: isDark ? DARK_TILE : WHITE_TILE,
    corner: 22,
    page: colors.card,
    edge: colors.border,
    back: isDark ? [0.157, 0.176, 0.216] : [1, 1, 0.995],
    ink: colors.text,
    soft: colors.mutedForeground,
    sunday: colors.text,
    accent: colors.primary,
    onAccent: isDark ? '#1B1417' : '#FFFFFF',
    paid: colors.success,
    band: null,
    pattern: null,
    font: undefined,
    binding: {
      ...RINGS,
      hole: { ...HOLE, color: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(60,58,54,0.42)' },
      metal: isDark ? STEEL_DARK : STEEL,
    },
  };

  switch (design) {
    case 'spiral':
      return plain;
    case 'kuda':
      // Printed on white paper whatever the theme; dimmed so it does not glare.
      return {
        ...plain,
        isDark: false,
        tile: WHITE_TILE,
        corner: 5,
        page: isDark ? '#E7E4DB' : '#FFFEFA',
        edge: isDark ? '#B9B5A8' : '#D8D4C8',
        back: isDark ? [0.86, 0.845, 0.8] : [0.985, 0.98, 0.96],
        ink: '#28348C',
        soft: '#5A63A6',
        sunday: '#D81F3F',
        accent: '#D81F3F',
        onAccent: '#FFFFFF',
        paid: '#12805A',
        font: FONTS.poster,
        binding: {
          kind: 'strip',
          enamel: ['#E2495A', '#CF2F42', '#B72236'],
          shine: 'rgba(255,255,255,0.38)',
          crimp: '#A91D30',
          lip: '#8F1526',
        },
      };
    case 'journal':
      return {
        ...plain,
        tile: isDark ? '#40372B' : WHITE_TILE,
        corner: 14,
        page: isDark ? '#2B261F' : '#F8F0DF',
        edge: isDark ? '#463D31' : '#E4D6BA',
        // Kraft card on the other side.
        back: isDark ? [0.4, 0.32, 0.24] : [0.83, 0.71, 0.55],
        ink: isDark ? '#EDE2CE' : '#4A3B2C',
        soft: isDark ? '#A89880' : '#947F62',
        sunday: isDark ? '#E08A6E' : '#B5533C',
        accent: isDark ? '#E08A6E' : '#B5533C',
        onAccent: isDark ? '#2B1B14' : '#FFF8EC',
        paid: isDark ? '#7FC29B' : '#3F7F5B',
        pattern: { kind: 'dots', color: isDark ? '#4A4135' : '#DCCBA8' },
        font: FONTS.book,
        binding: {
          kind: 'rings',
          count: 4,
          inset: 58,
          width: 7.5,
          top: -13,
          height: 26,
          hole: { size: 11, top: 5, color: isDark ? 'rgba(0,0,0,0.55)' : 'rgba(74,59,44,0.45)' },
          metal: BRASS,
        },
      };
    case 'poster':
      return {
        ...plain,
        back: channels(isDark ? colors.primaryMuted : colors.primarySoft),
        sunday: colors.primary,
        band: {
          color: colors.primary,
          ink: plain.onAccent,
          soft: isDark ? 'rgba(27,20,23,0.62)' : 'rgba(255,255,255,0.72)',
        },
        binding: {
          ...RINGS,
          count: 9,
          inset: 32,
          width: 2.6,
          top: -9,
          height: 20,
          isTwin: true,
          hole: { size: 9, top: 5, color: 'rgba(0,0,0,0.34)' },
          metal: WHITE_WIRE,
        },
      };
    case 'graph':
      return {
        ...plain,
        tile: isDark ? '#243342' : WHITE_TILE,
        corner: 6,
        page: isDark ? '#16202B' : '#FBFDFF',
        edge: isDark ? '#2C3F51' : '#C7D8E8',
        back: isDark ? [0.13, 0.18, 0.235] : [0.965, 0.98, 0.995],
        ink: isDark ? '#D6E5F3' : '#23405E',
        soft: isDark ? '#8099B0' : '#6E88A2',
        sunday: isDark ? '#F08A74' : '#CF4F39',
        accent: isDark ? '#63ABF0' : '#2F6FB0',
        onAccent: isDark ? '#0E1A26' : '#FFFFFF',
        paid: isDark ? '#5CC79A' : '#1E8A62',
        pattern: { kind: 'grid', color: isDark ? '#213140' : '#DCE8F3' },
        font: FONTS.typewriter,
        binding: {
          kind: 'clips',
          body: isDark ? ['#59616C', '#2B3038'] : ['#4A4F57', '#1E2126'],
          wire: isDark ? '#A6ADB8' : '#8B9099',
        },
      };
    case 'midnight':
      return {
        ...plain,
        isDark: true,
        tile: '#2B2F58',
        page: '#171A36',
        edge: '#343861',
        back: [0.215, 0.205, 0.39],
        ink: '#F2E9D3',
        soft: '#A39CC0',
        sunday: '#E9C272',
        accent: '#E2B85C',
        onAccent: '#1B1A2E',
        paid: '#7FD6A8',
        pattern: { kind: 'stars', color: '#FFFFFF' },
        font: FONTS.engraved,
        binding: {
          ...RINGS,
          hole: { ...HOLE, color: 'rgba(0,0,0,0.6)' },
          metal: GOLD,
        },
      };
  }
}

/** The first weekday of a design's pages: the user's own, save where it is part of the print. */
export function weekStartOf(
  design: RecurringCalendarDesign,
  weekStartsOn: WeekStartsOn,
): WeekStartsOn {
  return design === 'kuda' ? 0 : weekStartsOn;
}

export function useCalendarPaper(design: RecurringCalendarDesign): CalendarPaper {
  const colors = useThemeColors();
  const isDark = useResolvedTheme() === 'dark';
  return useMemo(() => calendarPaper(design, colors, isDark), [colors, design, isDark]);
}
