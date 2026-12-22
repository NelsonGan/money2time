import { useCallback } from 'react';
import { Alert } from 'react-native';

import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentEntry } from '~/types';

/** Asks, then deletes a line of a holding's history. Its form, if open, closes itself. */
export function useDeleteEntry() {
  const { deleteInvestmentEntry } = useApp();
  return useCallback(
    (entry: InvestmentEntry) => {
      const consequence =
        entry.type === 'move'
          ? 'investments.delete_entry_move'
          : !entry.transactionId
            ? null
            : entry.type === 'dividend'
              ? 'investments.delete_entry_income'
              : 'investments.delete_entry_transfer';
      Alert.alert(
        I18n.t('investments.delete_entry_title'),
        consequence ? I18n.t(consequence) : undefined,
        [
          { text: I18n.t('common.cancel'), style: 'cancel' },
          {
            text: I18n.t('common.delete'),
            style: 'destructive',
            onPress: () => {
              void triggerHaptic('warning');
              deleteInvestmentEntry(entry.id);
            },
          },
        ],
      );
    },
    [deleteInvestmentEntry],
  );
}
