/**
 * @jest-environment ./__tests__/environments/timeZoneEnvironment.js
 */
import { buildReviewSummary } from '~/features/review/lib/reviewMath';
import type { TransactionWithRelations } from '~/types';

declare const setTimeZone: (zone: string | undefined) => void;

// In Chile clocks go forward at midnight on 6 September 2026: that day starts
// at 01:00, and counting on from it used to end a day before the period does.
const spent = (date: string, amount: number) =>
  ({ id: date, type: 'expense', amount, date, categoryId: null }) as TransactionWithRelations;

const review = (zoom: 'month' | 'year', start: string, end: string) =>
  buildReviewSummary({
    period: { zoom, key: zoom, start, end },
    transactions: [spent('2026-09-06', 10), spent('2026-09-30', 20), spent('2026-12-31', 40)],
    categories: [],
    hourlyRate: 0,
  });

beforeAll(() => setTimeZone('America/Santiago'));
afterAll(() => setTimeZone(undefined));

it('runs in a zone whose clocks change at midnight', () => {
  expect(new Date(2026, 8, 6).getHours()).toBe(1);
});

it("counts a year's last day in December", () => {
  const { bars, expense, standouts } = review('year', '2026-01-01', '2026-12-31');
  expect(expense).toBe(70);
  expect(bars).toHaveLength(12);
  expect(bars[11]).toMatchObject({ end: '2026-12-31', value: 40 });
  expect(standouts.totalDayCount).toBe(365);
});

it("counts the last day of the clock change's own month", () => {
  const { bars, standouts } = review('month', '2026-09-01', '2026-09-30');
  expect(bars.at(-1)).toMatchObject({ end: '2026-09-30', value: 20 });
  expect(standouts.totalDayCount).toBe(30);
});
