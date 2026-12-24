import React, { useState } from 'react';
import { View } from 'react-native';

import { StatPills } from '~/components/ui/FigureHeadline';
import {
  hoursFor,
  paidMinutes,
  type Period,
  PERIODS,
  worthByPeriod,
} from '~/features/settings/lib/hourlyValue';
import { formatHours, formatPay, WAGE_SUFFIX_KEY } from '~/features/settings/lib/wageMonths';
import { I18n } from '~/lib/i18n';
import type { MonthlyWageSettings } from '~/types';
import { computeHourlyRates, formatCompactCurrency } from '~/utils/formatters';

import { PeriodSwitch } from './PeriodSwitch';
import { type PanMoney, Scales } from './Scales';

const LABEL_KEY: Record<Period, string> = {
  hour: 'wage.type.hourly',
  week: 'settings.hourly_period_weekly',
  month: 'settings.hourly_period_monthly',
  year: 'settings.hourly_period_yearly',
};
/** A longer amount is shortened, "Rp449.4M", where there is little room. */
const AMOUNT_LENGTH = 12;
/** Beside the scales it loses its cents first, to stay large. */
const WEIGHED_LENGTH = 10;

/** `value` for each period. */
function perPeriod<T>(value: (period: Period) => T): Record<Period, T> {
  return Object.fromEntries(PERIODS.map((period) => [period, value(period)])) as Record<Period, T>;
}

/** "43.33h", and in whole hours once there are a hundred: "2,252h". */
function formatWeighedHours(hours: number): string {
  if (hours < 100) return formatHours(hours);
  const whole = String(Math.round(hours)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${whole}${I18n.t('common.hour_unit')}`;
}

/**
 * What the user's time is worth now, weighed against it. The switch puts a
 * week, a month or a year of work on the scales. Under it are the pay and the
 * hours it all comes from.
 */
export function HourlyValueHero({
  wage,
  money,
  width,
  isShown,
  onChangePay,
}: {
  /** The wage the app converts today's amounts with. */
  wage: MonthlyWageSettings;
  money: PanMoney;
  width: number;
  isShown: boolean;
  /** Opens the pay for the current month. */
  onChangePay: () => void;
}) {
  const [period, setPeriod] = useState<Period>('hour');
  const worth = worthByPeriod(wage);
  const { commuteHoursPerWeek } = computeHourlyRates(wage);

  const exactMoney = (amount: number) => formatPay(amount, money.symbol);
  const shortMoney = (amount: number) => {
    const exact = exactMoney(amount);
    return exact.length > AMOUNT_LENGTH ? formatCompactCurrency(amount, money.symbol) : exact;
  };
  const weighedMoney = (amount: number) => {
    const exact = exactMoney(amount);
    if (exact.length <= WEIGHED_LENGTH) return exact;
    const whole = exactMoney(Math.round(amount));
    return whole.length <= WEIGHED_LENGTH ? whole : formatCompactCurrency(amount, money.symbol);
  };
  const paySuffix = I18n.t(WAGE_SUFFIX_KEY[wage.wageType]);
  const payLabel = I18n.t('wage.pay_label');
  const hours = formatHours(wage.hoursWorkedPerWeek);
  const hoursLabel = I18n.t('wage.hours_label');
  const extra = commuteHoursPerWeek > 0 ? formatHours(commuteHoursPerWeek) : null;

  return (
    <View className="gap-3">
      <Scales
        period={period}
        // The entry as it was saved: its worth also moves with exchange rates.
        payKey={`${wage.id} ${wage.updatedAt}`}
        rate={wage.trueHourlyRate}
        hours={formatWeighedHours(
          period === 'hour' ? 1 : hoursFor(worth[period], wage.trueHourlyRate),
        )}
        pay={weighedMoney(worth[period])}
        exactPay={exactMoney(worth[period])}
        money={money}
        paidMinutes={paidMinutes(wage)}
        width={width}
        isShown={isShown}
      />
      <PeriodSwitch
        period={period}
        labels={perPeriod((key) => I18n.t(LABEL_KEY[key]))}
        amounts={perPeriod((key) => shortMoney(worth[key]))}
        exactAmounts={perPeriod((key) => exactMoney(worth[key]))}
        width={width}
        onChange={setPeriod}
      />
      <StatPills
        width={width}
        stats={[
          {
            icon: 'insights/wallet-cash',
            value: `${shortMoney(wage.wageAmount)}${paySuffix}`,
            label: payLabel,
            accessibilityLabel: `${payLabel}, ${exactMoney(wage.wageAmount)}${paySuffix}`,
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
    </View>
  );
}
