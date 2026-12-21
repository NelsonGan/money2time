import {
  activeTag,
  suggestedTags,
  taggedTransactions,
  tagsFromInput,
  toggleTag,
} from '~/features/transactions/lib/tags';
import {
  parseTaggedQuickInput,
  replaceNoteInQuickInput,
} from '~/features/transactions/utils/parseQuickInput';
import { transactionSearchText } from '~/utils/transactions';

describe('transaction tags', () => {
  it('separates tags from amounts and the note used to infer categories', () => {
    expect(parseTaggedQuickInput('#Work Coffee 5,50 #work #Trip2026')).toEqual({
      amount: 5.5,
      note: 'Coffee',
      tags: '#work #trip2026',
    });
    expect(parseTaggedQuickInput('Train #2026')).toEqual({
      amount: null,
      note: 'Train',
      tags: '#2026',
    });
    expect(parseTaggedQuickInput('#2026 Lunch12 #客户')).toEqual({
      amount: 12,
      note: 'Lunch',
      tags: '#2026 #客户',
    });
    expect(parseTaggedQuickInput('20 #work')).toEqual({ amount: 20, note: '', tags: '#work' });
    expect(parseTaggedQuickInput('C# course 50')).toEqual({
      amount: 50,
      note: 'C# course',
      tags: null,
    });
  });

  it('keeps selected tags through note completion and recognizes unfinished hashtags', () => {
    expect(replaceNoteInQuickInput('10 Cof #trip2', 'Coffee')).toBe('10 Coffee #trip2');
    expect(activeTag('Coffee #wo')).toBe('#wo');
    expect(activeTag('Coffee #')).toBe('#');
    expect(activeTag('Coffee #work ')).toBeNull();
    expect(activeTag('C#')).toBeNull();
  });

  it('normalizes the same names in full entry and quick entry', () => {
    for (const name of ['Work', '2026', '週末', 'Café', 'client_2', 'tax-deductible', 'नमस्ते']) {
      expect(tagsFromInput(name)).toEqual([parseTaggedQuickInput(`1 #${name}`).tags]);
    }
    expect(tagsFromInput(' #Cafe\u0301 ')).toEqual(['#café']);
    expect(tagsFromInput('two words')).toEqual([]);
    expect(tagsFromInput('#')).toEqual([]);
    expect(tagsFromInput('#Work #Travel #work')).toEqual(['#work', '#travel']);
    expect(toggleTag(['#home', '#work'], '#work')).toEqual(['#home']);
    expect(toggleTag(['#work'], '#home')).toEqual(['#work', '#home']);
  });

  it('ranks suggestions and matches every selected tag exactly across the ledger', () => {
    const rows = [
      { tags: '#workout' },
      { tags: '#travel #work' },
      { tags: null },
      { tags: '#work' },
    ];
    expect(suggestedTags(rows)).toEqual(['#work', '#workout', '#travel']);
    expect(taggedTransactions(rows, [])).toHaveLength(3);
    expect(taggedTransactions(rows, ['#work'])).toEqual([rows[1], rows[3]]);
    expect(taggedTransactions(rows, ['#work', '#travel'])).toEqual([rows[1]]);
    expect(
      transactionSearchText({ note: 'Hotel', details: null, tags: '#work #travel' }),
    ).toContain('#travel');
  });
});
