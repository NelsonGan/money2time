import { Sigma, WalletCards } from 'lucide-react-native';
import React from 'react';

import { SettingsRowGroup, SettingsRowsPage, SettingsSwitchRow } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { TotalsCurrencyRow } from '~/features/settings/components/TotalsCurrencyRow';
import { I18n } from '~/lib/i18n';

/** Preferences for investments, from the gear on their tab and from Settings. */
export function InvestmentSettingsScreen({ onBack }: { onBack: () => void }) {
  const { settings, updateSettings } = useApp();
  return (
    <SettingsRowsPage title={I18n.t('assets.tab_investments')} onBack={onBack}>
      <SettingsRowGroup>
        <SettingsSwitchRow
          icon={WalletCards}
          label={I18n.t('investments.show_in_accounts')}
          value={settings.showInvestmentsInAccounts}
          onValueChange={(value) => updateSettings({ showInvestmentsInAccounts: value })}
        />
        <SettingsSwitchRow
          icon={Sigma}
          label={I18n.t('investments.include_in_net_assets')}
          value={settings.includeInvestmentsInTotals}
          onValueChange={(value) => updateSettings({ includeInvestmentsInTotals: value })}
        />
        <TotalsCurrencyRow />
      </SettingsRowGroup>
    </SettingsRowsPage>
  );
}
