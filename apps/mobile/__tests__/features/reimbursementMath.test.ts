import {
  bucketReimbursements,
  buildRefundNote,
  claimLeft,
  countPendingReimbursements,
  countsTowardSpending,
  filterSpendingTransactions,
  isReimbursementLinked,
  NO_REIMBURSEMENT,
  owedByCurrency,
  pendingReimbursementTotal,
  refitRefunds,
  refundTitles,
  refundValue,
  shareOutPayment,
  withAmountLeft,
} from '~/features/reimbursements/lib/reimbursementMath';

function expense(overrides: Partial<Row> = {}): Row {
  return {
    id: 'tx',
    type: 'expense',
    date: '2026-08-01T00:00:00.000Z',
    amount: 100,
    currency: 'MYR',
    reportingAmount: 100,
    ...NO_REIMBURSEMENT,
    deletedAt: null,
    ...overrides,
  };
}

interface Row {
  id: string;
  type: string;
  date: string;
  amount: number;
  currency: string;
  reportingAmount: number | null;
  reimbursable: boolean;
  reimbursedAt: string | null;
  reimbursementAccountId: string | null;
  reimbursementTransactionId: string | null;
  reimbursementOfId: string | null;
  deletedAt?: string | null;
}

describe('isReimbursementLinked', () => {
  it('is false for an ordinary transaction', () => {
    expect(isReimbursementLinked(expense())).toBe(false);
  });

  it('is true for a flagged expense', () => {
    expect(isReimbursementLinked(expense({ reimbursable: true }))).toBe(true);
  });

  it('is true for the income row written for a refund', () => {
    expect(isReimbursementLinked(expense({ type: 'income', reimbursementOfId: 'a' }))).toBe(true);
  });
});

describe('countsTowardSpending', () => {
  it('counts everything while the setting is on', () => {
    expect(countsTowardSpending(expense({ reimbursable: true }), true)).toBe(true);
    expect(countsTowardSpending(expense({ reimbursementOfId: 'a' }), true)).toBe(true);
  });

  it('drops both halves of a reimbursement while the setting is off', () => {
    expect(countsTowardSpending(expense({ reimbursable: true }), false)).toBe(false);
    expect(countsTowardSpending(expense({ reimbursementOfId: 'a' }), false)).toBe(false);
  });

  it('leaves unrelated transactions alone either way', () => {
    expect(countsTowardSpending(expense(), true)).toBe(true);
    expect(countsTowardSpending(expense(), false)).toBe(true);
  });

  it('excludes a flagged expense before it has been paid back', () => {
    const pending = expense({ reimbursable: true, reimbursedAt: null });
    expect(countsTowardSpending(pending, false)).toBe(false);
  });
});

describe('filterSpendingTransactions', () => {
  const rows = [
    expense({ id: 'plain' }),
    expense({ id: 'flagged', reimbursable: true }),
    expense({ id: 'refund', type: 'income', reimbursementOfId: 'flagged' }),
  ];

  it('returns the very same array when the setting is on', () => {
    expect(filterSpendingTransactions(rows, true)).toBe(rows);
  });

  it('keeps only unrelated rows when the setting is off', () => {
    expect(filterSpendingTransactions(rows, false).map((row) => row.id)).toEqual(['plain']);
  });

  // The expense and its refund are equal and opposite, so dropping one without
  // the other would leave the period looking like a surplus.
  it('nets to zero either way', () => {
    const net = (setting: boolean) =>
      filterSpendingTransactions(rows, setting).reduce(
        (total, row) => total + (row.type === 'income' ? row.amount : -row.amount),
        0,
      );
    expect(net(true)).toBe(-100);
    expect(net(false)).toBe(-100);
  });
});

