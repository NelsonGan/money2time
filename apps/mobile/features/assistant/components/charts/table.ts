import { I18n } from '~/lib/i18n';

import type { Cell } from '../../engine/types';
import { comparisonLabels } from '../format';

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
  // A shared group (get_group).
  paid: 'paid',
  paid_by: 'paid_by',
  user_share: 'your_share',
  member_share: 'share',
  share_of_bills: 'share',
  net: 'net',
  bills: 'bills',
};
/** A key's usual name; split columns are named after the user's own groups ("constructor"). */
const ownName = (key: string): string | undefined =>
  Object.prototype.hasOwnProperty.call(COLUMN_NAMES, key) ? COLUMN_NAMES[key] : undefined;
const TIME_GROUPS = new Set(['year', 'month', 'week', 'day', 'weekday']);

/**
 * A column's header: a comparison's two amounts are named after their
 * periods ("Nov 2026"), the usual keys get a translated name ("label" is
 * named after what the rows are grouped by), and anything else shows its key.
 */
export function columnTitle(key: string, meta: Record<string, Cell>): string {
  if ((key === 'period' || key === 'baseline') && typeof meta.period_from === 'string') {
    const labels = comparisonLabels(meta);
    if (labels[key]) return labels[key];
  }
  // Another member's part of each bill is named after them ("Alex's share").
  if (key === 'member_share' && typeof meta.member === 'string' && meta.member) {
    return I18n.t('assistant.chart.columns.member_share', { name: meta.member });
  }
  const groupBy = meta.group_by ?? meta._group_by;
  const group = typeof groupBy === 'string' ? groupBy : '';
  // A dataset can say what its value column is ("paid" in a group's members).
  const valueName =
    key === 'value' && typeof meta._value_name === 'string' ? meta._value_name : null;
  const name = valueName
    ? ownName(valueName)
    : key === 'label'
      ? TIME_GROUPS.has(group)
        ? 'period'
        : (ownName(group) ?? 'name')
      : ownName(key);
  if (name) return I18n.t(`assistant.chart.columns.${name}`);
  const text = key.replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}
