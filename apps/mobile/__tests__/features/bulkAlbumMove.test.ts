import {
  type BulkAlbumContext,
  type BulkAlbumEntry,
  canBulkChangeAlbum,
  planBulkAlbumMove,
} from '~/features/albums/lib/bulkAlbumMove';

const entry = (id: string, overrides: Partial<BulkAlbumEntry> = {}): BulkAlbumEntry => ({
  id,
  type: 'expense',
  albumGroupId: null,
  albumCategory: null,
  ...overrides,
});

// trip and food are the user's albums; group is a shared album (a group).
function context(
  albumOf: Record<string, string>,
  groupPaymentIds: string[] = [],
): BulkAlbumContext {
  return {
    albumOf: (id) => albumOf[id],
    isGroupAlbum: (albumId) => albumId === 'group',
    groupPaymentIds: new Set(groupPaymentIds),
  };
}

describe('planBulkAlbumMove', () => {
  it('puts expenses in the album picked, moving them from the album they were in', () => {
    const move = planBulkAlbumMove(
      [entry('a'), entry('b'), entry('c')],
      'trip',
      context({ b: 'food', c: 'trip' }),
    );
    expect(move.add).toEqual(['a', 'b']);
    expect(move.remove.size).toBe(0);
  });

  it('leaves out what is not an expense of the user’s own', () => {
    const move = planBulkAlbumMove(
      [
        entry('income', { type: 'income' }),
        entry('transfer', { type: 'transfer' }),
        entry('bill', { albumGroupId: 'group' }),
        entry('kept', { albumCategory: 'food' }),
        entry('payment'),
        entry('ok'),
      ],
      'trip',
      context({}, ['payment']),
    );
    expect(move.add).toEqual(['ok']);
  });

  it('never moves an entry out of a group', () => {
    const entries = [entry('own-in-group'), entry('free')];
    const ctx = context({ 'own-in-group': 'group' });
    expect(planBulkAlbumMove(entries, 'trip', ctx).add).toEqual(['free']);
    expect(planBulkAlbumMove(entries, null, ctx).remove.size).toBe(0);
  });

  it('None takes each entry out of the user’s album it is in, any type', () => {
    const move = planBulkAlbumMove(
      [entry('a'), entry('b', { type: 'income' }), entry('c'), entry('none'), entry('g')],
      null,
      context({ a: 'trip', b: 'trip', c: 'food', g: 'group' }),
    );
    expect(move.add).toEqual([]);
    expect([...move.remove]).toEqual([
      ['trip', ['a', 'b']],
      ['food', ['c']],
    ]);
  });
});

describe('canBulkChangeAlbum', () => {
  it('offers an album for an expense when the user has an album', () => {
    expect(canBulkChangeAlbum([entry('a')], true, context({}))).toBe(true);
    expect(canBulkChangeAlbum([entry('a')], false, context({}))).toBe(false);
  });

  it('offers None for an entry in one of the user’s albums, even with no album to pick', () => {
    expect(
      canBulkChangeAlbum([entry('a', { type: 'income' })], false, context({ a: 'trip' })),
    ).toBe(true);
  });

  it('offers nothing when the selection is all in a group', () => {
    expect(
      canBulkChangeAlbum(
        [entry('a'), entry('b', { albumGroupId: 'group' })],
        true,
        context({ a: 'group', b: 'group' }),
      ),
    ).toBe(false);
  });
});
