import { useCallback, useMemo, useRef } from 'react';

import { useApp, useTransactions } from '~/context/AppContext';
import { useAlbumLines } from '~/features/albums/hooks/useAlbumLines';
import { I18n } from '~/lib/i18n';
import { monthCycleOf } from '~/utils/financialMonth';
import { dayKeyFromDateLocal } from '~/utils/formatters';

import type { AssistantData } from '../engine/types';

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
  groupNames: string[];
} {
  const app = useApp();
  const { transactions, accountBalances } = useTransactions();
  const albumLines = useAlbumLines();
  const latest = useRef({ app, transactions, accountBalances, albumLines });
  latest.current = { app, transactions, accountBalances, albumLines };

  const getData = useCallback((): AssistantData => {
    const {
      app: a,
      transactions: txs,
      accountBalances: balances,
      albumLines: lines,
    } = latest.current;
    const { settings } = a;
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
      recurringRules: a.recurringRules,
      toReporting: a.convertToReporting,
      hourlyRateForDate: a.getTrueHourlyRateForDate,
      albumOf: (id) => {
        const album = lines.albumOf(id);
        return album ? { id: album.id, name: album.name, icon: album.icon ?? null } : null;
      },
    };
  }, []);

  const groupNames = useMemo(
    () => app.albums.filter((album) => album.isActive).map((album) => album.name),
    [app.albums],
  );
  return { getData, userName: app.settings.profileName?.trim() || null, groupNames };
}
