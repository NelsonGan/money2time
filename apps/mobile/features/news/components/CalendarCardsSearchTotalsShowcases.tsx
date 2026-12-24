import { ArrowDownRight, ArrowUpRight, Check, ChevronRight, Search } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';

import { ClayIcon, type ClayIconName, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useResolvedTheme } from '~/context/ThemeContext';
import { PaymentCard } from '~/features/instalments/components/PaymentCard';
import { formatPlanDay } from '~/features/instalments/lib/format';
import {
  buildInstalmentProgress,
  instalmentScheduleDates,
} from '~/features/instalments/lib/instalmentPlan';
import { cardStocks } from '~/features/instalments/lib/paymentCard';
import { CalendarPreview } from '~/features/settings/components/recurringCalendar/CalendarPreview';
import { settingsSearchAliases } from '~/features/settings/lib/settingsSearchAliases';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { RecurringTransactionRule } from '~/types';
import { withColorAlpha } from '~/utils/color';
import { currencyNameForCode, currencySymbolForCode } from '~/utils/currency';
import { formatCurrency } from '~/utils/formatters';

import { NEWS_SEARCH_EXAMPLES } from '../newsSearchExamples';
import { homeMoney } from './GroupsTimesReceiptsShowcases';

interface ShowcaseProps {
  width: number;
}

// The showcases draw the real screens in miniature, with the app's own copy.

/** Goes round `count` steps, or stays on the first with Reduce Motion on. */
function useRound(count: number, everyMs: number): number {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (reduceMotion) return undefined;
    const timer = setInterval(() => setStep((now) => (now + 1) % count), everyMs);
    return () => clearInterval(timer);
  }, [count, everyMs, reduceMotion]);
  return step;
}

const FRONT_SHARE = 0.76;
const BACK_SHARE = 0.6;

/** The Recurring calendar, with two of its other designs behind it. */
export function RecurringCalendarShowcase({ width }: ShowcaseProps) {
  const { settings } = useApp();
  const front = Math.round(width * FRONT_SHARE);
  const back = Math.round(width * BACK_SHARE);
  return (
    <View
      style={[styles.calendars, { width }]}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[styles.behind, styles.behindLeft]}>
        <CalendarPreview
          design="kuda"
          width={back}
          weekStartsOn={settings.weekStartsOn}
          isPrinted
        />
      </View>
      <View style={[styles.behind, styles.behindRight]}>
        <CalendarPreview
          design="midnight"
          width={back}
          weekStartsOn={settings.weekStartsOn}
          isPrinted
        />
      </View>
      <CalendarPreview
        design="spiral"
        width={front}
        weekStartsOn={settings.weekStartsOn}
        isPrinted
      />
    </View>
  );
}

const PAYMENTS = 8;
const PAID = 3;
const PAYMENT = 75;
/** Long enough to have seen the card before the stamp comes down on it. */
const STAMP_AFTER_MS = 1100;

