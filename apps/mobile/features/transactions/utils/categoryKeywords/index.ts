import { I18n } from '~/lib/i18n';
import type { Category } from '~/types';

import da from './da';
import de from './de';
import type { KeywordCategoryKey } from './en';
import en from './en';
import es from './es';
import fil from './fil';
import fr from './fr';
import hi from './hi';
import id from './id';
import it from './it';
import ja from './ja';
import ko from './ko';
import ms from './ms';
import nb from './nb';
import nl from './nl';
import pl from './pl';
import pt from './pt';
import ru from './ru';
import sv from './sv';
import th from './th';
import tr from './tr';
import uk from './uk';
import vi from './vi';

export type { KeywordCategoryKey } from './en';

const CORE_KEYWORDS = en;

const LOCALE_EXTENSIONS: Partial<Record<string, Partial<Record<KeywordCategoryKey, string[]>>>> = {
  da,
  de,
  es,
  fil,
  fr,
  hi,
  id,
  it,
  ja,
  ko,
  ms,
  nb,
  nl,
  pl,
  pt,
  ru,
  sv,
  th,
  tr,
  uk,
  vi,
};

export const CATEGORY_KEYWORDS: Record<KeywordCategoryKey, string[]> = Object.fromEntries(
  (Object.entries(CORE_KEYWORDS) as [KeywordCategoryKey, string[]][]).map(([key, list]) => [
    key,
    Array.from(new Set(list)),
  ]),
) as Record<KeywordCategoryKey, string[]>;

export const CATEGORY_NAME_TO_KEY: Record<string, KeywordCategoryKey[]> = {
  food: ['food'],
  'food & dining': ['food'],
  'food and dining': ['food'],
  dining: ['food'],
  restaurant: ['food'],
  restaurants: ['food'],
  groceries: ['groceries'],
  grocery: ['groceries'],
  transport: ['transport'],
  transportation: ['transport'],
  travel: ['travel'],
  housing: ['housing'],
  rent: ['housing'],
  bills: ['bills'],
  utilities: ['bills'],
  healthcare: ['healthcare'],
  health: ['healthcare'],
  medical: ['healthcare'],
  shopping: ['shopping'],
  entertainment: ['entertainment'],
  education: ['education'],
  pets: ['pets'],
  fitness: ['fitness'],
  'health & fitness': ['fitness', 'healthcare'],
  gifts: ['gifts'],
  donations: ['gifts'],
  salary: ['salary'],
  income: ['salary'],
  wages: ['salary'],
  investment: ['investment'],
  investments: ['investment'],
  refund: ['refund'],
  refunds: ['refund'],
  cashback: ['refund'],
};

const HAS_CJK_PATTERN = /[㐀-鿿豈-﫿]/;

function escapeRegex(input: string) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isCjk(text: string) {
  return HAS_CJK_PATTERN.test(text);
}

const BUCKETS = Object.keys(CATEGORY_KEYWORDS) as KeywordCategoryKey[];

/** Keywords of one length, each with the buckets it is in (bit `i` is `BUCKETS[i]`). */
interface KeywordGroup {
  /** The keyword's own length: the longest keyword in a text wins. */
  score: number;
  /** How many characters of the text it covers. */
  length: number;
  /** Chinese matches anywhere in the text as typed, the rest as whole words in any case. */
  cjk: boolean;
  buckets: Map<string, number>;
}

// Each character's fold, remembered: on Android every `toUpperCase` is a call into Java.
const foldedChars = new Map<string, string>();

/**
 * Folds lowercased text the way a RegExp's `i` flag compares it: one character
 * at a time in upper case, leaving a character alone when that would make it
 * longer (ß) or turn it into ASCII (ı, ſ). ASCII stays in lower case.
 */
function foldCase(lower: string): string {
  return lower.replace(/[^\x00-\x7f]/g, (char) => {
    let folded = foldedChars.get(char);
    if (folded === undefined) {
      const upper = char.toUpperCase();
      folded = upper.length === 1 && upper.charCodeAt(0) > 127 ? upper : char;
      foldedChars.set(char, folded);
    }
    return folded;
  });
}

function groupKeywords(
  keywords: Partial<Record<KeywordCategoryKey, string[]>>,
): Map<string, KeywordGroup> {
  const groups = new Map<string, KeywordGroup>();
  BUCKETS.forEach((bucket, index) => {
    for (const keyword of keywords[bucket] ?? []) {
      if (!keyword) continue;
      const cjk = isCjk(keyword);
      const needle = cjk ? keyword : foldCase(keyword.toLowerCase());
      const groupKey = `${keyword.length} ${needle.length} ${cjk}`;
      let group = groups.get(groupKey);
      if (!group) {
        group = { score: keyword.length, length: needle.length, cjk, buckets: new Map() };
        groups.set(groupKey, group);
      }
      group.buckets.set(needle, (group.buckets.get(needle) ?? 0) | (1 << index));
    }
  });
  return groups;
}

// Looking the text's own words up in these tables replaces running a RegExp per
// keyword (~6,600 of them) on every keystroke. Built on first use and kept: the
// core (EN + ZH + MY/SG + US) once, and what the app's language adds to it.
let coreGroups: KeywordGroup[] | null = null;
const localeGroupsCache = new Map<string, KeywordGroup[]>();

function getKeywordGroups(locale: string): KeywordGroup[] {
  coreGroups ??= [...groupKeywords(CATEGORY_KEYWORDS).values()].sort((a, b) => b.score - a.score);
  const ext = LOCALE_EXTENSIONS[locale];
  if (!ext) return coreGroups;
  let groups = localeGroupsCache.get(locale);
  if (!groups) {
    groups = [...coreGroups, ...groupKeywords(ext).values()].sort((a, b) => b.score - a.score);
    localeGroupsCache.set(locale, groups);
  }
  return groups;
}