describe('bucketReimbursements', () => {
  it('splits pending from settled and ignores unflagged rows', () => {
    const { pending, settled } = bucketReimbursements([
      expense({ id: 'plain' }),
      expense({ id: 'waiting', reimbursable: true }),
      expense({ id: 'done', reimbursable: true, reimbursedAt: '2026-08-05T00:00:00.000Z' }),
    ]);
    expect(pending.map((row) => row.id)).toEqual(['waiting']);
    expect(settled.map((row) => row.id)).toEqual(['done']);
  });

  // A flagged expense can be edited into a transfer, which leaves the column
  // set on a row that is no longer something to claim.
  it('stops offering a flagged row to claim once it is no longer an expense', () => {
    const { pending } = bucketReimbursements([
      expense({ id: 'moved', type: 'transfer', reimbursable: true }),
    ]);
    expect(pending).toEqual([]);
  });

  // A settled row still has a refund entry attached, so it has to stay
  // reachable for undo whatever else was done to it.
  it('keeps a settled row listed even if it is no longer an expense', () => {
    const { settled } = bucketReimbursements([
      expense({
        id: 'moved-settled',
        type: 'transfer',
        reimbursable: true,
        reimbursedAt: '2026-08-05T00:00:00.000Z',
      }),
    ]);
    expect(settled.map((row) => row.id)).toEqual(['moved-settled']);
  });

  it('drops soft-deleted rows from both buckets', () => {
    const { pending, settled } = bucketReimbursements([
      expense({ id: 'gone', reimbursable: true, deletedAt: '2026-08-02T00:00:00.000Z' }),
    ]);
    expect(pending).toEqual([]);
    expect(settled).toEqual([]);
  });

  it('orders pending newest first and settled most-recently-paid first', () => {
    const { pending, settled } = bucketReimbursements([
      expense({ id: 'old', reimbursable: true, date: '2026-07-01T00:00:00.000Z' }),
      expense({ id: 'new', reimbursable: true, date: '2026-08-01T00:00:00.000Z' }),
      expense({ id: 'paid-first', reimbursable: true, reimbursedAt: '2026-08-01T00:00:00.000Z' }),
      expense({ id: 'paid-last', reimbursable: true, reimbursedAt: '2026-08-09T00:00:00.000Z' }),
    ]);
    expect(pending.map((row) => row.id)).toEqual(['new', 'old']);
    expect(settled.map((row) => row.id)).toEqual(['paid-last', 'paid-first']);
  });
});

describe('countPendingReimbursements', () => {
  it('counts only what is still waiting to be claimed', () => {
    expect(
      countPendingReimbursements([
        expense({ id: 'plain' }),
        expense({ id: 'waiting', reimbursable: true }),
        expense({ id: 'also-waiting', reimbursable: true }),
        expense({ id: 'done', reimbursable: true, reimbursedAt: '2026-08-05T00:00:00.000Z' }),
        expense({ id: 'gone', reimbursable: true, deletedAt: '2026-08-02T00:00:00.000Z' }),
        expense({ id: 'moved', type: 'transfer', reimbursable: true }),
      ]),
    ).toBe(2);
  });

  it('is zero when nothing is flagged', () => {
    expect(countPendingReimbursements([expense()])).toBe(0);
  });
});

describe('buildRefundNote', () => {
  it('is the prefix alone when the expense had no note', () => {
    expect(buildRefundNote('Reimbursed', null)).toBe('Reimbursed');
    expect(buildRefundNote('Reimbursed', '   ')).toBe('Reimbursed');
  });

  it('appends the expense note', () => {
    expect(buildRefundNote('Reimbursed', 'Team lunch')).toBe('Reimbursed: Team lunch');
  });

  it('truncates a long note so the row stays readable', () => {
    const note = 'x'.repeat(60);
    const result = buildRefundNote('Reimbursed', note);
    expect(result.startsWith('Reimbursed: ')).toBe(true);
    expect(result.endsWith('..')).toBe(true);
    expect(result.length).toBeLessThan('Reimbursed: '.length + 45);
  });
});

describe('pendingReimbursementTotal', () => {
  const claim = (
    amount: number,
    currency: string,
    reportingAmount: number | null,
    reportingCurrency: string | null,
  ) => ({ amount, currency, reportingAmount, reportingCurrency });

  it('adds the claims up in the reporting currency', () => {
    expect(
      pendingReimbursementTotal(
        [claim(38.4, 'MYR', 38.4, 'MYR'), claim(100, 'SGD', 340, 'MYR')],
        'MYR',
      ),
    ).toBeCloseTo(378.4);
  });

  it("falls back to a claim's own amount when it was entered in that currency", () => {
    expect(pendingReimbursementTotal([claim(20, 'MYR', null, null)], 'MYR')).toBe(20);
  });

  it('shows no total rather than one that leaves a claim out', () => {
    expect(pendingReimbursementTotal([claim(10, 'SGD', 10, 'SGD')], 'MYR')).toBeNull();
  });

  it('is zero with nothing pending', () => {
    expect(pendingReimbursementTotal([], 'MYR')).toBe(0);
  });
});

