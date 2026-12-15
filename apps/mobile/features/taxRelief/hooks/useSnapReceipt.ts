import { useCallback } from 'react';
import { Alert, Platform } from 'react-native';

import { useApp } from '~/context/AppContext';
import { receiptPickLimit } from '~/features/transactions/lib/receiptDraft';
import { useProGate } from '~/hooks/useProGate';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { pickAndSaveReceipts, type ReceiptSource } from '~/services/receiptPicker';
import { deleteReceiptImage } from '~/services/userAssets';
import { choiceAlertButtons } from '~/utils/choiceAlert';

import { formatTaxDate, formatTaxMoney } from '../lib/format';
import type { TaxClaimView } from './useTaxProfileView';

/** What {@link useReceiptPrompt}'s prompt asks for, and what it does with the answer. */
export interface ReceiptPromptOptions {
  title: string;
  subtitle?: string;
  /** Gets the stored receipts' paths, in the order picked, and where they came from. */
  onSaved: (paths: string[], source: ReceiptSource) => void;
  /** Runs when the free limit opens the paywall instead, so a sheet can close out of its way. */
  onBlocked?: () => void;
  /** Swapping a receipt already kept: one is picked, and the free limit does not apply. */
  replacing?: boolean;
  /** Receipts picked but not saved yet (a sheet still open): they count toward the free limit. */
  pending?: number;
}

/**
 * Asks camera, library or files (PDFs or images) for receipts, as the Receipts
 * page does, under the same free receipt limit. The library and Files take
 * several at once, up to what the free limit leaves.
 */
export function useReceiptPrompt() {
  const { getReceiptCount } = useApp();
  const { isPro, checkLimit } = useProGate();

  return useCallback(
    ({
      title,
      subtitle,
      onSaved,
      onBlocked,
      replacing = false,
      pending = 0,
    }: ReceiptPromptOptions) => {
      const count = getReceiptCount() + pending;
      if (!replacing && !checkLimit('receipts', count)) {
        onBlocked?.();
        return;
      }
      const limit = replacing ? 1 : receiptPickLimit(isPro, count);
      void triggerHaptic('selection');
      const pick = async (source: ReceiptSource) => {
        const result = await pickAndSaveReceipts(source, limit);
        if (result.status !== 'saved') return;
        void triggerHaptic('success');
        onSaved(result.paths, source);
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
    [checkLimit, getReceiptCount, isPro],
  );
}

/**
 * Attaches receipts to a claim that has none (its own, or its tagged entry's):
 * they are kept on the claim, which is the amount they prove.
 */
export function useSnapReceipt(currency: string) {
  const { updateTaxClaim } = useApp();
  const askForReceipt = useReceiptPrompt();

  return useCallback(
    (view: TaxClaimView) => {
      const { claim, transaction } = view;
      if (view.receipts.length > 0) return;
      // Names the claim, so the photo taken is the right one.
      const name =
        claim.label?.trim() || transaction?.note?.trim() || transaction?.categoryName || '';
      const date = claim.date ?? transaction?.date ?? null;
      const subtitle =
        [
          date ? formatTaxDate(date) : '',
          view.value != null ? formatTaxMoney(view.value, currency) : '',
        ]
          .filter(Boolean)
          .join(' · ') || undefined;
      askForReceipt({
        title: name
          ? I18n.t('tax_relief.snap_title', { name })
          : I18n.t('transactions.editor.receipt.label'),
        subtitle,
        onSaved: (paths, source) => {
          updateTaxClaim(claim.id, { receiptUris: [...claim.receiptUris, ...paths] });
          void trackEvent(AnalyticsEvents.TAX_RECEIPT_SNAPPED, {
            source,
            target: 'amount',
            count: paths.length,
          });
        },
      });
    },
    [askForReceipt, currency, updateTaxClaim],
  );
}

/**
 * Sets a claim's own receipts, deleting the files it no longer keeps. Only
 * for files the claim held: an entry's receipt is the entry's to delete.
 */
export function replaceClaimReceipts(
  updateTaxClaim: (id: string, patch: { receiptUris: string[] }) => void,
  claim: { id: string; receiptUris: string[] },
  next: string[],
) {
  updateTaxClaim(claim.id, { receiptUris: next });
  for (const path of claim.receiptUris) if (!next.includes(path)) deleteReceiptImage(path);
}
