import { CalendarDays } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
} from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { InsightCard } from '~/features/insights/components/InsightCard';
import { TrendLineChart } from '~/features/insights/components/TrendLineChart';
import { GainBars } from '~/features/investments/components/GainBars';
import { HoldingsHeatmap } from '~/features/investments/components/HoldingsHeatmap';
import { PastDateField } from '~/features/investments/components/InvestmentFields';
import { KindAreaChart } from '~/features/investments/components/KindAreaChart';
import { PayoutBars } from '~/features/investments/components/PayoutBars';
import { Segments } from '~/features/investments/components/Segments';
import { useInvestmentAccounts } from '~/features/investments/hooks/useInvestmentAccounts';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import { ALLOCATION_COLORS } from '~/features/investments/lib/investmentFormat';
import {
  daysOf,
  firstOwned,
  payoutsOver,
  type Period,
  resultsOver,
  worthOnDays,
} from '~/features/investments/lib/investmentInsights';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { INVESTMENT_KINDS, type InvestmentKind } from '~/types';
import { withColorAlpha } from '~/utils/color';
import { convert, currencySymbolForCode } from '~/utils/currency';
import {
  dateFromDayKeyLocal,
  dayKeyFromDateLocal,
  formatCompactCurrency,
  formatShortDate,
  normalizeMoneyAmount,
} from '~/utils/formatters';

const CHART_HEIGHT = 240;
const RANGES = ['m3', 'm6', 'y1', 'all', 'custom'] as const;
type Range = (typeof RANGES)[number];
/** The last year, to the day. */
const YEAR_DAYS = 365;
/** Past this many days apart, the points are told by month and year. */
const LONG_STEP_DAYS = 25;

