import { Wallet } from 'lucide-react-native';
import React from 'react';

import { SettingsRowGroup, SettingsRowsPage, SettingsSwitchRow } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';

/** Preferences for reimbursements, reached from the gear on the Reimbursements page. */
export function ReimbursementSettingsScreen({ onBack }: { onBack: () => void }) {
  const { settings, updateSettings } = useApp();
  return (
    <SettingsRowsPage title={I18n.t('reimbursements.settings_title')} onBack={onBack}>
      <SettingsRowGroup>
        {/* Off pulls a flagged expense, and the money-in entry paired with it,
            out of every spending total. */}
        <SettingsSwitchRow
          icon={Wallet}
          label={I18n.t('reimbursements.count_as_expense_label')}
          info={I18n.t('reimbursements.count_as_expense_hint')}
          value={settings.reimbursementsCountAsExpense}
          onValueChange={(value) => {
            updateSettings({ reimbursementsCountAsExpense: value });
            void trackEvent(AnalyticsEvents.REIMBURSEMENT_COUNT_SETTING_CHANGED, { counts: value });
          }}
        />
      </SettingsRowGroup>
    </SettingsRowsPage>
  );
}
