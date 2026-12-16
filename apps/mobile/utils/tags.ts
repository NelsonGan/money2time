/**
 * Hashtags on transactions (utils/tags.ts).
 *
 * A tag is a short name without the "#" ("japan2026", "work-claim"): letters
 * in any script, digits, "_" and "-", up to {@link MAX_TAG_LENGTH} characters,
 * and not only digits, so "Table #2 15" keeps "#2" as text. Tags compare
 * without case: the first spelling the user used is the one kept
 * ({@link snapTagCasing}). A transaction stores them as a JSON array in its
 * `tags` column (migration 111), in the order they were added.
 */

export const MAX_TAG_LENGTH = 32;
export const MAX_TAGS_PER_ENTRY = 10;

/** The empty tag list most transactions share, so a row without tags allocates nothing. */
export const NO_TAGS: readonly string[] = Object.freeze([]) as readonly string[];

const NOT_TAG_CHARS = /[^\p{L}\p{N}\p{M}_-]+/gu;
const ONLY_DIGITS = /^[\d_-]+$/;
// "#" or the full-width "＃" Chinese, Japanese and Korean keyboards type.
const HAS_HASH = /[#＃]/u;
const LEADING_HASHES = /^[#＃]+/u;
// A "#" at the start or after whitespace, then the run of non-space,
// non-"#" characters after it.
const HASHTAG_TOKEN = /(^|\s)[#＃]([^\s#＃]+)/gu;
// The same, ending where the text ends.
const HASHTAG_AT_END = /(^|\s)[#＃]([^\s#＃]*)$/u;

/** Text without the "#"s it starts with ("#trip" gives "trip"). */
export function stripLeadingHashes(text: string): string {
  return text.replace(LEADING_HASHES, '');
}

/** Tags as a row shows them: "#japan2026 #work". */
export function formatTagList(tags: readonly string[]): string {
  return tags.map((tag) => `#${tag}`).join(' ');
}

/** The comparison key of a tag: tags that differ only in case are one tag. */
export function tagKey(name: string): string {
  return name.toLowerCase();
}

/**
 * A tag name as stored, or null when nothing usable is left: leading "#"s,
 * spaces and punctuation are dropped, and the result is cut to
 * {@link MAX_TAG_LENGTH}.
 */
export function normalizeTagName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw
    .normalize('NFC')
    .replace(/^[#＃\s]+/u, '')
    .replace(NOT_TAG_CHARS, '')
    .replace(/^[-_]+|[-_]+$/g, '');
  // Cut by characters, not UTF-16 units, so no emoji or rare CJK is halved.
  const chars = Array.from(cleaned);
  const name = chars.length > MAX_TAG_LENGTH ? chars.slice(0, MAX_TAG_LENGTH).join('') : cleaned;
  if (!name || ONLY_DIGITS.test(name)) return null;
  return name;
}

/**
 * A clean tag list: every name normalized, repeats (in any case) dropped,
 * first spelling kept, at most {@link MAX_TAGS_PER_ENTRY}.
 */
export function normalizeTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const value of raw) {
    const name = normalizeTagName(value);
    if (!name) continue;
    const key = tagKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(name);
    if (tags.length >= MAX_TAGS_PER_ENTRY) break;
  }
  return tags;
}

/** The tags a `tags` column holds; anything unreadable reads as none. */
export function parseTagsColumn(value: unknown): readonly string[] {
  if (typeof value !== 'string' || value.length < 3) return NO_TAGS;
  try {
    const tags = normalizeTags(JSON.parse(value));
    return tags.length > 0 ? tags : NO_TAGS;
  } catch {
    return NO_TAGS;
  }
}

/** The `tags` column value for a tag list: NULL for none. */
export function serializeTags(tags: readonly string[] | null | undefined): string | null {
  const clean = normalizeTags(tags ?? []);
  return clean.length > 0 ? JSON.stringify(clean) : null;
}

/** Whether two tag lists hold the same tags in the same order (case counts). */
export function sameTags(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  for (let index = 0; index < a.length; index += 1) {
    if (a[index] !== b[index]) return false;
  }
  return true;
}

/** Whether a list holds a tag, in any case. */
export function hasTag(tags: readonly string[], name: string): boolean {
  const key = tagKey(name);
  return tags.some((tag) => tagKey(tag) === key);
}

/**
 * Each tag spelled the way the user first wrote it: "Japan2026" becomes
 * "japan2026" when that is the tag already in use.
 */
export function snapTagCasing(
  tags: readonly string[],
  known: ReadonlyMap<string, string>,
): string[] {
  return tags.map((tag) => known.get(tagKey(tag)) ?? tag);
}

/** `tags` plus `added` (skipping any already there) without `removed`. */
export function editTags(
  tags: readonly string[],
  added: readonly string[] = [],
  removed: readonly string[] = [],
): string[] {
  const removedKeys = new Set(removed.map(tagKey));
  return normalizeTags([...tags, ...added].filter((tag) => !removedKeys.has(tagKey(tag))));
}

export interface ExtractedHashtags {
  /** The text with the tags taken out and its spaces tidied. */
  text: string;
  tags: string[];
}

const TAG_CHAR = /[\p{L}\p{N}\p{M}_-]/u;

/**
 * A "#token" body as a tag and the punctuation typed after it ("alice,"
 * gives "alice" and ","), so the punctuation stays in the text. Null when
 * the body makes no tag: only digits ("#2"), or punctuation inside it
 * ("#v1.2"), which stays text whole.
 */
function splitTagBody(body: string): { name: string; rest: string } | null {
  const match = /^([\p{L}\p{N}\p{M}_-]+)(.*)$/su.exec(body.normalize('NFC'));
  if (!match || TAG_CHAR.test(match[2] ?? '')) return null;
  const name = normalizeTagName(match[1]);
  return name ? { name, rest: match[2] ?? '' } : null;
}

/** Joins the text before a taken "#tag" with what followed it. */
function joinAround(head: string, rest: string, tail: string): string {
  // Punctuation that followed the tag closes up to the word before it.
  if (rest)
    return `${head.replace(/\s+$/u, '')}${rest}${tail ? ` ${tail.replace(/^\s+/u, '')}` : ' '}`;
  return head && tail && /\s$/u.test(head) ? head + tail.replace(/^\s+/u, '') : head + tail;
}

/**
 * Takes the "#tags" out of typed text ("Ramen 38 #japan2026" gives "Ramen 38"
 * and ["japan2026"]). A "#" that makes no tag ("#2", a lone "#", "#v1.2")
 * stays in the text, so does punctuation after a tag ("#trip," keeps the
 * comma), and so does every tag past the {@link MAX_TAGS_PER_ENTRY}th.
 */
export function extractHashtags(raw: string): ExtractedHashtags {
  if (!HAS_HASH.test(raw)) return { text: raw, tags: [] };
  const found: string[] = [];
  const keys = new Set<string>();
  const text = raw.replace(HASHTAG_TOKEN, (match, lead: string, body: string) => {
    const split = splitTagBody(body);
    if (!split) return match;
    const key = tagKey(split.name);
    if (!keys.has(key)) {
      if (keys.size >= MAX_TAGS_PER_ENTRY) return match;
      keys.add(key);
      found.push(split.name);
    }
    return /^\p{P}/u.test(split.rest) ? split.rest : lead + split.rest;
  });
  return { text: text.replace(/\s+/g, ' ').trim(), tags: found };
}

/** The "#tag" the user is typing in a field: where its "#" is, and what follows it. */
export interface TypedHashtag {
  start: number;
  body: string;
}

export interface HashtagTyping {
  /** The tag the edit finished, taken out of the text; null when none. */
  taken: ExtractedHashtags | null;
  /** The "#tag" still being typed after the edit, for the next one. */
  typing: TypedHashtag | null;
}

function typedHashtagAt(text: string, start: number): TypedHashtag | null {
  if (!HAS_HASH.test(text[start] ?? '') || (start > 0 && !/\s/u.test(text[start - 1] ?? ''))) {
    return null;
  }
  return { start, body: /^[^\s#＃]*/u.exec(text.slice(start + 1))?.[0] ?? '' };
}

/**
 * Follows a field's edits one keystroke at a time, so only a "#tag" the user
 * types becomes a tag: typing into a "#token" marks it as being typed, and
 * the space typed right after it finishes it (at the end of the text or in
 * the middle), taking it out of the text. A "#" already in the text, a paste
 * or a space typed anywhere else takes nothing.
 */
export function trackHashtagTyping(
  previous: string,
  next: string,
  typing: TypedHashtag | null,
): HashtagTyping {
  const none: HashtagTyping = { taken: null, typing: null };
  if (!HAS_HASH.test(next)) return none;
  let at = 0;
  if (next.length === previous.length + 1) {
    while (at < previous.length && previous[at] === next[at]) at += 1;
    if (next.slice(at + 1) !== previous.slice(at)) return none;
    if (!/\s/u.test(next[at] ?? '')) {
      // A character typed: a "#tag" is being typed when it lands in one.
      const match = HASHTAG_AT_END.exec(next.slice(0, at + 1));
      if (!match) return none;
      return { taken: null, typing: typedHashtagAt(next, match.index + match[1].length) };
    }
    // A space typed: in a run of them, the one typed is taken to be the first.
    while (at > 0 && next[at - 1] === next[at]) at -= 1;
    const match = HASHTAG_AT_END.exec(next.slice(0, at));
    if (!match || !typing || match.index + match[1].length !== typing.start) return none;
    const split = splitTagBody(match[2]);
    if (!split) return none;
    const head = next.slice(0, typing.start);
    return {
      taken: { text: joinAround(head, split.rest, next.slice(at + 1)), tags: [split.name] },
      typing: null,
    };
  }
  if (typing && next.length === previous.length - 1) {
    // A character deleted inside the tag being typed keeps it going.
    while (at < next.length && previous[at] === next[at]) at += 1;
    if (next.slice(at) !== previous.slice(at + 1)) return none;
    if (at <= typing.start || at > typing.start + typing.body.length) return none;
    return { taken: null, typing: typedHashtagAt(next, typing.start) };
  }
  return none;
}

/**
 * The "#tag" still being typed at the end of the text (`typing`, from
 * {@link trackHashtagTyping}), taken out ("Lunch #trip" gives "Lunch" and
 * ["trip"]); the text as it is otherwise.
 */
export function takeTrailingHashtag(raw: string, typing: TypedHashtag | null): ExtractedHashtags {
  const match = typing ? HASHTAG_AT_END.exec(raw) : null;
  if (!match || match.index + match[1].length !== typing?.start) return { text: raw, tags: [] };
  const split = splitTagBody(match[2]);
  if (!split) return { text: raw, tags: [] };
  return { text: (raw.slice(0, match.index).trimEnd() + split.rest).trimEnd(), tags: [split.name] };
}

export interface HashtagQuery {
  /** What is typed after the "#" so far (may be empty). */
  query: string;
  /** Where the "#" is in the text. */
  start: number;
  /** Where the token ends (the cursor). */
  end: number;
}

/**
 * The "#tag" being typed at the cursor (the end of the text by default), for
 * showing tag suggestions; null when the cursor is not in one.
 */
export function activeHashtagQuery(
  text: string,
  cursor: number = text.length,
): HashtagQuery | null {
  const before = text.slice(0, cursor);
  const match = HASHTAG_AT_END.exec(before);
  if (!match) return null;
  const start = match.index + match[1].length;
  // The cursor in the middle of a word ("#jap|an") completes the whole word.
  const rest = /^[^\s#＃]*/u.exec(text.slice(cursor))?.[0] ?? '';
  return { query: match[2] + rest, start, end: cursor + rest.length };
}

/** Replaces the "#tag" being typed with a picked tag and a space after it. */
export function completeHashtag(text: string, token: HashtagQuery, tag: string): string {
  const after = text.slice(token.end).replace(/^\s+/, '');
  return `${text.slice(0, token.start)}#${tag} ${after}`;
}

/** One tag in use, for suggestions and the Tags page. */
export interface TagUsage {
  name: string;
  /** Entries carrying it. */
  count: number;
  /** The latest entry's date (ISO), for ordering by recent use. */
  lastUsed: string;
}

/**
 * Every tag on the given entries, most recently used first. The spelling
 * kept is the one on the latest entry.
 */
export function collectTagUsage(
  transactions: readonly { tags: readonly string[]; date: string }[],
): TagUsage[] {
  const byKey = new Map<string, TagUsage>();
  for (const transaction of transactions) {
    if (transaction.tags.length === 0) continue;
    for (const name of transaction.tags) {
      const key = tagKey(name);
      const usage = byKey.get(key);
      if (!usage) {
        byKey.set(key, { name, count: 1, lastUsed: transaction.date });
        continue;
      }
      usage.count += 1;
      if (transaction.date > usage.lastUsed) {
        usage.lastUsed = transaction.date;
        usage.name = name;
      }
    }
  }
  return [...byKey.values()].sort(
    (a, b) =>
      (a.lastUsed < b.lastUsed ? 1 : a.lastUsed > b.lastUsed ? -1 : 0) ||
      b.count - a.count ||
      (a.name < b.name ? -1 : 1),
  );
}

/** Tag spellings in use by key, for {@link snapTagCasing}. */
export function knownTagSpellings(usage: readonly TagUsage[]): Map<string, string> {
  return new Map(usage.map((tag) => [tagKey(tag.name), tag.name]));
}

export interface TagUsageIndex {
  /** Every tag in use, most recently used first. */
  usage: TagUsage[];
  /** Spellings by key, for {@link snapTagCasing}. */
  spellings: Map<string, string>;
}

const usageIndexCache = new WeakMap<object, TagUsageIndex>();

/**
 * The tags in use on a transaction list, worked out once per list: every
 * screen asking about the same list shares one pass over it.
 */
export function tagUsageIndexOf(
  transactions: readonly { tags: readonly string[]; date: string }[],
): TagUsageIndex {
  const cached = usageIndexCache.get(transactions);
  if (cached) return cached;
  const usage = collectTagUsage(transactions);
  const index = { usage, spellings: knownTagSpellings(usage) };
  usageIndexCache.set(transactions, index);
  return index;
}

/**
 * Tags to suggest for what is typed after a "#": those starting with it
 * first, then those containing it, each in order of recent use. An empty
 * query suggests the most recent ones. Tags in `exclude` are left out.
 */
export function suggestTags(
  usage: readonly TagUsage[],
  query: string,
  exclude: readonly string[] = [],
  limit = 8,
): TagUsage[] {
  const excluded = new Set(exclude.map(tagKey));
  const needle = tagKey(stripLeadingHashes(query.trim()));
  const starts: TagUsage[] = [];
  const contains: TagUsage[] = [];
  for (const tag of usage) {
    const key = tagKey(tag.name);
    if (excluded.has(key)) continue;
    if (!needle || key.startsWith(needle)) starts.push(tag);
    else if (key.includes(needle)) contains.push(tag);
  }
  return [...starts, ...contains].slice(0, limit);
}
