import { PRO_LIMITS } from '~/constants/proLimits';

/**
 * The receipts an entry being edited keeps, as a list of stored paths
 * (`receipts/x.jpg`, `receipts/y.pdf`) in order: the first is the entry's
 * `receiptUri`, the rest its `extraReceiptUris` (utils/receiptList.ts).
 *
 * Which files to delete when: a file picked while editing is the editor's
 * until Save, so replacing or removing it deletes it at once, and closing
 * without saving deletes every one still in the list. A file the entry had
 * when the editor opened is the saved row's: it goes only once a Save drops it.
 */

/** The most receipts one pick from the library or Files takes. */
export const MAX_RECEIPTS_PER_PICK = 10;

function unique(list: readonly string[]): string[] {
  return [...new Set(list.filter(Boolean))];
}

/** The list with `paths` added at the end (a path already in it stays where it is). */
export function appendReceipts(list: readonly string[], paths: readonly string[]): string[] {
  return unique([...list, ...paths]);
}

/** The list with the receipt at `index` swapped for `path`. */
export function replaceReceiptAt(list: readonly string[], index: number, path: string): string[] {
  if (index < 0 || index >= list.length) return appendReceipts(list, [path]);
  return unique(list.map((item, i) => (i === index ? path : item)));
}

/** The list without the receipt at `index`. */
export function removeReceiptAt(list: readonly string[], index: number): string[] {
  return list.filter((_, i) => i !== index);
}

/** Files picked while editing that a change drops: deleted at once. */
export function receiptsDroppedByChange(
  previous: readonly string[],
  next: readonly string[],
  persisted: readonly string[],
): string[] {
  const kept = new Set([...next, ...persisted]);
  return previous.filter((path) => !kept.has(path));
}

/** Files picked while editing, deleted when the editor closes without saving. */
export function receiptsToDeleteOnDiscard(
  current: readonly string[],
  persisted: readonly string[],
): string[] {
  const saved = new Set(persisted);
  return current.filter((path) => !saved.has(path));
}

/** Files the entry had that a Save dropped (removed or replaced). */
export function receiptsToDeleteOnSave(
  current: readonly string[],
  persisted: readonly string[],
): string[] {
  const kept = new Set(current);
  return persisted.filter((path) => !kept.has(path));
}

/** Receipts in the list not saved yet: they add to the free plan's receipt count. */
export function pendingReceiptCount(current: readonly string[], persisted: readonly string[]) {
  return receiptsToDeleteOnDiscard(current, persisted).length;
}

/**
 * How many receipts one pick may take: up to {@link MAX_RECEIPTS_PER_PICK},
 * and on the free plan no more than its receipt limit leaves (at least one,
 * since the limit is checked before a pick opens).
 */
export function receiptPickLimit(isPro: boolean, receiptCount: number): number {
  if (isPro) return MAX_RECEIPTS_PER_PICK;
  const left = PRO_LIMITS.FREE_MAX_RECEIPTS - receiptCount;
  return Math.max(1, Math.min(MAX_RECEIPTS_PER_PICK, left));
}
