import React, { useMemo } from 'react';
import { View } from 'react-native';

import { WheelPicker } from '~/components/ui';
import { I18n } from '~/lib/i18n';
import { formatTimeOfDay } from '~/utils/formatters';

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const MINUTES = Array.from({ length: 60 }, (_, minute) => minute);

/** "6 PM" or "18", as the locale writes the hour on its own. */
function hourLabels(locale: string): string[] {
  try {
    const formatter = new Intl.DateTimeFormat(locale, { hour: 'numeric' });
    return HOURS.map((hour) => formatter.format(new Date(2000, 0, 1, hour)));
  } catch {
    return HOURS.map((hour) => formatTimeOfDay(hour, 0));
  }
}

interface TimeOfDayWheelsProps {
  /** Minutes after midnight. */
  value: number;
  onChange: (minutes: number) => void;
}

/** An hour wheel and a minute wheel for a clock time. */
export function TimeOfDayWheels({ value, onChange }: TimeOfDayWheelsProps) {
  const locale = I18n.locale || 'en';
  const hours = useMemo(() => hourLabels(locale), [locale]);
  const minutes = useMemo(() => MINUTES.map((minute) => String(minute).padStart(2, '0')), []);
  const hour = Math.floor(value / 60);
  const minute = value % 60;

  return (
    <View className="flex-row px-6">
      <View className="flex-1">
        <WheelPicker
          items={hours}
          selectedIndex={hour}
          onChange={(index) => onChange(index * 60 + minute)}
        />
      </View>
      <View className="flex-1">
        <WheelPicker
          items={minutes}
          selectedIndex={minute}
          onChange={(index) => onChange(hour * 60 + index)}
        />
      </View>
    </View>
  );
}
