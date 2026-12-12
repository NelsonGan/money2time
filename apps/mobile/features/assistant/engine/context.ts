import type { Account } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';

import { creditFacts, sharedBalances } from './accountFacts';
import {
  addDays,
  categoryNameList,
  currentMonthKey,
  hasWage,
  money,
  monthRange,
  shiftMonthKey,
  txDay,
  WEEKDAY_NAMES,
  weekdayOf,
  weekStartOf,
} from './data';
import type { AssistantAlbum, AssistantData, AssistantGroup } from './types';

/** Where the user opened the assistant from, described for the model. */
export interface AssistantScreenContext {
  /** Stable id of the entry point, for analytics and suggestions (`insights`, `budget`, …). */
  source: string;
  /** One line for the model, e.g. "Insights › Expense breakdown, November 2026, Food". */
  description?: string;
}

interface ContextOptions {
  /** The language answers are written in (English name, e.g. "Malay"). */
  language: string;
  /** Name the user goes by, when known. */
  userName?: string | null;
  screen?: AssistantScreenContext | null;
}

/** Names listed per kind; past this the model reads the rest with get_albums. */
const MAX_ALBUM_NAMES = 30;

/** "Albums: Bali Trip; Tokyo (archived)." — every album, so "the Bali trip" resolves without a tool call. */
function albumLine(
  title: string,
  albums: readonly AssistantAlbum[],
  /** What follows a name in brackets ("with Aina, Ben"), besides archived. */
  detailOf: (album: AssistantAlbum) => string | null = () => null,
): string | null {
  if (albums.length === 0) return null;
  const names = albums.slice(0, MAX_ALBUM_NAMES).map((album) => {
    const details = [detailOf(album), album.archived ? 'archived' : null].filter(Boolean);
    return details.length ? `${album.name} (${details.join(', ')})` : album.name;
  });
  const more = albums.length - names.length;
  return `${title}: ${names.join('; ')}${more > 0 ? `; and ${more} more` : ''}.`;
}

/**
 * A shared group's line: who else is in it and where the user stands there
 * ("with Aina, Ben; the user owes 45,470 JPY and is owed RM64.00").
 */
function groupDetailOf(data: AssistantData, groupId: string): string {
  const group = data.groups?.find((item) => item.id === groupId);
  // An album whose sharing ended keeps its line, but not the group's own rows.
  if (!group) return 'sharing ended';
  const others = group.members.filter((member) => !member.self && !member.left).map((m) => m.name);
  const shown = others.slice(0, 5).join(', ');
  const people = others.length
    ? `with ${shown}${others.length > 5 ? ` and ${others.length - 5} more` : ''}`
    : null;
  const { owe, owed, self } = groupStanding([group]);
  // Without the user among its members, the debts say nothing of where they stand.
  if (!self) return people ?? '';
  const sides = [
    owe.size ? `owes ${perCurrency(data, owe)}` : null,
    owed.size ? `is owed ${perCurrency(data, owed)}` : null,
  ].filter(Boolean);
  const standing = `the user ${sides.length ? sides.join(' and ') : 'is settled up'}`;
  return [people, standing].filter(Boolean).join('; ');
}

/** "45,470 JPY + RM64.00": amounts each in its own currency, never added up. */
function perCurrency(data: AssistantData, totals: ReadonlyMap<string, number>): string {
  return [...totals].map(([currency, value]) => amount(data, value, currency)).join(' + ');
}

/**
 * What the user owes and is owed in shared groups, as their Balances tabs show
 * it (each group apart from the Balances page): per currency, since a debt is
 * owed in its own. `self` says whether the user is a member of any of them.
 */
function groupStanding(groups: readonly AssistantGroup[]): {
  owe: Map<string, number>;
  owed: Map<string, number>;
  self: boolean;
} {
  const owe = new Map<string, number>();
  const owed = new Map<string, number>();
  let found = false;
  for (const group of groups) {
    const self = group.members.find((member) => member.self);
    if (!self) continue;
    found = true;
    for (const debt of group.debts) {
      const side = debt.from === self.id ? owe : debt.to === self.id ? owed : null;
      side?.set(debt.currency, (side.get(debt.currency) ?? 0) + debt.amount);
    }
  }
  return { owe, owed, self: found };
}

/** "18th": the day of the month as people say it, for statement and payment days. */
function ordinal(day: number): string {
  const tens = day % 100;
  if (tens >= 11 && tens <= 13) return `${day}th`;
  return `${day}${['th', 'st', 'nd', 'rd'][day % 10] ?? 'th'}`;
}

/**
 * Money as the context writes it: the symbol and no cents from 100 up. An
 * account's own figure in another currency carries that currency's code.
 */
function amount(data: AssistantData, value: number, currency = data.currency): string {
  const digits = Math.abs(value) >= 100 ? 0 : 2;
  const figure = value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return currency === data.currency ? `${data.currencySymbol}${figure}` : `${figure} ${currency}`;
}

