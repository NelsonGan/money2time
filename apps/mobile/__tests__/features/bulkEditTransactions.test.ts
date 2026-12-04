import {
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
