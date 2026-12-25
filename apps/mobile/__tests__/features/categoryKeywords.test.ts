import {
  CATEGORY_KEYWORDS,
  CATEGORY_NAME_TO_KEY,
  matchCategoryByKeywords,
  matchKeywordBucket,
  resolveBucketCategoryIds,
} from '~/features/transactions/utils/categoryKeywords';
import { I18n, SUPPORTED_LOCALES } from '~/lib/i18n';
import type { Category } from '~/types';

/**
 * The rules, written plainly: one RegExp per keyword. A keyword matches as a
 * whole word in any case (Chinese anywhere, as typed), the longest one wins,
 * and the first bucket in order wins a tie. The app looks words up in tables
 * instead and has to give the same answer for every text.
 */
type Matches = (text: string, lower: string) => boolean;
type Buckets = [bucket: string, keywords: { length: number; matches: Matches }[]];

const CJK = /[㐀-鿿豈-﫿]/;

function compile(keyword: string) {
  if (CJK.test(keyword)) {
    return { length: keyword.length, matches: ((text) => text.includes(keyword)) as Matches };
  }
  const escaped = keyword.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:[^a-z0-9]|$)`, 'i');
  return { length: keyword.length, matches: ((_, lower) => pattern.test(lower)) as Matches };
}

const core = Object.entries(CATEGORY_KEYWORDS).map(
  ([bucket, list]) => [bucket, list.map(compile)] as const,
);

function ownKeywords(locale: string): Record<string, string[]> {
  if (locale === 'en' || locale.startsWith('zh')) return {};
  return jest.requireActual(`~/features/transactions/utils/categoryKeywords/${locale}`).default;
}

function referenceBuckets(own: Record<string, string[]>): Buckets[] {
  return core.map(([bucket, keywords]) => [
    bucket,
    [...keywords, ...(own[bucket] ?? []).map(compile)]
      .filter((keyword) => keyword.length > 0)
      .sort((a, b) => b.length - a.length),
  ]);
}

/** Each bucket's longest keyword in the text, in bucket order. */
function referenceScores(text: string, buckets: Buckets[]) {
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();
  return buckets.map(([bucket, keywords]) => ({
    bucket,
    score: keywords.find((keyword) => keyword.matches(trimmed, lower))?.length ?? 0,
  }));
}

function winner(scores: { bucket: string; score: number }[]) {
  const score = Math.max(...scores.map((entry) => entry.score));
  return score > 0 ? scores.find((entry) => entry.score === score)! : null;
}

/** The buckets a category's name stands for: the whole name first, then a word in it. */
function referenceKeys(name: string): string[] {
  const lower = name.trim().toLowerCase();
  if (!lower) return [];
  const aliases = Object.entries(CATEGORY_NAME_TO_KEY);
  const found =
    aliases.find(([alias]) => alias === lower) ??
    aliases.find(([alias]) =>
      new RegExp(`(?:^|[^a-z0-9])${alias}(?:[^a-z0-9]|$)`, 'i').test(lower),
    );
  return found?.[1] ?? [];
}

/** Each bucket's category: the user's choice if it is offered, else the first one named for it. */
function referenceOwners(list: Category[], map: Record<string, string>) {
  return Object.keys(CATEGORY_KEYWORDS).flatMap((bucket) => {
    const owner =
      list.find((category) => category.id === map[bucket]) ??
      list.find((category) => referenceKeys(category.name).includes(bucket));
    return owner ? [[bucket, owner.id]] : [];
  });
}

/** The same "random" numbers on every run. */
function seededRandom(seed: number) {
  let state = seed;
  return (below: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 2 ** 32) * below);
  };
}

const JOINS = [
  '',
  ' ',
  '-',
  '.',
  '\n',
  '&',
  "'",
  '1',
  'a',
  'Z',
  '_',
  '🍜',
  '\ud83c',
  '(',
  '$',
  '\\',
];
const ODD = [
  'é',
  'É',
  'ß',
  'ẞ',
  'ſ',
  'İ',
  'ı',
  'I',
  '\u212a',
  'σ',
  'ς',
  'Σ',
  'µ',
  'ǆ',
  'ŉ',
  '\u0307',
];
const SCRIPTS = [
  '中',
  '餐',
  'ไ',
  '่',
  'カ',
  '밥',
  'ي',
  'ा',
  'ж',
  'Ё',
  '\u200d',
  '\u00a0',
  '10,000',
];
const EDGES = [...JOINS, ...ODD, ...SCRIPTS];

function randomText(pool: string[], random: (below: number) => number): string {
  const pick = (from: string[]) => from[random(from.length)];
  let text = '';
  for (let parts = 1 + random(3); parts > 0; parts--) {
    let word = pick(pool);
    const change = random(8);
    if (change === 0) word = word.toUpperCase();
    if (change === 1) word = word.slice(0, random(word.length) + 1);
    if (change === 2) word = word.slice(random(word.length));
    if (change === 3) word = pick(EDGES) + word;
    if (change === 4) word += pick(EDGES);
    if (change === 5) word = word.replace(/[iıİ]/g, () => pick(['i', 'I', 'ı', 'İ']));
    if (change === 6) word = word.replace(/s/g, () => pick(['s', 'S', 'ſ']));
    text += word + pick(random(2) ? [' '] : EDGES);
  }
  return text;
}

const categories = Object.keys(CATEGORY_KEYWORDS).map(
  (bucket) => ({ id: `id-${bucket}`, name: bucket }) as Category,
);

afterEach(() => {
  I18n.locale = 'en';
});

describe('category keywords', () => {
  it.each(SUPPORTED_LOCALES)('answers as one RegExp per keyword would (%s)', (locale) => {
    I18n.locale = locale;
    const own = ownKeywords(locale);
    const buckets = referenceBuckets(own);
    const random = seededRandom(SUPPORTED_LOCALES.indexOf(locale) + 1);
    const coreWords = Object.values(CATEGORY_KEYWORDS).flat();
    const ownWords = Object.values(own).flat();
    // A few categories only: a longer keyword of a bucket nobody owns is not a match.
    const some = categories.filter((_, index) => index % 3 === 1);

    let matched = 0;
    for (let i = 0; i < 100; i++) {
      const text = randomText(ownWords.length && i % 3 ? ownWords : coreWords, random);
      const scores = referenceScores(text, buckets);
      const expected = winner(scores);
      if (expected) matched += 1;
      expect([text, matchKeywordBucket(text)]).toEqual([text, expected?.bucket ?? null]);

      const expectedSome = winner(scores.filter((_, index) => index % 3 === 1));
      expect([text, matchCategoryByKeywords(text, some)]).toEqual([
        text,
        expectedSome && { categoryId: `id-${expectedSome.bucket}`, score: expectedSome.score },
      ]);
    }
    expect(matched).toBeGreaterThan(40);
  });

  it('gives each bucket to the same category whatever the names', () => {
    const names = [
      ...Object.keys(CATEGORY_NAME_TO_KEY),
      ...['', '  ', 'x', 'Topf', 'My food fund', 'Seafood', 'food2', 'Food_Bills', 'RENT/Bills'],
      ...['อาหาร', 'ของชำ food', '餐饮', '餐饮Food', 'Кафе', 'طعام', '🍜 Dining', 'éfood', 'Gıfts'],
      ...['Bİlls', '\u212aids', 'Penſion', ' Health & Fitness ', 'Health and Fitness', 'Food\n'],
    ];
    const bucketNames = Object.keys(CATEGORY_KEYWORDS);
    const random = seededRandom(99);
    for (let i = 0; i < 1200; i++) {
      I18n.locale = SUPPORTED_LOCALES[i % SUPPORTED_LOCALES.length];
      // Ids and names both repeat, and now and then a name is one never seen before.
      const list = Array.from({ length: random(20) }, () => {
        const name = names[random(names.length)];
        const typed = [name, name.toUpperCase(), `${name} ${i}`, name.slice(1)][random(4)];
        return { id: `c${random(15)}`, name: typed } as Category;
      });
      const map: Record<string, string> = {};
      for (let k = random(4); k > 0; k--) {
        map[bucketNames[random(bucketNames.length)]] = `c${random(18)}`;
      }
      const owners = referenceOwners(list, map);
      expect([list, [...resolveBucketCategoryIds(list, map)]]).toEqual([list, owners]);

      const lunch = new Map(owners.map(([bucket, id]) => [bucket, id])).get('food');
      if (lunch) expect(matchCategoryByKeywords('lunch', list, map)?.categoryId).toBe(lunch);
    }
  });

  it('follows a category that is renamed', () => {
    const category = { id: 'a', name: 'Food' } as Category;
    expect(matchCategoryByKeywords('lunch', [category])?.categoryId).toBe('a');
    category.name = 'Fun';
    expect(matchCategoryByKeywords('lunch', [category])).toBeNull();
    category.name = 'Dining out';
    expect(matchCategoryByKeywords('lunch', [category])?.categoryId).toBe('a');
  });

  it('finds every keyword of every language in its own text', () => {
    for (const locale of SUPPORTED_LOCALES) {
      I18n.locale = locale;
      for (const [bucket, list] of Object.entries(ownKeywords(locale))) {
        const only = [{ id: 'only', name: bucket } as Category];
        for (const keyword of list.filter(Boolean)) {
          expect([keyword, matchCategoryByKeywords(`(${keyword})`, only)?.score]).toEqual([
            keyword,
            keyword.length,
          ]);
        }
      }
    }
  });

  it('reads a very long pasted note the same way', () => {
    const buckets = referenceBuckets({});
    for (const filler of ['zqxv wqj 7391 ', '龘靐齉', 'กขค', '-!', '🍜 ', 'q']) {
      const paste = filler.repeat(Math.ceil(10_000 / filler.length));
      for (const text of [paste, `${paste} lunch`, `${paste} 午餐 ${paste}`]) {
        expect(matchKeywordBucket(text)).toBe(
          winner(referenceScores(text, buckets))?.bucket ?? null,
        );
      }
    }
  });

  it('gives nothing for an empty note or no categories', () => {
    expect(matchKeywordBucket('  ')).toBeNull();
    expect(matchCategoryByKeywords('  ', categories)).toBeNull();
    expect(matchCategoryByKeywords('lunch', [])).toBeNull();
  });
});
