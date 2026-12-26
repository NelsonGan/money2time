import { useCallback } from 'react';

import { useApp } from '~/context/AppContext';
import type { MoneyPage } from '~/features/money/lib/moneyPages';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { reportError } from '~/services/errorReporting';
import type { Account, Category } from '~/types';
import { isEverydayAccount } from '~/utils/accountBalances';
import { dayKeyFromDateLocal } from '~/utils/formatters';
import { nextRunAfter } from '~/utils/recurringRules';

import { amountOf, budgetOf, type SetupDrafts } from '../lib/setupDrafts';

interface SetupTarget {
  /** The steps continued past, not skipped. */
  pages: ReadonlySet<MoneyPage>;
  drafts: SetupDrafts;
  currency: string;
  /** An account's id, or its name when onboarding has just created it. */
  payFrom: string | null;
  accounts: readonly Account[];
  categories: readonly Category[];
}

/**
 * Saves what the feature steps collected, once onboarding has made the accounts
 * and categories. Everything goes through the same functions as the editors.
 */
export function useApplySetup() {
  const { createAccount, createRecurringRule, createBudgetTemplate, createItem } = useApp();

  return useCallback(
    ({ pages, drafts, currency, payFrom, accounts, categories }: SetupTarget) => {
      const everyday = accounts.filter(isEverydayAccount);
      const account =
        everyday.find(({ id }) => id === payFrom) ??
        everyday.find(({ name }) => name === payFrom) ??
        everyday[0];
      const expenses = categories.filter(({ type, parentId }) => type === 'expense' && !parentId);
      const categoryOf = (key: string) =>
        expenses.find(({ id }) => id === key) ?? expenses.find(({ name }) => name === key);

      const save: Partial<Record<MoneyPage, () => void>> = {
        recurring: () => {
          // Left on next month, a charge set on the 31st returns to the 31st
          // after a shorter month.
          const today = dayKeyFromDateLocal(new Date());
          const nextMonth = nextRunAfter(today, 'monthly', 1);
          for (const { iconId, name, amount, date, yearly } of drafts.recurring) {
            const price = amountOf(amount, currency);
            if (price === null || !account) continue;
            createRecurringRule({
              name,
              type: 'expense',
              amount: price,
              currency,
              accountId: account.id,
              categoryId: (categoryOf('Bills') ?? expenses[0])?.id ?? null,
              logoId: iconId,
              recurrencePattern: yearly ? 'yearly' : 'monthly',
              nextRunDate: date,
              anchorDay: date === nextMonth ? Number(today.slice(8)) : undefined,
            });
          }
        },
        goals: () => {
          const target = amountOf(drafts.goals.target, currency);
          const name = drafts.goals.name.trim();
          if (target === null || !name) return;
          createAccount({
            name,
            type: 'goal',
            accountGroup: null,
            logoId: null,
            creditStatementDay: null,
            creditDueDay: null,
            currency,
            startingBalance: 0,
            includeInTotals: true,
            goalTargetAmount: target,
            goalTargetDate: null,
            goalEmoji: drafts.goals.icon || null,
            goalCoverUri: null,
          });
          void trackEvent(AnalyticsEvents.GOAL_CREATED, {
            hasTargetDate: false,
            hasAutoSave: false,
            hasCover: false,
          });
        },
        budget: () => {
          const { lines, total } = budgetOf(drafts.budget, currency);
          const allocations = lines.flatMap(({ key, amount }) => {
            const category = categoryOf(key);
            return category ? [{ categoryId: category.id, amount }] : [];
          });
          if (allocations.length === 0) return;
          createBudgetTemplate({
            name: I18n.t('budget.period_month'),
            period: 'month',
            currency,
            totalAmount: total,
            allocations,
          });
        },
        items: () => {
          for (const { iconId, name, amount, date } of drafts.items) {
            const price = amountOf(amount, currency);
            if (price === null) continue;
            createItem({
              name,
              iconId,
              purchasePrice: price,
              currency,
              purchaseDate: date,
              endDate: null,
              salePrice: null,
              note: null,
            });
          }
        },
      };

      for (const page of pages) {
        // Onboarding is already complete: one feature failing must not lose
        // the others, or leave the user on its last page.
        try {
          save[page]?.();
        } catch (error) {
          reportError(error, { scope: 'onboarding_setup' });
        }
      }
    },
    [createAccount, createBudgetTemplate, createItem, createRecurringRule],
  );
}
