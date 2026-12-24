import React, { useMemo, useRef } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';

import { Text } from '~/components/ui';
import {
  axisLabelStep,
  bucketCenterX,
  bucketIndexAtX,
  buildLinePath,
  buildTrendLineScale,
  isAxisLabelShown,
  valueToY,
} from '~/features/insights/lib/trendLineGeometry';
import { ALLOCATION_COLORS } from '~/features/investments/lib/investmentFormat';
import type { InsightPoint } from '~/features/investments/lib/investmentInsights';
import type { AllocationSlice } from '~/features/investments/lib/investmentMath';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';
import { FONT } from '~/utils/fonts';

const AXIS_WIDTH = 50;
const LABELS_HEIGHT = 20;
const TOP = 10;

/** What each kind was worth, stacked up to the whole. A finger along it picks a day. */
export function KindAreaChart({
  points,
  start,
  kinds,
  labels,
  width,
  height,
  selected,
  onSelect,
  onScrub,
  formatAxisValue,
  accessibilityLabel,
  accessibilityValue,
}: {
  points: readonly InsightPoint[];
  /** The label the first point stands over; the rest follow it. */
  start: number;
  /** From the bottom up. */
  kinds: readonly AllocationSlice['kind'][];
  /** Every step along the bottom, also those without a point. */
  labels: readonly string[];
  width: number;
  height: number;
  /** By label. */
  selected: number;
  onSelect: (index: number) => void;
  /** While a finger is dragging along it, the page must not scroll. */
  onScrub: (scrubbing: boolean) => void;
  formatAxisValue: (value: number) => string;
  accessibilityLabel: string;
  /** The day picked and what each kind was worth, read out. */
  accessibilityValue: string;
}) {
  const themeColors = useThemeColors();
  const plotWidth = Math.max(0, width - AXIS_WIDTH);
  const plotHeight = height - LABELS_HEIGHT - TOP;
  const count = labels.length;
  const last = start + points.length - 1;
  const { layers, scale } = useMemo(() => {
    // Overdrawn cash has no height, so the stack can stand above the worth.
    const heightOf = (point: InsightPoint, kind: AllocationSlice['kind']) =>
      Math.max(0, point.byKind[kind] ?? 0);
    const tops = points.map((point) => kinds.reduce((sum, kind) => sum + heightOf(point, kind), 0));
    const range = buildTrendLineScale([tops], { zeroBased: true });
    const at = (index: number, value: number) => ({
      index,
      x: bucketCenterX(start + index, count, plotWidth),
      y: valueToY(value, range, TOP, plotHeight),
      value,
      clipped: null,
    });
    let below = points.map(() => 0);
    const stacked = kinds.map((kind) => {
      const above = below.map((base, index) => base + heightOf(points[index]!, kind));
      const top = buildLinePath(above.map((value, index) => at(index, value)));
      const bottom = below
        .map((value, index) => at(index, value))
        .reverse()
        .map(({ x, y }) => `L ${x.toFixed(2)} ${y.toFixed(2)}`)
        .join(' ');
      below = above;
      return { kind, path: `${top} ${bottom} Z` };
    });
    return { layers: stacked, scale: range };
  }, [count, kinds, plotHeight, plotWidth, points, start]);

  const latest = useRef({ count, start, last, plotWidth, selected, onSelect, onScrub });
  latest.current = { count, start, last, plotWidth, selected, onSelect, onScrub };
  const responder = useMemo(() => {
    const pick = (x: number) => {
      const { plotWidth: across, selected: current } = latest.current;
      const at = bucketIndexAtX(x, latest.current.count, across);
      if (at < 0) return;
      const index = Math.min(latest.current.last, Math.max(latest.current.start, at));
      if (index === current) return;
      void triggerHaptic('selection');
      latest.current.onSelect(index);
    };
    let scrubbing = false;
    const end = () => {
      if (scrubbing) latest.current.onScrub(false);
      scrubbing = false;
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => !scrubbing,
      onPanResponderMove: (event, { dx, dy }) => {
        if (!scrubbing) {
          // Up and down is the page's.
          if (Math.abs(dx) < 6 || Math.abs(dy) > Math.abs(dx)) return;
          scrubbing = true;
          latest.current.onScrub(true);
        }
        pick(event.nativeEvent.locationX);
      },
      onPanResponderRelease: (event, { dx, dy }) => {
        if (!scrubbing && Math.abs(dx) < 6 && Math.abs(dy) < 6) pick(event.nativeEvent.locationX);
        end();
      },
      onPanResponderTerminate: end,
    });
  }, []);

  const labelStep = axisLabelStep([...labels], plotWidth);
  const guideX = bucketCenterX(selected, count, plotWidth);
  return (
    <View
      style={{ width, height }}
      pointerEvents="box-only"
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: accessibilityValue }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) => {
        const next = selected + (nativeEvent.actionName === 'increment' ? 1 : -1);
        if (next >= start && next <= last) onSelect(next);
      }}
      {...responder.panHandlers}
    >
      <Svg width={plotWidth} height={height - LABELS_HEIGHT}>
        {scale.ticks.map((tick) => (
          <Line
            key={tick}
            x1={0}
            x2={plotWidth}
            y1={valueToY(tick, scale, TOP, plotHeight)}
            y2={valueToY(tick, scale, TOP, plotHeight)}
            stroke={themeColors.border}
            strokeDasharray="2,4"
          />
        ))}
        {layers.map(({ kind, path }) => (
          <Path
            key={kind}
            d={path}
            fill={ALLOCATION_COLORS[kind]}
            fillOpacity={0.85}
            stroke={themeColors.background}
            strokeWidth={1}
          />
        ))}
        <Line
          x1={guideX}
          x2={guideX}
          y1={TOP}
          y2={TOP + plotHeight}
          stroke={themeColors.text}
          strokeOpacity={0.45}
          strokeDasharray="3,3"
        />
      </Svg>
      {scale.ticks.map((tick) => (
        <Text
          key={tick}
          variant="caption"
          tone="muted"
          className="absolute text-[10px]"
          style={{
            left: plotWidth + 6,
            top: valueToY(tick, scale, TOP, plotHeight) - 7,
            fontFamily: FONT.regular,
            fontWeight: '400',
          }}
          numberOfLines={1}
        >
          {formatAxisValue(tick)}
        </Text>
      ))}
      {labels.map((label, index) =>
        isAxisLabelShown(index, count, labelStep) ? (
          <Text
            key={index}
            variant="caption"
            tone="muted"
            className="absolute text-center text-[10px]"
            style={{
              width: 50,
              left: bucketCenterX(index, count, plotWidth) - 25,
              top: height - LABELS_HEIGHT + 4,
              fontFamily: FONT.regular,
              fontWeight: '400',
            }}
            numberOfLines={1}
          >
            {label}
          </Text>
        ) : null,
      )}
    </View>
  );
}
