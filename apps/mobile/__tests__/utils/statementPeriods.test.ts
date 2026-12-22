import { NO_REIMBURSEMENT } from '~/features/reimbursements/lib/reimbursementMath';
import type { TransactionWithRelations } from '~/types';
import {
  addCalendarDays,
  bucketTransactionsByAccountPeriod,
  clampStatementDate,
  computeCreditCycleSummary,
  creditDeltaForAccountTransaction,
  creditDueColumns,
  formatStatementRangeSublabel,
  getCreditCycleDates,
  isDueDaysAfterStatement,
  latestStatementDate,
  monthCycleRangeLabel,
  nextDueDateAfterStatement,
  nextOccurrenceOfMonthDay,
  statementPeriodAnchor,
  statementPeriodFromAnchor,
  statementPeriodKeyForTransactionDate,
  statementPeriodMonth,
} from '~/utils/statementPeriods';

function makeTx(id: string, date: string): TransactionWithRelations {
  return {
    id,
    type: 'expense',
    amount: 0,
    currency: 'USD',
    dayOrder: null,
    instalmentRuleId: null,
    instalmentNumber: null,
    createdBy: null,
    memberId: null,
    albumGroupId: null,
    albumCategory: null,
    albumCategoryName: null,
    albumCategoryIcon: null,
    latitude: null,
    longitude: null,
    placeName: null,
    placeAddress: null,
    placeId: null,
    placeCategory: null,
    reportingCurrency: 'USD',
    reportingAmount: 0,
    fxRate: 1,
    toAmount: null,
    accountAmount: null,
    details: null,
    receiptUri: null,
    extraReceiptUris: [],
    date,
    accountId: null,
    fromAccountId: null,
    toAccountId: null,
    categoryId: null,
    note: null,
    recurrencePattern: 'none',
    recurrenceInterval: 1,
    recurrenceEndDate: null,
    recurrenceParentId: null,
    sentiment: 'neutral',
    countsAsExpense: false,
    feeOfId: null,
    ...NO_REIMBURSEMENT,
    createdAt: date,
    updatedAt: date,
    deletedAt: null,
  };
}

describe('clampStatementDate', () => {
  it('clamps days past the end of the month', () => {
    // February 2026 has 28 days
    const result = clampStatementDate(2026, 1, 31);
    expect(result.getMonth()).toBe(1);
    expect(result.getDate()).toBe(28);
  });

  it('clamps days below 1 to 1', () => {
    expect(clampStatementDate(2026, 4, 0).getDate()).toBe(1);
    expect(clampStatementDate(2026, 4, -5).getDate()).toBe(1);
  });

  it('passes through valid days', () => {
    expect(clampStatementDate(2026, 4, 15).getDate()).toBe(15);
  });
});

describe('latestStatementDate', () => {
  it('uses this-month statement day when it has already passed', () => {
    const now = new Date(2026, 4, 20); // May 20
    const cycleStart = latestStatementDate(15, now);
    expect(cycleStart.getMonth()).toBe(4);
    expect(cycleStart.getDate()).toBe(15);
  });

  it('falls back to last-month statement day when this month has not happened yet', () => {
    const now = new Date(2026, 4, 5); // May 5
    const cycleStart = latestStatementDate(15, now);
    expect(cycleStart.getMonth()).toBe(3); // April
    expect(cycleStart.getDate()).toBe(15);
  });
});

