import { amountMatcher, parseAmountQuery } from '~/features/calendar/lib/amountSearch';
import { createCalendarSearch } from '~/features/calendar/lib/calendarSearch';
import type { TransactionWithRelations } from '~/types';

function tx(fields: Partial<TransactionWithRelations>) {
  return {
    type: 'expense',
    currency: 'MYR',
    reportingCurrency: 'MYR',
    reportingAmount: null,
    amount: 0,
    ...fields,
  } as TransactionWithRelations;
}

function matches(amount: number, query: string): boolean {
  const parsed = parseAmountQuery(query);
  return parsed !== null && amountMatcher(parsed)(tx({ amount }));
}

describe('parseAmountQuery', () => {
  it('reads plain whole and decimal numbers', () => {
    expect(parseAmountQuery('12')).toEqual({ whole: '12', fraction: null });
    expect(parseAmountQuery('12.5')).toEqual({ whole: '12', fraction: '5' });
    expect(parseAmountQuery('12.')).toEqual({ whole: '12', fraction: '' });
    expect(parseAmountQuery('.5')).toEqual({ whole: '0', fraction: '5' });
    expect(parseAmountQuery('007')).toEqual({ whole: '7', fraction: null });
  });

  it('drops grouping commas the list itself renders', () => {
    expect(parseAmountQuery('1,234')).toEqual({ whole: '1234', fraction: null });
    expect(parseAmountQuery('1,234.50')).toEqual({ whole: '1234', fraction: '50' });
  });

  it('reads a decimal comma', () => {
    expect(parseAmountQuery('12,50')).toEqual({ whole: '12', fraction: '50' });
    expect(parseAmountQuery('12,5')).toEqual({ whole: '12', fraction: '5' });
    expect(parseAmountQuery('1.234,50')).toEqual({ whole: '1234', fraction: '50' });
  });

  it('reads dot grouping, since three decimals is never an amount', () => {
    expect(parseAmountQuery('1.234')).toEqual({ whole: '1234', fraction: null });
    expect(parseAmountQuery('1.234.567')).toEqual({ whole: '1234567', fraction: null });
  });

  it('ignores a currency symbol, sign and spaces around the number', () => {
    expect(parseAmountQuery('$12.50')).toEqual({ whole: '12', fraction: '50' });
    expect(parseAmountQuery(' -12 ')).toEqual({ whole: '12', fraction: null });
    expect(parseAmountQuery('12 €')).toEqual({ whole: '12', fraction: null });
  });

  it('ignores a short currency code or prefix', () => {
    expect(parseAmountQuery('RM12.50')).toEqual({ whole: '12', fraction: '50' });
    expect(parseAmountQuery('rm 12')).toEqual({ whole: '12', fraction: null });
    expect(parseAmountQuery('S$12')).toEqual({ whole: '12', fraction: null });
    expect(parseAmountQuery('12 USD')).toEqual({ whole: '12', fraction: null });
  });

  it('rejects text, so it keeps searching notes only', () => {
    expect(parseAmountQuery('coffee')).toBeNull();
    expect(parseAmountQuery('7-eleven')).toBeNull();
    expect(parseAmountQuery('12 apples')).toBeNull();
    expect(parseAmountQuery('bus12abcd')).toBeNull();
    expect(parseAmountQuery('RM')).toBeNull();
    expect(parseAmountQuery('')).toBeNull();
    expect(parseAmountQuery('.')).toBeNull();
    expect(parseAmountQuery('$')).toBeNull();
    expect(parseAmountQuery('1.2.3')).toBeNull();
    expect(parseAmountQuery('12.3456')).toBeNull();
    expect(parseAmountQuery('0.123')).toBeNull();
  });
});

