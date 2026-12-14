import {
  biggestEntries,
  dailySpending,
  MAX_CHART_DAYS,
  memberDailySpending,
  memberSpending,
  paidVersusShare,
} from '~/features/albums/lib/albumInsights';
import type { BreakdownMember, BreakdownMemberOption } from '~/features/albums/lib/memberShare';
import type { TransactionWithRelations } from '~/types';

function entry(id: string, date: string, amount: number): TransactionWithRelations {
  return { id, date, amount } as TransactionWithRelations;
}

const options: BreakdownMemberOption[] = [
  { key: 'self', name: 'Me', member: { kind: 'self' } },
  { key: 'm-aisha', name: 'Aisha', member: { kind: 'person', id: 'm-aisha', name: 'Aisha' } },
  { key: 'm-ben', name: 'Ben', member: { kind: 'person', id: 'm-ben', name: 'Ben' } },
];

// Each bill's shares by person, as the screen's `breakdownRow` would read them.
const shares: Record<string, Record<string, number>> = {
  hotel: { self: 100, 'm-aisha': 100, 'm-ben': 100 },
  train: { self: 40, 'm-aisha': 40 },
  dinner: { self: 30, 'm-aisha': 30, 'm-ben': 30 },
};
const entries = [
  entry('hotel', '2026-11-03', 300),
  entry('train', '2026-11-05T09:30:00.000', 80),
  entry('dinner', '2026-11-05', 90),
];
function keyOf(member: BreakdownMember): string {
  return member.kind === 'self' ? 'self' : (member.id ?? member.name);
}
const valueOf = (t: TransactionWithRelations, member: BreakdownMember | null) =>
  member ? (shares[t.id][keyOf(member)] ?? null) : t.amount;

describe('memberSpending', () => {
  it('adds each person’s shares, biggest first', () => {
    const rows = memberSpending(entries, options, valueOf);
    expect(rows.map((row) => [row.key, row.value])).toEqual([
      ['self', 170],
      ['m-aisha', 170],
      ['m-ben', 130],
    ]);
  });

  it('leaves out someone with no share of anything', () => {
    const rows = memberSpending([entries[1]], options, valueOf);
    expect(rows.map((row) => row.key)).toEqual(['self', 'm-aisha']);
  });
});

describe('paidVersusShare', () => {
  const bills = [
    { id: 'hotel', paidBy: 'm-aisha', deletedAt: null },
    { id: 'train', paidBy: 'me', deletedAt: null },
    { id: 'dinner', paidBy: 'm-ben', deletedAt: null },
    // Deleted, and one with no entry on the page: neither counts.
    { id: 'gone', paidBy: 'me', deletedAt: '2026-11-06T00:00:00.000Z' },
    { id: 'elsewhere', paidBy: 'me', deletedAt: null },
  ];
  const keyOfMember = (memberId: string) => (memberId === 'me' ? 'self' : memberId);

  it('sets what each paid against their share, the balances summing to zero', () => {
    const rows = paidVersusShare(entries, bills, options, keyOfMember, valueOf);
    expect(rows).toEqual([
      { key: 'm-aisha', name: 'Aisha', paid: 300, share: 170, diff: 130 },
      { key: 'm-ben', name: 'Ben', paid: 90, share: 130, diff: -40 },
      { key: 'self', name: 'Me', paid: 80, share: 170, diff: -90 },
    ]);
    expect(rows.reduce((sum, row) => sum + row.diff, 0)).toBe(0);
  });

  it('credits a payer who left with no share of anything, by name', () => {
    // Sam paid the dinner, then left; no bill has a share of Sam's, so Sam
    // is no option of the tab.
    const withSam = bills.map((bill) =>
      bill.id === 'dinner' ? { ...bill, paidBy: 'm-sam' } : bill,
    );
    const keyOrNull = (memberId: string) => (memberId === 'm-sam' ? null : keyOfMember(memberId));
    const names = (memberId: string) => (memberId === 'm-sam' ? 'Sam' : null);
    const rows = paidVersusShare(entries, withSam, options, keyOrNull, valueOf, names);
    expect(rows).toEqual([
      { key: 'm-aisha', name: 'Aisha', paid: 300, share: 170, diff: 130 },
      { key: 'payer:m-sam', name: 'Sam', paid: 90, share: 0, diff: 90 },
      { key: 'self', name: 'Me', paid: 80, share: 170, diff: -90 },
      { key: 'm-ben', name: 'Ben', paid: 0, share: 130, diff: -130 },
    ]);
    expect(rows.reduce((sum, row) => sum + row.diff, 0)).toBe(0);
    // Without a name the payer stays out, as before.
    expect(
      paidVersusShare(entries, withSam, options, keyOrNull, valueOf).map((row) => row.key),
    ).toEqual(['m-aisha', 'self', 'm-ben']);
  });

  it('gives such a payer their own share, by member id', () => {
    // A Ben who left (m-ben-old) paid the train and had a 20 share of it, but
    // no option holds it: the current Ben has the name.
    const trainShares = { self: 30, 'm-aisha': 30, 'm-ben-old': 20 };
    const value = (t: TransactionWithRelations, member: BreakdownMember | null) =>
      t.id === 'train' && member
        ? ((trainShares as Record<string, number>)[keyOf(member)] ?? null)
        : valueOf(t, member);
    const withOldBen = bills.map((bill) =>
      bill.id === 'train' ? { ...bill, paidBy: 'm-ben-old' } : bill,
    );
    const keyOrNull = (memberId: string) =>
      memberId === 'm-ben-old' ? null : keyOfMember(memberId);
    const rows = paidVersusShare(entries, withOldBen, options, keyOrNull, value, () => 'Ben');
    expect(rows.find((row) => row.key === 'payer:m-ben-old')).toEqual({
      key: 'payer:m-ben-old',
      name: 'Ben',
      paid: 80,
      share: 20,
      diff: 60,
    });
    expect(rows.reduce((sum, row) => sum + row.diff, 0)).toBe(0);
  });

  it('is empty without a group bill on the page', () => {
    expect(paidVersusShare([], bills, options, keyOfMember, valueOf)).toEqual([]);
  });
});

