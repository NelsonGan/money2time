import React from 'react';
import { View } from 'react-native';

import { CategoryEmoji, SettingsRow } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';

import { ledgerDisplayName, ledgerIcon } from '../lib/ledgerDisplay';

/** The open ledger on the Settings profile card; a tap opens the switcher. */
export function LedgerProfileRow({ onPress }: { onPress: () => void }) {
  const { activeLedger } = useApp();
  return (
    <SettingsRow
      leading={
        <View className="w-5 items-center">
          <CategoryEmoji icon={ledgerIcon(activeLedger)} size={18} />
        </View>
      }
      label={I18n.t('ledgers.label')}
      value={ledgerDisplayName(activeLedger)}
      onPress={onPress}
    />
  );
}