/** How investments have done: over time, one against another, and what they paid out. */
export function InvestmentInsightsScreen({
  accountId,
  onClose,
  onOpenHolding,
}: {
  /** One portfolio; left out for everything the Investments tab adds up. */
  accountId?: string;
  onClose: () => void;
  onOpenHolding: (holdingId: string) => void;
}) {
  const { settings, isLoading, rateTable } = useApp();
  const { money } = useInvestmentMoney();
  const accounts = useInvestmentAccounts();
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [range, setRange] = useState<Range>('y1');
  const [custom, setCustom] = useState<Period | null>(null);
  const [byKind, setByKind] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [scrubbing, setScrubbing] = useState(false);
  const [width, setWidth] = useState(0);

  const own = accountId ? accounts.get(accountId) : undefined;
  useDismissWhenMissing(accountId !== undefined && !own && !isLoading, onClose);
  useEffect(() => {
    void trackEvent(AnalyticsEvents.INVESTMENT_INSIGHTS_OPENED, {
      scope: accountId ? 'portfolio' : 'all',
    });
  }, [accountId]);

  const views = useMemo(
    () => (own ? [own] : [...accounts.values()].filter(({ account }) => account.includeInTotals)),
    [accounts, own],
  );
  const currency = own?.account.currency ?? settings.currencyCode;
  const today = dayKeyFromDateLocal(new Date());
  const first = useMemo(() => firstOwned(views), [views]);
  const toCurrency = useMemo(
    () => (amount: number, from: string, to: string) => convert(amount, from, to, rateTable).value,
    [rateTable],
  );
  const period = useMemo((): Period => {
    if (range === 'custom' && custom) return custom;
    const back = dateFromDayKeyLocal(today);
    if (range === 'y1') back.setDate(back.getDate() - YEAR_DAYS);
    else if (range !== 'all') back.setMonth(back.getMonth() - (range === 'm3' ? 3 : 6));
    return { from: range === 'all' && first ? first : dayKeyFromDateLocal(back), to: today };
  }, [custom, first, range, today]);
  // Before the first purchase there is nothing to draw.
  const drawn = useMemo(
    () =>
      first === null || first > period.to
        ? null
        : { ...period, from: first > period.from ? first : period.from },
    [first, period],
  );
  const points = useMemo(
    () => (drawn ? worthOnDays(views, daysOf(drawn), currency, toCurrency) : []),
    [currency, drawn, toCurrency, views],
  );
  const results = useMemo(
    () => (drawn ? resultsOver(views, drawn, currency, toCurrency) : []),
    [currency, drawn, toCurrency, views],
  );
  const payouts = useMemo(
    () => (drawn ? payoutsOver(views, drawn, currency, toCurrency) : { total: 0, bars: [] }),
    [currency, drawn, toCurrency, views],
  );
  const held = results.filter(({ worth }) => worth > 0);

  const compact = (amount: number) =>
    formatCompactCurrency(amount, currencySymbolForCode(currency));
  const made = normalizeMoneyAmount(results.reduce((sum, result) => sum + result.made, 0));
  const longSteps =
    points.length > 1 &&
    (Date.parse(points[1]!.day) - Date.parse(points[0]!.day)) / 86_400_000 >= LONG_STEP_DAYS;
  const labelOf = (day: string) =>
    new Intl.DateTimeFormat(
      settings.locale,
      longSteps ? { month: 'short', year: '2-digit' } : { month: 'short', day: 'numeric' },
    ).format(dateFromDayKeyLocal(day));
  const labels = points.map(({ day }) => labelOf(day));
  const selected = Math.max(
    0,
    points.findIndex(({ day }) => day === picked) >= 0
      ? points.findIndex(({ day }) => day === picked)
      : points.length - 1,
  );
  const shown = points[selected];
  const kinds = INVESTMENT_KINDS.filter((kind) =>
    points.some((point) => (point.byKind[kind] ?? 0) > 0),
  ).sort(
    (a: InvestmentKind, b: InvestmentKind) =>
      (points.at(-1)?.byKind[b] ?? 0) - (points.at(-1)?.byKind[a] ?? 0),
  );
  const signed = (amount: number) => money(normalizeMoneyAmount(amount), currency, true);

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onClose}
        title={I18n.t('nav.tab_insights')}
        subtitle={
          own ? (
            <Text variant="caption" tone="muted" className="text-center" numberOfLines={1}>
              {own.account.name}
            </Text>
          ) : undefined
        }
      />
      <ScrollView
        scrollEnabled={!scrubbing}
        contentContainerStyle={{
          paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
          paddingBottom: insets.bottom + spacing.xl,
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Segments
          options={RANGES.map((value) => ({
            value,
            ...(value === 'custom' ? { icon: CalendarDays } : {}),
            label: String(
              I18n.t(
                value === 'all'
                  ? 'investments.all'
                  : value === 'custom'
                    ? 'insights.period.custom'
                    : `investments.range.${value}`,
              ),
            ),
          }))}
          value={range}
          onChange={(value) => {
            setPicked(null);
            // Its own dates start as the ones on screen.
            if (value === 'custom') setCustom((current) => current ?? period);
            setRange(value);
          }}
        />
        {range === 'custom' ? (
          <View className="flex-row gap-3">
            {(['from', 'to'] as const).map((end) => (
              <View key={end} className="flex-1">
                <PastDateField
                  label={String(I18n.t(end === 'from' ? 'albums.start_date' : 'albums.end_date'))}
                  value={period[end]}
                  onChange={(day) => {
                    setPicked(null);
                    // One past the other takes it along.
                    setCustom(
                      end === 'from'
                        ? { from: day, to: day > period.to ? day : period.to }
                        : { from: day < period.from ? day : period.from, to: day },
                    );
                  }}
                />
              </View>
            ))}
          </View>
        ) : null}

        {results.length === 0 ? (
          <Text variant="body" tone="muted" className="py-10 text-center">
            {I18n.t('investments.empty_title')}
          </Text>
        ) : null}

        {points.length > 1 ? (
          <InsightCard
            title={String(I18n.t('investments.worth_over_time'))}
            metaNode={
              kinds.length > 1 ? (
                <Segments
                  options={[
                    { value: 'total', label: String(I18n.t('investments.total')) },
                    { value: 'kind', label: String(I18n.t('investments.by_type')) },
                  ]}
                  value={byKind ? 'kind' : 'total'}
                  onChange={(value) => setByKind(value === 'kind')}
                />
              ) : undefined
            }
          >
            <Text variant="caption" tone="muted">
              {I18n.t('investments.gain')}
            </Text>
            <Text
              variant="monoLg"
              className={made > 0 ? 'text-success' : made < 0 ? 'text-destructive' : undefined}
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {signed(made)}
            </Text>
            <View
              className="mt-2"
              onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
              style={{ minHeight: CHART_HEIGHT }}
            >
              {width === 0 ? null : byKind && kinds.length > 1 ? (
                <KindAreaChart
                  points={points}
                  kinds={kinds}
                  labels={labels}
                  width={width}
                  height={CHART_HEIGHT}
                  selected={selected}
                  onSelect={(index) => setPicked(points[index]!.day)}
                  onScrub={setScrubbing}
                  formatAxisValue={compact}
                />
              ) : (
                <TrendLineChart
                  buckets={points.map(({ day }, index) => ({
                    key: day,
                    label: labels[index]!,
                    title: formatShortDate(day, settings.locale),
                  }))}
                  series={[
                    {
                      key: 'invested',
                      label: String(I18n.t('investments.money_put_in')),
                      color: themeColors.textMuted,
                      values: points.map(({ invested }) => invested),
                    },
                    {
                      key: 'worth',
                      label: String(I18n.t('investments.worth')),
                      color: themeColors.primary,
                      values: points.map(({ worth }) => worth),
                    },
                  ]}
                  width={width}
                  height={CHART_HEIGHT}
                  selectedKey={shown?.day ?? null}
                  onSelectKey={setPicked}
                  onScrubStart={() => setScrubbing(true)}
                  onGestureEnd={() => setScrubbing(false)}
                  formatValue={(value) => money(value, currency)}
                  formatAxisValue={compact}
                  gridColor={withColorAlpha(themeColors.border, 0.9)}
                  labelColor={themeColors.textMuted}
                  surfaceColor={themeColors.card}
                  tooltipBackground={themeColors.card}
                  tooltipTextColor={themeColors.text}
                  // The gap between the two is the gain; from zero it would be a hair.
                  zeroBased={false}
                  accessibilityLabel={String(I18n.t('investments.worth_over_time'))}
                />
              )}
            </View>
            {byKind && kinds.length > 1 && shown ? (
              <View className="mt-3 gap-2">
                <Text variant="caption" tone="muted">
                  {formatShortDate(shown.day, settings.locale)}
                </Text>
                {kinds.map((kind) => (
                  <View key={kind} className="flex-row items-center gap-2">
                    <View
                      className="h-2.5 w-2.5 rounded-[4px]"
                      style={{ backgroundColor: ALLOCATION_COLORS[kind] }}
                    />
                    <Text variant="body" className="flex-1 text-[14px]" numberOfLines={1}>
                      {I18n.t(`investments.kind.${kind}`)}
                    </Text>
                    <Text variant="mono" className="text-[14px]">
                      {money(shown.byKind[kind] ?? 0, currency)}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </InsightCard>
        ) : null}

        {held.length > 0 ? (
          <InsightCard title={String(I18n.t('investments.heatmap'))}>
            <HoldingsHeatmap
              tiles={held.map(({ holding, worth, ratio }) => ({
                id: holding.id,
                name: holding.name,
                worth,
                worthText: compact(worth),
                ratio,
              }))}
              onPress={onOpenHolding}
            />
          </InsightCard>
        ) : null}

        {results.length > 0 ? (
          <InsightCard title={String(I18n.t('investments.gain_by_investment'))}>
            <GainBars
              bars={results.map((result) => ({ ...result, madeText: signed(result.made) }))}
              onPress={onOpenHolding}
            />
          </InsightCard>
        ) : null}

        {payouts.bars.length > 0 ? (
          <InsightCard
            title={String(I18n.t('investments.paid_out'))}
            metaNode={
              <Text variant="mono" className="text-success" numberOfLines={1}>
                {signed(payouts.total)}
              </Text>
            }
          >
            <PayoutBars
              bars={payouts.bars}
              amount={compact}
              label={(key) =>
                key.length === 4
                  ? key
                  : new Intl.DateTimeFormat(settings.locale, { month: 'short' }).format(
                      dateFromDayKeyLocal(`${key}-01`),
                    )
              }
            />
          </InsightCard>
        ) : null}
      </ScrollView>
    </SettingsPageLayout>
  );
}
