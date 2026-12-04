import type { TransactionWithRelations } from '~/types';
import { dayKeyFromIsoLocal } from '~/utils/formatters';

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
 * Whether an entry falls in the year of assessment (its income year), by the
 * local day it was entered for: an entry for 1 Jan 2027 is stored as
 * 2026-12-31T16:00Z in Malaysia, and belongs to 2027.
 */
export function inTaxYear(entry: Pick<Entry, 'date'>, year: number): boolean {
  return dayKeyFromIsoLocal(entry.date).slice(0, 4) === String(year);
}

/** Entries a line can claim: the year's expenses, or its income for an income line. Pure. */
export function claimableEntries<T extends Entry>(
  entries: readonly T[],
  line: TaxLine,
  year: number,
): T[] {
  return entries.filter(
    (entry) => entry.type === line.entryType && entry.amount !== 0 && inTaxYear(entry, year),
  );
}

function iconId(icon: string | null | undefined): string | null {
  if (!icon) return null;
  return icon.startsWith('emoji:') || icon.startsWith('custom:') ? null : icon;
}

/**
 * Whether an entry looks like one for this line: its category's bundled icon
 * is one the line lists, or its title, details or category name holds one of
 * the line's words. Pure.
 */
export function matchesLine(entry: Entry, line: TaxLine): boolean {
  const suggest = line.suggest;
  if (!suggest) return false;
  const icon = iconId(entry.categoryIcon);
  if (icon && suggest.icons.includes(icon)) return true;
  const text = [entry.note, entry.details, entry.categoryName, entry.categoryParentName]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  if (!text) return false;
  return suggest.keywords.some((word) => startsWord(text, word));
}

/**
 * Whether `word` starts a word somewhere in `text`, so `vet` finds "Vet
 * clinic" but not "velvet", and `vaccin` still finds "vaccination". Pure.
 */
export function startsWord(text: string, word: string): boolean {
  let from = text.indexOf(word);
  while (from !== -1) {
    if (from === 0 || !/[\p{L}\p{N}]/u.test(text[from - 1] ?? '')) return true;
    from = text.indexOf(word, from + 1);
  }
  return false;
}

/**
 * The year's entries that look like this line's and are not claimed in the
 * profile yet, newest first. Pure.
 */
export function suggestEntries<T extends Entry>(
  entries: readonly T[],
  line: TaxLine,
  year: number,
  claimedIds: ReadonlySet<string>,
): T[] {
  return claimableEntries(entries, line, year)
    .filter((entry) => !claimedIds.has(entry.id) && matchesLine(entry, line))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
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
