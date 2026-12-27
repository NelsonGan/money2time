import type { TransactionWithRelations } from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';

import { type EntryAmounts, roundMoney, transactionValueIn } from './claimMath';
import type { TaxPeriod } from './period';
import type { TaxLine } from './rules';

type Entry = Pick<
  TransactionWithRelations,
  | 'id'
  | 'type'
  | 'date'
  | 'amount'
  | 'note'
  | 'details'
  | 'categoryName'
  | 'categoryIcon'
  | 'categoryParentName'
>;

/**
 * Whether an entry falls in the tax year, by the local day it was entered
 * for: an entry for 1 Jan 2027 is stored as 2026-12-31T16:00Z in Malaysia,
 * and belongs to 2027.
 */
export function inTaxYear(entry: Pick<Entry, 'date'>, period: TaxPeriod): boolean {
  const day = dayKeyFromIsoLocal(entry.date);
  return day >= period.start && day <= period.end;
}

/** Entries a line can claim: the year's expenses, or its income for an income line. Pure. */
export function claimableEntries<T extends Entry>(
  entries: readonly T[],
  line: TaxLine,
  period: TaxPeriod,
): T[] {
  return entries.filter(
    (entry) => entry.type === line.entryType && entry.amount !== 0 && inTaxYear(entry, period),
  );
}

function iconId(icon: string | null | undefined): string | null {
  if (!icon) return null;
  return icon.startsWith('emoji:') || icon.startsWith('custom:') ? null : icon;
}

/**
 * Whether `word` starts a word somewhere in `text`, so `vet` finds "Vet
 * clinic" but not "velvet", and `vaccin` still finds "vaccination". Pure.
 */
function startsWord(text: string, word: string): boolean {
  let from = text.indexOf(word);
  while (from !== -1) {
    if (from === 0 || !/[\p{L}\p{N}]/u.test(text[from - 1] ?? '')) return true;
    from = text.indexOf(word, from + 1);
  }
  return false;
}

const SALARY_ICONS = new Set(['salary', 'bonus']);
const SALARY_WORDS = [
  'salary',
  'gaji',
  'bonus',
  'payroll',
  'wage',
  'upah',
  'elaun',
  'allowance',
  'paycheck',
];

/** Whether an income entry looks like pay from an employer. Pure. */
export function isSalaryEntry(entry: Entry): boolean {
  if (entry.type !== 'income') return false;
  const icon = iconId(entry.categoryIcon);
  if (icon && SALARY_ICONS.has(icon)) return true;
  const text = [entry.note, entry.categoryName, entry.categoryParentName]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return SALARY_WORDS.some((word) => startsWord(text, word));
}

/**
 * The year's salary entries added up in `currency`: what Income & tax paid
 * prefills salary with until the user saves, and what the overview's salary
 * row points to until then. What an entry is claimed for on an income line
 * (business or rental income, `claimedAsIncome`) already counts there, so
 * only the rest of it counts as salary; an entry claimed in full drops out.
 * Pure.
 */
export function salaryPrefill(
  entries: readonly (Entry & EntryAmounts & { accountId: string | null })[],
  period: TaxPeriod,
  currency: string,
  accountCurrencyOf: (accountId: string) => string | null | undefined,
  claimedAsIncome: ReadonlyMap<string, number>,
): { salary: number; count: number } {
  let salary = 0;
  let count = 0;
  for (const entry of entries) {
    if (!inTaxYear(entry, period) || !isSalaryEntry(entry)) continue;
    const accountCurrency = entry.accountId ? accountCurrencyOf(entry.accountId) : null;
    const value = transactionValueIn(entry, currency, accountCurrency);
    if (value == null) continue;
    const rest = roundMoney(value - (claimedAsIncome.get(entry.id) ?? 0));
    if (rest <= 0) continue;
    salary += rest;
    count += 1;
  }
  return { salary: roundMoney(salary), count };
}
