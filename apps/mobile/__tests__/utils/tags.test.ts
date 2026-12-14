import { tagCategoryShares, totalsByTag } from '~/features/tags/lib/tagStats';
import { parseQuickInput } from '~/features/transactions/utils/parseQuickInput';
import type { TransactionWithRelations } from '~/types';
import {
  activeHashtagQuery,
  collectTagUsage,
  completeHashtag,
  editTags,
  extractHashtags,
  formatTagList,
  knownTagSpellings,
  normalizeTagName,
  normalizeTags,
  parseTagsColumn,
  serializeTags,
  snapTagCasing,
  stripLeadingHashes,
  suggestTags,
  takeTrailingHashtag,
  takeTypedHashtag,
} from '~/utils/tags';

describe('normalizeTagName', () => {
  it.each([
    ['#Japan2026', 'Japan2026'],
    ['  ##trip ', 'trip'],
    ['work-claim', 'work-claim'],
    ['café', 'café'],
    ['旅行', '旅行'],
    ['a b', 'ab'],
    ['-x_', 'x'],
  ])('%p -> %p', (raw, expected) => {
    expect(normalizeTagName(raw)).toBe(expected);
  });

  it('refuses empty, punctuation-only and digit-only names', () => {
    expect(normalizeTagName('')).toBeNull();
    expect(normalizeTagName('#')).toBeNull();
    expect(normalizeTagName('!!')).toBeNull();
    expect(normalizeTagName('2026')).toBeNull();
    expect(normalizeTagName(5)).toBeNull();
  });

  it('cuts a long name to 32 characters', () => {
    expect(normalizeTagName('a'.repeat(40))).toHaveLength(32);
  });
});

describe('normalizeTags and the column', () => {
  it('keeps the first spelling of tags that differ only in case', () => {
    expect(normalizeTags(['Trip', 'trip', 'TRIP', 'work'])).toEqual(['Trip', 'work']);
  });

  it('keeps at most ten', () => {
    expect(normalizeTags(Array.from({ length: 12 }, (_, i) => `t${i}`))).toHaveLength(10);
  });

  it('round-trips through the tags column, NULL for none', () => {
    expect(serializeTags(['japan2026', 'work'])).toBe('["japan2026","work"]');
    expect(parseTagsColumn('["japan2026","work"]')).toEqual(['japan2026', 'work']);
    expect(serializeTags([])).toBeNull();
    expect(parseTagsColumn(null)).toEqual([]);
    expect(parseTagsColumn('{oops')).toEqual([]);
  });

  it('adds and removes without caring about case', () => {
    expect(editTags(['Trip', 'work'], ['TRIP', 'food'], ['WORK'])).toEqual(['Trip', 'food']);
  });

  it('formats as "#tag" words', () => {
    expect(formatTagList(['a', 'b'])).toBe('#a #b');
  });
});

describe('typed hashtags', () => {
  it('takes every tag out of the text', () => {
    expect(extractHashtags('Ramen 38 #japan2026 #Food')).toEqual({
      text: 'Ramen 38',
      tags: ['japan2026', 'Food'],
    });
  });

  it('leaves a # that makes no tag, and a # inside a word', () => {
    expect(extractHashtags('Table #2 at C#bar')).toEqual({ text: 'Table #2 at C#bar', tags: [] });
  });

  it('takes a tag out as the space after it is typed, at the end or mid-text', () => {
    expect(takeTypedHashtag('Ramen #trip', 'Ramen #trip ')).toEqual({
      text: 'Ramen ',
      tags: ['trip'],
    });
    expect(takeTypedHashtag('#trip', '#trip ')).toEqual({ text: '', tags: ['trip'] });
    // Typed before "with Bob": the space after "#work" finishes it.
    expect(takeTypedHashtag('Lunch #workwith Bob', 'Lunch #work with Bob')).toEqual({
      text: 'Lunch with Bob',
      tags: ['work'],
    });
    // A space typed beside another one still counts.
    expect(takeTypedHashtag('Lunch #work with', 'Lunch #work  with')).toEqual({
      text: 'Lunch with',
      tags: ['work'],
    });
  });

  it('leaves text the user did not just finish as a tag', () => {
    // A letter typed, not a space.
    expect(takeTypedHashtag('Lunch #w', 'Lunch #wo')).toBeNull();
    // A space typed somewhere else in a note that already has a "#".
    expect(takeTypedHashtag('Room #4B dinner', 'Room #4B dinner ')).toBeNull();
    expect(takeTypedHashtag('POS #A1234STORE', 'POS #A1234 STORE')).toEqual({
      text: 'POS STORE',
      tags: ['A1234'],
    });
    // A paste, a deletion, a "#" that makes no tag.
    expect(takeTypedHashtag('Lunch', 'Lunch #trip ')).toBeNull();
    expect(takeTypedHashtag('Lunch #trip ', 'Lunch #trip')).toBeNull();
    expect(takeTypedHashtag('Table #2', 'Table #2 ')).toBeNull();
  });

  it('takes the tag still being typed at the end', () => {
    expect(takeTrailingHashtag('Lunch #trip')).toEqual({ text: 'Lunch', tags: ['trip'] });
    expect(takeTrailingHashtag('Lunch #trip ')).toEqual({ text: 'Lunch #trip ', tags: [] });
    expect(takeTrailingHashtag('Room #4B dinner')).toEqual({ text: 'Room #4B dinner', tags: [] });
    expect(takeTrailingHashtag('Table #2')).toEqual({ text: 'Table #2', tags: [] });
  });

  it('reads the full-width ＃ Chinese, Japanese and Korean keyboards type', () => {
    expect(extractHashtags('ラーメン 800 ＃日本')).toEqual({
      text: 'ラーメン 800',
      tags: ['日本'],
    });
    expect(activeHashtagQuery('ラーメン ＃日')).toEqual({ query: '日', start: 5, end: 7 });
    expect(stripLeadingHashes('＃#trip')).toBe('trip');
    expect(normalizeTagName('＃旅行')).toBe('旅行');
  });

  it('cuts a long tag without halving a character', () => {
    const name = normalizeTagName('a'.repeat(31) + '𠀀𠀀');
    expect(name).toBe('a'.repeat(31) + '𠀀');
  });

  it('finds the tag at the cursor and completes it', () => {
    const typing = activeHashtagQuery('Ramen 38 #jap');
    expect(typing).toEqual({ query: 'jap', start: 9, end: 13 });
    expect(completeHashtag('Ramen 38 #jap', typing!, 'japan2026')).toBe('Ramen 38 #japan2026 ');
    expect(activeHashtagQuery('Ramen 38 #jap ')).toBeNull();
    expect(activeHashtagQuery('Ramen #')).toEqual({ query: '', start: 6, end: 7 });
  });
});

