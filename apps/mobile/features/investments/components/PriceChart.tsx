import React, { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { TrendLineChart } from '~/features/insights/components/TrendLineChart';
import { formatAxisPrice, formatUnitPrice } from '~/features/investments/lib/investmentFormat';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';
import { currencySymbolForCode } from '~/utils/currency';
import { dateFromDayKeyLocal, formatShortDate } from '~/utils/formatters';

const HEIGHT = 230;
/** Digits an axis label can take: `102.5K`, or `0.00000725` for a coin worth a fraction of a cent. */
const AXIS_DIGITS = 6;
const TINY_AXIS_DIGITS = 10;
const AXIS_CHAR_WIDTH = 6;
const AXIS_PADDING = 12;
/** Past this many days the same date comes round again, so labels need the year. */
const LONG_SPAN_DAYS = 370;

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
  const last = points[points.length - 1]!;
  const axisChars =
    currencySymbolForCode(currency).length + (last.price < 0.01 ? TINY_AXIS_DIGITS : AXIS_DIGITS);

  const buckets = useMemo(() => {
    const span = (Date.parse(last.date) - Date.parse(points[0]!.date)) / 86_400_000;
    const label = new Intl.DateTimeFormat(
      locale,
      span > LONG_SPAN_DAYS
        ? { month: 'short', year: '2-digit' }
        : { month: 'short', day: 'numeric' },
    );
    return points.map(({ date }) => ({
      key: date,
      label: label.format(dateFromDayKeyLocal(date)),
      title: formatShortDate(date, locale),
    }));
  }, [last.date, locale, points]);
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
  const formatAxisValue = useCallback(
    (price: number) => formatAxisPrice(price, currency),
    [currency],
  );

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
          axisWidth={AXIS_PADDING + axisChars * AXIS_CHAR_WIDTH}
          selectedKey={picked ?? last.date}
          onSelectKey={setPicked}
          onScrubStart={() => onScrub(true)}
          onGestureEnd={() => onScrub(false)}
          formatValue={formatValue}
          formatAxisValue={formatAxisValue}
          // From zero, a price's moves would be a hair; but it is never below it.
          zeroBased={false}
          valueFloor={0}
          snapToTicks={false}
          gridColor={withColorAlpha(themeColors.border, 0.9)}
          labelColor={themeColors.textMuted}
          surfaceColor={themeColors.background}
          tooltipBackground={themeColors.card}
          tooltipTextColor={themeColors.text}
          accessibilityLabel={`${label}, ${formatShortDate(last.date, locale)}, ${formatValue(last.price)}`}
        />
      ) : null}
    </View>
  );
}
