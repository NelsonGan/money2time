import { buildRecurringMonth } from '~/features/settings/lib/recurringMonth';
import { groupSettleUpItemsByDate } from '~/features/transactions/lib/settleUpDateGroups';
import type { RecurringTransactionRule } from '~/types';
import { projectRecurringOccurrences, recurringExpenseDueBetween } from '~/utils/recurringRules';
import { compareText } from '~/utils/transactionSorting';

const pad = (value: number) => String(value).padStart(2, '0');

const rules = Array.from({ length: 30 }, (_, index) => ({
  id: `r${index}`,
  isActive: true,
  // Every shape a run date is stored in: a day, a local time and a UTC one.
  nextRunDate: `2026-01-${pad(2 + (index % 26))}${['', 'T09:30:00.000', 'T04:00:00.000Z'][index % 3]}`,
  recurrencePattern: index < 3 ? 'daily' : index % 4 === 0 ? 'weekly' : 'monthly',
  recurrenceInterval: 1,
  endDate: null,
  type: 'expense',
  amount: 10 + index / 7,
  currency: 'MYR',
  anchorDay: null,
})) as unknown as RecurringTransactionRule[];

describe('sorting stored dates', () => {
  it('compares them as localeCompare does', () => {
    const dates = Array.from({ length: 400 }, (_, index) => {
      const day = `20${pad(20 + (index % 8))}-${pad(1 + ((index * 5) % 12))}-${pad(1 + ((index * 11) % 28))}`;
      const time = `T${pad(index % 24)}:${pad((index * 7) % 60)}:${pad((index * 13) % 60)}`;
      return day + ['', `${time}.120`, `${time}.120Z`, `${time}Z`][index % 4];
    });
    for (const a of dates) {
      for (const b of dates) expect(compareText(a, b)).toBe(Math.sign(a.localeCompare(b)));
    }
  });

  // On Android each `localeCompare` builds a collator (see `compareText`), so a
  // year of daily rules spent a quarter of a second in this sort alone.
  it('never uses localeCompare for the Recurring page or Settle Up days', () => {
    const slow = jest.spyOn(String.prototype, 'localeCompare');
    try {
      const runs = projectRecurringOccurrences(rules, { fromDayKey: '2026-01-02', days: 364 });
      expect(runs.length).toBeGreaterThan(1000);
      expect(runs.map((run) => run.dayKey)).toEqual(runs.map((run) => run.dayKey).sort());
      recurringExpenseDueBetween(rules, '2026-01-02', '2026-12-31', (amount) => amount);
      const month = buildRecurringMonth({
        monthKey: '2026-03',
        monthCycle: 1,
        weekStartsOn: 1,
        todayKey: '2026-01-02',
        rules,
        runs: [],
        convertToReporting: (amount) => amount,
      });
      const days = month.charges.map((charge) => charge.dayKey);
      expect(days.length).toBeGreaterThan(90);
      expect(days).toEqual([...days].sort());
      const groups = groupSettleUpItemsByDate(['2026-01-05', '2026-03-01', '2025-12-31'], (d) => d);
      expect(groups.map((group) => group.dayKey)).toEqual([
        '2026-03-01',
        '2026-01-05',
        '2025-12-31',
      ]);
      expect(slow).not.toHaveBeenCalled();
    } finally {
      slow.mockRestore();
    }
  });
});
