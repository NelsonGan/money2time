import type { ClayIconName } from '~/components/ui/ClayIcon';
import { I18n } from '~/lib/i18n';

import type { AssistantData } from '../engine/types';
import type { AssistantPage } from './pages';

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
 * Starter questions for the empty screen, picked for what this person's data
 * can answer: no budget question without a budget, no hours question without
 * a wage. The first is always about this month. Questions already `shown` for
 * the page are left out before the list is cut, so others take their place.
 */
export function startSuggestions(
  data: AssistantData,
  shown: readonly Suggestion[] = [],
): Suggestion[] {
  const out: Suggestion[] = [
    { icon: 'insights/money-bags', question: I18n.t('assistant.suggest.month_total') },
  ];
  const hasLastMonth = data.transactions.length > 20;
  if (hasLastMonth)
    out.push({
      icon: 'insights/pie-chart',
      question: I18n.t('assistant.suggest.where_last_month'),
    });
  if (data.periodBudgets.some((budget) => !budget.deletedAt)) {
    out.push({ icon: 'settings/budget', question: I18n.t('assistant.suggest.budget') });
  }
  if (
    data.recurringRules.some((rule) => !rule.deletedAt && rule.isActive && rule.type === 'expense')
  ) {
    out.push({ icon: 'settings/recurring', question: I18n.t('assistant.suggest.subscriptions') });
  }
  if (data.hourlyRateForDate(data.today) > 0) {
    out.push({
      icon: 'money-time/alarm-clock-coin',
      question: I18n.t('assistant.suggest.hours_food'),
    });
  }
  if (hasLastMonth)
    out.push({ icon: 'insights/revenue-growth', question: I18n.t('assistant.suggest.compare') });
  out.push({ icon: 'money-time/receipt', question: I18n.t('assistant.suggest.biggest') });
  return withoutRepeats(out, shown).slice(0, 5);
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

/** Questions about the page the assistant was opened from. */
export function contextSuggestions(context: AssistantEntryContext | null): Suggestion[] {
  if (!context) return [];
  if (context.questions?.length) {
    return context.questions
      .filter(Boolean)
      .slice(0, 3)
      .map((question) => ({ icon: 'ui/ask', question }));
  }
  const { subject, period } = context;
  const t = (key: string, params?: Record<string, string>) =>
    I18n.t(`assistant.context.${key}`, params);
  switch (context.source) {
    case 'insights':
      return subject
        ? [
            {
              icon: 'insights/growth-analysis',
              question: t('why_category', { category: subject }),
            },
            { icon: 'money-time/receipt', question: t('biggest_category', { category: subject }) },
          ]
        : [
            {
              icon: 'insights/growth-analysis',
              question: t('what_changed', { period: period ?? '' }),
            },
            { icon: 'money-time/receipt', question: t('biggest_period', { period: period ?? '' }) },
          ];
    case 'budget':
      return [
        { icon: 'settings/budget', question: t('budget_per_day') },
        { icon: 'insights/growth-analysis', question: t('budget_over') },
      ];
    case 'accounts':
      return [
        { icon: 'insights/home-savings', question: t('net_worth_change') },
        { icon: 'status/goal-target', question: t('goals') },
      ];
    case 'recurring':
      return [
        { icon: 'settings/recurring', question: t('recurring_total') },
        { icon: 'money-time/alarm-clock-coin', question: t('recurring_hours') },
      ];
    default:
      return [];
  }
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
 * for the model and two or three questions its kind of data answers.
 */
export function tabPage(tab: string): AssistantPage | null {
  const labelKey = TAB_LABEL_KEYS[tab];
  if (!labelKey) return null;
  const s = (key: string) => String(I18n.t(`assistant.${key}`));
  // Each page registers its own questions from what it shows (pageQuestions.ts);
  // these are for the moment before it has, about the same things.
  const questions: Record<string, string[]> = {
    calendar: [s('suggest.month_total'), s('suggest.biggest'), s('suggest.compare')],
    accounts: [s('context.net_worth_change'), s('context.cards_due'), s('context.goals')],
    insights: [s('suggest.where_last_month'), s('context.spending_trend'), s('suggest.compare')],
    albums: [s('context.albums_most')],
    goals: [s('context.goals'), s('context.goals_monthly')],
    recurring: [s('context.recurring_next'), s('context.recurring_total')],
    instalments: [s('context.instalments_left'), s('context.instalments_end')],
    reimbursements: [s('context.reimb_pending'), s('context.reimb_oldest')],
    receipts: [s('context.receipts_missing'), s('context.receipts_total')],
    settleUp: [s('context.who_owes'), s('context.owed_longest')],
    // Before a tax profile there are no reliefs to read, only the spending
    // they usually cover; a profile's page brings its own questions.
    taxRelief: [s('context.tax_spending')],
    settings: [s('context.month_review'), s('context.save_more'), s('suggest.compare')],
  };
  return {
    context: {
      source: tab,
      description: TAB_DESCRIPTIONS[tab],
      label: String(I18n.t(labelKey)),
    },
    questions: questions[tab] ?? [],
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
  const t = (key: string) =>
    String(I18n.t(`assistant.context.${key}`, { account: account.name, period }));
  const kind =
    account.type === 'credit'
      ? 'credit card'
      : account.type === 'loan'
        ? 'loan'
        : account.type === 'goal'
          ? 'savings goal'
          : 'account';
  const questions =
    account.type === 'credit'
      ? [t('card_bill'), t('card_cycle'), t('card_biggest')]
      : account.type === 'loan'
        ? [t('loan_payoff'), t('loan_left')]
        : account.type === 'goal'
          ? [t('goal_on_track'), t('account_balance')]
          : spends
            ? [t('account_spent'), t('account_balance'), t('account_biggest')]
            : [t('account_balance'), t('account_moves')];
  return {
    context: {
      source: 'account',
      description: `The page of one ${kind}, "${account.name}": its balance and its entries for ${period}. Questions here are about this account unless they say otherwise.`,
      subject: account.name,
      label: account.name,
      period,
      detail: balance,
    },
    questions,
  };
}