describe('statementPeriodFromAnchor', () => {
  it('runs from the day after one statement to the day of the next', () => {
    expect(statementPeriodFromAnchor(new Date(2026, 4, 15), 15, 0)).toEqual({
      start: new Date(2026, 4, 16),
      end: new Date(2026, 5, 15),
      key: '2026-06',
    });
  });

  it('leaves no gap and no overlap at the end of short months', () => {
    // Statement day 31: Jan 31, Feb 28, Mar 31.
    const anchor = new Date(2026, 0, 31);
    expect(statementPeriodFromAnchor(anchor, 31, 0)).toEqual({
      start: new Date(2026, 1, 1),
      end: new Date(2026, 1, 28),
      key: '2026-02',
    });
    expect(statementPeriodFromAnchor(anchor, 31, 1)).toEqual({
      start: new Date(2026, 2, 1),
      end: new Date(2026, 2, 31),
      key: '2026-03',
    });
  });

  it('is picked by the month it starts in', () => {
    const picked = (day: number, now: Date) =>
      statementPeriodMonth(statementPeriodAnchor(day, now), day);
    // Dec 20 to Jan 19, and Mar 1 to Mar 31.
    expect(picked(19, new Date(2026, 11, 22))).toEqual({ year: 2026, monthIndex: 11 });
    expect(picked(31, new Date(2026, 2, 15))).toEqual({ year: 2026, monthIndex: 2 });
    expect(picked(31, new Date(2027, 0, 5))).toEqual({ year: 2027, monthIndex: 0 });
  });

  it.each([1, 19, 27, 28, 29, 30, 31])('gives each period of day %i a month of its own', (day) => {
    let anchor = statementPeriodAnchor(day, new Date(2026, 0, 15));
    const first = statementPeriodMonth(anchor, day);
    for (let offset = 0; offset < 30; offset += 1) {
      const { start, end } = statementPeriodFromAnchor(anchor, day, 0);
      const { year, monthIndex } = statementPeriodMonth(anchor, day);
      expect(year * 12 + monthIndex).toBe(first.year * 12 + first.monthIndex + offset);
      // One it has days in.
      expect([start.getMonth(), end.getMonth()]).toContain(monthIndex);
      anchor = end;
    }
  });

  it('opens March for a period of March after a short February', () => {
    const now = new Date(2026, 2, 18);
    for (const day of [28, 29, 30, 31])
      expect(statementPeriodMonth(statementPeriodAnchor(day, now), day)).toEqual({
        year: 2026,
        monthIndex: 2,
      });
  });

  it('shows the period today is in, which on a statement day closes today', () => {
    const shown = (now: Date) => {
      const { start, end } = statementPeriodFromAnchor(statementPeriodAnchor(19, now), 19, 0);
      return formatStatementRangeSublabel(start, end, 'en');
    };
    expect(shown(new Date(2026, 11, 19, 15))).toBe('Nov 20 – Dec 19');
    expect(shown(new Date(2026, 11, 20))).toBe('Dec 20 – Jan 19');
    expect(shown(new Date(2026, 11, 22, 9))).toBe('Dec 20 – Jan 19');
  });

  it('respects positive offsets', () => {
    const period = statementPeriodFromAnchor(new Date(2026, 4, 15), 15, 2);
    expect(period.start.getMonth()).toBe(6);
    expect(period.end.getMonth()).toBe(7);
  });
});

describe('statementPeriodKeyForTransactionDate', () => {
  it('places dates after the statement day in the upcoming cycle', () => {
    // tx on May 20, statement day 15 → cycle May 16 to Jun 15 → key '2026-06'
    expect(statementPeriodKeyForTransactionDate('2026-05-20T00:00:00.000Z', 15)).toBe('2026-06');
  });

  it('places dates before the statement day in the previous cycle', () => {
    // tx on May 10, statement day 15 → cycle Apr 16 to May 15 → key '2026-05'
    expect(statementPeriodKeyForTransactionDate('2026-05-10T00:00:00.000Z', 15)).toBe('2026-05');
  });

  it('places the statement day itself on that statement, at any time of the day', () => {
    expect(statementPeriodKeyForTransactionDate('2026-12-19', 19)).toBe('2026-12');
    expect(statementPeriodKeyForTransactionDate('2026-12-19T23:59', 19)).toBe('2026-12');
    expect(statementPeriodKeyForTransactionDate('2026-12-20', 19)).toBe('2027-01');
    expect(statementPeriodKeyForTransactionDate('2026-02-28', 31)).toBe('2026-02');
    expect(statementPeriodKeyForTransactionDate('2026-03-01', 31)).toBe('2026-03');
  });

  it('falls back to month key for invalid dates', () => {
    // monthKeyFromIsoLocal slices the first 7 characters when parsing fails
    expect(statementPeriodKeyForTransactionDate('not-a-date', 15)).toBe('not-a-d');
  });
});

