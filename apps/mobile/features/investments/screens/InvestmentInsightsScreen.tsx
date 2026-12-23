import { CalendarDays } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '~/components/feedback/EmptyState';
import {
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
} from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { InsightDetails } from '~/features/investments/components/InsightDetails';
import { DayField } from '~/features/investments/components/InvestmentFields';
import { Segments } from '~/features/investments/components/Segments';
import { WorthTabs } from '~/features/investments/components/WorthTabs';
import { WorthTrend } from '~/features/investments/components/WorthTrend';
import { useInvestmentAccounts } from '~/features/investments/hooks/useInvestmentAccounts';
import {
  firstOwned,
  insightsOver,
  kindsHeld,
  type Period,
} from '~/features/investments/lib/investmentInsights';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { convert } from '~/utils/currency';
import { dateFromDayKeyLocal, dayKeyFromDateLocal } from '~/utils/formatters';

const RANGES = ['m3', 'm6', 'y1', 'all', 'custom'] as const;
type Range = (typeof RANGES)[number];
/** The last year, to the day. */
const YEAR_DAYS = 365;

const CHART_HEIGHT = 236;

/**
 * How one portfolio has done: over time, one investment against another, and what
 * they paid out. All of them together are the Investments page of Insights.
 */
export function InvestmentInsightsScreen({
  accountId,
  onClose,
  onOpenHolding,
}: {
  accountId: string;
  onClose: () => void;
  onOpenHolding: (holdingId: string) => void;
}) {
  const { settings, isLoading, rateTable } = useApp();
  const accounts = useInvestmentAccounts();
  const insets = useSafeAreaInsets();
  const [range, setRange] = useState<Range>('y1');
  const [custom, setCustom] = useState<Period | null>(null);
  const [scrubbing, setScrubbing] = useState(false);
  const [byKind, setByKind] = useState(false);
  const [width, setWidth] = useState(0);

  const own = accounts.get(accountId);
  useDismissWhenMissing(!own && !isLoading, onClose);
  useEffect(() => {
    void trackEvent(AnalyticsEvents.INVESTMENT_INSIGHTS_OPENED, { scope: 'portfolio' });
  }, [accountId]);

  const currency = own?.account.currency ?? settings.currencyCode;
  const today = dayKeyFromDateLocal(new Date());
  const first = useMemo(() => (own ? firstOwned([own]) : null), [own]);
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
  const insights = useMemo(
    () =>
      own
        ? insightsOver({
            views: [own],
            all: [...accounts.values()],
            period,
            today,
            currency,
            convert: (amount, from, to) => convert(amount, from, to, rateTable).value,
          })
        : null,
    [accounts, currency, own, period, rateTable, today],
  );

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
        {own && kindsHeld([own]) > 1 ? <WorthTabs byKind={byKind} onChange={setByKind} /> : null}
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

        {insights ? (
          <>
            <View className="gap-3" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
              {width > 0 ? (
                <WorthTrend
                  insights={insights}
                  currency={currency}
                  byKind={byKind}
                  width={width}
                  height={CHART_HEIGHT}
                  onScrub={setScrubbing}
                />
              ) : null}
            </View>
            <InsightDetails insights={insights} currency={currency} onOpenHolding={onOpenHolding} />
          </>
        ) : (
          <EmptyState
            title={I18n.t('investments.empty_title')}
            message={I18n.t('investments.tab_empty')}
            mascotMood="curious"
            animateIn={false}
          />
        )}
      </ScrollView>
    </SettingsPageLayout>
  );
}
