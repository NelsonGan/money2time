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
import { GainBars } from '~/features/investments/components/GainBars';
import { HoldingsHeatmap } from '~/features/investments/components/HoldingsHeatmap';
import { DayField } from '~/features/investments/components/InvestmentFields';
import { PayoutBars } from '~/features/investments/components/PayoutBars';
import { Segments } from '~/features/investments/components/Segments';
import { WorthCard } from '~/features/investments/components/WorthCard';
import { useInvestmentAccounts } from '~/features/investments/hooks/useInvestmentAccounts';
import { useInvestmentMoney } from '~/features/investments/hooks/useInvestmentMoney';
import {
  daysOf,
  firstOwned,
  madeOver,
  moveGains,
  payoutsOver,
  type Period,
  resultsOver,
  worthOnDays,
} from '~/features/investments/lib/investmentInsights';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { convert } from '~/utils/currency';
import {
  dateFromDayKeyLocal,
  dayKeyFromDateLocal,
  formatCompactNumber,
  normalizeMoneyAmount,
} from '~/utils/formatters';

const RANGES = ['m3', 'm6', 'y1', 'all', 'custom'] as const;
type Range = (typeof RANGES)[number];
/** The last year, to the day. */
const YEAR_DAYS = 365;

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
  const { money, inHours } = useInvestmentMoney();
  const accounts = useInvestmentAccounts();
  const insets = useSafeAreaInsets();
  const [range, setRange] = useState<Range>('y1');
  const [custom, setCustom] = useState<Period | null>(null);
  const [scrubbing, setScrubbing] = useState(false);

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
    else if (range !== 'all') {
      const day = back.getDate();
      back.setMonth(back.getMonth() - (range === 'm3' ? 3 : 6));
      // May 31 less three months is the end of February, not early March.
      if (back.getDate() !== day) back.setDate(0);
    }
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
  const moved = useMemo(() => moveGains([...accounts.values()]), [accounts]);
  const results = useMemo(
    () =>
      drawn
        ? resultsOver(
            views,
            drawn,
            currency,
            toCurrency,
            // Over all there is until now, each is as on its own page.
            drawn.from === first && drawn.to === today ? undefined : moved,
          )
        : [],
    [currency, drawn, first, moved, toCurrency, today, views],
  );
  const payouts = useMemo(
    () => (drawn ? payoutsOver(views, drawn, currency, toCurrency) : { total: 0, bars: [] }),
    [currency, drawn, toCurrency, views],
  );
  const held = results.filter(({ worth }) => worth > 0);

  const compact = (amount: number) => money(amount, currency, false, true);
  const made = useMemo(
    () => (drawn ? madeOver(views, drawn, currency, toCurrency) : 0),
    [currency, drawn, toCurrency, views],
  );
  const signed = (amount: number) => money(normalizeMoneyAmount(amount), currency, true);

  const rangeLabel = (value: Range) =>
    String(
      I18n.t(
        value === 'all'
          ? 'investments.all'
          : value === 'custom'
            ? 'insights.period.custom'
            : `investments.range.${value}`,
      ),
    );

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
            label: rangeLabel(value),
          }))}
          value={range}
          onChange={(value) => {
            // Its own dates start as the ones on screen.
            if (value === 'custom') setCustom((current) => current ?? period);
            setRange(value);
          }}
        />
        {range === 'custom' ? (
          <View className="flex-row gap-3">
            {(['from', 'to'] as const).map((end) => (
              <View key={end} className="flex-1">
                <DayField
                  label={String(I18n.t(end === 'from' ? 'albums.start_date' : 'albums.end_date'))}
                  value={period[end]}
                  onChange={(day) => {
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

        {results.length === 0 && points.length < 2 ? (
          <Text variant="body" tone="muted" className="py-10 text-center">
            {I18n.t('investments.empty_title')}
          </Text>
        ) : null}

        {points.length > 1 ? (
          <WorthCard
            points={points}
            made={made}
            periodLabel={rangeLabel(range)}
            currency={currency}
            onScrub={setScrubbing}
          />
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
              // The total above has the currency; twelve bars leave no room for it.
              amount={(value) => (inHours ? compact(value) : formatCompactNumber(value))}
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
