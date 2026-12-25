import { categorizeFromHistory } from '~/features/transactions/utils/historyCategorizer';
import type { Transaction } from '~/types';

/** The word rule as a RegExp; the app searches the note directly instead. */
function hasWord(note: string, word: string) {
  return new RegExp(`(?:^|[^a-z0-9])${word}(?:[^a-z0-9]|$)`, 'i').test(note.toLowerCase());
}

const NOTES = [
  'lunch',
  'Lunch!',
  'brunch lunches',
  'lunches, then lunch',
  'lunchlunch',
  'lunchlunch lunch',
  '2lunch',
  'lunch2',
  '_lunch_',
  'élunché',
  '午餐lunch饭',
  'LUNCH\nwith sam',
  '7eleven 7 eleven',
  'aa aaa',
  'aaaa',
  'ba\u212ae',
  'ſam',
  'İstanbul',
  '🍜lunch🍜',
  '',
];

describe('categorizeFromHistory', () => {
  it.each(['lunch', 'aa', 'aaa', '7eleven', 'eleven', 'sam', 'bake', 'stanbul', 'with'])(
    'finds "%s" in earlier notes as a whole word',
    (word) => {
      for (const note of NOTES) {
        const row = { id: 'a', type: 'expense', categoryId: 'c', note } as Transaction;
        const found = categorizeFromHistory(word, [row], { type: 'expense' });
        const expected = word !== 'with' && note !== '' && hasWord(note, word);
        expect([note, found?.score ?? 0]).toEqual([note, expected ? word.length : 0]);
      }
    },
  );

  it('takes the note sharing the most, the most recent on a tie', () => {
    const rows = [
      { categoryId: 'coffee', note: 'Coffee' },
      { categoryId: 'team', note: 'coffee, team' },
      { categoryId: 'older', note: 'team coffee' },
    ].map((row) => ({ type: 'expense', accountId: null, ...row }) as Transaction);
    expect(categorizeFromHistory('coffee with team', rows, { type: 'expense' })).toEqual({
      categoryId: 'team',
      accountId: null,
      score: 10,
      matchedNote: 'coffee, team',
    });
  });
});
