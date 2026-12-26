import type { InstalmentFrequency } from '~/features/instalments/lib/instalmentPlan';
import type { Account } from '~/types';
import { normalizeMoneyAmount } from '~/utils/formatters';
import { parseTypedAmount } from '~/utils/typedAmount';

/**
 * What the feature steps collect. Accounts and categories only exist once
 * onboarding finishes, so nothing is saved until then (`useApplySetup`).
 */
export interface SetupDrafts {
  recurring: PricedPick[];
  goals: GoalDraft;
  /** Amounts as typed, by category (`BudgetCategory.key`). */
  budget: Record<string, string>;
  instalments: InstalmentDraft;
  taxRelief: TaxDraft;
  items: PricedPick[];
}

/** A subscription or an item: its picture, its name and what it costs. */
export interface PricedPick {
  iconId: string | null;
  name: string;
  /** As typed. */
  amount: string;
  /** The next charge, or the day it was bought. `YYYY-MM-DD`. */
  date: string;
  /** Subscriptions only: charged once a year rather than every month. */
  yearly: boolean;
}

export interface GoalDraft {
  name: string;
  icon: string;
  target: string;
}

export interface InstalmentDraft {
  name: string;
  total: string;
  count: number;
  frequency: InstalmentFrequency;
  /** `YYYY-MM-DD`. */
  firstPayment: string;
}

export interface TaxDraft {
  country: string | null;
  /** Null until picked: it then follows the country (`suggestedTaxYear`). */
  year: number | null;
}

export interface PayFromOption {
  /** An account's id, or the name of one that onboarding will create. */
  value: string;
  label: string;
}

export function pricedPickKey({ iconId, name }: Pick<PricedPick, 'iconId' | 'name'>): string {
  return iconId ?? `typed:${name.trim().toLowerCase()}`;
}

/** Whether `name` is the choice's own, typed in full. */
export function isNamed(choice: { name: string }, name: string): boolean {
  return choice.name.toLowerCase() === name.trim().toLowerCase();
}

/** Search results with the one typed in full first: "K+" is K+, not Kaspersky. */
export function rankChoices<Choice extends { name: string }>(
  results: readonly Choice[],
  query: string,
  max: number,
): Choice[] {
  const named = results.filter((choice) => isNamed(choice, query));
  const others = results.filter((choice) => !isNamed(choice, query));
  return [...named, ...others].slice(0, max);
}

/** What was typed as an amount above zero, or null. */
export function amountOf(text: string, currency: string): number | null {
  const amount = parseTypedAmount(text, currency);
  return amount !== null && amount > 0 ? amount : null;
}

/** Whether something is typed that is not an amount above zero. */
export function hasBadAmount(text: string, currency: string): boolean {
  return text.trim() !== '' && amountOf(text, currency) === null;
}

/** The categories with an amount, and what they add up to. */
export function budgetOf(amounts: Record<string, string>, currency: string) {
  const lines = Object.entries(amounts).flatMap(([key, text]) => {
    const amount = amountOf(text, currency);
    return amount === null ? [] : [{ key, amount }];
  });
  // Rounded once, as the budget editor does, so it matches its categories.
  const total = normalizeMoneyAmount(lines.reduce((sum, line) => sum + line.amount, 0));
  return { lines, total };
}

/** Bills go on a card first, then a bank account, and on cash last. */
export function defaultPayFrom(
  accounts: readonly (Pick<Account, 'type' | 'accountGroup'> & { value: string })[],
): string | null {
  const best =
    accounts.find(({ type }) => type === 'credit') ??
    accounts.find(({ accountGroup }) => accountGroup === 'Bank Accounts') ??
    accounts[0];
  return best?.value ?? null;
}
