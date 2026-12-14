// A hashtag starts a whitespace-delimited token. URL fragments and C# stay literal.
const hashtagPattern = /(^|\s)(#[\p{L}\p{N}_][\p{L}\p{M}\p{N}_-]*)/gu;

export function splitHashtags(value: string | null | undefined) {
  const source = value ?? '';
  if (!source.includes('#')) return { text: source, tags: [] as string[] };
  const unique = new Map<string, string>();
  const text = source.replace(hashtagPattern, (_match, space: string, tag: string) => {
    const key = tag.normalize('NFC').toLowerCase();
    if (!unique.has(key)) unique.set(key, tag);
    return space;
  });
  return { text, tags: [...unique.values()] };
}