describe('bucketTransactionsByAccountPeriod', () => {
  it('uses month keys when statementDay is null', () => {
    const txs = [makeTx('a', '2026-05-13T00:00:00.000Z'), makeTx('b', '2026-06-01T00:00:00.000Z')];
    const map = bucketTransactionsByAccountPeriod(txs, null);
    expect(Array.from(map.keys()).sort()).toEqual(['2026-05', '2026-06']);
  });

  it('uses statement period keys when statementDay is provided', () => {
    const txs = [
      makeTx('a', '2026-05-10T00:00:00.000Z'), // before day-15 cycle → 2026-05
      makeTx('b', '2026-05-20T00:00:00.000Z'), // after day-15 cycle → 2026-06
    ];
    const map = bucketTransactionsByAccountPeriod(txs, 15);
    expect(map.get('2026-05')?.map((t) => t.id)).toEqual(['a']);
    expect(map.get('2026-06')?.map((t) => t.id)).toEqual(['b']);
  });
});

describe('nextOccurrenceOfMonthDay', () => {
  it('stays in the same month when the day is still ahead', () => {
    const result = nextOccurrenceOfMonthDay(15, new Date(2026, 4, 5)); // May 5
    expect(result.getMonth()).toBe(4);
    expect(result.getDate()).toBe(15);
  });

  it('rolls to the next month when the day has passed', () => {
    const result = nextOccurrenceOfMonthDay(15, new Date(2026, 4, 20)); // May 20
    expect(result.getMonth()).toBe(5);
    expect(result.getDate()).toBe(15);
  });

  it('rolls to the next month when the day is today', () => {
    const result = nextOccurrenceOfMonthDay(15, new Date(2026, 4, 15)); // May 15
    expect(result.getMonth()).toBe(5);
    expect(result.getDate()).toBe(15);
  });

  it('clamps to the end of short months', () => {
    const result = nextOccurrenceOfMonthDay(31, new Date(2026, 0, 31)); // Jan 31
    expect(result.getMonth()).toBe(1); // February
    expect(result.getDate()).toBe(28);
  });
});

describe('getCreditCycleDates', () => {
  it('surfaces the last issued statement and its due date when unpaid', () => {
    const { statementDate, dueDate } = getCreditCycleDates(25, 1, new Date(2026, 6, 28), true);
    expect(statementDate?.getMonth()).toBe(6); // Jul 25
    expect(statementDate?.getDate()).toBe(25);
    expect(dueDate?.getMonth()).toBe(7); // Aug 1
    expect(dueDate?.getDate()).toBe(1);
  });

  it('uses the previous month statement when this month has not cut yet', () => {
    const { statementDate, dueDate } = getCreditCycleDates(25, 1, new Date(2026, 6, 20), true);
    expect(statementDate?.getMonth()).toBe(5); // Jun 25
    expect(statementDate?.getDate()).toBe(25);
    expect(dueDate?.getMonth()).toBe(6); // Jul 1
    expect(dueDate?.getDate()).toBe(1);
  });

  it('surfaces the upcoming statement and its due date when paid up', () => {
    const { statementDate, dueDate } = getCreditCycleDates(25, 1, new Date(2026, 6, 20), false);
    expect(statementDate?.getMonth()).toBe(6); // Jul 25
    expect(statementDate?.getDate()).toBe(25);
    expect(dueDate?.getMonth()).toBe(7); // Aug 1
    expect(dueDate?.getDate()).toBe(1);
  });

  it('advances a full cycle when paid up and past this month statement day', () => {
    const { statementDate, dueDate } = getCreditCycleDates(25, 1, new Date(2026, 6, 28), false);
    expect(statementDate?.getMonth()).toBe(7); // Aug 25
    expect(statementDate?.getDate()).toBe(25);
    expect(dueDate?.getMonth()).toBe(8); // Sep 1
    expect(dueDate?.getDate()).toBe(1);
  });

  it('returns only the next due date when no statement day is set', () => {
    const { statementDate, dueDate } = getCreditCycleDates(null, 10, new Date(2026, 6, 20), false);
    expect(statementDate).toBeNull();
    expect(dueDate?.getMonth()).toBe(7); // Aug 10
    expect(dueDate?.getDate()).toBe(10);
  });

  it('returns only the statement date when no due day is set', () => {
    const { statementDate, dueDate } = getCreditCycleDates(25, null, new Date(2026, 6, 20), false);
    expect(statementDate?.getDate()).toBe(25);
    expect(dueDate).toBeNull();
  });

  it('returns nothing when neither day is set', () => {
    expect(getCreditCycleDates(null, null, new Date(2026, 6, 20), false)).toEqual({
      statementDate: null,
      dueDate: null,
    });
  });
});

