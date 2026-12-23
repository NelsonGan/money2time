import { ReceiptText } from 'lucide-react-native';
import React from 'react';

import { SettingsRowGroup, SettingsRowsPage, SettingsSwitchRow } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';

/** Preferences for receipt scans, reached from the gear on the Receipts page. */
export function ReceiptSettingsScreen({ onBack }: { onBack: () => void }) {
  const { quickEntryPrefs, updateQuickEntryPrefs } = useApp();
  return (
    <SettingsRowsPage title={I18n.t('receipts.settings_title')} onBack={onBack}>
      <SettingsRowGroup>
        <SettingsSwitchRow
          icon={ReceiptText}
          label={I18n.t('receipts.save_scanned_label')}
          info={I18n.t('receipts.save_scanned_hint')}
          value={quickEntryPrefs.saveScannedReceipts}
          onValueChange={(value) => updateQuickEntryPrefs({ saveScannedReceipts: value })}
        />
      </SettingsRowGroup>
    </SettingsRowsPage>
  );
}
