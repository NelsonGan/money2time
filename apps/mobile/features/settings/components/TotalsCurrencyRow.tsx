import { Coins } from 'lucide-react-native';
import React from 'react';

import { SettingsSelectRow } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useTotalsCurrency } from '~/hooks/useTotalsCurrency';
import { I18n } from '~/lib/i18n';
import { currencyNameForCode } from '~/utils/currency';

/** The currency of the totals on Accounts and Investments; there is nothing to pick with only one. */
export function TotalsCurrencyRow() {
  const { settings, updateSettings } = useApp();
  const { picked, options } = useTotalsCurrency();
  if (options.length < 2) return null;
  return (
    <SettingsSelectRow
      icon={Coins}
      label={String(I18n.t('settings.display_currency'))}
      infoTooltip={String(I18n.t('settings.display_currency_help'))}
      value={picked}
      valueText={picked}
      options={options.map((code) => ({
        value: code,
        label: `${code} · ${currencyNameForCode(code)}`,
      }))}
      optionsLayout="list"
      // The main currency is kept as none, so the totals follow it when it changes.
      onChange={(code) =>
        updateSettings({ totalsCurrency: code === settings.currencyCode ? null : code })
      }
    />
  );
}
