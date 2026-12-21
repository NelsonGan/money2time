import {
  applyTagSuggestion,
  entryTagSuggestions,
} from '~/features/transactions/lib/tagSuggestions';
import { parseTaggedQuickInput } from '~/features/transactions/utils/parseQuickInput';

const draft = { type: 'expense', note: 'Grab', categoryId: 'transport' } as const;
const rows = [
  { ...draft, id: '1', note: 'Lunch', categoryId: 'food', tags: '#family' },
  { ...draft, id: '2', note: 'Coffee', categoryId: 'food', tags: '#family' },
  { ...draft, id: '3', note: 'Bus', tags: '#commute' },
  { ...draft, id: '4', note: 'Grab – airport', tags: '#travel #work' },
  { ...draft, id: '5', note: 'GRAB', tags: '#client #work' },
  { ...draft, id: '6', note: 'Grab!', tags: '#work' },
  { ...draft, id: '7', type: 'income' as const, tags: '#salary' },
];

describe('contextual tag suggestions', () => {
  it('puts frequent exact matches before related titles, category and general popularity', () => {
    expect(entryTagSuggestions(rows, draft)).toEqual([
      '#work',
      '#client',
      '#travel',
      '#commute',
      '#family',
      '#salary',
    ]);
    expect(entryTagSuggestions(rows, draft, 'titles')).toEqual(['#work', '#client', '#travel']);
  });

  it('uses recency for ties, skipping the current entry when learning from history', () => {
    const editing = { ...draft, editingId: '6' };
    expect(entryTagSuggestions(rows, editing, 'titles')).toEqual(['#client', '#work', '#travel']);
    expect(entryTagSuggestions(rows, { ...draft, editingId: '5' }, 'titles')).toEqual([
      '#work',
      '#travel',
    ]);
    expect(entryTagSuggestions(rows, { ...draft, editingId: '5' })).toContain('#client');
  });

  it('learns separately by type and never offers unrelated tags before #', () => {
    expect(entryTagSuggestions(rows, { ...draft, type: 'income' }, 'titles')).toEqual(['#salary']);
    for (const note of ['', 'Grabber', 'Rent', '!!!']) {
      expect(entryTagSuggestions(rows, { ...draft, note }, 'titles')).toEqual([]);
    }
    expect(entryTagSuggestions(rows, { ...draft, note: 'Taxi' }).slice(0, 3)).toEqual([
      '#work',
      '#commute',
      '#travel',
    ]);
    expect(entryTagSuggestions(rows, { ...draft, note: '', categoryId: null })[0]).toBe('#work');
    expect(entryTagSuggestions([], draft)).toEqual([]);
  });

  it('matches whole Unicode words and ignores common filler words and numbers', () => {
    const history = [
      { ...draft, id: '1', note: 'Café with Jo 42', tags: '#friends' },
      { ...draft, id: '2', note: '午餐', tags: '#餐饮' },
    ];
    expect(entryTagSuggestions(history, { ...draft, note: 'CAFE\u0301 lunch' }, 'titles')).toEqual([
      '#friends',
    ]);
    expect(entryTagSuggestions(history, { ...draft, note: '午餐' }, 'titles')).toEqual(['#餐饮']);
    expect(
      entryTagSuggestions(history, { ...draft, note: 'Dinner with Ana 42' }, 'titles'),
    ).toEqual([]);
  });

  it('appends a suggestion or completes a prefix without replacing the note or amount', () => {
    for (const input of [
      'Grab 15 #travel',
      'Grab 15 #travel  ',
      'Grab 15 #travel #',
      'Grab 15 #travel #wo',
    ]) {
      const next = applyTagSuggestion(input, '#work');
      expect(next).toBe('Grab 15 #travel #work ');
      expect(parseTaggedQuickInput(next)).toEqual({
        amount: 15,
        note: 'Grab',
        tags: '#travel #work',
      });
    }
  });
});
