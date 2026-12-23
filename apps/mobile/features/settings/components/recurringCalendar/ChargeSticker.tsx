import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight } from 'lucide-react-native';
import React, { useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  withSpring,
} from 'react-native-reanimated';

import { CategoryEmoji } from '~/components/ui/CategoryEmoji';
import { hasSubscriptionLogoArt, SubscriptionLogo } from '~/components/ui/SubscriptionLogo';
import { useResolvedTheme } from '~/context/ThemeContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import type { RecurringTransactionType } from '~/types';

import { curlPose } from './pageCurl';
import { type PageTurn, PageTurnContext } from './pageTurn';

/** What a commitment looks like: its logo, else its category's icon, else an arrow. */
export interface ChargeArt {
  type: RecurringTransactionType;
  logoId: string | null;
  categoryIcon: string | null;
  categoryParentIcon: string | null;
}

/** The share of its sticker (or row tile) the art fills. */
const ART_SCALE = 0.74;
const TILE_RADIUS = 0.28;
export const WHITE_TILE = '#FFFFFF';
export const DARK_TILE = '#2C313D';
const MAX_TILT_DEG = 7;
const RISE = { mass: 0.6, stiffness: 320, damping: 15 };
/** A sticker pops up while the sheet travels this far past it. */
const POP_TRAVEL = 74;
const POP_FROM = 0.3;
/** The share of the arrival one sticker's pop takes; the rest staggers them. */
const ARRIVAL_POP = 0.42;

/** The art alone, `size` across. */
export function ChargeIcon({ art, size }: { art: ChargeArt; size: number }) {
  const colors = useThemeColors();
  if (hasSubscriptionLogoArt(art.logoId)) {
    return <SubscriptionLogo logoId={art.logoId} size={size} hideFallback />;
  }
  if (art.categoryIcon || art.categoryParentIcon) {
    return (
      <CategoryEmoji
        icon={art.categoryIcon}
        parentIcon={art.categoryParentIcon}
        size={size}
        hidePlaceholder
      />
    );
  }
  const Arrow =
    art.type === 'income' ? ArrowDownLeft : art.type === 'transfer' ? ArrowLeftRight : ArrowUpRight;
  return (
    <Arrow size={size * 0.8} color={art.type === 'income' ? colors.success : colors.textSoft} />
  );
}

/**
 * The art on a tile, the way an app icon sits on a home screen. Brand logos are
 * drawn for white, so theirs stays white in the dark; a category's icon is not.
 */
export function ChargeTile({
  art,
  size,
  tile,
}: {
  art: ChargeArt;
  size: number;
  /** The tile under a category's icon. Defaults to the theme's. */
  tile?: string;
}) {
  const isDarkTheme = useResolvedTheme() === 'dark';
  const background = tile ?? (isDarkTheme ? DARK_TILE : WHITE_TILE);
  const isDark = background !== WHITE_TILE;
  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: size * TILE_RADIUS,
          backgroundColor: hasSubscriptionLogoArt(art.logoId) ? WHITE_TILE : background,
        },
        isDark ? styles.tileShadowDark : styles.tileShadow,
      ]}
    >
      <ChargeIcon art={art} size={Math.round(size * ART_SCALE)} />
    </View>
  );
}

/** A lean of its own for each commitment, the same on every page it appears on. */
export function stickerTilt(ruleId: string): number {
  let hash = 7;
  for (let i = 0; i < ruleId.length; i += 1) hash = (hash * 31 + ruleId.charCodeAt(i)) % 9973;
  const lean = (hash % (MAX_TILT_DEG * 2 + 1)) - MAX_TILT_DEG;
  return lean === 0 ? 3 : lean;
}

function popped(amount: number): number {
  'worklet';
  const t = Math.min(1, Math.max(0, amount)) - 1;
  // Ease out past full size and back.
  return POP_FROM + (1 - POP_FROM) * (1 + 2.6 * t * t * t + 1.6 * t * t);
}

interface ChargeStickerProps {
  art: ChargeArt;
  ruleId: string;
  size: number;
  /** The page it is on. */
  offset: number;
  /** Its middle, from the top of the page. */
  centerY: number;
  /** Its place among the month's days, 0 to 1. */
  order: number;
  raised: boolean;
  tile: string;
}

function TurningSticker({
  turn,
  art,
  ruleId,
  size,
  offset,
  centerY,
  order,
  raised,
  tile,
}: ChargeStickerProps & { turn: PageTurn }) {
  const reduceMotion = useReducedMotion();
  const { progress, under, sheet, forward, imageOf, arrival, touched, pageHeight, headroom } = turn;
  const tilt = stickerTilt(ruleId);
  const rise = useDerivedValue(() => {
    const target = touched.value === ruleId ? 1.3 : raised ? 1.12 : 1;
    return reduceMotion ? target : withSpring(target, RISE);
  });

  const style = useAnimatedStyle(() => {
    let pop = 1;
    if (arrival.value < 1) {
      pop = popped((arrival.value - order * (1 - ARRIVAL_POP)) / ARRIVAL_POP);
    } else if (forward.value && under.value === offset && imageOf.value === sheet.value) {
      const pose = curlPose(progress.value, pageHeight, headroom);
      pop = popped((centerY - (pose.curl + pose.roll * 0.5)) / POP_TRAVEL);
    }
    return { transform: [{ scale: pop * rise.value }, { rotate: `${tilt}deg` }] };
  });

  return (
    <Animated.View style={style}>
      <ChargeTile art={art} size={size} tile={tile} />
    </Animated.View>
  );
}

/**
 * A commitment stuck on its day. It pops up as a turning page uncovers it (and
 * once when the calendar first appears), and rises while its row in the list
 * is pressed. On a calendar that does not turn (a preview) it just sits there.
 */
export const ChargeSticker = React.memo(function ChargeStickerImpl(props: ChargeStickerProps) {
  const turn = useContext(PageTurnContext);
  if (turn) return <TurningSticker turn={turn} {...props} />;
  return (
    <View style={{ transform: [{ rotate: `${stickerTilt(props.ruleId)}deg` }] }}>
      <ChargeTile art={props.art} size={props.size} tile={props.tile} />
    </View>
  );
});

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileShadow: {
    boxShadow: '0 1px 4px rgba(50, 40, 28, 0.2), 0 0 1px rgba(50, 40, 28, 0.24)',
  },
  tileShadowDark: {
    boxShadow: '0 1px 4px rgba(0, 0, 0, 0.45)',
  },
});
