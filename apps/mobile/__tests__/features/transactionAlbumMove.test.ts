import { transactionAlbumMove } from '~/features/albums/lib/transactionAlbumMove';

const base = { locked: false, openedType: 'expense', openedId: null, selectedId: null } as const;

describe('transactionAlbumMove', () => {
  it('does nothing for an entry in no album that stays in none', () => {
    expect(transactionAlbumMove({ ...base, savedType: 'expense' })).toEqual({});
    expect(transactionAlbumMove({ ...base, savedType: 'income' })).toEqual({});
  });

  it('keeps an expense in its album when nothing changed', () => {
    expect(
      transactionAlbumMove({ ...base, openedId: 'a', selectedId: 'a', savedType: 'expense' }),
    ).toEqual({});
  });

  it('adds an expense to the album picked (a move when it was in another)', () => {
    expect(transactionAlbumMove({ ...base, selectedId: 'b', savedType: 'expense' })).toEqual({
      add: 'b',
    });
    expect(
      transactionAlbumMove({ ...base, openedId: 'a', selectedId: 'b', savedType: 'expense' }),
    ).toEqual({ add: 'b' });
  });

  it('takes an expense out when None is picked', () => {
    expect(
      transactionAlbumMove({ ...base, openedId: 'a', selectedId: null, savedType: 'expense' }),
    ).toEqual({ remove: 'a' });
  });

  it('takes an expense saved as income or a transfer out of its album, the pick untouched', () => {
    for (const savedType of ['income', 'transfer'] as const) {
      expect(transactionAlbumMove({ ...base, openedId: 'a', selectedId: 'a', savedType })).toEqual({
        remove: 'a',
      });
    }
  });

  it('never puts an entry saved as income into the album picked', () => {
    expect(
      transactionAlbumMove({ ...base, openedId: 'a', selectedId: 'b', savedType: 'income' }),
    ).toEqual({ remove: 'a' });
    expect(transactionAlbumMove({ ...base, selectedId: 'b', savedType: 'income' })).toEqual({});
  });

  it('leaves an entry that may not join (an income already there) where it is unless taken out', () => {
    const income = { ...base, openedType: 'income', openedId: 'a' } as const;
    expect(transactionAlbumMove({ ...income, selectedId: 'a', savedType: 'income' })).toEqual({});
    expect(transactionAlbumMove({ ...income, selectedId: null, savedType: 'income' })).toEqual({
      remove: 'a',
    });
  });

  it('never moves a group bill', () => {
    expect(
      transactionAlbumMove({
        ...base,
        locked: true,
        openedId: null,
        selectedId: null,
        savedType: 'income',
      }),
    ).toEqual({});
  });
});
