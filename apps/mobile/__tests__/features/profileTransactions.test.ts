import { profileTransactions } from '~/features/settings/lib/profileTransactions';
import { buildMonthCycle } from '~/utils/financialMonth';
import { timeOfStoredDate } from '~/utils/transactionDate';

it('respects both pinned month edges and checks times across the oldest dragged day', () => {
  const dates = [
    '2026-04-21',
    '2026-04-20T23:59:59.999',
    '2026-04-01',
    '2026-03-18',
    '2026-03-17',
    '2020-01-01T02:00:00.000',
    '2020-01-01T22:30:00.000',
  ];
  expect(
    profileTransactions(
      dates.map((date) => ({ date })),
      buildMonthCycle(25, '{"2026-03":18,"2026-04":21}'),
      new Date(2026, 3, 1),
    ),
  ).toEqual({
    thisMonthCount: 3,
    earliestMs: timeOfStoredDate(dates[5]),
  });
});

it('has no anchor on empty ledgers and skips invalid dates before a usable one', () => {
  const today = new Date(2026, 1, 28);
  expect(profileTransactions([], 31, today)).toEqual({ thisMonthCount: 0, earliestMs: Infinity });
  expect(profileTransactions([{ date: '2026-02-28' }, { date: '' }], 31, today)).toEqual({
    thisMonthCount: 1,
    earliestMs: timeOfStoredDate('2026-02-28'),
  });
});
