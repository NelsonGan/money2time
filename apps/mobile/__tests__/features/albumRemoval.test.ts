import { albumRemovalPrompt, planAlbumRemoval } from '~/features/albums/lib/albumRemoval';

const ALBUM = 'trip-1';

describe('planAlbumRemoval', () => {
  it('routes a shared album’s bills to groupBills and personal entries to own', () => {
    const entries = [
      { id: 'bill-1', albumGroupId: ALBUM },
      { id: 'bill-2', albumGroupId: ALBUM },
      { id: 'own-1', albumGroupId: null },
      { id: 'other-group', albumGroupId: 'trip-2' },
    ];

    expect(
      planAlbumRemoval(ALBUM, ['bill-1', 'own-1', 'other-group', 'bill-2'], entries, true),
    ).toEqual({
      groupBills: ['bill-1', 'bill-2'],
      groupPayments: [],
      own: ['own-1', 'other-group'],
    });
  });

  it('deduplicates repeated ids while preserving order', () => {
    const entries = [
      { id: 'bill-1', albumGroupId: ALBUM },
      { id: 'own-1', albumGroupId: null },
    ];

    expect(planAlbumRemoval(ALBUM, ['bill-1', 'own-1', 'bill-1', 'own-1'], entries, true)).toEqual({
      groupBills: ['bill-1'],
      groupPayments: [],
      own: ['own-1'],
    });
  });

  it('keeps everything in own when the album is not shared (or sharing has ended)', () => {
    const entries = [
      {
        id: 'bill-1',
        albumGroupId: ALBUM,
        splits: [{ paidTransactionId: 'bill-1:p:s1', settlementId: 's1' }],
      },
      { id: 'bill-1:p:s1', albumGroupId: null },
    ];

    expect(planAlbumRemoval(ALBUM, ['bill-1', 'bill-1:p:s1'], entries, false)).toEqual({
      groupBills: [],
      groupPayments: [],
      own: ['bill-1', 'bill-1:p:s1'],
    });
  });

  it('routes a standalone group payment entry to groupPayments, not own', () => {
    const entries = [
      {
        id: 'bill-1',
        albumGroupId: ALBUM,
        splits: [
          { paidTransactionId: 'bill-1:p:s1', settlementId: 's1' },
          { paidTransactionId: 'local-payback', settlementId: null },
        ],
      },
      { id: 'bill-1:p:s1', albumGroupId: null },
      { id: 'local-payback', albumGroupId: null },
    ];

    expect(planAlbumRemoval(ALBUM, ['bill-1:p:s1', 'local-payback'], entries, true)).toEqual({
      groupBills: [],
      groupPayments: ['bill-1:p:s1'],
      own: ['local-payback'],
    });
  });

  it('drops a bill’s own payment entry when its parent bill is also being deleted', () => {
    const entries = [
      {
        id: 'bill-1',
        albumGroupId: ALBUM,
        splits: [{ paidTransactionId: 'bill-1:p:s1', settlementId: 's1' }],
      },
      {
        id: 'bill-2',
        albumGroupId: ALBUM,
        splits: [{ paidTransactionId: 'bill-2:p:s2', settlementId: 's2' }],
      },
      { id: 'bill-1:p:s1', albumGroupId: null },
      { id: 'bill-2:p:s2', albumGroupId: null },
    ];

    // bill-1's payment is omitted (deleting bill-1 removes the local row while keeping s1);
    // bill-2's payment IS kept in groupPayments because bill-2 itself is not deleted.
    expect(
      planAlbumRemoval(ALBUM, ['bill-1', 'bill-1:p:s1', 'bill-2:p:s2'], entries, true),
    ).toEqual({
      groupBills: ['bill-1'],
      groupPayments: ['bill-2:p:s2'],
      own: [],
    });
  });

  it('ignores unknown ids cleanly by routing them to own and handles empty input', () => {
    expect(planAlbumRemoval(ALBUM, [], [], true)).toEqual({
      groupBills: [],
      groupPayments: [],
      own: [],
    });
    expect(planAlbumRemoval(ALBUM, ['missing'], [], true)).toEqual({
      groupBills: [],
      groupPayments: [],
      own: ['missing'],
    });
  });
});

describe('albumRemovalPrompt', () => {
  it('asks delete_shared for unpaid group bills and delete_shared_paid when any has live payments', () => {
    const removal = { groupBills: ['b1', 'b2'], groupPayments: [], own: [] };
    expect(albumRemovalPrompt(removal, [], false)).toBe('delete_shared');
    expect(albumRemovalPrompt(removal, [{ expenseId: 'b2', deletedAt: '2026-12-12' }], false)).toBe(
      'delete_shared',
    );
    expect(albumRemovalPrompt(removal, [{ expenseId: 'b2', deletedAt: null }], false)).toBe(
      'delete_shared_paid',
    );
    expect(albumRemovalPrompt(removal, [{ expenseId: null, deletedAt: null }], true)).toBe(
      'delete_shared',
    );
  });

  it('asks delete_payment when only group payment entries are selected', () => {
    const removal = { groupBills: [], groupPayments: ['b1:p:s1'], own: [] };
    expect(albumRemovalPrompt(removal, [], false)).toBe('delete_payment');
    expect(albumRemovalPrompt(removal, [], true)).toBe('delete_payment');
  });

  it('asks remove for own entries only when confirmOwn is true, and null when empty', () => {
    const ownOnly = { groupBills: [], groupPayments: [], own: ['own-1'] };
    expect(albumRemovalPrompt(ownOnly, [], true)).toBe('remove');
    expect(albumRemovalPrompt(ownOnly, [], false)).toBeNull();
    expect(albumRemovalPrompt({ groupBills: [], groupPayments: [], own: [] }, [], true)).toBeNull();
  });
});