/**
 * The month lines: this month's and last month's dates, and the cycle they
 * follow when months do not start on the 1st, with any month the person
 * started on another day (Settings › Month cycle), so "this month", "last
 * month" and "November" mean the months the app shows.
 */
function monthLines(data: AssistantData): string[] {
  const month = currentMonthKey(data);
  const range = monthRange(data, month);
  const last = monthRange(data, shiftMonthKey(month, -1));
  const cycle = data.monthCycle;
  const defaultDay = typeof cycle === 'number' ? cycle : cycle.defaultDay;
  const lines: string[] = [];
  if (defaultDay === 1 && range.from.endsWith('-01') && last.from.endsWith('-01')) {
    lines.push(`This month (${month}): ${range.from} to ${range.to}.`);
  } else {
    lines.push(
      `Months follow the user's pay cycle, starting on the ${ordinal(defaultDay)}: "this month" (${month}) is ${range.from} to ${range.to}, last month ${last.from} to ${last.to}. A month named by the user (e.g. November) is that cycle month; tools take it as YYYY-MM.`,
    );
  }
  if (typeof cycle !== 'number') {
    const near = Object.entries(cycle.overrides)
      .filter(([key]) => key >= shiftMonthKey(month, -12) && key <= shiftMonthKey(month, 1))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key]) => `${key} starts ${monthRange(data, key).from}`);
    if (near.length) lines.push(`Months moved by the user: ${near.join('; ')}.`);
  }
  return lines;
}

/** An account as the context lists it: its kind and, for cards, loans and goals, their terms. */
function accountLabel(data: AssistantData, account: Account): string {
  const currency = account.currency !== data.currency ? `, ${account.currency}` : '';
  if (account.type === 'credit') {
    const facts = creditFacts(data, account);
    const parts = [`credit card${currency}`];
    if (facts.statement_day != null) parts.push(`statement on the ${ordinal(facts.statement_day)}`);
    if (facts.cycle_from && facts.cycle_to) {
      parts.push(`current statement period ${facts.cycle_from} to ${facts.cycle_to}`);
    }
    if (facts.due_date) parts.push(`bill due ${facts.due_date}`);
    return `${account.name} (${parts.join(', ')})`;
  }
  if (account.type === 'loan') {
    const parts = [`loan${currency}`];
    if (account.loanMonthlyPayment) {
      parts.push(
        `${amount(data, account.loanMonthlyPayment, account.currency)} a month${account.loanPaymentDay ? ` on the ${ordinal(account.loanPaymentDay)}` : ''}`,
      );
    }
    return `${account.name} (${parts.join(', ')})`;
  }
  if (account.type === 'goal') {
    const target = account.goalTargetAmount
      ? `, target ${amount(data, account.goalTargetAmount, account.currency)}${account.goalTargetDate ? ` by ${account.goalTargetDate}` : ''}`
      : '';
    return `${account.name} (savings goal${currency}${target})`;
  }
  // The user's group (Investments, Retirement…) says what the money is for:
  // not every bank or cash account is spending money.
  const group = account.accountGroup?.trim();
  const parts = [`${account.type === 'debit' ? 'bank/cash' : account.type}${currency}`];
  if (group) parts.push(`group ${group}`);
  if (!account.includeInTotals) parts.push('not in net worth');
  return `${account.name} (${parts.join(', ')})`;
}

/**
 * When regular income lands (pay day): a month that has just begun has spent
 * more than it has earned until then, and "can I afford" turns on it.
 */
function incomeLine(data: AssistantData, active: AssistantData['recurringRules']): string | null {
  const income = active
    .filter((rule) => rule.type === 'income' && rule.nextRunDate)
    .sort((a, b) => data.toReporting(b.amount, b.currency) - data.toReporting(a.amount, a.currency))
    .slice(0, 3)
    .map((rule) => {
      const unit = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' }[
        rule.recurrencePattern as string
      ];
      const every =
        rule.recurrenceInterval > 1 && unit
          ? `every ${rule.recurrenceInterval} ${unit}s`
          : rule.recurrencePattern;
      return `${rule.name || rule.note || 'Income'} ${amount(data, data.toReporting(rule.amount, rule.currency))} ${every}, next on ${txDay({ date: rule.nextRunDate! })}`;
    });
  return income.length ? `Regular income: ${income.join('; ')}.` : null;
}

/**
 * Money waiting to come back or go out, so a question on the Reimbursements
 * or Balances page (or "how am I doing") knows it is there before any call.
 */