describe('dailySpending', () => {
  it('fills the quiet days between the first and last at zero', () => {
    const days = dailySpending(entries, (t) => t.amount);
    expect(days).toEqual([
      { day: '2026-11-03', value: 300 },
      { day: '2026-11-04', value: 0 },
      { day: '2026-11-05', value: 170 },
    ]);
  });

  it('counts one person’s share and skips the entries that are not theirs', () => {
    const days = dailySpending(entries, (t) =>
      valueOf(t, { kind: 'person', id: 'm-ben', name: 'Ben' }),
    );
    expect(days).toEqual([
      { day: '2026-11-03', value: 100 },
      { day: '2026-11-04', value: 0 },
      { day: '2026-11-05', value: 30 },
    ]);
  });

  it('keeps the latest days of a long album', () => {
    const days = dailySpending(
      [entry('a', '2026-01-01', 10), entry('b', '2026-03-01', 20)],
      (t) => t.amount,
    );
    expect(days).toHaveLength(MAX_CHART_DAYS);
    expect(days[days.length - 1]).toEqual({ day: '2026-03-01', value: 20 });
    expect(days.some((day) => day.day === '2026-01-01')).toBe(false);
  });

  it('crosses a month end', () => {
    const days = dailySpending(
      [entry('a', '2026-10-31', 10), entry('b', '2026-11-01', 20)],
      (t) => t.amount,
    );
    expect(days.map((day) => day.day)).toEqual(['2026-10-31', '2026-11-01']);
  });
});

describe('memberDailySpending', () => {
  it('gives each person a line over the same days, zero where they spent nothing', () => {
    const rows = memberSpending(entries, options, valueOf);
    const { days, series } = memberDailySpending(entries, rows, valueOf);
    expect(days).toEqual(['2026-11-03', '2026-11-04', '2026-11-05']);
    expect(series.map((row) => [row.key, row.values])).toEqual([
      ['self', [100, 0, 70]],
      ['m-aisha', [100, 0, 70]],
      ['m-ben', [100, 0, 30]],
    ]);
  });

  it('keeps the latest days of a long album for everyone', () => {
    const long = [entry('a', '2026-01-01', 10), entry('b', '2026-03-01', 20)];
    const values = (t: TransactionWithRelations, member: BreakdownMember | null) =>
      member ? t.amount / 2 : t.amount;
    const { days, series } = memberDailySpending(long, options.slice(0, 2), values);
    expect(days).toHaveLength(MAX_CHART_DAYS);
    expect(days[days.length - 1]).toBe('2026-03-01');
    expect(series[0].values[series[0].values.length - 1]).toBe(10);
  });
});

describe('biggestEntries', () => {
  it('ranks by the value shown and keeps the top ones', () => {
    const top = biggestEntries(entries, (t) => valueOf(t, { kind: 'self' }), 2);
    expect(top.map((row) => [row.entry.id, row.value])).toEqual([
      ['hotel', 100],
      ['train', 40],
    ]);
  });
});
