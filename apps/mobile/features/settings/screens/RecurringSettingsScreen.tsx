import { Repeat } from 'lucide-react-native';
import React from 'react';

import { SettingsRowGroup, SettingsRowsPage, SettingsSwitchRow } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';

/** Preferences for recurring rules, reached from the gear on the Recurring page. */
export function RecurringSettingsScreen({ onBack }: { onBack: () => void }) {
  const { settings, updateSettings } = useApp();
  return (
    <SettingsRowsPage title={I18n.t('recurring.settings_title')} onBack={onBack}>
      <SettingsRowGroup>
        <SettingsSwitchRow
          icon={Repeat}
          label={I18n.t('recurring.highlight_label')}
          info={I18n.t('recurring.highlight_hint')}
          value={settings.highlightRecurringTransactions}
          onValueChange={(value) => {
            updateSettings({ highlightRecurringTransactions: value });
            void trackEvent(AnalyticsEvents.RECURRING_HIGHLIGHT_TOGGLED, { enabled: value });
          }}
        />
      </SettingsRowGroup>
    </SettingsRowsPage>
  );
}