describe('parseQuickInput with tags', () => {
  it('reads the amount around the tags, never from inside one', () => {
    expect(parseQuickInput('Ramen 38 #japan2026')).toEqual({
      amount: 38,
      note: 'Ramen',
      tags: ['japan2026'],
    });
    expect(parseQuickInput('#trip2026 Grab')).toEqual({
      amount: null,
      note: 'Grab',
      tags: ['trip2026'],
    });
    expect(parseQuickInput('#work Taxi 25 #claim')).toEqual({
      amount: 25,
      note: 'Taxi',
      tags: ['work', 'claim'],
    });
  });
});

describe('tag usage and suggestions', () => {
  const rows = [
    { tags: ['japan2026'], date: '2026-03-01' },
    { tags: ['Japan2026', 'food'], date: '2026-03-04' },
    { tags: ['jazz'], date: '2026-01-01' },
    { tags: [], date: '2026-05-01' },
  ];

  it('counts each tag once per entry, latest spelling, most recent first', () => {
    expect(collectTagUsage(rows)).toEqual([
      { name: 'Japan2026', count: 2, lastUsed: '2026-03-04' },
      { name: 'food', count: 1, lastUsed: '2026-03-04' },
      { name: 'jazz', count: 1, lastUsed: '2026-01-01' },
    ]);
  });

  it('suggests tags that start with the query, then ones that contain it', () => {
    const usage = collectTagUsage(rows);
    expect(suggestTags(usage, '#ja').map((t) => t.name)).toEqual(['Japan2026', 'jazz']);
    expect(suggestTags(usage, 'oo').map((t) => t.name)).toEqual(['food']);
    expect(suggestTags(usage, '', ['food']).map((t) => t.name)).toEqual(['Japan2026', 'jazz']);
  });

  it('spells a typed tag the way it is already in use', () => {
    const spellings = knownTagSpellings(collectTagUsage(rows));
    expect(snapTagCasing(['japan2026', 'new'], spellings)).toEqual(['Japan2026', 'new']);
  });
});

describe('tag totals', () => {
  const tx = (overrides: Partial<TransactionWithRelations>) =>
    ({
      type: 'expense',
      amount: 10,
      reportingAmount: null,
      date: '2026-03-01',
      tags: ['trip'],
      categoryId: 'c-food',
      categoryName: 'Food',
      categoryParentId: null,
      categoryParentName: null,
      ...overrides,
    }) as TransactionWithRelations;
  const readers = {
    valueOf: (t: TransactionWithRelations) => t.reportingAmount ?? t.amount,
    hoursOf: (t: TransactionWithRelations) => t.amount / 10,
    counts: () => true,
  };

  it('adds up spending, income, hours and entries per tag, biggest spending first', () => {
    const totals = totalsByTag(
      [
        tx({ amount: 30, tags: ['trip', 'food'] }),
        tx({ amount: 20, date: '2026-03-05' }),
        tx({ type: 'income', amount: 50, tags: ['trip'] }),
        tx({ type: 'transfer', amount: 999, tags: ['trip'] }),
      ],
      readers,
    );
    expect(totals.map((t) => [t.name, t.spent, t.earned, t.hours, t.count])).toEqual([
      ['trip', 50, 50, 5, 4],
      ['food', 30, 0, 3, 1],
    ]);
    expect(totals[0]).toMatchObject({ firstDate: '2026-03-01', lastDate: '2026-03-05' });
  });

  it('splits a tag by top-level category with the uncategorized last', () => {
    const shares = tagCategoryShares(
      [
        tx({
          amount: 30,
          categoryId: 'c-ramen',
          categoryParentId: 'c-food',
          categoryParentName: 'Food',
        }),
        tx({ amount: 10, categoryId: null, categoryName: null }),
        tx({ amount: 60, categoryId: 'c-rail', categoryName: 'Transport' }),
      ],
      readers,
      'Other',
    );
    expect(shares.map((s) => [s.label, s.share])).toEqual([
      ['Transport', 0.6],
      ['Food', 0.3],
      ['Other', 0.1],
    ]);
  });
});
