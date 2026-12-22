import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { formatGainRatio } from '~/features/investments/lib/investmentFormat';
import { treemap } from '~/features/investments/lib/treemap';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';

const HEIGHT = 260;
const GAP = 4;
/** A gain or loss this big or bigger has the deepest colour. */
const DEEPEST = 0.3;

export interface HeatmapTile {
  id: string;
  name: string;
  worth: number;
  /** `worth`, short: RM64.6K. */
  worthText: string;
  /** Its gain over what it cost; null when it cost nothing. */
  ratio: number | null;
}

/** Everything held, each as big as it is worth, greener the more it gained and redder the more it lost. */
export function HoldingsHeatmap({
  tiles,
  onPress,
}: {
  tiles: readonly HeatmapTile[];
  onPress: (id: string) => void;
}) {
  const themeColors = useThemeColors();
  const [width, setWidth] = useState(0);
  const placed = useMemo(() => {
    const shown = tiles.filter(({ worth }) => worth > 0).sort((a, b) => b.worth - a.worth);
    const rects = treemap(
      shown.map(({ worth }) => worth),
      width + GAP,
      HEIGHT + GAP,
    );
    return rects.map((rect, index) => ({ ...shown[index]!, rect }));
  }, [tiles, width]);
  return (
    <View style={{ height: HEIGHT }} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {placed.map(({ id, name, worthText, ratio, rect }) => {
        const size = { width: rect.width - GAP, height: rect.height - GAP };
        const strength = Math.min(1, Math.abs(ratio ?? 0) / DEEPEST);
        const color = !ratio
          ? withColorAlpha(themeColors.textMuted, 0.14)
          : withColorAlpha(
              ratio > 0 ? themeColors.success : themeColors.error,
              0.14 + strength * 0.4,
            );
        // Only what fits: a name alone in a small tile, nothing in a sliver.
        const lines =
          size.width < 44
            ? 0
            : size.height < 22
              ? 0
              : size.height < 42
                ? 1
                : size.height < 62
                  ? 2
                  : 3;
        return (
          <Pressable
            key={id}
            onPress={() => {
              void triggerHaptic('selection');
              onPress(id);
            }}
            accessibilityRole="button"
            accessibilityLabel={`${name}, ${worthText}${ratio === null ? '' : `, ${formatGainRatio(ratio)}`}`}
            className="absolute overflow-hidden rounded-[10px] px-1.5 py-1 active:opacity-70"
            style={{ left: rect.x, top: rect.y, ...size, backgroundColor: color }}
          >
            {lines > 0 ? (
              <Text variant="bodyStrong" className="text-[12px]" numberOfLines={1}>
                {name}
              </Text>
            ) : null}
            {lines > 2 && size.width >= 76 ? (
              <Text variant="caption" className="text-[11px] text-foreground/70" numberOfLines={1}>
                {worthText}
              </Text>
            ) : null}
            {lines > 1 && ratio !== null ? (
              <Text variant="caption" className="text-[11px] text-foreground" numberOfLines={1}>
                {formatGainRatio(ratio)}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
