import React, { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { Text } from '~/components/ui';
import { TrendLineChart } from '~/features/insights/components/TrendLineChart';
import { formatUnitPrice } from '~/features/investments/lib/investmentFormat';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';
import { formatShortDate } from '~/utils/formatters';

const HEIGHT = 230;

/** The market's price day by day. A finger along it reads out a day's. */
export function PriceChart({
  points,
  currency,
  locale,
  onScrub,
}: {
  /** Two or more, oldest first. */
  points: readonly { date: string; price: number }[];
  currency: string;
  locale: string;
  /** While a finger is dragging along it, the page must not scroll. */
  onScrub: (scrubbing: boolean) => void;
}) {
  const themeColors = useThemeColors();
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const first = points[0]!;
  const last = points[points.length - 1]!;

  const buckets = useMemo(
    () =>
      points.map(({ date }) => ({ key: date, label: '', title: formatShortDate(date, locale) })),
    [locale, points],
  );
  const label = String(I18n.t('investments.market_price', { locale }));
  const series = useMemo(
    () => [
      {
        key: 'price',
        label,
        color: themeColors.primary,
        values: points.map(({ price }) => price),
      },
    ],
    [label, points, themeColors.primary],
  );
  const formatValue = useCallback((price: number) => formatUnitPrice(price, currency), [currency]);

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ minHeight: HEIGHT }}
    >
      {width > 0 ? (
        <TrendLineChart
          buckets={buckets}
          series={series}
          width={width}
          height={HEIGHT}
          selectedKey={picked}
          onSelectKey={setPicked}
          onScrubStart={() => onScrub(true)}
          onGestureEnd={() => {
            setPicked(null);
            onScrub(false);
          }}
          formatValue={formatValue}
          // From zero, a price's moves would be a hair; but it is never below it.
          zeroBased={false}
          valueFloor={0}
          gridColor={withColorAlpha(themeColors.border, 0.9)}
          labelColor={themeColors.textMuted}
          surfaceColor={themeColors.background}
          tooltipBackground={themeColors.card}
          tooltipTextColor={themeColors.text}
          accessibilityLabel={`${label}, ${formatShortDate(last.date, locale)}, ${formatValue(last.price)}`}
        />
      ) : null}
      <View className="absolute inset-x-0 bottom-0 flex-row justify-between" pointerEvents="none">
        {[first, last].map(({ date }) => (
          <Text key={date} variant="caption" tone="muted">
            {formatShortDate(date, locale)}
          </Text>
        ))}
      </View>
    </View>
  );
}
