import type { ClayIconName } from '~/components/ui/ClayIcon';
import { I18n } from '~/lib/i18n';

import type { AssistantData } from '../engine/types';
import type { AssistantPage } from './pages';
import type { SuggestionFacts } from './suggestionCatalog';

export interface Suggestion {
  icon: ClayIconName;
  question: string;
}

/** Where the assistant was opened from, with what the page was showing. */
export interface AssistantEntryContext {
  /** Entry point id: insights, budget, accounts, recurring, transaction, calendar, settings… */
  source: string;
  /** One line for the model: the page and what it shows. */
  description?: string;
  /** The page's subject in words (a category, an account, an entry's title). */
  subject?: string;
  /** The page's name as its header shows it ("Breakdown"), quoted above the question. */
  label?: string;
  /** The period the page shows, in words ("November 2026"). */
  period?: string;
  /**
   * What the page showed, in one line ("Home · RM2,422.90 · 31%"). Quoted with
   * a question asked from the page, so the question is not read on its own.
   */
  detail?: string;
  /** The page's own questions, offered again on the start screen. */
  questions?: string[];
}

/**
 * What the start list's questions depend on, from this person's data: no
 * budget question without a budget, no hours question without a wage. The
 * list itself is the "start" page of the suggested questions.
 */
export function startFacts(data: AssistantData): SuggestionFacts {
  return {
    hasLastMonth: data.transactions.length > 20,
    hasBudget: data.periodBudgets.some((budget) => !budget.deletedAt),
    hasRecurringExpense: data.recurringRules.some(
      (rule) => !rule.deletedAt && rule.isActive && rule.type === 'expense',
    ),
    hasWage: data.hourlyRateForDate(data.today) > 0,
  };
}

/**
 * The general questions not already offered by the page (Calendar's page
 * questions are the same as the general ones for this month), so the start
 * screen never lists one question twice.
 */
export function withoutRepeats(
  suggestions: readonly Suggestion[],
  shown: readonly Suggestion[],
): Suggestion[] {
  const key = (question: string) => question.trim().replace(/\s+/g, ' ').toLowerCase();
  const seen = new Set(shown.map((item) => key(item.question)));
  return suggestions.filter((item) => !seen.has(key(item.question)));
}

/** The questions of the page the assistant was opened from, as it sent them. */
export function contextSuggestions(context: AssistantEntryContext | null): Suggestion[] {
  return (context?.questions ?? [])
    .filter(Boolean)
    .slice(0, 3)
    .map((question) => ({ icon: 'ui/ask', question }));
}

const TAB_LABEL_KEYS: Record<string, string> = {
  calendar: 'nav.tab_calendar',
  accounts: 'nav.tab_accounts',
  insights: 'nav.tab_insights',
  albums: 'nav.tab_albums',
  goals: 'nav.tab_goals',
  recurring: 'nav.tab_recurring',
  instalments: 'nav.tab_instalments',
  reimbursements: 'nav.tab_reimbursements',
  receipts: 'nav.tab_receipts',
  settleUp: 'nav.tab_settle_up',
  taxRelief: 'nav.tab_tax_relief',
  settings: 'nav.tab_settings',
};

/** For the model: what each main page is, when the page says nothing more. */
const TAB_DESCRIPTIONS: Record<string, string> = {
  calendar: 'The Calendar page: entries day by day for the current month.',
  accounts: 'The Accounts page: balances, goals and loans.',
  insights: 'The Insights page: spending and income charts.',
  albums: 'The Albums page: albums and groups of shared entries (trips, events, households).',
  goals: 'The Goals page: savings goals and their progress.',
  recurring: 'The Recurring page: subscriptions, bills and other repeating entries.',
  instalments: 'The Instalments page: instalment plans and what is left to pay.',
  reimbursements: 'The Reimbursements page: expenses waiting to be paid back.',
  receipts: 'The Receipts page: scanned receipts.',
  settleUp: 'The Balances page: what friends owe and are owed for shared bills.',
  taxRelief: 'The Tax Relief page: tax relief claims for the year.',
  settings: 'The Settings page: the app settings.',
};

/**
 * What a main page offers when it says nothing about itself: its name, a line
 * for the model, and its tab's questions in the catalog. Each page registers
 * itself with what it shows (pageFacts.ts); this is for the moment before it
 * has, and for pages that never do (Settings, Tax Relief without a profile).
 */
export function tabPage(tab: string): AssistantPage | null {
  const labelKey = TAB_LABEL_KEYS[tab];
  if (!labelKey) return null;
  return {
    id: tab,
    context: {
      source: tab,
      description: TAB_DESCRIPTIONS[tab],
      label: String(I18n.t(labelKey)),
    },
  };
}

/**
 * An account's page: questions about that account alone, by its kind (what a
 * card or loan owes, what left a bank account), and a line telling the model
 * which account the page shows. `balance` is the balance as the page shows it.
 */
export function accountPage(
  account: { name: string; type: string },
  period: string,
  balance?: string,
  /** Whether anything was ever paid from it: an investment or pension account only moves money. */
  spends = true,
): AssistantPage {
  const kind =
    account.type === 'credit'
      ? 'credit card'
      : account.type === 'loan'
        ? 'loan'
        : account.type === 'goal'
          ? 'savings goal'
          : 'account';
  return {
    // Cards, loans and goals have questions of their own; other kinds share the account's.
    id: `account/${account.type}`,
    context: {
      source: 'account',
      description: `The page of one ${kind}, "${account.name}": its balance and its entries for ${period}. Questions here are about this account unless they say otherwise.`,
      subject: account.name,
      label: account.name,
      period,
      detail: balance,
    },
    facts: { account: account.name, period, spends },
  };
}
