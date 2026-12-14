import type { SplitRowLike } from '~/features/transactions/lib/splitMath';
import {
  confirmsSplitBeforeAdd,
  resolveSplitSaveRoute,
  usesAlbumCategoryPicker,
} from '~/features/transactions/lib/splitSaveRoute';

const me: SplitRowLike = { amount: '49.87', isSelf: true };
const friend: SplitRowLike = { amount: '39.44', isSelf: false };
const paidFriend: SplitRowLike = { amount: '39.44', isSelf: false, paid: { paidAt: '2026-10-06' } };

const base = {
  splitMode: true,
  type: 'expense',
  isRecurring: false,
  rows: [me, friend],
  hadPersistedSplits: false,
};

describe('resolveSplitSaveRoute', () => {
  it('saves the rows when an expense has a friend in it', () => {
    expect(resolveSplitSaveRoute(base)).toBe('splits');
    expect(resolveSplitSaveRoute({ ...base, hadPersistedSplits: true })).toBe('splits');
  });

  it('keeps a bill whose friends have all paid on the split path', () => {
    expect(resolveSplitSaveRoute({ ...base, rows: [me, paidFriend] })).toBe('splits');
  });

  it('clears persisted splits once every friend is removed', () => {
    // Done on an empty split page folds split mode off and empties the rows.
    expect(
      resolveSplitSaveRoute({ ...base, splitMode: false, rows: [], hadPersistedSplits: true }),
    ).toBe('clear');
    expect(resolveSplitSaveRoute({ ...base, rows: [me], hadPersistedSplits: true })).toBe('clear');
  });

  it('clears persisted splits when the transaction stops being an expense', () => {
    expect(
      resolveSplitSaveRoute({
        ...base,
        splitMode: false,
        type: 'income',
        hadPersistedSplits: true,
      }),
    ).toBe('clear');
  });

  it('saves plainly when there were never any splits', () => {
    expect(resolveSplitSaveRoute({ ...base, splitMode: false, rows: [] })).toBe('plain');
    expect(resolveSplitSaveRoute({ ...base, rows: [me] })).toBe('plain');
    expect(resolveSplitSaveRoute({ ...base, isRecurring: true })).toBe('plain');
    expect(resolveSplitSaveRoute({ ...base, isRecurring: true, hadPersistedSplits: true })).toBe(
      'plain',
    );
  });
});

describe('confirmsSplitBeforeAdd', () => {
  const confirm = {
    confirmSplitBeforeAdd: true,
    mode: 'create' as const,
    confirmed: false,
    seen: false,
    canOpenSplitBill: true,
    splitMode: true,
    type: 'expense',
    rows: [me, friend],
  };

  it("shows a new bill split with an album's people before Add saves it", () => {
    expect(confirmsSplitBeforeAdd(confirm)).toBe(true);
  });

  it('saves at once once the split has been seen', () => {
    // Opened from the Split chip (Done or Back), or a confirmation's Done.
    expect(confirmsSplitBeforeAdd({ ...confirm, seen: true })).toBe(false);
    // The Add the Split Bill page's own Add let through.
    expect(confirmsSplitBeforeAdd({ ...confirm, confirmed: true })).toBe(false);
  });

  it('saves "Just for me" without the split', () => {
    // The toggle takes the split off: split mode off, no rows.
    expect(confirmsSplitBeforeAdd({ ...confirm, splitMode: false, rows: [] })).toBe(false);
    // Everyone removed on the Split Bill page reads the same.
    expect(confirmsSplitBeforeAdd({ ...confirm, rows: [me] })).toBe(false);
  });

  it('only confirms a new expense the editor was asked to', () => {
    expect(confirmsSplitBeforeAdd({ ...confirm, confirmSplitBeforeAdd: false })).toBe(false);
    expect(confirmsSplitBeforeAdd({ ...confirm, mode: 'edit' })).toBe(false);
    expect(confirmsSplitBeforeAdd({ ...confirm, type: 'income' })).toBe(false);
    expect(confirmsSplitBeforeAdd({ ...confirm, canOpenSplitBill: false })).toBe(false);
  });
});

describe('usesAlbumCategoryPicker', () => {
  it('uses album categories for a live shared album bill split with others', () => {
    expect(
      usesAlbumCategoryPicker({
        hasAlbumCategories: true,
        groupBill: true,
        hasFriendSplits: true,
        mode: 'create',
        hasInitialSplits: false,
      }),
    ).toBe(true);
  });

  it('keeps album categories for a new unsplit entry in a live shared album (solo group or Just for me)', () => {
    expect(
      usesAlbumCategoryPicker({
        hasAlbumCategories: true,
        groupBill: true,
        hasFriendSplits: false,
        mode: 'create',
        hasInitialSplits: false,
      }),
    ).toBe(true);
  });

  it('keeps album categories when everyone is removed from a new shared album bill', () => {
    expect(
      usesAlbumCategoryPicker({
        hasAlbumCategories: true,
        groupBill: true,
        hasFriendSplits: false,
        mode: 'create',
        hasInitialSplits: true,
      }),
    ).toBe(true);
  });

  it('switches to personal categories when detaching a live shared album bill by removing all friends', () => {
    expect(
      usesAlbumCategoryPicker({
        hasAlbumCategories: true,
        groupBill: true,
        hasFriendSplits: false,
        mode: 'edit',
        hasInitialSplits: true,
      }),
    ).toBe(false);
  });

  it('keeps album categories when editing a live shared album part-payment entry with no splits', () => {
    expect(
      usesAlbumCategoryPicker({
        hasAlbumCategories: true,
        groupBill: true,
        hasFriendSplits: false,
        mode: 'edit',
        hasInitialSplits: false,
      }),
    ).toBe(true);
  });

  it('keeps album categories for an entry of an album no longer shared', () => {
    expect(
      usesAlbumCategoryPicker({
        hasAlbumCategories: true,
        groupBill: false,
        hasFriendSplits: false,
        mode: 'edit',
        hasInitialSplits: false,
      }),
    ).toBe(true);
  });

  it('uses personal categories when no album categories were provided', () => {
    expect(
      usesAlbumCategoryPicker({
        hasAlbumCategories: false,
        groupBill: true,
        hasFriendSplits: true,
        mode: 'create',
        hasInitialSplits: false,
      }),
    ).toBe(false);
  });
});
