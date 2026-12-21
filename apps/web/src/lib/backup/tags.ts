// Mobile migration 113 stores space-separated hashtags. Older backups and
// synthetic rows (e.g. split repayments) have no tags.
export function tagsOf(value: unknown): string[] {
  if (typeof value !== "string") return [];
  return [...new Set(value.normalize().toLowerCase().split(/\s+/).filter((tag) => /^#[\p{L}\p{N}_][\p{L}\p{M}\p{N}_-]*$/u.test(tag)))];
}

export function hasTags(tags: string[] | undefined, selected: string[]) {
  return selected.every((tag) => tags?.includes(tag));
}
