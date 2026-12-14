import { useCallback } from 'react';
import { Alert } from 'react-native';

import { useApp } from '~/context/AppContext';
import { sharedAlbumFor } from '~/features/cloudSync/services/sharedLedgerStore';
import { I18n } from '~/lib/i18n';

import {
  type AlbumRemovalPrompt,
  albumRemovalPrompts,
  planAlbumRemoval,
} from '../lib/albumRemoval';
import { listGroupSettlements } from '../services/albumGroupStore';

/** The title and message of one question `albumRemovalPrompts` asks. */
function promptText(prompt: AlbumRemovalPrompt, ownCount: number): [string, string] {
  switch (prompt) {
    case 'delete_shared_paid':
      return [
        I18n.t('transactions.editor.delete_transaction'),
        I18n.t('albums.bill.delete_shared_paid'),
      ];
    case 'delete_shared':
      return [
        I18n.t('transactions.editor.delete_transaction'),
        I18n.t('albums.bill.delete_shared'),
      ];
    case 'delete_payment':
      return [
        I18n.t('transactions.editor.delete_transaction'),
        I18n.t('transactions.editor.delete_payback_confirm_unnamed'),
      ];
    case 'remove':
      return [
        I18n.t('albums.remove_from_album'),
        I18n.t('albums.remove_selected_body', { count: ownCount }),
      ];
  }
}

/**
 * Takes entries out of an album, then runs `after`. A shared album's bill (or
 * a payment entry it made) goes through the group with it, for everyone, the
 * user's entry too (`planAlbumRemoval`), so that is asked first, one question
 * after another when bills and other bills' payments go together; with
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
      const prompts = albumRemovalPrompts(
        removal,
        removal.groupBills.length ? listGroupSettlements(albumId) : [],
        confirm,
      );
      // Each question asked once the one before it is confirmed; any Cancel
      // leaves everything as it was.
      const ask = (index: number) => {
        const prompt = prompts[index];
        if (!prompt) {
          remove();
          return;
        }
        const [title, message] = promptText(prompt, removal.own.length);
        Alert.alert(title, message, [
          { text: I18n.t('common.cancel'), style: 'cancel' },
          {
            text: I18n.t(prompt === 'remove' ? 'common.remove' : 'common.delete'),
            style: 'destructive',
            onPress: () => ask(index + 1),
          },
        ]);
      };
      ask(0);
    },
    [albumId, confirm, getAlbumTransactions, removeTransactionsFromAlbum],
  );
}