describe('getCreditCycleDates with a due date some days after the statement', () => {
  it('counts the days from the upcoming statement when paid up', () => {
    // Statement Jul 25 + 20 days = Aug 14, whatever the fixed due day says.
    const { statementDate, dueDate } = getCreditCycleDates(25, 1, new Date(2026, 6, 20), false, 20);
    expect(statementDate).toEqual(new Date(2026, 6, 25));
    expect(dueDate).toEqual(new Date(2026, 7, 14));
  });

  it('counts the days from the unpaid statement', () => {
    const { statementDate, dueDate } = getCreditCycleDates(25, 1, new Date(2026, 6, 28), true, 20);
    expect(statementDate).toEqual(new Date(2026, 6, 25));
    expect(dueDate).toEqual(new Date(2026, 7, 14));
  });

  it('follows the length of the month the statement falls in', () => {
    // Jan 25 + 20 = Feb 14; Feb 25 + 20 = Mar 17 (2026 is not a leap year),
    // where a fixed due day would land on the same date every month.
    expect(getCreditCycleDates(25, null, new Date(2026, 0, 26), true, 20).dueDate).toEqual(
      new Date(2026, 1, 14),
    );
    expect(getCreditCycleDates(25, null, new Date(2026, 1, 26), true, 20).dueDate).toEqual(
      new Date(2026, 2, 17),
    );
  });

  it('counts from a statement day clamped to a short month', () => {
    // Statement day 31 cuts on Feb 28; 20 days later is Mar 20.
    expect(getCreditCycleDates(31, null, new Date(2026, 2, 5), true, 20).dueDate).toEqual(
      new Date(2026, 2, 20),
    );
  });

  it('shows the earlier statement while a long grace period leaves its bill owed and ahead', () => {
    // Statement day 25, 45 days: on Nov 9 the Sep 25 bill is due today, before
    // the Oct 25 one (Dec 9).
    expect(getCreditCycleDates(25, null, new Date(2026, 10, 9), true, 45, true)).toEqual({
      statementDate: new Date(2026, 8, 25),
      dueDate: new Date(2026, 10, 9),
    });
    // Sep's bill already paid: only the Oct one is owed.
    expect(getCreditCycleDates(25, null, new Date(2026, 10, 9), true, 45, false)).toEqual({
      statementDate: new Date(2026, 9, 25),
      dueDate: new Date(2026, 11, 9),
    });
    // A day later, still unpaid, the Sep bill is late: it stays on the card.
    expect(getCreditCycleDates(25, null, new Date(2026, 10, 10), true, 45, true)).toEqual({
      statementDate: new Date(2026, 8, 25),
      dueDate: new Date(2026, 10, 9),
    });
    // A grace period inside one cycle never shows the earlier statement: the
    // latest one carries what is still owed.
    expect(getCreditCycleDates(25, null, new Date(2026, 10, 9), true, 20, true)).toEqual({
      statementDate: new Date(2026, 9, 25),
      dueDate: new Date(2026, 10, 14),
    });
  });

  it('falls back to the fixed due day when there is no statement day', () => {
    const { statementDate, dueDate } = getCreditCycleDates(
      null,
      10,
      new Date(2026, 6, 20),
      false,
      20,
    );
    expect(statementDate).toBeNull();
    expect(dueDate).toEqual(new Date(2026, 7, 10));
  });
});

describe('creditDueColumns', () => {
  it('keeps a fixed due day as it is', () => {
    expect(creditDueColumns(25, 1, null, new Date(2026, 6, 20))).toEqual({
      creditDueDay: 1,
      creditDueDaysAfterStatement: null,
    });
  });

  it('saves the day of the month the rule lands on for older readers', () => {
    // Latest statement Jun 25 (Jul 25 has not cut yet) + 20 days = Jul 15.
    expect(creditDueColumns(25, 1, 20, new Date(2026, 6, 20))).toEqual({
      creditDueDay: 15,
      creditDueDaysAfterStatement: 20,
    });
    // Once Jul 25 has cut: Jul 25 + 20 days = Aug 14.
    expect(creditDueColumns(25, 1, 20, new Date(2026, 6, 26))).toEqual({
      creditDueDay: 14,
      creditDueDaysAfterStatement: 20,
    });
  });

  it('saves the next statement day when the grace period reaches past it', () => {
    // Statement day 25, 45 days, on Nov 9: latest statement Oct 25, due Dec 9.
    // An older reader places day 9 on Nov 9, a month early; day 25 reads as
    // Nov 25, the latest date it can show.
    expect(creditDueColumns(25, 15, 45, new Date(2026, 10, 9))).toEqual({
      creditDueDay: 25,
      creditDueDaysAfterStatement: 45,
    });
    // Statement day 31 clamps to Nov 30 as the next statement.
    expect(creditDueColumns(31, 15, 40, new Date(2026, 10, 9)).creditDueDay).toBe(30);
  });

  it('drops the rule and keeps the fixed day when there is no statement day', () => {
    // Nothing to count from: a Web Dashboard page that clears the statement
    // day leaves a card due on its fixed day, not a rule that cannot work.
    expect(creditDueColumns(null, 3, 20, new Date(2026, 6, 20))).toEqual({
      creditDueDay: 3,
      creditDueDaysAfterStatement: null,
    });
  });
});