function paybackLine(data: AssistantData): string | null {
  let count = 0;
  let total = 0;
  for (const tx of data.transactions) {
    if (tx.deletedAt || tx.type !== 'expense' || !tx.reimbursable || tx.reimbursedAt) continue;
    count += 1;
    total += tx.reportingAmount ?? data.toReporting(tx.amount, tx.currency);
  }
  // As the Balances page nets them, so the line and get_shared_balances agree.
  const { owedToYouReporting: owed, youOweReporting: owe } = sharedBalances(data);
  const parts: string[] = [];
  if (count) {
    parts.push(`${count} reimbursement${count === 1 ? '' : 's'} pending (${amount(data, total)})`);
  }
  if (owed > 0.005) parts.push(`friends owe the user ${amount(data, owed)} for split bills`);
  if (owe > 0.005) parts.push(`the user owes friends ${amount(data, owe)}`);
  // Shared groups keep their own balances (get_group), apart from the above.
  const groups = groupStanding(data.groups ?? []);
  if (groups.owed.size || groups.owe.size) {
    const sides = [
      groups.owed.size ? `the user is owed ${perCurrency(data, groups.owed)}` : null,
      groups.owe.size ? `the user owes ${perCurrency(data, groups.owe)}` : null,
    ].filter(Boolean);
    parts.push(`in shared groups ${sides.join(' and ')}`);
  }
  return parts.length ? `Waiting: ${parts.join('; ')}.` : null;
}

/**
 * The facts the model needs before its first tool call, sent once at the
 * start of a conversation: dates (the month cycle, the week), currency, the
 * names of the user's accounts with a card's statement period and a loan's
 * or goal's terms, the categories (tools take names), budgets, what is
 * waiting to be paid back, and the page the user came from. Kept to a few
 * hundred tokens: everything else is a tool call away.
 */
export function buildContextBlock(data: AssistantData, options: ContextOptions): string {
  const lines: string[] = [];
  const week = weekStartOf(data.today, data.weekStartsOn);
  lines.push(`Today: ${data.today} (${WEEKDAY_NAMES[weekdayOf(data.today)]}).`);
  lines.push(...monthLines(data));
  lines.push(
    `This week (weeks start ${WEEKDAY_NAMES[data.weekStartsOn]}): ${week} to ${addDays(week, 6)}.`,
  );
  lines.push(`Currency: ${data.currency} (${data.currencySymbol}). Reply in: ${options.language}.`);
  if (options.userName) lines.push(`User's name: ${options.userName}.`);
  lines.push(
    hasWage(data)
      ? `Hourly value: ${data.currencySymbol}${money(data.hourlyRateForDate(data.today))} per hour of work (tools give hours).`
      : 'Hourly value: not set (no hours of work).',
  );

  let count = 0;
  let first = data.today;
  let last = '';
  // Entries dated after today (instalments, planned bills) are not spending yet.
  let later = 0;
  let lastLater = '';
  for (const tx of data.transactions) {
    if (tx.deletedAt) continue;
    count += 1;
    const day = txDay(tx);
    if (day < first) first = day;
    if (day > data.today) {
      later += 1;
      if (day > lastLater) lastLater = day;
    } else if (day > last) last = day;
  }
  const planned = later
    ? ` ${later} more ${later === 1 ? 'is' : 'are'} dated after today (up to ${lastLater}): planned, not spent yet.`
    : '';
  lines.push(
    count > later
      ? `Data: ${count - later} entries, the first on ${first}, the latest on ${last}; nothing before ${first} is recorded.${planned}`
      : count
        ? `Data: no entries up to today.${planned}`
        : 'Data: no entries yet.',
  );

  const accounts = data.accounts.filter((a) => !a.deletedAt && !isAccountArchived(a));
  if (accounts.length) {
    lines.push(`Accounts: ${accounts.map((a) => accountLabel(data, a)).join('; ')}.`);
  }
  const expense = { ...data, categories: data.categories.filter((c) => c.type === 'expense') };
  const income = { ...data, categories: data.categories.filter((c) => c.type === 'income') };
  const expenseNames = categoryNameList(expense);
  const incomeNames = categoryNameList(income);
  if (expenseNames) lines.push(`Expense categories: ${expenseNames}.`);
  if (incomeNames) lines.push(`Income categories: ${incomeNames}.`);
  const albums = data.albums ?? [];
  for (const line of [
    albumLine(
      'Albums',
      albums.filter((album) => album.kind === 'album'),
    ),
    albumLine(
      'Groups (shared)',
      albums.filter((album) => album.kind === 'group'),
      (album) => groupDetailOf(data, album.id),
    ),
  ]) {
    if (line) lines.push(line);
  }

  const budgets = data.periodBudgets.filter((b) => !b.deletedAt);
  if (budgets.length) {
    const periods = [...new Set(budgets.map((b) => b.period))].join(', ');
    lines.push(`Budgets: ${periods}.`);
  } else {
    lines.push('Budgets: none set.');
  }
  const active = data.recurringRules.filter((r) => !r.deletedAt && r.isActive);
  if (active.length) lines.push(`Recurring entries: ${active.length} active.`);
  const pay = incomeLine(data, active);
  if (pay) lines.push(pay);
  const waiting = paybackLine(data);
  if (waiting) lines.push(waiting);
  if (options.screen?.description) {
    lines.push(`Opened from: ${options.screen.description.replace(/\.$/, '')}.`);
  }
  return `<context>\n${lines.join('\n')}\n</context>`;
}
