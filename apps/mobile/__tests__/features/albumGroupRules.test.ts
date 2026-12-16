import { selfMember } from '~/features/albums/lib/albumPeople';
import { billHasPayments, billPeople, isCurrentMember } from '~/features/albums/lib/groupRules';

// Who may do what in a shared album. The Worker keeps the same rules; these
// are what the screens offer.

const row = (id: string, userId: string | null, deletedAt: string | null = null) => ({
  id,
  groupId: 'trip',
  name: id,
  userId,
  sortOrder: 0,
  createdAt: '',
  updatedAt: '',
  deletedAt,
});
const members = [
  row('me', 'u-me'),
  row('aisha', 'u-aisha'),
  // Left the album: their row and bills stay.
  row('ben', null),
];

describe('anyone in the album can change it', () => {
  it('lets everyone still in it change anything, and nobody who left', () => {
    // The writes act as the user's own member, found only while they are in it.
    expect(selfMember(members, 'u-me')?.id).toBe('me');
    expect(selfMember(members, 'u-aisha')?.id).toBe('aisha');
    expect(selfMember(members, 'u-ben')).toBeNull();
    expect(selfMember(members, null)).toBeNull();
    expect(selfMember([row('me', 'u-me', 'x')], 'u-me')).toBeNull();
  });

  it('puts only people still in it on a bill, and keeps whoever is already on it', () => {
    expect(isCurrentMember(members[2])).toBe(false);
    expect(billPeople(members).map((member) => member.id)).toEqual(['me', 'aisha']);
    expect(billPeople(members, ['ben']).map((member) => member.id)).toEqual(['me', 'aisha', 'ben']);
  });

  it('asks before a bill with payments changes, and only then', () => {
    const payments = [
      { expenseId: 'dinner', deletedAt: null },
      { expenseId: 'lunch', deletedAt: '2026-11-13T00:00:00.000Z' },
    ];
    expect(billHasPayments(payments, 'dinner')).toBe(true);
    expect(billHasPayments(payments, 'lunch')).toBe(false);
    expect(billHasPayments(payments, 'taxi')).toBe(false);
  });
});