describe('nextDueDateAfterStatement', () => {
  it("is the latest statement's due date while it has not passed", () => {
    // Statement Nov 25 + 20 days = Dec 15.
    expect(nextDueDateAfterStatement(25, 20, new Date(2026, 11, 1))).toEqual(
      new Date(2026, 11, 15),
    );
  });

  it('includes a bill due today', () => {
    expect(nextDueDateAfterStatement(25, 20, new Date(2026, 11, 15, 18, 30))).toEqual(
      new Date(2026, 11, 15),
    );
  });

  it("is the earlier statement's due date while that bill is owed and ahead", () => {
    // Statement day 25, 45 days, on Nov 9: Sep 25 + 45 = Nov 9 comes before
    // Oct 25 + 45 = Dec 9.
    expect(nextDueDateAfterStatement(25, 45, new Date(2026, 10, 9, 12), true)).toEqual(
      new Date(2026, 10, 9),
    );
    // Nothing owed on it (paid, or a card opened since): the Oct bill.
    expect(nextDueDateAfterStatement(25, 45, new Date(2026, 10, 9, 12))).toEqual(
      new Date(2026, 11, 9),
    );
    expect(nextDueDateAfterStatement(25, 45, new Date(2026, 10, 10), true)).toEqual(
      new Date(2026, 11, 9),
    );
  });

  it("moves to the next statement once the latest bill's date has passed", () => {
    // Dec 25 + 20 days = Jan 14.
    expect(nextDueDateAfterStatement(25, 20, new Date(2026, 11, 16))).toEqual(
      new Date(2027, 0, 14),
    );
  });
});

describe('isDueDaysAfterStatement', () => {
  it('takes whole days from 1 to 45', () => {
    expect(isDueDaysAfterStatement(1)).toBe(true);
    expect(isDueDaysAfterStatement(20)).toBe(true);
    expect(isDueDaysAfterStatement(45)).toBe(true);
    expect(isDueDaysAfterStatement(0)).toBe(false);
    expect(isDueDaysAfterStatement(46)).toBe(false);
    expect(isDueDaysAfterStatement(2.5)).toBe(false);
    expect(isDueDaysAfterStatement('20')).toBe(false);
    expect(isDueDaysAfterStatement(null)).toBe(false);
  });
});

describe('addCalendarDays', () => {
  it('moves across month and year ends at local midnight', () => {
    expect(addCalendarDays(new Date(2026, 11, 25), 20)).toEqual(new Date(2027, 0, 14));
    expect(addCalendarDays(new Date(2026, 2, 1), 30)).toEqual(new Date(2026, 2, 31));
  });
});

describe('formatStatementRangeSublabel', () => {
  it('joins formatted start/end dates with an en-dash', () => {
    const label = formatStatementRangeSublabel(new Date(2026, 4, 1), new Date(2026, 4, 31), 'en');
    expect(label).toMatch(/.+–.+/);
    expect(label.toLowerCase()).toContain('may');
  });
});

const CARD_ID = 'card-1';

function makeCardTx(
  overrides: Partial<TransactionWithRelations> & { date: string },
): TransactionWithRelations {
  return {
    ...makeTx(`tx-${overrides.date}-${overrides.type ?? 'expense'}`, overrides.date),
    ...overrides,
  };
}