describe('amount matching', () => {
  it('matches a whole number against the integer part only', () => {
    expect(matches(12, '12')).toBe(true);
    expect(matches(12.99, '12')).toBe(true);
    expect(matches(120, '12')).toBe(false);
    expect(matches(112, '12')).toBe(false);
    expect(matches(1.2, '12')).toBe(false);
  });

  it('narrows by the cents typed so far', () => {
    expect(matches(12.5, '12.5')).toBe(true);
    expect(matches(12.55, '12.5')).toBe(true);
    expect(matches(12.05, '12.5')).toBe(false);
    expect(matches(12.5, '12.50')).toBe(true);
    expect(matches(12.55, '12.50')).toBe(false);
    expect(matches(12, '12.')).toBe(true);
    expect(matches(12, '12.00')).toBe(true);
  });

  it('matches large amounts typed with or without grouping', () => {
    expect(matches(1234.5, '1234.5')).toBe(true);
    expect(matches(1234.5, '1,234.50')).toBe(true);
    expect(matches(1234.5, '1.234,50')).toBe(true);
  });

  it('matches negative amounts by magnitude', () => {
    expect(matches(-40, '40')).toBe(true);
  });

  it('matches amounts below one', () => {
    expect(matches(0.5, '0.5')).toBe(true);
    expect(matches(0.5, '.5')).toBe(true);
    expect(matches(0.5, '0')).toBe(true);
  });
});

describe('calendar search', () => {
  it('browses the original rows on open and clear without inspecting amounts', () => {
    const rows = [tx({ note: 'Coffee' })];
    const amount = jest.fn(() => 3);
    Object.defineProperty(rows[0], 'amount', { get: amount });
    const search = createCalendarSearch(rows);
    expect(search('')).toBe(rows);
    expect(search(' coff ')).toEqual(rows);
    expect(search('   ')).toBe(rows);
    expect(amount).not.toHaveBeenCalled();
  });

  it('matches text or visible amounts in ledger order, including a second currency', () => {
    const rows = [
      tx({ amount: 1000, currency: 'JPY', reportingAmount: 29.25, categoryName: 'Lunch' }),
      tx({ amount: 29.25, currency: 'SGD', reportingAmount: 29.25, details: 'Cafe' }),
      tx({ amount: 100, currency: 'USD', reportingAmount: 29.25, type: 'transfer' }),
      tx({ amount: 12.5, reportingAmount: 29.25, categoryParentName: 'Food' }),
      tx({ note: 'table 29.25' }),
    ];
    const search = createCalendarSearch(rows);
    expect(search('29.25')).toEqual([rows[0], rows[1], rows[4]]);
    expect(search('1000')).toEqual([rows[0]]);
    expect(search('12,5')).toEqual([rows[3]]);
    expect(search('LUNCH')).toEqual([rows[0]]);
    expect(search('cafe')).toEqual([rows[1]]);
    expect(search('food')).toEqual([rows[3]]);
  });

  it('uses the displayed cents even when rounding changes the whole part', () => {
    expect(matches(11.999, '12')).toBe(true);
    expect(matches(-11.999, '12.00')).toBe(true);
    expect(matches(11.99, '12')).toBe(false);
    expect(matches(12.999, '12')).toBe(false);
  });
});

it('narrows typed queries only when both the text and amount matches are subsets', () => {
  const rows = [
    tx({ note: 'Morning coffee', amount: 1.23 }),
    tx({ note: 'Coffee shop', amount: 12.5 }),
    tx({ note: 'Shop', amount: 1234 }),
    tx({ note: 'USD 12.59', amount: 12.59 }),
    tx({ note: '1.234', amount: 0.5 }),
    tx({ note: 'Break', amount: 0.56 }),
  ];
  const search = createCalendarSearch(rows);
  for (const query of [
    'co',
    'coff',
    'coffee',
    'morning coffee',
    'coffee',
    'shop',
    '',
    '1',
    '12',
    '12.',
    '12.5',
    '12.50',
    '1',
    '1.2',
    '1.23',
    '1.234',
    'USD',
    'USD 12',
    'USD 12.5',
    '.',
    '.5',
    '0.5',
    '0.56',
    '0',
    'co',
    'coff',
    'coffee shop',
  ]) {
    expect(search(query)).toEqual(createCalendarSearch(rows)(query));
  }
});
