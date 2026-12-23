import React, { useEffect, useMemo, useState } from 'react';
import { Platform, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { LoadingDots } from '~/components/feedback/LoadingDots';
import { Mascot } from '~/components/feedback/Mascot';
import { Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { darkenColor } from '~/utils/color';
import { amountToHoursByRate, formatHours } from '~/utils/formatters';

import type { LifetimeSaleOffer } from '../lib/lifetimeSale';

// Paper is paper in both themes, so its colours are fixed rather than tokens.
const PAPER = '#FFFDF8';
const INK = '#3B2B2E';
const INK_MUTED = '#6F5C60';
const TYPEWRITER = Platform.select({ ios: 'Menlo', default: 'monospace' });

const ZIGZAG_HEIGHT = 12;
const ZIGZAG_TOOTH = 14;
const MASCOT_SIZE = 148;

// The paper comes out line by line, as a till prints it.
const PRINT_STEPS = [0.3, 0.52, 0.86, 1];
const STEP_MS = 260;
const STEP_PAUSE_MS = 90;
const PRINT_MS = PRINT_STEPS.length * (STEP_MS + STEP_PAUSE_MS);
const STAMP_MS = 180;

/**
 * The Lifetime sale as a receipt coming out of a till, the chick behind it: the
 * regular price, the saving, the sale price and (once the member has an hourly
 * value) what that is in hours of their work. Prints once the price is known;
 * with Reduce Motion it is simply there.
 */
export function SaleReceipt({
  offer,
  accent,
}: {
  offer: LifetimeSaleOffer | null;
  accent: string;
}) {
  return (
    <View className="w-full max-w-[380px] self-center">
      {/* Behind the slot, which hides its feet. */}
      <View className="items-center" style={{ marginBottom: -26 }}>
        <Mascot name="premium-lifetime" size={MASCOT_SIZE} />
      </View>
      <View className="h-5 rounded-full" style={{ backgroundColor: darkenColor(accent, 0.62) }} />
      <View className="overflow-hidden px-3.5" style={{ marginTop: -10 }}>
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

  useEffect(() => {
    if (!measured || reducedMotion) return undefined;
    printed.value = withSequence(
      ...PRINT_STEPS.map((step) =>
        withDelay(
          STEP_PAUSE_MS,
          withTiming(step, { duration: STEP_MS, easing: Easing.out(Easing.quad) }),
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

  const workTime = useWorkTime(offer);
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
      <View className="px-5 pb-5 pt-8" style={{ backgroundColor: PAPER }}>
        <Text
          className="text-center text-sm font-bold leading-6"
          style={{ color: INK_MUTED, fontFamily: TYPEWRITER }}
        >
          {I18n.t('pro.lifetime_sale_label')}
        </Text>
        <Text
          accessibilityRole="header"
          className="mt-1 text-center text-[25px] font-extrabold leading-[38px]"
          style={{ color: INK }}
        >
          {I18n.t('pro.lifetime_sale_title')}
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
          label={I18n.t('pro.lifetime_sale_label')}
          value={`−${offer.percentOff}%`}
          accessibilityLabel={I18n.t('pro.save_percent', { percent: offer.percentOff })}
        />
        <Rule />

        <Text
          className="text-center text-[44px] font-extrabold leading-[56px]"
          style={{ color: stampColor }}
        >
          {offer.salePackage.localizedPriceString}
        </Text>
        {workTime ? (
          <Text
            className="text-center text-[13px] leading-6"
            style={{ color: INK, fontFamily: TYPEWRITER }}
          >
            {I18n.t('pro.lifetime_sale_work_time', { time: workTime })}
          </Text>
        ) : null}

        <Text className="mt-3 text-center text-sm leading-6" style={{ color: INK_MUTED }}>
          {I18n.t('pro.lifetime_sale_terms')}
        </Text>
        <View className="mt-2 flex-row items-center justify-between gap-4">
          <Barcode />
          <Animated.View
            className="shrink rounded-lg border-[3px] px-3 py-1"
            style={[{ borderColor: stampColor }, stampStyle]}
            accessible={false}
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
          >
            <Text
              className="text-center text-base font-extrabold leading-7"
              style={{ color: stampColor }}
            >
              {I18n.t('pro.lifetime_sale_stamp')}
            </Text>
          </Animated.View>
        </View>
      </View>
      <TornEdge width={size?.width ?? 0} />
    </Animated.View>
  );
}

/** The sale price in the member's own work time, or null without an hourly value. */
function useWorkTime(offer: LifetimeSaleOffer): string | null {
  const { settings, currentMonthWage } = useApp();
  const rate = currentMonthWage?.trueHourlyRate ?? 0;
  // The rate is in the member's own currency; the store may charge another.
  if (rate <= 0 || settings.currencyCode !== offer.salePackage.currencyCode) return null;
  return formatHours(amountToHoursByRate(offer.salePackage.price, rate), settings);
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

function Rule() {
  return (
    <View
      className="my-3 border-t-2 border-dashed"
      style={{ borderColor: 'rgba(59, 43, 46, 0.25)' }}
    />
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
