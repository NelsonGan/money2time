import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { Text } from '~/components/ui';
import { buildAreaPath, buildLinePath } from '~/features/insights/lib/trendLineGeometry';
import { useThemeColors } from '~/hooks/useThemeColors';
import { dateFromDayKeyLocal, formatShortDate } from '~/utils/formatters';

const HEIGHT = 130;
const INSET = 6;
/** Past this many prices the dots run into each other. */
const MAX_DOTS = 24;

/** Prices by day, spaced by when they were recorded. Nothing until there are two days to join. */
export function PriceChart({
  points,
  locale,
}: {
  points: readonly { date: string; price: number }[];
  locale: string;
}) {
  const themeColors = useThemeColors();
  const [width, setWidth] = useState(0);
  const plotted = useMemo(() => {
    const times = points.map((point) => dateFromDayKeyLocal(point.date).getTime());
    const from = times[0] ?? 0;
    const span = (times[times.length - 1] ?? 0) - from;
    const prices = points.map((point) => point.price);
    const low = Math.min(...prices);
    const range = Math.max(...prices) - low;
    return points.map((point, index) => ({
      index,
      x: INSET + ((times[index]! - from) / (span || 1)) * Math.max(0, width - INSET * 2),
      // A price that never moved is a line through the middle, not along the floor.
      y: INSET + (range > 0 ? 1 - (point.price - low) / range : 0.5) * (HEIGHT - INSET * 4),
      value: point.price,
      clipped: null,
    }));
  }, [points, width]);

  if (points.length < 2) return null;
  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} accessible={false}>
      {width > 0 ? (
        <Svg width={width} height={HEIGHT}>
          <Defs>
            <LinearGradient id="investmentPriceFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={themeColors.primary} stopOpacity={0.22} />
              <Stop offset="1" stopColor={themeColors.primary} stopOpacity={0.02} />
            </LinearGradient>
          </Defs>
          <Path d={buildAreaPath(plotted, HEIGHT)} fill="url(#investmentPriceFill)" />
          <Path
            d={buildLinePath(plotted)}
            stroke={themeColors.primary}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            fill="none"
          />
          {plotted.length <= MAX_DOTS
            ? plotted.map((point) => (
                <Circle
                  key={point.index}
                  cx={point.x}
                  cy={point.y}
                  r={3.5}
                  fill={themeColors.primary}
                  stroke={themeColors.background}
                  strokeWidth={1.5}
                />
              ))
            : null}
        </Svg>
      ) : (
        <View style={{ height: HEIGHT }} />
      )}
      <View className="mt-1 flex-row justify-between">
        <Text variant="caption" tone="muted">
          {formatShortDate(points[0]!.date, locale)}
        </Text>
        <Text variant="caption" tone="muted">
          {formatShortDate(points[points.length - 1]!.date, locale)}
        </Text>
      </View>
    </View>
  );
}
