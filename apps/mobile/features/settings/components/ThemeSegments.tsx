import { Moon, Smartphone, Sun } from 'lucide-react-native';
import React from 'react';

import { Segments } from '~/features/investments/components/Segments';
import { I18n } from '~/lib/i18n';
import type { ThemeMode } from '~/types';

/** Light, dark, or as the phone is, at the end of a row. */
export function ThemeSegments({
  value,
  onChange,
}: {
  value: ThemeMode;
  onChange: (value: ThemeMode) => void;
}) {
  return (
    <Segments
      options={[
        { value: 'system', label: I18n.t('settings.theme_system'), icon: Smartphone },
        { value: 'light', label: I18n.t('settings.theme_light'), icon: Sun },
        { value: 'dark', label: I18n.t('settings.theme_dark'), icon: Moon },
      ]}
      value={value}
      onChange={onChange}
    />
  );
}
