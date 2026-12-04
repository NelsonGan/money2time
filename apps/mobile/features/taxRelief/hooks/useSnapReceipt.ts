import { useCallback } from 'react';
import { Alert } from 'react-native';

import { useApp } from '~/context/AppContext';
import { useProGate } from '~/hooks/useProGate';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { pickAndSaveReceiptImage } from '~/services/receiptPicker';
import type { TransactionWithRelations } from '~/types';

import { formatTaxDate, formatTaxMoney } from '../lib/format';

/**
 * Attaches a receipt photo to a claimed entry that has none: camera or
 * library, as the Receipts page does, under the same free receipt limit.
 */
export function useSnapReceipt() {
  const { updateTransaction, getReceiptCount } = useApp();
  const { checkLimit } = useProGate();

  const attach = useCallback(
    async (transaction: TransactionWithRelations, source: 'camera' | 'library') => {
      const result = await pickAndSaveReceiptImage(source);
      if (result.status !== 'saved') return;
      updateTransaction(transaction.id, { receiptUri: result.path });
      void triggerHaptic('success');
      void trackEvent(AnalyticsEvents.TAX_RECEIPT_SNAPPED, { source });
    },
    [updateTransaction],
  );

  return useCallback(
    (transaction: TransactionWithRelations) => {
      if (transaction.receiptUri) return;
      if (!checkLimit('receipts', getReceiptCount())) return;
      void triggerHaptic('selection');
      // Names the entry, so the photo taken is the right one.
      const name = transaction.note?.trim() || transaction.categoryName || '';
      Alert.alert(
        name
          ? I18n.t('tax_relief.snap_title', { name })
          : I18n.t('transactions.editor.receipt.label'),
        `${formatTaxDate(transaction.date)} · ${formatTaxMoney(Math.abs(transaction.amount), transaction.currency)}`,
        [
          {
            text: I18n.t('transactions.editor.receipt.take_photo'),
            onPress: () => void attach(transaction, 'camera'),
          },
          {
            text: I18n.t('transactions.editor.receipt.choose_from_library'),
            onPress: () => void attach(transaction, 'library'),
          },
          { text: I18n.t('common.cancel'), style: 'cancel' },
        ],
      );
    },
    [attach, checkLimit, getReceiptCount],
  );
}
