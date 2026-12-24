import { ChevronRight } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { daysBetween } from '~/features/investments/lib/interest';
import { yieldName } from '~/features/investments/lib/interestForm';
import { type Earning, interestNow } from '~/features/investments/lib/interestLines';
import { formatRate, scheduleLabel } from '~/features/investments/lib/investmentFormat';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentEntry } from '~/types';
import { formatShortDate } from '~/utils/formatters';

function Line({ label, value, up = false }: { label: string; value: string; up?: boolean }) {
  return (
    <View className="flex-row items-center justify-between gap-3 border-t border-border/30 px-4 py-3">
      <Text variant="body" tone="muted" className="shrink text-[14px]" numberOfLines={1}>
        {label}
      </Text>
      <Text variant="mono" className={up ? 'text-success' : undefined}>
        {value}
      </Text>
    </View>
  );
}

/** What something earns by itself: its rate, how far its term is, and what is coming. Opens its terms. */
export function InterestCard({
  holding,
  entries,
  today,
  locale,
  money,
  onPress,
}: {
  holding: Earning;
  entries: readonly InvestmentEntry[];
  today: string;
  locale: string;
  money: (amount: number, showSign?: boolean) => string;
  onPress: () => void;
}) {
  const themeColors = useThemeColors();
  const { interest: terms, currency } = holding;
  const { rate, term, matured, next, pending, atMaturity } = useMemo(
    () => interestNow(holding, entries, today),
    [entries, holding, today],
  );
  const left = term ? Math.max(0, daysBetween(today, term.end)) : 0;
  const passed = term
    ? Math.min(1, Math.max(0, 1 - left / Math.max(1, daysBetween(term.start, term.end))))
    : 0;
  // On the day it matures the last line says it all.
  const showsNext = next !== null && !(atMaturity && term && next.date === term.end);
  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      accessibilityRole="button"
      className="mt-5 overflow-hidden rounded-[20px] border border-border/40 bg-card active:opacity-80"
    >
      <View className="flex-row items-center gap-2 px-4 py-3.5">
        <Text variant="bodyStrong" className="flex-1 text-[17px]" numberOfLines={1}>
          {terms.effective
            ? `${formatRate(rate)} ${yieldName(currency)}`
            : I18n.t('investments.interest.a_year', { rate: formatRate(rate) })}
        </Text>
        <View className="rounded-full bg-warning/20 px-2.5 py-1">
          <Text variant="caption" className="text-foreground" numberOfLines={1}>
            {scheduleLabel(terms.every)}
          </Text>
        </View>
        <ChevronRight size={16} color={themeColors.textMuted} />
      </View>
      {term ? (
        <View className="border-t border-border/30 px-4 pb-3.5 pt-3">
          <View
            className="h-2 overflow-hidden rounded-full"
            style={{ backgroundColor: themeColors.surfaceMuted }}
          >
            <View
              className="h-2 rounded-full"
              style={{
                width: `${passed * 100}%`,
                backgroundColor: matured ? themeColors.success : themeColors.primary,
              }}
            />
          </View>
          <View className="mt-2 flex-row items-center justify-between gap-3">
            <Text variant="caption" tone="muted" className="shrink" numberOfLines={1}>
              {I18n.t(matured ? 'investments.interest.matured' : 'investments.interest.matures', {
                date: formatShortDate(term.end, locale),
              })}
            </Text>
            {matured ? null : (
              <Text variant="caption" tone="muted" numberOfLines={1}>
                {I18n.t(left === 1 ? 'budget.days_left_one' : 'budget.days_left_other', {
                  count: left,
                })}
              </Text>
            )}
          </View>
        </View>
      ) : null}
      {pending > 0 ? (
        <Line
          label={String(I18n.t('investments.interest.so_far'))}
          value={money(pending, true)}
          up
        />
      ) : null}
      {showsNext ? (
        <Line
          label={String(
            I18n.t('investments.interest.next', { date: formatShortDate(next.date, locale) }),
          )}
          value={money(next.amount, true)}
          up
        />
      ) : null}
      {atMaturity !== null ? (
        <Line
          label={String(I18n.t('investments.interest.at_maturity'))}
          value={money(atMaturity)}
        />
      ) : null}
    </Pressable>
  );
}