/** A plan's card, stamped for its next payment while it is looked at. */
export function PaymentCardShowcase({ width, tint }: ShowcaseProps & { tint: string }) {
  const { settings } = useApp();
  const isDark = useResolvedTheme() === 'dark';
  const [paid, setPaid] = useState(PAID);
  useEffect(() => {
    const timer = setTimeout(() => setPaid(PAID + 1), STAMP_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  const plan = useMemo(() => {
    const now = new Date();
    // The payment stamped here is this month's.
    const start = new Date(now.getFullYear(), now.getMonth() - PAID, 15, 12);
    const dates = instalmentScheduleDates(start.toISOString(), 'monthly', 1, PAYMENTS);
    const rule = {
      id: 'news-sample',
      name: String(I18n.t('news.showcase.item_headphones')),
      type: 'expense',
      amount: PAYMENT,
      currency: settings.currencyCode,
      categoryId: null,
      recurrencePattern: 'monthly',
      recurrenceInterval: 1,
      nextRunDate: dates[paid]!,
      isActive: true,
      instalmentCount: PAYMENTS,
      instalmentTotal: PAYMENT * PAYMENTS,
      instalmentStartDate: dates[0]!,
    } as RecurringTransactionRule & { instalmentCount: number };
    return buildInstalmentProgress(
      rule,
      dates.slice(0, paid).map((date, index) => ({
        id: `news-sample-${index}`,
        amount: PAYMENT,
        date,
        instalmentNumber: index + 1,
        deletedAt: null,
      })),
    );
  }, [paid, settings.currencyCode]);

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <PaymentCard
        plan={plan}
        stock={cardStocks(isDark)[0]!}
        width={width}
        isOpen
        isShown
        icon="🎧"
        tint={tint}
        meta={
          plan.next
            ? String(
                I18n.t('instalments.next_payment_short', {
                  date: formatPlanDay(plan.next.dateIso),
                  amount: homeMoney(plan.next.amount, settings),
                }),
              )
            : ''
        }
        figure={{
          amount: homeMoney(plan.leftAmount, settings),
          label: String(I18n.t('instalments.left_label')),
        }}
        onPay={() => undefined}
      />
    </View>
  );
}

const SEARCH_MS = 2600;
const TYPE_MS = 70;

/** `text` a letter at a time, then whole; whole at once with Reduce Motion on. */
function useTyped(text: string): string {
  const reduceMotion = useReducedMotion();
  // Whole letters: a Thai or Hindi vowel is never left without its consonant.
  const letters = useMemo(() => [...text.matchAll(/\P{M}\p{M}*/gu)].map(([one]) => one), [text]);
  const [typed, setTyped] = useState({ text, count: 0 });
  if (typed.text !== text) setTyped({ text, count: 0 });
  useEffect(() => {
    if (reduceMotion || typed.count >= letters.length) return undefined;
    const timer = setTimeout(
      () => setTyped((now) => (now.text === text ? { text, count: now.count + 1 } : now)),
      TYPE_MS,
    );
    return () => clearTimeout(timer);
  }, [letters.length, reduceMotion, text, typed.count]);
  return reduceMotion ? text : letters.slice(0, typed.count).join('');
}

/** Settings' search finding a setting by an everyday word, one after another. */
export function SettingsSearchShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const step = useRound(NEWS_SEARCH_EXAMPLES.length, SEARCH_MS);
  const example = NEWS_SEARCH_EXAMPLES[step]!;
  const query = settingsSearchAliases(example.id, settings.locale)[0]!;
  const typed = useTyped(query);

  return (
    // Pushed down: the panel's close button would cover the end of the field.
    <View className="gap-3 pt-5" style={{ width }}>
      <View
        className="h-11 flex-row items-center gap-2.5 rounded-full border bg-card px-4"
        style={[styles.lifted, { borderColor: colors.primary }]}
      >
        <Search size={17} color={colors.primary} />
        <Text variant="body" className="shrink text-foreground" numberOfLines={1}>
          {typed}
        </Text>
        <View style={[styles.cursor, { backgroundColor: colors.primary }]} />
      </View>
      <View className="rounded-[20px] border border-border/30 bg-card" style={styles.lifted}>
        <View style={styles.result}>
          {typed === query ? (
            <Animated.View key={example.id} entering={FadeIn.duration(180)} style={styles.found}>
              <ClayIcon name={example.icon as ClayIconName} size={32} />
              <View className="min-w-0 flex-1">
                <Text variant="bodyStrong" numberOfLines={1}>
                  {I18n.t(example.label)}
                </Text>
                <Text variant="caption" tone="muted" numberOfLines={1}>
                  {I18n.t(example.path)}
                </Text>
              </View>
              <ChevronRight size={16} color={colors.textMuted} />
            </Animated.View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

/** One net worth in three currencies: sample money, the same for everyone. */
const TOTALS = [
  { code: 'MYR', net: 48000, assets: 52800, debt: 4800 },
  { code: 'USD', net: 10560, assets: 11616, debt: 1056 },
  { code: 'SGD', net: 14400, assets: 15840, debt: 1440 },
] as const;
const TOTALS_MS = 2200;

/** Net Assets in one currency after another, over the list it is picked from. */
export function DisplayCurrencyShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const picked = TOTALS[useRound(TOTALS.length, TOTALS_MS)]!;
  const money = (amount: number) =>
    formatCurrency(amount, currencySymbolForCode(picked.code)).replace(/\.00$/, '');

  return (
    <View
      className="overflow-hidden rounded-[20px] border border-border/30 bg-card"
      style={[styles.lifted, { width }]}
    >
      <View className="items-center gap-1 px-4 pt-4 pb-3.5">
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {`${I18n.t('accounts.net_assets')} · ${picked.code}`}
        </Text>
        <Animated.View
          key={picked.code}
          entering={FadeIn.duration(220)}
          className="items-center gap-1.5"
        >
          <Text variant="heading" numberOfLines={1}>
            {money(picked.net)}
          </Text>
          <View className="flex-row items-center gap-4">
            <View className="flex-row items-center gap-1">
              <ArrowUpRight size={14} color={colors.success} />
              <Text variant="caption" className="font-semibold" style={{ color: colors.success }}>
                {money(picked.assets)}
              </Text>
            </View>
            <View className="flex-row items-center gap-1">
              <ArrowDownRight size={14} color={colors.error} />
              <Text variant="caption" className="font-semibold" style={{ color: colors.error }}>
                {money(picked.debt)}
              </Text>
            </View>
          </View>
        </Animated.View>
      </View>
      {TOTALS.map(({ code }) => (
        <View
          key={code}
          style={[
            styles.currency,
            { borderTopColor: withColorAlpha(colors.border, 0.3) },
            code === picked.code && { backgroundColor: withColorAlpha(colors.primary, 0.08) },
          ]}
        >
          <Text variant="bodyStrong" tone="muted" className="w-9" numberOfLines={1}>
            {currencySymbolForCode(code)}
          </Text>
          <Text variant="caption" className="font-semibold text-foreground">
            {code}
          </Text>
          <Text variant="caption" tone="muted" className="min-w-0 flex-1" numberOfLines={1}>
            {currencyNameForCode(code)}
          </Text>
          {code === picked.code ? (
            <Check size={16} color={colors.primary} strokeWidth={2.5} />
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  lifted: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  calendars: {
    alignItems: 'center',
    paddingTop: 6,
  },
  behind: {
    position: 'absolute',
    top: 20,
  },
  behindLeft: {
    left: 0,
    transform: [{ rotate: '-9deg' }],
  },
  behindRight: {
    right: 0,
    transform: [{ rotate: '9deg' }],
  },
  cursor: {
    width: 2,
    height: 19,
    marginLeft: -7,
    borderRadius: 1,
  },
  // As tall empty as with a result, so nothing jumps while a word is typed.
  result: {
    height: 64,
    justifyContent: 'center',
  },
  found: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
  },
  currency: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 42,
    paddingHorizontal: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
