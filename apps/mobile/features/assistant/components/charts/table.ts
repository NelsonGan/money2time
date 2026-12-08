import { I18n } from '~/lib/i18n';

import type { Cell } from '../../engine/types';

/** Orders cells: numbers by size, text alphabetically, blanks last. */
export const isBlank = (cell: Cell | undefined) =>
  cell === null || cell === undefined || cell === '';

export function compareCells(a: Cell | undefined, b: Cell | undefined): number {
  const blankA = isBlank(a);
  const blankB = isBlank(b);
  if (blankA || blankB) return blankA === blankB ? 0 : blankA ? 1 : -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

/** Column keys the tools write, by the name their header shows. */
const COLUMN_NAMES: Record<string, string> = {
  name: 'name',
  title: 'name',
  category: 'category',
  subcategory: 'subcategory',
  account: 'account',
  payee: 'payee',
  place: 'place',
  value: 'amount',
  amount: 'amount',
  spent: 'amount',
  count: 'entries',
  share: 'share',
  hours: 'hours',
  date: 'date',
  change: 'change',
  diff: 'change',
};
/** A key's usual name; split columns are named after the user's own groups ("constructor"). */
const ownName = (key: string): string | undefined =>
  Object.prototype.hasOwnProperty.call(COLUMN_NAMES, key) ? COLUMN_NAMES[key] : undefined;
const TIME_GROUPS = new Set(['year', 'month', 'week', 'day', 'weekday']);

/**
 * A column's header: a translated name for the usual keys ("label" is named
 * after what the rows are grouped by), otherwise the key itself.
 */
export function columnTitle(key: string, groupBy: unknown): string {
  const group = typeof groupBy === 'string' ? groupBy : '';
  const name =
    key === 'label'
      ? TIME_GROUPS.has(group)
        ? 'period'
        : (ownName(group) ?? 'name')
      : ownName(key);
  if (name) return I18n.t(`assistant.chart.columns.${name}`);
  const text = key.replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}
