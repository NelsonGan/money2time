import { createCalendarSearch } from '~/features/calendar/lib/calendarSearch';
import {
  activeTag,
  filterTagOptions,
  storedTags,
  suggestedTags,
  tagCounts,
  taggedTransactions,
  tagsFromInput,
  toggleTag,
  visibleTagOptions,
} from '~/features/transactions/lib/tags';
import {
  parseTaggedQuickInput,
  replaceNoteInQuickInput,
} from '~/features/transactions/utils/parseQuickInput';
import type { TransactionWithRelations } from '~/types';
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

  it('keeps the category anchor stable from the first # to a completed tag', () => {
    for (const suffix of ['', ' #', ' #w', ' #work #', ' #work #travel']) {
      expect(parseTaggedQuickInput('Coffee 12' + suffix).note).toBe('Coffee');
    }
  });

  it('leaves invalid tokens intact without charging their digits as amounts', () => {
    expect(parseTaggedQuickInput('Train #trip.2026')).toEqual({
      note: 'Train #trip.2026',
      tags: null,
      amount: null,
    });
    expect(parseTaggedQuickInput('#123.45 Train12 #work')).toEqual({
      note: '#123.45 Train',
      tags: '#work',
      amount: 12,
    });
    expect(replaceNoteInQuickInput('#trip.2026 Train12 #work', 'Taxi')).toBe('Taxi 12 #work');
    expect(tagsFromInput('#trip.2026')).toEqual([]);
  });

  it('normalizes restored tags and skips malformed values', () => {
    expect(storedTags('  #Work #bad! #work   #客户 ')).toBe('#work #客户');
    expect(storedTags(42)).toBeNull();
    expect(storedTags('not hashtags')).toBeNull();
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
    expect(taggedTransactions(rows, ['#work'], 'trav')).toEqual([rows[1]]);
    expect(taggedTransactions(rows, [], 'vel #wo')).toEqual([]);
    expect(taggedTransactions(rows, ['#work'])).toEqual([rows[1], rows[3]]);
    expect(taggedTransactions(rows, ['#work', '#travel'])).toEqual([rows[1]]);
    expect(
      transactionSearchText({ note: 'Hotel', details: null, tags: '#work #travel' }),
    ).toContain('#travel');
  });

  it('counts tag usage and orders tag filter options for search and the Tags page', () => {
    const rows = [
      { tags: '#work #travel' },
      { tags: '#work' },
      { tags: '#family' },
      { tags: null },
    ];
    expect(Object.fromEntries(tagCounts(rows))).toEqual({
      '#work': 2,
      '#travel': 1,
      '#family': 1,
    });

    const all = ['#work', '#travel', '#family'];
    // Calendar search keeps selected tags first, promotes matching tags, and leaves other tags clickable.
    expect(filterTagOptions(all, ['#family'], 'trav')).toEqual(['#family', '#travel', '#work']);
    // Starting with # narrows unselected chips to matching tags.
    expect(filterTagOptions(all, ['#family'], '#tr')).toEqual(['#family', '#travel']);
    // Tags page strictQuery narrows unselected chips even without a leading #.
    expect(filterTagOptions(all, ['#family'], 'tr', { strictQuery: true })).toEqual([
      '#family',
      '#travel',
    ]);
    // Empty query preserves selected tags first followed by remaining tags.
    expect(filterTagOptions(all, ['#travel'], '')).toEqual(['#travel', '#work', '#family']);

    const many = ['#a', '#b', '#c', '#d', '#e', '#f', '#g', '#h', '#i'];
    expect(visibleTagOptions(many, [], 6)).toEqual({
      visible: ['#a', '#b', '#c', '#d', '#e', '#f'],
      hiddenCount: 3,
    });
    expect(visibleTagOptions(many, ['#a', '#b'], 6)).toEqual({
      visible: ['#a', '#b', '#c', '#d', '#e', '#f', '#g', '#h'],
      hiddenCount: 1,
    });
  });

  it('matches #tag, multi-tag, and note + #tag queries in calendar search', () => {
    const tx = (
      id: string,
      note: string,
      tags: string | null,
      amount = 10,
    ): TransactionWithRelations =>
      ({
        id,
        type: 'expense',
        amount,
        currency: 'USD',
        date: '2026-12-21T10:00:00.000Z',
        note,
        details: null,
        tags,
        categoryName: 'Food',
        categoryParentName: null,
      }) as TransactionWithRelations;

    const rows = [
      tx('1', 'Client lunch', '#work', 28),
      tx('2', 'Airport taxi', '#work #travel', 42),
      tx('3', 'Hotel stay', '#travel', 180),
      tx('4', 'C# course', null, 50),
    ];
    const search = createCalendarSearch(rows);

    expect(search('#work').map((r) => r.id)).toEqual(['1', '2']);
    expect(search('#Work').map((r) => r.id)).toEqual(['1', '2']);
    expect(search('#wo').map((r) => r.id)).toEqual(['1', '2']);
    expect(search('#travel #work').map((r) => r.id)).toEqual(['2']);
    expect(search('taxi #work').map((r) => r.id)).toEqual(['2']);
    expect(search('C#').map((r) => r.id)).toEqual(['4']);
    expect(search('').map((r) => r.id)).toEqual(['1', '2', '3', '4']);
  });

  it('finds a # written in a title or note, not only a tag', () => {
    const row = (id: string, note: string, tags: string | null, details: string | null = null) =>
      ({ id, type: 'expense', amount: 10, note, details, tags }) as TransactionWithRelations;
    const search = createCalendarSearch([
      row('title', 'Hotel #Trip', null),
      row('tagged', 'Hotel', '#trip'),
      row('room', 'Room #5', null),
      row('details', 'Taxi', '#work', 'for #trip2025'),
      row('plain', 'trip', null),
    ]);
    const ids = (query: string) => search(query).map(({ id }) => id);
    expect(ids('#trip')).toEqual(['title', 'tagged', 'details']);
    expect(ids('#trip #work')).toEqual(['details']);
    expect(ids('#5')).toEqual(['room']);
    expect(ids('room #5')).toEqual(['room']);

    // The # can sit in the middle, letter by letter as well as pasted.
    const titles = [row('bali', 'Hotel #Trip Bali', null), row('other', 'Hotel Bali', '#trip')];
    const typing = createCalendarSearch(titles);
    const typed = 'hotel #trip bali';
    for (let end = 1; end <= typed.length; end += 1) {
      const query = typed.slice(0, end);
      expect(typing(query)).toEqual(createCalendarSearch(titles)(query));
    }
    expect(typing(typed).map(({ id }) => id)).toEqual(['bali', 'other']);
    expect(typing('trip bali').map(({ id }) => id)).toEqual(['bali']);
  });
});
