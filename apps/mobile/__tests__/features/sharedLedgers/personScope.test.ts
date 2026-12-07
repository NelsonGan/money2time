import {
  OWNER_KEY,
  pickedPersonKey,
  sharePercents,
  splitByPerson,
} from '~/features/sharedLedgers/lib/personScope';

// Viewing a shared ledger's Insights pages by person. Pure: no database, no
// React.

const keyOf = (memberId: string | null) => memberId ?? OWNER_KEY;
const row = (memberId: string | null, value: number) => ({ memberId, value });
const valueOf = (entry: { value: number }) => entry.value;

describe('splitByPerson', () => {
  it('sums each person’s part in the page’s order, then anyone else on an entry', () => {
    const { parts, total } = splitByPerson(
      [row('user-b', 30), row(null, 50), row('user-gone', 5), row('user-b', 15)],
      valueOf,
      keyOf,
      [OWNER_KEY, 'user-a', 'user-b'],
    );
    expect(parts).toEqual([
      { personKey: OWNER_KEY, amount: 50 },
      { personKey: 'user-b', amount: 45 },
      { personKey: 'user-gone', amount: 5 },
    ]);
    // The parts add up to the figure above them.
    expect(total).toBe(100);
  });

  it('leaves out people with nothing, and rows valued at nothing or less', () => {
    const { parts, total } = splitByPerson(
      [row(null, 20), row('user-a', 0), row('user-a', -5), row('user-a', Number.NaN)],
      valueOf,
      keyOf,
      [OWNER_KEY, 'user-a'],
    );
    expect(parts).toEqual([{ personKey: OWNER_KEY, amount: 20 }]);
    expect(total).toBe(20);
  });

  it('counts entries when every row is worth one', () => {
    const { parts } = splitByPerson(
      [row(null, 9), row(null, 1), row('user-a', 3)],
      () => 1,
      keyOf,
      [OWNER_KEY, 'user-a'],
    );
    expect(parts).toEqual([
      { personKey: OWNER_KEY, amount: 2 },
      { personKey: 'user-a', amount: 1 },
    ]);
  });

  it('reads a row without a member as the owner’s', () => {
    const rows: { memberId?: string | null; value: number }[] = [{ value: 7 }];
    const { parts } = splitByPerson(rows, valueOf, keyOf, [OWNER_KEY]);
    expect(parts).toEqual([{ personKey: OWNER_KEY, amount: 7 }]);
  });
});

describe('pickedPersonKey', () => {
  const known = new Map([
    [OWNER_KEY, 1],
    ['user-a', 1],
  ]);

  it('keeps a pick in the open ledger for someone known there', () => {
    expect(pickedPersonKey('home', { ledgerId: 'home', key: 'user-a' }, known)).toBe('user-a');
  });

  it('shows everyone with no pick, or no shared ledger open', () => {
    expect(pickedPersonKey('home', null, known)).toBeNull();
    expect(pickedPersonKey(null, { ledgerId: 'home', key: 'user-a' }, known)).toBeNull();
  });

  it('drops a pick made in another ledger, or of someone gone', () => {
    expect(pickedPersonKey('trip', { ledgerId: 'home', key: 'user-a' }, known)).toBeNull();
    expect(pickedPersonKey('home', { ledgerId: 'home', key: 'user-left' }, known)).toBeNull();
  });
});

describe('sharePercents', () => {
  it('adds up to 100, the biggest remainders rounding up', () => {
    expect(sharePercents([3, 2, 3])).toEqual([38, 25, 37]);
    expect(sharePercents([5026.75, 1913.75, 942.45])).toEqual([64, 24, 12]);
    expect(sharePercents([1, 1, 1])).toEqual([34, 33, 33]);
  });

  it('is all zeros with nothing to share', () => {
    expect(sharePercents([0, 0])).toEqual([0, 0]);
  });
});
