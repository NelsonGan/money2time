import { useCallback } from 'react';
import { Alert } from 'react-native';

import { useApp } from '~/context/AppContext';
import { earnsInterest } from '~/features/investments/lib/interestLines';
import { breaksHistory } from '~/features/investments/lib/investmentMath';
import { saveOrExplain } from '~/features/investments/lib/saveOrExplain';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentEntry } from '~/types';

/** Asks, then deletes a line of a holding's history. Its form, if open, closes itself. */
export function useDeleteEntry() {
  const { deleteInvestmentEntry, investmentEntries, investmentHoldings } = useApp();
  return useCallback(
    (entry: InvestmentEntry) => {
      void triggerHaptic('warning');
      const other =
        entry.type === 'move'
          ? investmentEntries.find(
              (line) =>
                line.type === 'move' && line.moveId === entry.moveId && line.id !== entry.id,
            )
          : undefined;
      // What a later sale or move took would be missing, or in two places. For
      // a move that is where the units arrived.
      const lost = other && entry.quantity < 0 ? other : entry;
      const holding = investmentHoldings.find(({ id }) => id === lost.holdingId);
      const lines = investmentEntries.filter((line) => line.holdingId === lost.holdingId);
      const left = lines.filter(({ id }) => id !== lost.id);
      // Interest goes with it, so deleting checks one that earns.
      if (holding && !earnsInterest(holding) && breaksHistory(holding, lines, left)) {
        Alert.alert(I18n.t('investments.move_used'));
        return;
      }
      const consequence =
        entry.type === 'move'
          ? // With the other account's line gone, there is nowhere to go back to.
            other
            ? 'investments.delete_entry_move'
            : null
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
              saveOrExplain(() => deleteInvestmentEntry(entry.id));
            },
          },
        ],
      );
    },
    [deleteInvestmentEntry, investmentEntries, investmentHoldings],
  );
}
