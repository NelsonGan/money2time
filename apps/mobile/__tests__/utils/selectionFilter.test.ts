import {
  applyTransactionSelectionFilters,
  isSelectionFilterMode,
  passesSelectionFilter,
} from '~/utils/selectionFilter';

describe('passesSelectionFilter', () => {
  const picked = new Set(['a', 'b']);

  it('passes everything when nothing is picked, in either mode', () => {
    expect(passesSelectionFilter('exclude', new Set(), ['a'])).toBe(true);
    expect(passesSelectionFilter('include', new Set(), ['a'])).toBe(true);
    expect(passesSelectionFilter('include', new Set(), [])).toBe(true);
  });

  it('exclude drops a row when any of its ids was picked', () => {
    expect(passesSelectionFilter('exclude', picked, ['x', 'b'])).toBe(false);
    expect(passesSelectionFilter('exclude', picked, ['x', null])).toBe(true);
  });

  it('include keeps a row only when one of its ids was picked', () => {
    expect(passesSelectionFilter('include', picked, [null, 'a'])).toBe(true);
    expect(passesSelectionFilter('include', picked, ['x', undefined])).toBe(false);
  });

  it('a row with no ids survives an exclusion but not an inclusion', () => {
    expect(passesSelectionFilter('exclude', picked, [])).toBe(true);
    expect(passesSelectionFilter('include', picked, [])).toBe(false);
  });
});

describe('selection filter mode parsing', () => {
  it('accepts only the two modes', () => {
    expect(isSelectionFilterMode('include')).toBe(true);
    expect(isSelectionFilterMode('exclude')).toBe(true);
    expect(isSelectionFilterMode('only')).toBe(false);
    expect(isSelectionFilterMode(undefined)).toBe(false);
  });
});

describe('applyTransactionSelectionFilters account exclusion of counted transfers', () => {
  const transfer = (
    id: string,
    flags: { countsAsExpense?: boolean; countsAsIncome?: boolean },
  ) => ({
    id,
    type: 'transfer' as const,
    accountId: null,
    fromAccountId: 'cash',
    toAccountId: 'savings',
    categoryId: null,
    countsAsExpense: false,
    ...flags,
  });
  const rows = [
    transfer('none', {}),
    transfer('expense', { countsAsExpense: true }),
    transfer('income', { countsAsIncome: true }),
  ];
  const exclude = (id: string) =>
    applyTransactionSelectionFilters(
      rows,
      {
        excludedAccountIds: [id],
        excludedExpenseCategoryIds: [],
        excludedIncomeCategoryIds: [],
        accountMode: 'exclude',
        expenseCategoryMode: 'exclude',
        incomeCategoryMode: 'exclude',
      },
      new Map(),
    ).map((row) => row.id);

  it('drops income on the receiving account and spending on the sending one, as Review does', () => {
    expect(exclude('savings')).toEqual(['none', 'expense']);
    expect(exclude('cash')).toEqual(['none', 'income']);
  });
});
