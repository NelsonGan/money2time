import {
  accountAmountAfterMove,
  buildBulkUpdateInputs,
  type BulkEditTarget,
  canBulkChangeAccount,
} from '~/features/transactions/lib/bulkEdit';

const target = (overrides: Partial<BulkEditTarget> = {}): BulkEditTarget => ({
  type: 'expense',
  feeOfId: null,
  albumGroupId: null,
  reimbursementOfId: null,
  ...overrides,
});

describe('canBulkChangeAccount', () => {
  it('allows income and expenses', () => {
    expect(canBulkChangeAccount(target())).toBe(true);
    expect(canBulkChangeAccount(target({ type: 'income' }))).toBe(true);
  });

  it('leaves transfers, adjustments, fees, shared album bills and refunds alone', () => {
    expect(canBulkChangeAccount(target({ type: 'transfer' }))).toBe(false);
    expect(canBulkChangeAccount(target({ type: 'balance_adjustment' }))).toBe(false);
    expect(canBulkChangeAccount(target({ feeOfId: 'transfer-1' }))).toBe(false);
    expect(canBulkChangeAccount(target({ albumGroupId: 'group-1' }))).toBe(false);
    expect(canBulkChangeAccount(target({ type: 'income', reimbursementOfId: 'lunch' }))).toBe(
      false,
    );
    expect(canBulkChangeAccount(undefined)).toBe(false);
  });

  it('leaves a bill a friend paid alone, paid back or not', () => {
    const friendPaid = { count: 1, paidCount: 0, unpaidAmount: 40, totalOwed: 40, youOwe: true };
    expect(canBulkChangeAccount(target({ splitsSummary: friendPaid }))).toBe(false);
    expect(
      canBulkChangeAccount(
        target({ splitsSummary: { ...friendPaid, paidCount: 1, unpaidAmount: 0 } }),
      ),
    ).toBe(false);
    // A bill the user paid, with friends who owe them, keeps its account choice.
    expect(
      canBulkChangeAccount(
        target({
          splitsSummary: { count: 2, paidCount: 0, unpaidAmount: 60, totalOwed: 60, youOwe: false },
        }),
      ),
    ).toBe(true);
  });
});

describe('accountAmountAfterMove', () => {
  // Today's rate is 4.20, but the USD 100 was charged as RM455.12.
  const toMyr = (amount: number, from: string, to: string) =>
    from === 'USD' && to === 'MYR' ? amount * 4.2 : amount * 150;
  const charge = { amount: 100, currency: 'USD', accountAmount: 455.12 };

  it('keeps the saved value between two accounts in the same currency', () => {
    expect(accountAmountAfterMove(charge, 'MYR', 'MYR', toMyr)).toBe(455.12);
  });

  it("converts at today's rate only into another currency", () => {
    expect(accountAmountAfterMove(charge, 'MYR', 'JPY', toMyr)).toBe(15000);
    expect(accountAmountAfterMove({ ...charge, accountAmount: null }, 'USD', 'MYR', toMyr)).toBe(
      420,
    );
  });

  it('converts an entry that had no account, whose saved value has no known currency', () => {
    expect(accountAmountAfterMove(charge, null, 'MYR', toMyr)).toBe(420);
  });

  it("needs no value in the entry's own currency", () => {
    expect(accountAmountAfterMove(charge, 'MYR', 'USD', toMyr)).toBeNull();
  });
});

describe('buildBulkUpdateInputs', () => {
  const rows: Record<string, BulkEditTarget> = {
    lunch: target(),
    salary: target({ type: 'income' }),
    move: target({ type: 'transfer' }),
    fee: target({ feeOfId: 'move' }),
  };
  const lookup = (id: string) => rows[id];

  it('moves only the entries that can change account', () => {
    const updates = buildBulkUpdateInputs(Object.keys(rows), { accountId: 'cimb' }, lookup);
    expect(updates).toEqual([
      { id: 'lunch', input: { accountId: 'cimb' } },
      { id: 'salary', input: { accountId: 'cimb' } },
    ]);
  });

  it('still gives every entry the new date and note', () => {
    const updates = buildBulkUpdateInputs(
      ['lunch', 'move'],
      { accountId: 'cimb', date: '2026-12-01', note: 'Trip' },
      lookup,
    );
    expect(updates).toEqual([
      { id: 'lunch', input: { accountId: 'cimb', date: '2026-12-01', note: 'Trip' } },
      { id: 'move', input: { date: '2026-12-01', note: 'Trip' } },
    ]);
  });

  it('files each category only under entries of its type', () => {
    const updates = buildBulkUpdateInputs(
      ['lunch', 'salary'],
      { expenseCategoryId: 'food', incomeCategoryId: 'pay' },
      lookup,
    );
    expect(updates).toEqual([
      { id: 'lunch', input: { categoryId: 'food' } },
      { id: 'salary', input: { categoryId: 'pay' } },
    ]);
  });
});
