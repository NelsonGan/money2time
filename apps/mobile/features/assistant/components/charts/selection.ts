import type { Dataset } from '../../engine/types';

/**
 * The bucket picked at first: the last one, or the one holding today when
 * the range runs on past it (the rest of this year is still empty).
 */
export function lastReachedIndex(dataset: Dataset): number {
  const rows = dataset.rows;
  const keyOf = (i: number) => String(rows[i]._key ?? rows[i].label);
  // The engine names today's bucket; a payday cycle's month may not match
  // the calendar, so this beats comparing keys with today's date.
  const current = dataset.meta._current;
  if (typeof current === 'string') {
    const index = rows.findIndex((_, i) => keyOf(i) === current);
    if (index >= 0) return index;
  }
  const today = dataset.meta.in_progress_until;
  const group = dataset.meta.group_by;
  if (typeof today !== 'string' || !['year', 'month', 'week', 'day'].includes(String(group)))
    return rows.length - 1;
  for (let i = rows.length - 1; i >= 0; i--) {
    // Bucket keys (2026, 2026-12, 2026-12-07) start no later than today's day key.
    if (keyOf(i) <= today) return i;
  }
  return rows.length - 1;
}
