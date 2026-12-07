import {
  categoryNameList,
  currentMonthKey,
  hasWage,
  money,
  monthRange,
  txDay,
  weekdayOf,
} from './data';
import type { AssistantData } from './types';

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/** Where the user opened the assistant from, described for the model. */
export interface AssistantScreenContext {
  /** Stable id of the entry point, for analytics and suggestions (`insights`, `budget`, …). */
  source: string;
  /** One line for the model, e.g. "Insights › Expense breakdown, November 2026, Food". */
  description?: string;
}

export interface ContextOptions {
  /** The language answers are written in (English name, e.g. "Malay"). */
  language: string;
  /** Name the user goes by, when known. */
  userName?: string | null;
  screen?: AssistantScreenContext | null;
  /** Group (album) names, so "the Bali trip" resolves without a tool call. */
  groupNames?: string[];
}

/**
 * The facts the model needs before its first tool call, sent once at the
 * start of a conversation: dates, currency, the names of the user's accounts
 * and categories (tools take names), and the page the user came from. Kept
 * to a few hundred tokens: everything else is a tool call away.
 */
export function buildContextBlock(data: AssistantData, options: ContextOptions): string {
  const lines: string[] = [];
  const month = currentMonthKey(data);
  const range = monthRange(data, month);
  lines.push(
    `Today: ${data.today} (${WEEKDAY_NAMES[weekdayOf(data.today)]}). Current month ${month}: ${range.from} to ${range.to}.`,
  );
  const cycleDay = Number(range.from.slice(8, 10));
  lines.push(
    `Currency: ${data.currency} (${data.currencySymbol}). Week starts ${WEEKDAY_NAMES[data.weekStartsOn]}.` +
      (cycleDay !== 1 ? ` Months start on day ${cycleDay} (payday cycle).` : ''),
  );
  lines.push(`Reply in: ${options.language}.`);
  if (options.userName) lines.push(`User's name: ${options.userName}.`);
  lines.push(
    hasWage(data)
      ? `Hourly value: ${data.currencySymbol}${money(data.hourlyRateForDate(data.today))} per hour of work (tools give hours).`
      : 'Hourly value: not set (no hours of work).',
  );

  let count = 0;
  let first = data.today;
  let last = '';
  for (const tx of data.transactions) {
    if (tx.deletedAt) continue;
    count += 1;
    const day = txDay(tx);
    if (day < first) first = day;
    if (day > last) last = day;
  }
  lines.push(count ? `Data: ${count} entries from ${first} to ${last}.` : 'Data: no entries yet.');

  const accounts = data.accounts.filter(
    (a) => !a.deletedAt && !a.archivedAt && !a.goalArchivedAt && !a.loanArchivedAt,
  );
  if (accounts.length) {
    lines.push(
      `Accounts: ${accounts
        .map((a) => `${a.name} (${a.type}${a.currency !== data.currency ? `, ${a.currency}` : ''})`)
        .join('; ')}.`,
    );
  }
  const expense = { ...data, categories: data.categories.filter((c) => c.type === 'expense') };
  const income = { ...data, categories: data.categories.filter((c) => c.type === 'income') };
  const expenseNames = categoryNameList(expense);
  const incomeNames = categoryNameList(income);
  if (expenseNames) lines.push(`Expense categories: ${expenseNames}.`);
  if (incomeNames) lines.push(`Income categories: ${incomeNames}.`);
  if (options.groupNames?.length)
    lines.push(`Groups (shared bills): ${options.groupNames.join('; ')}.`);

  const budgets = data.periodBudgets.filter((b) => !b.deletedAt);
  if (budgets.length) {
    const periods = [...new Set(budgets.map((b) => b.period))].join(', ');
    lines.push(`Budgets: ${periods}.`);
  } else {
    lines.push('Budgets: none set.');
  }
  const recurring = data.recurringRules.filter((r) => !r.deletedAt && r.isActive).length;
  if (recurring) lines.push(`Recurring entries: ${recurring} active.`);
  if (options.screen?.description) {
    lines.push(`Opened from: ${options.screen.description.replace(/\.$/, '')}.`);
  }
  return `<context>\n${lines.join('\n')}\n</context>`;
}
