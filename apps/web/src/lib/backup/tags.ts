/**
 * A transaction's hashtags, as the app stores them (its migration 111): a
 * JSON array of names without the "#" in the `tags` column, NULL for none. Read with the app's rules (`utils/tags.ts`): letters in any
 * script, digits, "_" and "-", up to 32 characters, not only digits, tags that
 * differ only in case kept once, at most ten. The dashboard shows and filters
 * by them and never edits them, so an edit from here leaves a row's tags as
 * they were. Rows from an app that predates tags have no column. No imports,
 * so the tests can load it.
 */

const MAX_TAG_LENGTH = 32;
const MAX_TAGS = 10;
const NOT_TAG_CHARS = /[^\p{L}\p{N}\p{M}_-]+/gu;

function tagName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw
    .normalize("NFC")
    .replace(/^[#＃\s]+/u, "")
    .replace(NOT_TAG_CHARS, "")
    .replace(/^[-_]+|[-_]+$/g, "");
  // Cut by characters, as the app does, so no rare CJK character is halved.
  const chars = Array.from(cleaned);
  const name = chars.length > MAX_TAG_LENGTH ? chars.slice(0, MAX_TAG_LENGTH).join("") : cleaned;
  return name && !/^[\d_-]+$/.test(name) ? name : null;
}

/** The comparison key: tags that differ only in case are one tag. */
export function tagKey(name: string): string {
  return name.toLowerCase();
}

/** A row's tags in the order they were added; none when the column is empty or unreadable. */
export function tagsOf(row: { tags?: string | null }): string[] {
  if (typeof row.tags !== "string" || row.tags.length < 3) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(row.tags);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const value of parsed) {
    const name = tagName(value);
    if (!name || seen.has(tagKey(name))) continue;
    seen.add(tagKey(name));
    tags.push(name);
    if (tags.length >= MAX_TAGS) break;
  }
  return tags;
}
