// Pure save-routing decisions for the transaction editor's split rows.
// No React Native imports — covered by __tests__/features/splitSaveRoute.test.ts.

import type { SplitRowLike } from './splitMath';

/**
 * - `splits`: save through the split writer with the editor's rows.
 * - `clear`: save through the split writer with no rows, so the splits the
 *   transaction was opened with are deleted.
 * - `plain`: save the transaction alone; there are no splits to write or remove.
 */
export type SplitSaveRoute = 'splits' | 'clear' | 'plain';

export interface SplitSaveRouteInput {
  splitMode: boolean;
  type: string;
  isRecurring: boolean;
  rows: SplitRowLike[];
  /** The transaction already had split rows when the editor opened. */
  hadPersistedSplits: boolean;
}

export function resolveSplitSaveRoute({
  splitMode,
  type,
  isRecurring,
  rows,
  hadPersistedSplits,
}: SplitSaveRouteInput): SplitSaveRoute {
  if (splitMode && type === 'expense' && !isRecurring && rows.some((row) => !row.isSelf)) {
    return 'splits';
  }
  // Removing every friend (or leaving expense) folds split mode off and empties
  // the rows, but the persisted rows are still on the transaction. A plain
  // update never touches them, so the bill would come back on the next open.
  // A recurring rule never carries splits, so it always saves plainly.
  return hadPersistedSplits && !isRecurring ? 'clear' : 'plain';
}

export interface SplitConfirmInput {
  /** The editor was asked to show a new bill's split before Add saves it. */
  confirmSplitBeforeAdd: boolean;
  mode: 'create' | 'edit';
  /** This Add is the one the Split Bill page's own Add let through. */
  confirmed: boolean;
  /**
   * The split has been seen: the user opened the page themselves (and left
   * it with Done or Back), or closed a confirmation with Done.
   */
  seen: boolean;
  canOpenSplitBill: boolean;
  splitMode: boolean;
  type: string;
  rows: SplitRowLike[];
}

/**
 * Whether Add opens the Split Bill page first, for a last look at a new
 * bill split with an album's people. Not once the split has been seen, nor
 * when no one else is on it ("Just for me", or everyone removed).
 */
export function confirmsSplitBeforeAdd({
  confirmSplitBeforeAdd,
  mode,
  confirmed,
  seen,
  canOpenSplitBill,
  splitMode,
  type,
  rows,
}: SplitConfirmInput): boolean {
  return (
    confirmSplitBeforeAdd &&
    mode === 'create' &&
    !confirmed &&
    !seen &&
    canOpenSplitBill &&
    splitMode &&
    type === 'expense' &&
    rows.some((row) => !row.isSelf)
  );
}

/**
 * Whether the transaction editor shows the shared album's fixed category list
 * instead of the user's own categories.
 *
 * - For a live shared album (`groupBill: true`), a new entry (`mode: 'create'`)
 *   always uses the album's categories, split with other members or not (a
 *   solo shared album, "Just for me", or everyone removed): the album's
 *   entries read alike for everyone. An unsplit one is saved under the
 *   user's own matching category, with no album category marker on it.
 * - When editing (`mode: 'edit'`) inside a live shared album, an entry that
 *   started without splits (`!hasInitialSplits`, e.g. a group bill's
 *   part-payment entry carrying `albumCategory`) keeps its album categories,
 *   while a group bill whose splits were all removed switches to the user's
 *   own categories as it detaches.
 * - For a frozen / share-ended album (`groupBill: false` with `hasAlbumCategories`),
 *   the entry keeps its album categories.
 */
export function usesAlbumCategoryPicker({
  hasAlbumCategories,
  groupBill,
  hasFriendSplits,
  mode,
  hasInitialSplits,
}: {
  hasAlbumCategories: boolean;
  groupBill: boolean;
  hasFriendSplits: boolean;
  mode: 'create' | 'edit';
  hasInitialSplits: boolean;
}): boolean {
  return (
    hasAlbumCategories && (!groupBill || mode === 'create' || hasFriendSplits || !hasInitialSplits)
  );
}
