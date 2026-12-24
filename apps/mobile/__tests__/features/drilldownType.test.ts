import { matchesDrilldownType } from '~/features/insights/lib/drilldownType';

describe('matchesDrilldownType', () => {
  const transfer = (flags: { countsAsExpense?: boolean; countsAsIncome?: boolean }) => ({
    type: 'transfer',
    countsAsExpense: false,
    ...flags,
  });

  it('lists plain income and expense rows on their own tab', () => {
    expect(matchesDrilldownType({ type: 'income' }, 'income')).toBe(true);
    expect(matchesDrilldownType({ type: 'income' }, 'expense')).toBe(false);
    expect(matchesDrilldownType({ type: 'expense' }, 'expense')).toBe(true);
    expect(matchesDrilldownType({ type: 'expense' }, 'income')).toBe(false);
  });

  it('lists a transfer counted as income or spending where the month total counts it', () => {
    expect(matchesDrilldownType(transfer({ countsAsIncome: true }), 'income')).toBe(true);
    expect(matchesDrilldownType(transfer({ countsAsIncome: true }), 'expense')).toBe(false);
    expect(matchesDrilldownType(transfer({ countsAsExpense: true }), 'expense')).toBe(true);
    expect(matchesDrilldownType(transfer({ countsAsExpense: true }), 'income')).toBe(false);
  });

  it('leaves a plain transfer off both tabs', () => {
    expect(matchesDrilldownType(transfer({}), 'income')).toBe(false);
    expect(matchesDrilldownType(transfer({}), 'expense')).toBe(false);
  });
});