/** Whether the character at `index` is a-z or 0-9; the text's ends are not. */
function isWordChar(text: string, index: number): boolean {
  const code = text.charCodeAt(index);
  return (code >= 97 && code <= 122) || (code >= 48 && code <= 57);
}

/**
 * The bucket of the longest keyword in a text, among the buckets in `allowed`
 * (a bit each); the first bucket in order when keywords of that length tie.
 */
function longestKeyword(
  text: string,
  allowed: number,
): { bucket: KeywordCategoryKey; score: number } | null {
  const folded = foldCase(text.toLowerCase());
  const wordStarts: number[] = [];
  for (let i = 0; i < folded.length; i++) {
    if (!isWordChar(folded, i - 1)) wordStarts.push(i);
  }
  const hasCjk = isCjk(text);

  let found = 0;
  let score = 0;
  for (const group of getKeywordGroups(I18n.locale ?? 'en')) {
    // Longest first: once a length has matched, nothing shorter can win.
    if (found && group.score < score) break;
    const { length, buckets } = group;
    let matched = 0;
    if (!group.cjk) {
      for (const start of wordStarts) {
        const end = start + length;
        if (end > folded.length) break;
        if (!isWordChar(folded, end)) matched |= buckets.get(folded.slice(start, end)) ?? 0;
      }
    } else if (hasCjk) {
      for (let start = 0; start + length <= text.length; start++) {
        matched |= buckets.get(text.slice(start, start + length)) ?? 0;
      }
    }
    matched &= allowed;
    if (matched) {
      found |= matched;
      score = group.score;
    }
  }
  // The lowest set bit is the first bucket.
  return found ? { bucket: BUCKETS[31 - Math.clz32(found & -found)], score } : null;
}

// Compiled once at module load; a name with no alias runs all of them.
const COMPILED_ALIASES: { pattern: RegExp; keys: KeywordCategoryKey[] }[] = Object.entries(
  CATEGORY_NAME_TO_KEY,
)
  .filter(([aliasName]) => aliasName.length >= 3)
  .map(([aliasName, keys]) => ({
    pattern: new RegExp(`(?:^|[^a-z0-9])${escapeRegex(aliasName)}(?:[^a-z0-9]|$)`, 'i'),
    keys,
  }));

function categoryKeyForName(name: string): KeywordCategoryKey[] {
  const lower = name.trim().toLowerCase();
  if (!lower) return [];
  if (CATEGORY_NAME_TO_KEY[lower]) return CATEGORY_NAME_TO_KEY[lower];

  // Word-boundary alias match — only consider an alias matched if the alias
  // appears as a whole word in the user-provided category name. The old
  // implementation used `includes`, which falsely matched short user category
  // names (e.g. a category named "x" would match every alias containing "x").
  for (const { pattern, keys } of COMPILED_ALIASES) {
    if (pattern.test(lower)) return keys;
  }
  return [];
}

// Every keystroke asks for the same few names, so each one's answer is kept. It
// depends on the name alone, not the app's language: a renamed category is a
// new name. Emptied when full, so old names cannot pile up.
const MAX_REMEMBERED_NAMES = 500;
const keysByName = new Map<string, KeywordCategoryKey[]>();

function rememberedKeysForName(name: string): KeywordCategoryKey[] {
  let keys = keysByName.get(name);
  if (!keys) {
    keys = categoryKeyForName(name);
    if (keysByName.size >= MAX_REMEMBERED_NAMES) keysByName.clear();
    keysByName.set(name, keys);
  }
  return keys;
}

interface MatchResult {
  categoryId: string;
  score: number;
}

/**
 * Resolve which user-category should own each keyword bucket.
 * Priority: user override (categoryMap) → name-based auto-detection.
 * Returns Map<KeywordCategoryKey, categoryId> with only buckets that resolve to
 * a category that exists in the provided candidate list.
 */
export function resolveBucketCategoryIds(
  categories: Category[],
  categoryMap: Partial<Record<string, string>> = {},
): Map<KeywordCategoryKey, string> {
  const candidateIds = new Set(categories.map((c) => c.id));
  const categoryKeys = categories.map((c) => rememberedKeysForName(c.name));
  const result = new Map<KeywordCategoryKey, string>();
  BUCKETS.forEach((bucket) => {
    const override = categoryMap[bucket];
    if (override && candidateIds.has(override)) {
      result.set(bucket, override);
      return;
    }
    // Fall back to name-based auto-detection
    const index = categoryKeys.findIndex((keys) => keys.includes(bucket));
    if (index !== -1) result.set(bucket, categories[index].id);
  });
  return result;
}

/**
 * The keyword bucket a text reads as ("Lunch" → `food`), the longest keyword
 * winning, in the app's language; null when no keyword is in it.
 */
export function matchKeywordBucket(text: string): KeywordCategoryKey | null {
  const normalized = text.trim();
  if (!normalized) return null;
  return longestKeyword(normalized, -1)?.bucket ?? null;
}

export function matchCategoryByKeywords(
  text: string,
  categories: Category[],
  categoryMap: Partial<Record<string, string>> = {},
): MatchResult | null {
  const normalized = text.trim();
  if (!normalized) return null;

  const bucketToCategoryId = resolveBucketCategoryIds(categories, categoryMap);
  if (bucketToCategoryId.size === 0) return null;

  let allowed = 0;
  bucketToCategoryId.forEach((_, bucket) => {
    allowed |= 1 << BUCKETS.indexOf(bucket);
  });
  const best = longestKeyword(normalized, allowed);
  return best && { categoryId: bucketToCategoryId.get(best.bucket)!, score: best.score };
}
