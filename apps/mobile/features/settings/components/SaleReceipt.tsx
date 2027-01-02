import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Line, Path, RadialGradient, Stop } from 'react-native-svg';

import { LoadingDots } from '~/components/feedback/LoadingDots';
import { Mascot } from '~/components/feedback/Mascot';
import { Text } from '~/components/ui';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { darkenColor } from '~/utils/color';
import { fitFontSize } from '~/utils/fitFontSize';
import { FONT } from '~/utils/fonts';

import { type LifetimeSaleOffer, resolveLifetimeSaleTitle } from '../lib/lifetimeSale';

// Paper is paper in both themes, so its colours are fixed rather than tokens.
const PAPER = '#FFFDF8';
const PAPER_PADDING = 20;
const INK = '#3B2B2E';
const INK_MUTED = '#6F5C60';
// Android needs the weight's own font file; a class alone draws it thin.
const HEAVY = { fontFamily: FONT.extrabold, fontWeight: '800' } as const;
const TYPEWRITER = Platform.select({ ios: 'Menlo', default: 'monospace' });

const ZIGZAG_HEIGHT = 12;
const ZIGZAG_TOOTH = 14;
const MASCOT_SIZE = 176;
/** On a short screen the chick shrinks, so the price shows without scrolling. */
const SHORT_SCREEN_HEIGHT = 740;
const SHORT_SCREEN_MASCOT_SIZE = 92;
const GLOW_RATIO = 1.42;

// The paper comes out line by line, as a till prints it.
/** The screen has slid in by then. */
const PRINT_DELAY_MS = 350;
const PRINT_STEPS = [0.3, 0.52, 0.86, 1];
const STEP_MS = 260;
const STEP_PAUSE_MS = 90;
const PRINT_MS = PRINT_DELAY_MS + PRINT_STEPS.length * (STEP_MS + STEP_PAUSE_MS);
const STAMP_MS = 180;

/**
 * The Lifetime sale as a receipt coming out of a till, the chick behind it: the
 * regular price, the saving and the sale price. Prints once the price is known;
 * with Reduce Motion it is simply there.
 */
export function SaleReceipt({
  offer,
  accent,
}: {
  offer: LifetimeSaleOffer | null;
  accent: string;
}) {
  const { height } = useWindowDimensions();
  const mascotSize = height < SHORT_SCREEN_HEIGHT ? SHORT_SCREEN_MASCOT_SIZE : MASCOT_SIZE;
  return (
    <View className="w-full max-w-[380px] self-center">
      {/* Behind the slot, which hides its feet. */}
      <View className="items-center" style={{ marginBottom: -mascotSize * 0.115 }}>
        <Glow mascotSize={mascotSize} />
        <Mascot name="premium-lifetime" size={mascotSize} />
      </View>
      <View
        className="h-6 justify-center rounded-full px-3"
        style={{ backgroundColor: darkenColor(accent, 0.3) }}
      >
        <View className="h-2 rounded-full" style={{ backgroundColor: darkenColor(accent, 0.72) }} />
      </View>
      <View className="overflow-hidden px-5" style={{ marginTop: -12 }}>
        {offer ? (
          <Paper offer={offer} accent={accent} />
        ) : (
          <View className="h-[280px] items-center justify-center">
            <LoadingDots color="#fff" />
          </View>
        )}
      </View>
    </View>
  );
}