describe('money paid back in parts', () => {
  const claims = [
    { id: 'new', date: '2026-12-20', left: 400 },
    { id: 'old', date: '2026-12-18', left: 60 },
  ];

  it('counts only parts in the currency of the expense', () => {
    const claim = { amount: 100, currency: 'MYR' };
    expect(claimLeft(claim)).toBe(100);
    expect(
      claimLeft(claim, [
        { amount: 40.1, currency: 'MYR' },
        { amount: 10, currency: 'USD' },
      ]),
    ).toBe(59.9);
  });

  it('pays the oldest claims first', () => {
    expect(shareOutPayment(claims, 300)).toEqual([
      { id: 'old', amount: 60 },
      { id: 'new', amount: 240 },
    ]);
    expect(shareOutPayment(claims, 50)).toEqual([{ id: 'old', amount: 50 }]);
    expect(shareOutPayment(claims, 460)?.map(({ amount }) => amount)).toEqual([60, 400]);
  });

  it('pays the one recorded first when claims share a day', () => {
    // Listed newest first, as the page lists them.
    const sameDay = [
      { id: 'second', date: '2026-08-01', left: 400 },
      { id: 'first', date: '2026-08-01', left: 60 },
    ];
    expect(shareOutPayment(sameDay, 100)).toEqual([
      { id: 'first', amount: 60 },
      { id: 'second', amount: 40 },
    ]);
  });

  it('refuses nothing, and more than is owed', () => {
    expect(shareOutPayment(claims, 0)).toBeNull();
    expect(shareOutPayment(claims, 460.01)).toBeNull();
  });

  it('adds up each currency apart', () => {
    expect(
      owedByCurrency([
        { left: 0.1, currency: 'MYR' },
        { left: 50, currency: 'USD' },
        { left: 0.2, currency: 'MYR' },
      ]),
    ).toEqual([
      { currency: 'MYR', left: 0.3 },
      { currency: 'USD', left: 50 },
    ]);
  });

  it('refits the parts to a changed amount', () => {
    const parts = [
      { id: 'a', amount: 40 },
      { id: 'b', amount: 60 },
    ];
    const amounts = (amount: number, settled: boolean) => {
      const fitted = refitRefunds(amount, parts, settled);
      return [fitted.kept.map((part) => part.amount), fitted.droppedIds, fitted.settled];
    };
    expect(amounts(120, true)).toEqual([[40, 80], [], true]);
    expect(amounts(30, true)).toEqual([[30], ['b'], true]);
    expect(amounts(120, false)).toEqual([[40, 60], [], false]);
    expect(amounts(100, false)).toEqual([[40, 60], [], true]);
  });

  // Two phones that each recorded a part offline never stamp `reimbursedAt`.
  it('lists a claim its parts cover as paid back', () => {
    const part = (id: string, amount: number) =>
      expense({ id, type: 'income', amount, reimbursementOfId: 'claim' });
    const claim = expense({ id: 'claim', reimbursable: true, reimbursementTransactionId: 'b' });
    const covered = [claim, part('a', 60), part('b', 40)];
    expect(bucketReimbursements(covered)).toEqual({ pending: [], settled: [claim] });
    expect(countPendingReimbursements(covered)).toBe(0);
    const open = [claim, part('a', 60)];
    expect(bucketReimbursements(open)).toEqual({ pending: [claim], settled: [] });
    expect(countPendingReimbursements(open)).toBe(1);
  });

  it('leaves what is still owed on a pending claim', () => {
    const claim = { amount: 100, currency: 'USD', reportingAmount: 400 };
    expect(withAmountLeft(claim, undefined)).toBe(claim);
    expect(withAmountLeft(claim, [{ amount: 25, currency: 'USD' }])).toEqual({
      amount: 75,
      currency: 'USD',
      reportingAmount: 300,
    });
  });
});

it('names the claims a card covers from the notes written for them', () => {
  const notes = ['Hotel', 'Hotel', 'Taxi: airport', null].map((note) => ({
    note: buildRefundNote('Reimbursed', note),
  }));
  expect(refundTitles(notes)).toEqual(['Hotel', 'Taxi: airport']);
});

describe('refundValue', () => {
  const claim = { amount: 100, reportingAmount: 450, fxRate: 4.5 };

  it('shares out the value the expense froze', () => {
    expect(refundValue(claim, 40, null)).toBe(180);
    expect(refundValue(claim, 60, [180])).toBe(270);
    expect(refundValue(claim, 100, [])).toBe(450);
    // A cent of rounding goes to the last part.
    expect(refundValue({ ...claim, reportingAmount: 450.01 }, 60, [180])).toBeCloseTo(270.01);
  });

  it('works without a rate, and has no value without either', () => {
    const frozen = { amount: 120, reportingAmount: 240, fxRate: null };
    expect(refundValue(frozen, 40, null)).toBe(80);
    expect(refundValue({ ...frozen, reportingAmount: null }, 40, null)).toBeNull();
  });

  it('does not make up for an earlier part given a value of its own', () => {
    expect(refundValue(claim, 20, [900])).toBe(90);
    // Never less than nothing, however small the part.
    expect(refundValue({ amount: 300, reportingAmount: 300, fxRate: 1 }, 0.01, [300.01])).toBe(
      0.01,
    );
  });
});
