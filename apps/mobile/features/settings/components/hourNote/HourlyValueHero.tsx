import React, { useMemo, useState } from 'react';
import { View } from 'react-native';

import { FigureHeadline } from '~/components/ui/FigureHeadline';
import type { CardStock } from '~/features/instalments/lib/paymentCard';
import {
  hoursFor,
  NOTE_PERIODS,
  type NotePeriod,
  paidMinutes,
  worthByPeriod,
} from '~/features/settings/lib/hourNote';
import {
  formatHours,
  formatMonthLabel,
  formatPay,
  WAGE_SUFFIX_KEY,
} from '~/features/settings/lib/wageMonths';
import { I18n } from '~/lib/i18n';
import type { MonthlyWageSettings } from '~/types';
import { computeHourlyRates, formatCompactCurrency, formatCurrency } from '~/utils/formatters';

import type { NotePrint } from './NoteFace';
import { NotePile } from './NotePile';
import { PeriodSwitch } from './PeriodSwitch';

const CAPTION_KEY: Record<NotePeriod, string> = {
  hour: 'settings.hourly_worth_hour',
  week: 'settings.hourly_worth_week',
  month: 'settings.hourly_worth_month',
  year: 'settings.hourly_worth_year',
};
const LABEL_KEY: Record<NotePeriod, string> = {
  hour: 'wage.type.hourly',
  week: 'settings.hourly_period_weekly',
  month: 'settings.hourly_period_monthly',
  year: 'settings.hourly_period_yearly',
};
/** A longer amount is shortened, "Rp449.4M", where there is little room. */
const AMOUNT_LENGTH = 12;

/** `value` for each period. */
function perPeriod<T>(value: (period: NotePeriod) => T): Record<NotePeriod, T> {
  return Object.fromEntries(NOTE_PERIODS.map((period) => [period, value(period)])) as Record<
    NotePeriod,
    T
  >;
}

/** "43.33h", and in whole hours once there are a hundred: "2,252h". */
function formatStrapHours(hours: number): string {
  if (hours < 100) return formatHours(hours);
  const whole = String(Math.round(hours)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${whole}${I18n.t('common.hour_unit')}`;
}

/**
 * What an hour is worth now, over the note it is drawn as, and the pay and
 * hours it comes from. The switch counts the note into a week, a month or a
 * year of work, and the figure follows.
 */
export function HourlyValueHero({
  wage,
  stock,
  currencySymbol,
  locale,
  width,
  isShown,
  onChangePay,
  changeHint,
}: {
  /** The wage the app converts today's amounts with. */
  wage: MonthlyWageSettings;
  stock: CardStock;
  currencySymbol: string;
  locale: string;
  width: number;
  isShown: boolean;
  /** Opens the pay for the current month, from the pills and from the note. */
  onChangePay: () => void;
  /** What that does, read out for the note. */
  changeHint: string;
}) {
  const [period, setPeriod] = useState<NotePeriod>('hour');
  const worth = worthByPeriod(wage);
  const { commuteHoursPerWeek } = computeHourlyRates(wage);
  const money = (amount: number) => formatCurrency(amount, currencySymbol);

  const month = formatMonthLabel(wage.month, locale);
  const words = I18n.t('settings.hourly_note_words');
  const paid = paidMinutes(wage);
  const print = useMemo<NotePrint>(
    () => ({ stock, words, serial: month.toLocaleUpperCase(locale), paidMinutes: paid }),
    [locale, month, paid, stock, words],
  );

  const shortMoney = (amount: number) => {
    const exact = formatPay(amount, currencySymbol);
    return exact.length > AMOUNT_LENGTH ? formatCompactCurrency(amount, currencySymbol) : exact;
  };
  const paySuffix = I18n.t(WAGE_SUFFIX_KEY[wage.wageType]);
  const payLabel = I18n.t('wage.pay_label');
  const hours = formatHours(wage.hoursWorkedPerWeek);
  const hoursLabel = I18n.t('wage.hours_label');
  const extra = commuteHoursPerWeek > 0 ? formatHours(commuteHoursPerWeek) : null;
  const strap =
    period === 'hour' ? '' : formatStrapHours(hoursFor(worth[period], wage.trueHourlyRate));

  return (
    <View className="pt-1">
      <FigureHeadline
        amount={money(worth[period])}
        caption={I18n.t(CAPTION_KEY[period])}
        width={width}
        stats={[
          {
            icon: 'insights/wallet-cash',
            value: `${shortMoney(wage.wageAmount)}${paySuffix}`,
            label: payLabel,
            accessibilityLabel: `${payLabel}, ${formatPay(wage.wageAmount, currencySymbol)}${paySuffix}`,
            onPress: onChangePay,
          },
          {
            icon: 'settings/hourly-value',
            value: extra ? `${hours} + ${extra}` : hours,
            label: hoursLabel,
            accessibilityLabel: extra
              ? `${hoursLabel}, ${hours}, ${I18n.t('wage.extra_title')}, ${extra}`
              : `${hoursLabel}, ${hours}`,
            onPress: onChangePay,
          },
        ]}
      />
      <View className="pb-3 pt-6">
        <NotePile
          print={print}
          // The entry as it was saved: its worth also moves with exchange rates.
          noteKey={`${wage.id} ${wage.updatedAt}`}
          period={period}
          hoursLabel={strap}
          width={width}
          isShown={isShown}
          accessibilityLabel={[
            month,
            `${money(worth.hour)}${I18n.t('settings.hourly_suffix_hourly')}`,
            strap,
          ]
            .filter(Boolean)
            .join(', ')}
          accessibilityHint={changeHint}
          onPress={onChangePay}
        />
      </View>
      <PeriodSwitch
        period={period}
        labels={perPeriod((key) => I18n.t(LABEL_KEY[key]))}
        amounts={perPeriod((key) => shortMoney(worth[key]))}
        width={width}
        onChange={setPeriod}
      />
    </View>
  );
}