function Paper({ offer, accent }: { offer: LifetimeSaleOffer; accent: string }) {
  const reducedMotion = useReducedMotion();
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const printed = useSharedValue(reducedMotion ? 1 : 0);
  const stamped = useSharedValue(reducedMotion ? 1 : 0);
  const height = size?.height ?? 0;
  const measured = height > 0;
  const textWidth = size ? size.width - 2 * PAPER_PADDING : 0;
  const priceSize = fitFontSize(offer.salePackage.localizedPriceString, textWidth, 44);
  const title = resolveLifetimeSaleTitle(
    offer.sale,
    I18n.locale,
    I18n.t('pro.lifetime_sale_title'),
  );
  // A very long name wraps rather than becoming too small to be a headline.
  const titleSize = Math.max(18, fitFontSize(title, textWidth, 25));

  useEffect(() => {
    if (!measured || reducedMotion) return undefined;
    printed.value = withDelay(
      PRINT_DELAY_MS,
      withSequence(
        ...PRINT_STEPS.map((step) =>
          withDelay(
            STEP_PAUSE_MS,
            withTiming(step, { duration: STEP_MS, easing: Easing.out(Easing.quad) }),
          ),
        ),
      ),
    );
    stamped.value = withDelay(
      PRINT_MS,
      withTiming(1, { duration: STAMP_MS, easing: Easing.in(Easing.quad) }),
    );
    const thump = setTimeout(() => void triggerHaptic('selection'), PRINT_MS + STAMP_MS);
    return () => clearTimeout(thump);
  }, [measured, printed, reducedMotion, stamped]);

  const paperStyle = useAnimatedStyle(() => ({
    opacity: height > 0 ? 1 : 0,
    transform: [{ translateY: (printed.value - 1) * height }],
  }));
  const stampStyle = useAnimatedStyle(() => ({
    opacity: stamped.value,
    transform: [{ rotate: '-9deg' }, { scale: 1.7 - 0.7 * stamped.value }],
  }));

  const stampColor = darkenColor(accent, 0.2);

  return (
    <Animated.View
      style={paperStyle}
      onLayout={({ nativeEvent: { layout } }) =>
        setSize((previous) =>
          previous?.width === layout.width && previous.height === layout.height
            ? previous
            : { width: layout.width, height: layout.height },
        )
      }
    >
      <View
        className="pb-5 pt-7"
        style={{ backgroundColor: PAPER, paddingHorizontal: PAPER_PADDING }}
      >
        <Text
          className="text-center text-sm font-bold leading-6"
          style={{ color: INK_MUTED, fontFamily: TYPEWRITER }}
        >
          Money2Time Pro
        </Text>
        <Text
          accessibilityRole="header"
          className="mt-1 text-center"
          style={[HEAVY, { color: INK, fontSize: titleSize, lineHeight: titleSize * 1.55 }]}
        >
          {title}
        </Text>

        <Rule />
        <Row
          label={I18n.t('pro.lifetime')}
          value={offer.regularPriceLabel}
          accessibilityLabel={I18n.t('pro.lifetime_sale_regular_price', {
            price: offer.regularPriceLabel,
          })}
          struck
        />
        <Row
          label={title}
          value={`−${offer.percentOff}%`}
          accessibilityLabel={I18n.t('pro.save_percent', { percent: offer.percentOff })}
        />
        <Rule />

        <Text
          numberOfLines={1}
          className="text-center"
          style={[
            HEAVY,
            { color: stampColor, fontSize: priceSize, lineHeight: Math.ceil(priceSize * 1.28) },
          ]}
        >
          {offer.salePackage.localizedPriceString}
        </Text>

        <Text className="mt-3 text-center text-sm leading-6" style={{ color: INK_MUTED }}>
          {I18n.t('pro.lifetime_sale_terms')}
        </Text>
        <View className="mt-2 flex-row items-center justify-between gap-4">
          <Barcode />
          <Animated.View
            className="shrink border-[3px] p-[3px]"
            style={[{ borderColor: stampColor, borderRadius: 8 }, stampStyle]}
            accessible={false}
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
          >
            <View className="border px-2.5" style={{ borderColor: stampColor, borderRadius: 4 }}>
              <Text
                className="text-center text-lg uppercase leading-8"
                style={[HEAVY, { color: stampColor }]}
              >
                {I18n.t('pro.lifetime_sale_stamp')}
              </Text>
            </View>
          </Animated.View>
        </View>
      </View>
      {/* The slot's shadow on the paper. */}
      <LinearGradient
        colors={['rgba(59, 43, 46, 0.28)', 'rgba(59, 43, 46, 0)']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 16 }}
        pointerEvents="none"
      />
      <TornEdge width={size?.width ?? 0} />
    </Animated.View>
  );
}

function Row({
  label,
  value,
  accessibilityLabel,
  struck = false,
}: {
  label: string;
  value: string;
  accessibilityLabel: string;
  struck?: boolean;
}) {
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      className="flex-row items-start justify-between gap-4 py-0.5"
    >
      <Text className="flex-1 text-sm leading-6" style={{ color: INK, fontFamily: TYPEWRITER }}>
        {label}
      </Text>
      <Text
        className="text-sm leading-6"
        style={{
          color: INK,
          fontFamily: TYPEWRITER,
          textDecorationLine: struck ? 'line-through' : 'none',
        }}
      >
        {value}
      </Text>
    </View>
  );
}

/** Warm light behind the chick. */
function Glow({ mascotSize }: { mascotSize: number }) {
  const size = mascotSize * GLOW_RATIO;
  return (
    <View
      className="absolute"
      style={{ top: (mascotSize - size) / 2, width: size, height: size }}
      pointerEvents="none"
    >
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id="saleGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFD9A0" stopOpacity={0.6} />
            <Stop offset="0.5" stopColor="#FFC38A" stopOpacity={0.22} />
            <Stop offset="1" stopColor="#FFC38A" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#saleGlow)" />
      </Svg>
    </View>
  );
}

/** Drawn rather than a dashed border, which Android shows as a solid line on one side only. */
function Rule() {
  return (
    <View className="my-3 h-0.5">
      <Svg width="100%" height={2}>
        <Line
          x1="0"
          y1="1"
          x2="100%"
          y2="1"
          stroke={INK}
          strokeOpacity={0.28}
          strokeWidth={2}
          strokeDasharray="7 5"
        />
      </Svg>
    </View>
  );
}

const BARS = [3, 1, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 1, 3, 2, 1, 4, 1, 2];

function Barcode() {
  return (
    <View
      className="h-11 flex-row items-stretch gap-0.5"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      {BARS.map((width, index) => (
        <View key={index} style={{ width, backgroundColor: INK }} />
      ))}
    </View>
  );
}

/** The paper's torn bottom: teeth that always end flush with both sides. */
function TornEdge({ width }: { width: number }) {
  const path = useMemo(() => {
    if (width <= 0) return '';
    const teeth = Math.max(1, Math.round(width / ZIGZAG_TOOTH));
    const tooth = width / teeth;
    let d = 'M0 0';
    for (let i = 0; i < teeth; i += 1) {
      d += ` L${(i + 0.5) * tooth} ${ZIGZAG_HEIGHT} L${(i + 1) * tooth} 0`;
    }
    return `${d} Z`;
  }, [width]);
  return (
    // Up half a pixel, so no hairline shows between the paper and its edge.
    <View style={{ height: ZIGZAG_HEIGHT, marginTop: -0.5 }}>
      {path ? (
        <Svg width={width} height={ZIGZAG_HEIGHT}>
          <Path d={path} fill={PAPER} />
        </Svg>
      ) : null}
    </View>
  );
}
