import {
  isPresetActiveInSplit,
  MAX_SPLIT_PRESETS,
  missingPresetMembers,
  normalizePresetMembers,
  parseSplitPresets,
  serializeSplitPresets,
  withSplitPresetAdded,
  withSplitPresetRemoved,
} from '~/features/transactions/lib/splitPresets';

describe('splitPresets', () => {
  it('normalizes and deduplicates member names case-insensitively', () => {
    expect(normalizePresetMembers(['  Aisha ', 'kai', 'AISHA', '', '  Mei  Ling  '])).toEqual([
      'Aisha',
      'kai',
      'Mei Ling',
    ]);
  });

  it('round-trips presets through JSON and ignores corrupt data', () => {
    const serialized = serializeSplitPresets([
      { id: 'p1', name: 'Bali Crew', members: ['Aisha', 'Kai', 'Mei'] },
    ]);
    expect(serialized).not.toBeNull();
    expect(parseSplitPresets(serialized)).toEqual([
      { id: 'p1', name: 'Bali Crew', members: ['Aisha', 'Kai', 'Mei'] },
    ]);
    expect(parseSplitPresets(null)).toEqual([]);
    expect(parseSplitPresets('{bad json')).toEqual([]);
    expect(parseSplitPresets('[{"id":"x","name":"Empty","members":[]}]')).toEqual([]);
    expect(serializeSplitPresets([])).toBeNull();
  });

  it('validates names, members, duplicates, and capacity when adding', () => {
    expect(withSplitPresetAdded([], { id: 'p1', name: '   ', members: ['Aisha'] })).toBe(
      'blank_name',
    );
    expect(withSplitPresetAdded([], { id: 'p1', name: 'Trip', members: ['  '] })).toBe(
      'no_members',
    );

    const added = withSplitPresetAdded([], {
      id: 'p1',
      name: 'Bali Crew',
      members: ['Aisha', 'Kai'],
    });
    expect(Array.isArray(added)).toBe(true);
    if (!Array.isArray(added)) return;

    expect(withSplitPresetAdded(added, { id: 'p2', name: 'bali crew', members: ['Mei'] })).toBe(
      'name_taken',
    );

    const full = Array.from({ length: MAX_SPLIT_PRESETS }, (_, i) => ({
      id: `p${i}`,
      name: `Group ${i}`,
      members: ['Aisha'],
    }));
    expect(withSplitPresetAdded(full, { id: 'extra', name: 'Extra', members: ['Kai'] })).toBe(
      'full',
    );

    expect(withSplitPresetRemoved(added, 'p1')).toEqual([]);
  });

  it('computes missing members and active state against existing split rows', () => {
    const preset = { members: ['Aisha', 'Kai', 'Mei'] };
    expect(missingPresetMembers(preset, ['aisha', 'Raj'])).toEqual(['Kai', 'Mei']);
    expect(isPresetActiveInSplit(preset, ['Aisha', 'Kai'])).toBe(false);
    expect(isPresetActiveInSplit(preset, ['aisha', 'KAI', 'mei', 'Raj'])).toBe(true);
  });
});
