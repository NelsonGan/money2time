import { useCallback, useRef } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';
import { useAlbumLines } from '~/features/albums/hooks/useAlbumLines';
import { albumRatesInto, rateTableWithAlbumRates } from '~/features/albums/lib/albumRates';
import { isGroupAlbum } from '~/features/albums/lib/albumTabs';
import { useSharedAlbums } from '~/features/sharedLedgers/hooks/useSharedLedgers';
import { I18n } from '~/lib/i18n';
import { convert } from '~/utils/currency';
import { monthCycleOf } from '~/utils/financialMonth';
import { dayKeyFromDateLocal } from '~/utils/formatters';

import { assistantRecurringRules } from '../engine/data';
import type { AssistantData } from '../engine/types';
import { assistantGroupOf } from '../lib/groupData';

/** The language answers are written in, named in English for the model. */
const LANGUAGE_NAMES: Record<string, string> = {
  da: 'Danish',
  de: 'German',
  en: 'English',
  es: 'Spanish',
  fil: 'Filipino',
  fr: 'French',
  hi: 'Hindi',
  id: 'Indonesian',
  it: 'Italian',
  ja: 'Japanese',
  ko: 'Korean',
  ms: 'Malay',
  nb: 'Norwegian',
  nl: 'Dutch',
  pl: 'Polish',
  pt: 'Portuguese',
  ru: 'Russian',
  sv: 'Swedish',
  th: 'Thai',
  tr: 'Turkish',
  uk: 'Ukrainian',
  vi: 'Vietnamese',
  zh: 'Chinese (Simplified)',
  'zh-Hant': 'Chinese (Traditional)',
};

export function assistantLanguage(): string {
  return LANGUAGE_NAMES[I18n.locale] ?? 'English';
}

/**
 * A getter for the data the assistant's tools read, built from the app's
 * loaded state when a question runs (not on every render). The tools then
 * see the same transactions, balances and rules the screens show.
 */
export function useAssistantData(): {
  getData: () => AssistantData;
  userName: string | null;
} {
  const app = useApp();
  const { transactions, accountBalances } = useTransactions();
  const albumLines = useAlbumLines();
  const shares = useSharedAlbums();
  const latest = useRef({ app, transactions, accountBalances, albumLines, shares });
  latest.current = { app, transactions, accountBalances, albumLines, shares };

  const getData = useCallback((): AssistantData => {
    const {
      app: a,
      transactions: txs,
      accountBalances: balances,
      albumLines: lines,
      shares: albumShares,
    } = latest.current;
    const { settings } = a;
    const sharedIds = new Set(albumShares.map((share) => share.ledgerId));
    // One pass over the entries for every album (not a scan per album): an
    // album's ids still name deleted entries, so only loaded ones count.
    const entryIds = a.getAlbumEntryIds();
    const loaded = a.albums.length ? new Set(txs.map((tx) => tx.id)) : null;
    return {
      today: dayKeyFromDateLocal(new Date()),
      currency: settings.currencyCode,
      currencySymbol: settings.currencySymbol,
      monthCycle: monthCycleOf(settings),
      weekStartsOn: settings.weekStartsOn,
      reimbursementsCountAsExpense: settings.reimbursementsCountAsExpense,
      transactions: txs,
      accounts: a.accounts,
      accountBalances: balances,
      categories: a.categories,
      periodBudgets: a.periodBudgets,
      // The app's list leaves instalment plans out (they have their own
      // page); get_recurring reads them too.
      recurringRules: assistantRecurringRules(a.recurringRules, a.instalmentPlans),
      toReporting: a.convertToReporting,
      hourlyRateForDate: a.getTrueHourlyRateForDate,
      albumOf: (id) => {
        const album = lines.albumOf(id);
        return album ? { id: album.id, name: album.name, icon: album.icon ?? null } : null;
      },
      // Every album and group, archived ones too: the Albums page lists them
      // all, and the category lists keep an archived album's line.
      albums: a.albums
        .filter((album) => !album.deletedAt)
        .map((album) => ({
          id: album.id,
          name: album.name,
          icon: album.icon ?? null,
          kind: isGroupAlbum(album, sharedIds) ? 'group' : 'album',
          archived: album.archivedAt !== null,
          autoAdd: album.isActive,
          startDate: album.startDate,
          endDate: album.endDate,
          placeName: album.placeName,
          transactionIds: (entryIds.get(album.id) ?? []).filter((id) => loaded?.has(id)),
        })),
      // The bills the Balances page leaves to their (shared) groups.
      settledInGroups: a.getAlbumOwnedTransactionIds(),
      // Each shared group's own bills, members and debts (get_group).
      groups: albumShares.flatMap((share) => {
        const album = a.albums.find((item) => item.id === share.ledgerId && !item.deletedAt);
        if (!album) return [];
        const base = settings.currencyCode;
        const table = rateTableWithAlbumRates(a.rateTable, {
          base,
          rates: albumRatesInto(album.fxRates, base),
        });
        return [
          {
            ...assistantGroupOf(share, album.name),
            toReporting: (amount: number, currency: string) =>
              convert(amount, currency, base, table).value,
          },
        ];
      }),
    };
  }, []);

  return { getData, userName: app.settings.profileName?.trim() || null };
}
