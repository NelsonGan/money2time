import { useCallback } from 'react';
import { Alert, Platform } from 'react-native';

import { useApp } from '~/context/AppContext';
import { useProGate } from '~/hooks/useProGate';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import {
  pickAndSaveReceiptImage,
  type PickReceiptResult,
  type ReceiptSource,
} from '~/services/receiptPicker';
import { deleteReceiptImage } from '~/services/userAssets';
import { choiceAlertButtons } from '~/utils/choiceAlert';

import { formatTaxDate, formatTaxMoney } from '../lib/format';
import type { TaxClaimView } from './useTaxProfileView';

/** What {@link useReceiptPrompt}'s prompt asks for, and what it does with the answer. */
export interface ReceiptPromptOptions {
  title: string;
  subtitle?: string;
  /** Gets the stored receipt's path and where it came from. */
  onSaved: (path: string, source: ReceiptSource) => void;
  /** Runs when the free limit opens the paywall instead, so a sheet can close out of its way. */
  onBlocked?: () => void;
  /** Swapping a receipt already kept: the count does not grow, so the free limit does not apply. */
  replacing?: boolean;
}

/**
 * Asks camera, library or a file (a PDF or an image) for a receipt, as the
 * Receipts page does, under the same free receipt limit.
 */
export function useReceiptPrompt() {
  const { getReceiptCount } = useApp();
  const { checkLimit } = useProGate();

  return useCallback(
    ({ title, subtitle, onSaved, onBlocked, replacing = false }: ReceiptPromptOptions) => {
      if (!replacing && !checkLimit('receipts', getReceiptCount())) {
        onBlocked?.();
        return;
      }
      void triggerHaptic('selection');
      const pick = async (source: ReceiptSource) => {
        const result: PickReceiptResult = await pickAndSaveReceiptImage(source);
        if (result.status !== 'saved') return;
        void triggerHaptic('success');
        onSaved(result.path, source);
      };
      Alert.alert(
        title,
        subtitle,
        choiceAlertButtons(
          Platform.OS,
          [
            {
              text: I18n.t('transactions.editor.receipt.take_photo'),
              onPress: () => void pick('camera'),
            },
            {
              text: I18n.t('transactions.editor.receipt.choose_from_library'),
              onPress: () => void pick('library'),
            },
            {
              text: I18n.t('transactions.editor.receipt.choose_file'),
              onPress: () => void pick('file'),
            },
          ],
          { text: I18n.t('common.cancel'), style: 'cancel' },
        ),
        { cancelable: true },
      );
    },
    [checkLimit, getReceiptCount],
  );
}

/**
 * Attaches a receipt photo to a claim that has none: to its entry, or to the
 * claim itself for an amount typed in (which has no entry to hold one).
 */
export function useSnapReceipt(currency: string) {
  const { updateTransaction, updateTaxClaim } = useApp();
  const askForReceipt = useReceiptPrompt();

  return useCallback(
    (view: TaxClaimView) => {
      const { claim, transaction } = view;
      if (transaction ? transaction.receiptUri : claim.receiptUri) return;
      // Names the entry, so the photo taken is the right one.
      const name = transaction
        ? transaction.note?.trim() || transaction.categoryName || ''
        : (claim.label ?? '');
      const subtitle = transaction
        ? `${formatTaxDate(transaction.date)} · ${formatTaxMoney(Math.abs(transaction.amount), transaction.currency)}`
        : [
            claim.date ? formatTaxDate(claim.date) : '',
            view.value != null ? formatTaxMoney(view.value, currency) : '',
          ]
            .filter(Boolean)
            .join(' · ') || undefined;
      askForReceipt({
        title: name
          ? I18n.t('tax_relief.snap_title', { name })
          : I18n.t('transactions.editor.receipt.label'),
        subtitle,
        onSaved: (path, source) => {
          if (transaction) updateTransaction(transaction.id, { receiptUri: path });
          else updateTaxClaim(claim.id, { receiptUri: path });
          void trackEvent(AnalyticsEvents.TAX_RECEIPT_SNAPPED, {
            source,
            target: transaction ? 'entry' : 'amount',
          });
        },
      });
    },
    [askForReceipt, currency, updateTaxClaim, updateTransaction],
  );
}

/** Puts a new receipt photo on a typed-in claim, deleting the one it replaces. */
export function replaceClaimReceipt(
  updateTaxClaim: (id: string, patch: { receiptUri: string | null }) => void,
  claim: { id: string; receiptUri: string | null },
  next: string | null,
) {
  const previous = claim.receiptUri;
  updateTaxClaim(claim.id, { receiptUri: next });
  if (previous && previous !== next) deleteReceiptImage(previous);
}
