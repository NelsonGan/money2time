/**
 * Offline split-bill friend presets: saved lists of friends that can be added
 * to a split bill (or an offline album) in one tap.
 *
 * Pure helpers so storage validation, deduplication, and application onto an
 * active split bill can be tested without React or SQLite.
 */

import type { SplitPreset } from '~/types';

export const MAX_SPLIT_PRESETS = 20;
export const MAX_SPLIT_PRESET_MEMBERS = 20;
const MAX_PRESET_NAME = 40;
const MAX_MEMBER_NAME = 40;

export function cleanPresetName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, MAX_PRESET_NAME);
}

export function cleanPresetMemberName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, MAX_MEMBER_NAME);
}

/** Deduplicate member names case-insensitively while preserving order. */
export function normalizePresetMembers(members: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of members) {
    const cleaned = cleanPresetMemberName(raw);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
    if (result.length >= MAX_SPLIT_PRESET_MEMBERS) break;
  }
  return result;
}

/** Parse `settings.splitPresetsJson` defensively: corrupt rows never throw. */
export function parseSplitPresets(raw: string | null | undefined): SplitPreset[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seenIds = new Set<string>();
    const presets: SplitPreset[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const row = item as Record<string, unknown>;
      const id = typeof row.id === 'string' ? row.id.trim() : '';
      const name = typeof row.name === 'string' ? cleanPresetName(row.name) : '';
      if (!id || !name || seenIds.has(id)) continue;
      if (!Array.isArray(row.members)) continue;
      const members = normalizePresetMembers(
        row.members.filter((entry): entry is string => typeof entry === 'string'),
      );
      if (members.length === 0) continue;
      seenIds.add(id);
      presets.push({ id, name, members });
      if (presets.length >= MAX_SPLIT_PRESETS) break;
    }
    return presets;
  } catch {
    return [];
  }
}

export function serializeSplitPresets(presets: readonly SplitPreset[]): string | null {
  if (presets.length === 0) return null;
  return JSON.stringify(
    presets.slice(0, MAX_SPLIT_PRESETS).map((preset) => ({
      id: preset.id,
      name: cleanPresetName(preset.name),
      members: normalizePresetMembers(preset.members),
    })),
  );
}

export type SplitPresetError = 'blank_name' | 'no_members' | 'name_taken' | 'full';

/** Add a new preset, or explain why it could not be saved. */
export function withSplitPresetAdded(
  presets: readonly SplitPreset[],
  input: { id: string; name: string; members: readonly string[] },
): SplitPreset[] | SplitPresetError {
  const name = cleanPresetName(input.name);
  if (!name) return 'blank_name';
  const members = normalizePresetMembers(input.members);
  if (members.length === 0) return 'no_members';
  if (presets.length >= MAX_SPLIT_PRESETS) return 'full';
  const key = name.toLowerCase();
  if (presets.some((preset) => preset.name.toLowerCase() === key)) return 'name_taken';
  return [...presets, { id: input.id, name, members }];
}

export function withSplitPresetRemoved(presets: readonly SplitPreset[], id: string): SplitPreset[] {
  return presets.filter((preset) => preset.id !== id);
}

/**
 * Which member names from `preset` are not yet present in `existingNames`
 * (case-insensitive). Used when applying a preset to an open split bill or
 * an offline album without creating duplicate rows.
 */
export function missingPresetMembers(
  preset: Pick<SplitPreset, 'members'>,
  existingNames: readonly string[],
): string[] {
  const existing = new Set(
    existingNames.map((name) => cleanPresetMemberName(name).toLowerCase()).filter(Boolean),
  );
  return preset.members.filter((member) => !existing.has(member.toLowerCase()));
}

/** True when every member of `preset` is already represented in `existingNames`. */
export function isPresetActiveInSplit(
  preset: Pick<SplitPreset, 'members'>,
  existingNames: readonly string[],
): boolean {
  return preset.members.length > 0 && missingPresetMembers(preset, existingNames).length === 0;
}