describe('creditDeltaForAccountTransaction', () => {
  it('adds spend and subtracts refunds on the card', () => {
    const spend = makeCardTx({
      date: '2026-05-20T00:00:00.000Z',
      type: 'expense',
      amount: 30,
      accountId: CARD_ID,
    });
    const refund = makeCardTx({
      date: '2026-05-21T00:00:00.000Z',
      type: 'income',
      amount: 12,
      accountId: CARD_ID,
    });
    expect(creditDeltaForAccountTransaction(spend, CARD_ID)).toBe(30);
    expect(creditDeltaForAccountTransaction(refund, CARD_ID)).toBe(-12);
  });

  it('counts a foreign-currency charge at its card-currency value', () => {
    // MYR 100 spent on an SGD card, frozen at S$29.
    const tx = makeCardTx({
      date: '2026-05-20T00:00:00.000Z',
      type: 'expense',
      amount: 100,
      currency: 'MYR',
      accountAmount: 29,
      accountId: CARD_ID,
    });
    expect(creditDeltaForAccountTransaction(tx, CARD_ID)).toBe(29);
  });

  it('credits a cross-currency payment with the amount the card received', () => {
    // RM126.72 paid from an MYR account settles S$38.36 on the card.
    const payment = makeCardTx({
      date: '2026-05-22T00:00:00.000Z',
      type: 'transfer',
      amount: 126.72,
      currency: 'MYR',
      toAmount: 38.36,
      fromAccountId: 'bank-1',
      toAccountId: CARD_ID,
    });
    expect(creditDeltaForAccountTransaction(payment, CARD_ID)).toBe(-38.36);
  });

  it('sends a transfer out of the card at its own (from) amount', () => {
    const tx = makeCardTx({
      date: '2026-05-22T00:00:00.000Z',
      type: 'transfer',
      amount: 40,
      toAmount: 130,
      fromAccountId: CARD_ID,
      toAccountId: 'bank-1',
    });
    expect(creditDeltaForAccountTransaction(tx, CARD_ID)).toBe(40);
  });

  it('treats a legacy account-only transfer as a balance adjustment', () => {
    const tx = makeCardTx({
      date: '2026-05-22T00:00:00.000Z',
      type: 'transfer',
      amount: 15,
      accountId: CARD_ID,
    });
    expect(creditDeltaForAccountTransaction(tx, CARD_ID)).toBe(15);
  });

  it('ignores transactions on other accounts', () => {
    const tx = makeCardTx({
      date: '2026-05-20T00:00:00.000Z',
      type: 'expense',
      amount: 30,
      accountId: 'other',
    });
    expect(creditDeltaForAccountTransaction(tx, CARD_ID)).toBe(0);
  });
});

describe('monthCycleRangeLabel', () => {
  it('is null when months are calendar months', () => {
    expect(monthCycleRangeLabel('2026-11', 1, 'en')).toBeNull();
    expect(monthCycleRangeLabel('2028-02', { defaultDay: 1, overrides: {} }, 'en')).toBeNull();
  });

  it('gives the days a payday month covers', () => {
    expect(monthCycleRangeLabel('2026-11', 25, 'en')).toBe('Nov 25 – Dec 24');
    expect(monthCycleRangeLabel('2026-12', 27, 'en')).toBe('Dec 27 – Jan 26');
  });

  it('shows on a calendar-start month cut short by the next one', () => {
    const cycle = { defaultDay: 1, overrides: { '2026-12': 5 } };
    expect(monthCycleRangeLabel('2026-10', cycle, 'en')).toBeNull();
    expect(monthCycleRangeLabel('2026-11', cycle, 'en')).toBe('Nov 1 – Dec 4');
    expect(monthCycleRangeLabel('2026-12', cycle, 'en')).toBe('Dec 5 – Dec 31');
  });

  it('is null for a malformed key', () => {
    expect(monthCycleRangeLabel('nope', 25, 'en')).toBeNull();
  });
});

