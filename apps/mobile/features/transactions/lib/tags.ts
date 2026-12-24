// Store complete tokens, separated by a single space. Notes and older titles
// containing '#' stay untouched unless the user typed them in Quick Entry.
const HASHTAG = /(^|\s)(#[\p{L}\p{N}_][\p{L}\p{M}\p{N}_-]*)(?=\s|$)/gu;

export function extractTags(input: string) {
  const tags = new Set<string>();
  const text = input.replace(HASHTAG, (_, space: string, tag: string) => {
    tags.add(tag.normalize().toLowerCase());
    return space;
  });
  return { text: text.trim(), tags: [...tags].join(' ') };
}

// Backups and sync can contain older or malformed rows. Accept only complete
// tokens, the same as the dashboard, and keep one spelling per tag.
export function storedTags(value: unknown) {
  if (typeof value !== 'string' || !value) return null;
  return extractTags(value).tags || null;
}

/** Accept a name with or without its #, or a pasted list of hashtags. */
export function tagsFromInput(input: string): string[] {
  const { text, tags } = extractTags('#' + input.trim().replace(/^#/, ''));
  return text || !tags ? [] : tags.split(' ');
}

export function activeTag(input: string) {
  return input.match(/(?:^|\s)(#[\p{L}\p{N}\p{M}_-]*)$/u)?.[1] ?? null;
}

type Tagged = { tags?: string | null };

/** Most used first, with ties in ledger order (newest first). */
export function tagCounts(rows: readonly Tagged[]) {
  const counts = new Map<string, number>();
  for (const row of rows) {
    if (!row.tags) continue;
    for (const tag of row.tags.split(' ')) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return counts;
}

/** Most used first, with ties in ledger order (newest first). */
export function tagsFromCounts(counts: ReadonlyMap<string, number>) {
  return [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)!);
}

/** Most used first, with ties in ledger order (newest first). */
export function suggestedTags(rows: readonly Tagged[]) {
  return tagsFromCounts(tagCounts(rows));
}

/** Maximum unselected suggested tag chips shown inline before the "+N" All Tags pill. */
export const TOP_SUGGESTED_TAGS = 6;

/**
 * Order tag filter chips: selected tags stay pinned first. When `strictQuery`
 * is true (or the query starts with `#`), unselected tags are narrowed to
 * substring matches; otherwise matches are promoted ahead of the rest so the
 * user can combine a text query with any tag.
 */
export function filterTagOptions(
  allTags: readonly string[],
  selectedTags: readonly string[],
  query = '',
  options?: { strictQuery?: boolean },
) {
  const trimmed = query.trim();
  const needle = trimmed.normalize().toLowerCase().replace(/^#/, '');
  const rest = allTags.filter((tag) => !selectedTags.includes(tag));
  if (!needle) return [...selectedTags, ...rest];
  const matches = rest.filter((tag) => tag.includes(needle));
  if (options?.strictQuery || trimmed.startsWith('#')) {
    return [...selectedTags, ...matches];
  }
  const others = rest.filter((tag) => !tag.includes(needle));
  return [...selectedTags, ...matches, ...others];
}

/** Cap inline unselected suggestions to the top N, returning how many remain for the "All" sheet. */
export function visibleTagOptions(
  orderedTags: readonly string[],
  selectedTags: readonly string[],
  limit = TOP_SUGGESTED_TAGS,
) {
  const selectedCount = selectedTags.length;
  const maxVisible = selectedCount + limit;
  if (orderedTags.length <= maxVisible) {
    return { visible: [...orderedTags], hiddenCount: 0 };
  }
  return {
    visible: orderedTags.slice(0, maxVisible),
    hiddenCount: orderedTags.length - maxVisible,
  };
}

export function taggedTransactions<T extends Tagged>(
  rows: readonly T[],
  selected: string[],
  query = '',
) {
  return rows.filter(({ tags }) => {
    if (!tags) return false;
    if (!selected.length && !query) return true;
    const tokens = tags.split(' ');
    return (
      (!query || tokens.some((tag) => tag.includes(query))) &&
      selected.every((tag) => tokens.includes(tag))
    );
  });
}

export function toggleTag(tags: string[], tag: string) {
  return tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag];
}
