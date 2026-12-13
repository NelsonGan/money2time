import { useCallback } from 'react';
import { Alert } from 'react-native';

import { useApp } from '~/context/AppContext';
import { sharedAlbumFor } from '~/features/cloudSync/services/sharedLedgerStore';
import { I18n } from '~/lib/i18n';

import { albumRemovalPrompt, planAlbumRemoval } from '../lib/albumRemoval';
import { listGroupSettlements } from '../services/albumGroupStore';

/**
 * Takes entries out of an album, then runs `after`. A shared album's bill (or
 * a payment entry it made) goes through the group with it, for everyone, the
 * user's entry too (`planAlbumRemoval`), so that is asked first; with
 * `confirm`, entries of the user's own are asked about too (the album page's
 * selection, where nothing else said what Remove does).
 */
export function useRemoveFromAlbum(albumId: string, { confirm = false } = {}) {
  const { getAlbumTransactions, removeTransactionsFromAlbum } = useApp();
  return useCallback(
    (ids: string[], after: () => void) => {
      const remove = () => {
        removeTransactionsFromAlbum(albumId, ids);
        after();
      };
      const shared = !!sharedAlbumFor(albumId);
      const removal = planAlbumRemoval(albumId, ids, getAlbumTransactions(albumId), shared);
      const prompt = albumRemovalPrompt(
        removal,
        removal.groupBills.length ? listGroupSettlements(albumId) : [],
        confirm,
      );
      if (!prompt) {
        remove();
        return;
      }
      const deletes = prompt !== 'remove';
      Alert.alert(
        I18n.t(deletes ? 'transactions.editor.delete_transaction' : 'albums.remove_from_album'),
        prompt === 'delete_shared_paid'
          ? I18n.t('albums.bill.delete_shared_paid')
          : prompt === 'delete_shared'
            ? I18n.t('albums.bill.delete_shared')
            : prompt === 'delete_payment'
              ? I18n.t('transactions.editor.delete_payback_confirm_unnamed')
              : I18n.t('albums.remove_selected_body', { count: removal.own.length }),
        [
          { text: I18n.t('common.cancel'), style: 'cancel' },
          {
            text: I18n.t(deletes ? 'common.delete' : 'common.remove'),
            style: 'destructive',
            onPress: remove,
          },
        ],
      );
    },
    [albumId, confirm, getAlbumTransactions, removeTransactionsFromAlbum],
  );
}
