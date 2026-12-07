import type { ClayIconName } from '~/components/ui/ClayIcon';
import { I18n } from '~/lib/i18n';

import type { AssistantData } from '../engine/types';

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
  /** The page's name as its header shows it ("Breakdown"), for the chip above the input. */
  label?: string;
  /** The period the page shows, in words ("November 2026"). */
  period?: string;
  /**
   * What the page showed, in one line ("Home · RM2,422.90 · 31%"). Quoted with
   * a question asked from the page, so the question is not read on its own.
   */
  detail?: string;
}

/**
 * Starter questions for the empty screen, picked for what this person's data
 * can answer: no budget question without a budget, no hours question without
 * a wage. The first is always about this month.
 */
export function startSuggestions(data: AssistantData): Suggestion[] {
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
  return out.slice(0, 5);
}

/** Questions about the page the assistant was opened from. */
export function contextSuggestions(context: AssistantEntryContext | null): Suggestion[] {
  if (!context) return [];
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
    case 'transaction':
      return subject
        ? [
            { icon: 'ui/search', question: t('how_often', { title: subject }) },
            { icon: 'money-time/alarm-clock-coin', question: t('this_year', { title: subject }) },
          ]
        : [];
    case 'calendar':
      return [
        { icon: 'ui/calendar', question: t('this_week') },
        { icon: 'insights/growth-analysis', question: t('busiest_days') },
      ];
    default:
      return [];
  }
}
