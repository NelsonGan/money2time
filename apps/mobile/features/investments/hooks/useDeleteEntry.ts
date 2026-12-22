import { useCallback } from 'react';
import { Alert } from 'react-native';

import { useApp } from '~/context/AppContext';
import { takesMoreThanHeld } from '~/features/investments/lib/investmentMath';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { InvestmentEntry } from '~/types';

/** Asks, then deletes a line of a holding's history. Its form, if open, closes itself. */
export function useDeleteEntry() {
  const { deleteInvestmentEntry, investmentEntries, investmentHoldings } = useApp();
  return useCallback(
    (entry: InvestmentEntry) => {
      const other =
        entry.type === 'move'
          ? investmentEntries.find(
              (line) =>
                line.type === 'move' &&
                line.createdAt === entry.createdAt &&
                line.quantity === -entry.quantity,
            )
          : undefined;
      const arrival = other && (entry.quantity > 0 ? entry : other);
      const holding = investmentHoldings.find(({ id }) => id === arrival?.holdingId);
      if (arrival && holding) {
        const left = investmentEntries.filter(
          (line) => line.holdingId === holding.id && line.id !== arrival.id,
        );
        // Taken back, units sold or moved on since would be in two places.
        if (takesMoreThanHeld(holding, left)) {
          Alert.alert(I18n.t('investments.move_used'));
          return;
        }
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
              deleteInvestmentEntry(entry.id);
            },
          },
        ],
      );
    },
    [deleteInvestmentEntry, investmentEntries, investmentHoldings],
  );
}