describe('computeCreditCycleSummary', () => {
  const account = { id: CARD_ID, creditStatementDay: 14 };
  const now = new Date(2026, 4, 20); // May 20, the last statement was on May 14

  it('reports the whole balance as outstanding when no statement day is set', () => {
    expect(
      computeCreditCycleSummary({ id: CARD_ID, creditStatementDay: null }, [], 250, now),
    ).toEqual({
      outstanding: 250,
      payable: 0,
      earlierPayable: 0,
    });
  });

  it('splits the balance into billed payable and current-cycle outstanding', () => {
    const txns = [
      makeCardTx({
        date: new Date(2026, 4, 10).toISOString(),
        type: 'expense',
        amount: 80,
        accountId: CARD_ID,
      }),
      makeCardTx({
        date: new Date(2026, 4, 16).toISOString(),
        type: 'expense',
        amount: 30,
        accountId: CARD_ID,
      }),
    ];
    expect(computeCreditCycleSummary(account, txns, 110, now)).toEqual({
      outstanding: 30,
      payable: 80,
      earlierPayable: 0,
    });
  });

  it('bills what was spent on the statement day itself', () => {
    const spent = (day: number, amount: number) =>
      makeCardTx({ date: `2026-05-${day}T18:00`, amount, accountId: CARD_ID });
    expect(
      computeCreditCycleSummary(account, [spent(14, 80), spent(15, 30)], 110, now),
    ).toMatchObject({ payable: 80, outstanding: 30 });
  });

  it('bills an instant an older version stored on its day here, as its period does', () => {
    // Half past midnight on May 15, the day after the statement.
    const date = new Date(2026, 4, 15, 0, 30).toISOString();
    const late = makeCardTx({ date, amount: 30, accountId: CARD_ID });
    expect(computeCreditCycleSummary(account, [late], 30, now)).toMatchObject({
      outstanding: 30,
      payable: 0,
    });
    expect([...bucketTransactionsByAccountPeriod([late], 14).keys()]).toEqual(['2026-06']);
  });

  describe("a friend's payback into another account", () => {
    // RM90 charged on May 9; Aisha paid RM30 of it into the bank on May 16.
    const bill = makeCardTx({
      id: 'dinner',
      date: '2026-05-09',
      amount: 60,
      accountId: CARD_ID,
      splits: [
        { paidAt: '2026-05-16', paidTransactionId: 'payback' },
      ] as TransactionWithRelations['splits'],
    });
    const payback = makeCardTx({
      id: 'payback',
      date: '2026-05-16',
      type: 'transfer',
      amount: 30,
      fromAccountId: CARD_ID,
      toAccountId: 'bank-1',
    });

    it('stays on the statement that billed the whole purchase', () => {
      expect(computeCreditCycleSummary(account, [bill, payback], 90, now)).toEqual({
        outstanding: 0,
        payable: 90,
        earlierPayable: 0,
      });
      const periods = bucketTransactionsByAccountPeriod([bill, payback], 14);
      expect([...periods.keys()]).toEqual(['2026-05']);
    });

    it('does not follow a share that is unpaid again', () => {
      const unpaid = {
        ...bill,
        splits: [{ paidAt: null, paidTransactionId: 'payback' }],
      } as TransactionWithRelations;
      expect(computeCreditCycleSummary(account, [unpaid, payback], 90, now)).toMatchObject({
        outstanding: 30,
        payable: 60,
      });
    });

    it('leaves any other transfer out of the card on its own day', () => {
      const other = { ...payback, id: 'cash-advance' };
      expect(computeCreditCycleSummary(account, [bill, other], 90, now)).toMatchObject({
        outstanding: 30,
        payable: 60,
      });
    });
  });

  it('values a foreign-currency charge in the card currency', () => {
    // Without the account-currency value this would report the MYR 100 face
    // value as outstanding and wipe out the payable.
    const txns = [
      makeCardTx({
        date: new Date(2026, 4, 16).toISOString(),
        type: 'expense',
        amount: 100,
        currency: 'MYR',
        accountAmount: 29,
        accountId: CARD_ID,
      }),
    ];
    expect(computeCreditCycleSummary(account, txns, 67.36, now)).toEqual({
      outstanding: 29,
      payable: 38.36,
      // No charge in the latest statement's cycle explains it, so it is older.
      earlierPayable: 38.36,
    });
  });

  it('settles the statement payable first when a payment lands mid-cycle', () => {
    const txns = [
      makeCardTx({
        date: new Date(2026, 4, 16).toISOString(),
        type: 'expense',
        amount: 30,
        accountId: CARD_ID,
      }),
      makeCardTx({
        date: new Date(2026, 4, 18).toISOString(),
        type: 'transfer',
        amount: 126.72,
        currency: 'MYR',
        toAmount: 38.36,
        fromAccountId: 'bank-1',
        toAccountId: CARD_ID,
      }),
    ];
    // Balance 30 left after the payment cleared the 38.36 statement.
    expect(computeCreditCycleSummary(account, txns, 30, now)).toEqual({
      outstanding: 30,
      payable: 0,
      earlierPayable: 0,
    });
  });

  describe('a refund or cashback logged on the card', () => {
    const charge = (day: number, amount: number) =>
      makeCardTx({
        date: new Date(2026, 4, day).toISOString(),
        type: 'expense',
        amount,
        accountId: CARD_ID,
      });
    const refund = (day: number, amount: number) =>
      makeCardTx({
        date: new Date(2026, 4, day).toISOString(),
        type: 'income',
        amount,
        accountId: CARD_ID,
      });

    it('comes off the billed statement first, as a payment does', () => {
      const txns = [charge(5, 1000), charge(16, 200), refund(18, 50)];
      expect(computeCreditCycleSummary(account, txns, 1150, now)).toEqual({
        outstanding: 200,
        payable: 950,
        earlierPayable: 0,
      });
    });

    it('comes off new spending once the statement is paid', () => {
      const txns = [charge(16, 200), refund(18, 50)];
      expect(computeCreditCycleSummary(account, txns, 150, now)).toEqual({
        outstanding: 150,
        payable: 0,
        earlierPayable: 0,
      });
    });

    it('spills over to new spending when larger than the statement', () => {
      const txns = [charge(5, 100), charge(16, 200), refund(18, 150)];
      expect(computeCreditCycleSummary(account, txns, 150, now)).toEqual({
        outstanding: 150,
        payable: 0,
        earlierPayable: 0,
      });
    });

    it('settles an earlier unpaid statement first when credited before the latest one', () => {
      // RM100 from the Apr 14 statement is still owed when RM80 is billed on May 14.
      const april = makeCardTx({
        date: new Date(2026, 3, 10).toISOString(),
        type: 'expense',
        amount: 100,
        accountId: CARD_ID,
      });
      const txns = [april, charge(5, 80), refund(10, 20)];
      expect(computeCreditCycleSummary(account, txns, 160, now)).toEqual({
        outstanding: 0,
        payable: 160,
        earlierPayable: 80,
      });
    });
  });

  it('carries an overpaid card as negative outstanding, with nothing payable', () => {
    expect(computeCreditCycleSummary(account, [], -20, now)).toEqual({
      outstanding: -20,
      payable: 0,
      earlierPayable: 0,
    });
    expect(
      computeCreditCycleSummary({ id: CARD_ID, creditStatementDay: null }, [], -20, now),
    ).toEqual({ outstanding: -20, payable: 0, earlierPayable: 0 });
  });

  it('shows the real balance when a payment beats both the bill and new spending', () => {
    const txns = [
      // Billed on the May 14 statement.
      makeCardTx({
        date: new Date(2026, 4, 10).toISOString(),
        type: 'expense',
        amount: 80,
        accountId: CARD_ID,
      }),
      makeCardTx({
        date: new Date(2026, 4, 16).toISOString(),
        type: 'expense',
        amount: 30,
        accountId: CARD_ID,
      }),
      // Paid 150 against 110 owed.
      makeCardTx({
        date: new Date(2026, 4, 18).toISOString(),
        type: 'transfer',
        amount: 150,
        fromAccountId: 'bank-1',
        toAccountId: CARD_ID,
      }),
    ];
    const summary = computeCreditCycleSummary(account, txns, -40, now);
    expect(summary).toEqual({ outstanding: -40, payable: 0, earlierPayable: 0 });
    expect(summary.payable + summary.outstanding).toBe(-40);
  });

  it('tells what is still owed on a statement before the latest one', () => {
    const txns = [
      // Billed on the Apr 14 statement.
      makeCardTx({
        date: new Date(2026, 3, 10).toISOString(),
        type: 'expense',
        amount: 50,
        accountId: CARD_ID,
      }),
      // Billed on the May 14 statement.
      makeCardTx({
        date: new Date(2026, 4, 10).toISOString(),
        type: 'expense',
        amount: 80,
        accountId: CARD_ID,
      }),
    ];
    expect(computeCreditCycleSummary(account, txns, 130, now)).toEqual({
      outstanding: 0,
      payable: 130,
      earlierPayable: 50,
    });
    // A payment of 60 settled the Apr bill first: only the May one is owed.
    expect(computeCreditCycleSummary(account, txns, 70, now).earlierPayable).toBe(0);
  });
});
