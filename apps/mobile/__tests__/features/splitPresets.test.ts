import {
  isPresetActiveInSplit,
  missingPresetMembers,
  normalizePresetMembers,
  parseSplitPresets,
  serializeSplitPresets,
  withPresetMemberAdded,
  withPresetMemberRenamed,
  withSplitPresetAdded,
  withSplitPresetRemoved,
  withSplitPresetUpdated,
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

    // The free plan's limit is a Pro gate, not a cap here: Pro keeps adding.
    const many = Array.from({ length: 30 }, (_, i) => ({
      id: `p${i}`,
      name: `Group ${i}`,
      members: ['Aisha'],
    }));
    const more = withSplitPresetAdded(many, { id: 'extra', name: 'Extra', members: ['Kai'] });
    expect(Array.isArray(more) && more.length).toBe(31);
    expect(parseSplitPresets(serializeSplitPresets(more as typeof many))).toHaveLength(31);

    expect(withSplitPresetRemoved(added, 'p1')).toEqual([]);
  });

  it('computes missing members and active state against existing split rows', () => {
    const preset = { members: ['Aisha', 'Kai', 'Mei'] };
    expect(missingPresetMembers(preset, ['aisha', 'Raj'])).toEqual(['Kai', 'Mei']);
    expect(isPresetActiveInSplit(preset, ['Aisha', 'Kai'])).toBe(false);
    expect(isPresetActiveInSplit(preset, ['aisha', 'KAI', 'mei', 'Raj'])).toBe(true);
  });

  it('updates a group in place and keeps names unique across other groups', () => {
    const presets = [
      { id: 'p1', name: 'Bali Crew', members: ['Aisha', 'Kai'] },
      { id: 'p2', name: 'Housemates', members: ['Leo'] },
    ];
    expect(
      withSplitPresetUpdated(presets, 'p1', { name: ' bali crew ', members: ['Aisha', 'Mei'] }),
    ).toEqual([
      { id: 'p1', name: 'bali crew', members: ['Aisha', 'Mei'] },
      { id: 'p2', name: 'Housemates', members: ['Leo'] },
    ]);
    expect(withSplitPresetUpdated(presets, 'p1', { name: 'housemates', members: ['A'] })).toBe(
      'name_taken',
    );
    expect(withSplitPresetUpdated(presets, 'p1', { name: 'Bali', members: [] })).toBe('no_members');
    expect(withSplitPresetUpdated(presets, 'p1', { name: '  ', members: ['A'] })).toBe(
      'blank_name',
    );
  });

  it('adds and renames group members without duplicates', () => {
    expect(withPresetMemberAdded(['Aisha'], '  Kai ')).toEqual(['Aisha', 'Kai']);
    expect(withPresetMemberAdded(['Aisha'], 'aisha')).toBe('taken');
    expect(withPresetMemberAdded(['Aisha'], ' ')).toBe('blank');
    expect(
      withPresetMemberAdded(
        Array.from({ length: 20 }, (_, i) => `P${i}`),
        'New',
      ),
    ).toBe('full');
    expect(withPresetMemberRenamed(['Aisha', 'Kai'], 'Kai', 'Kai Lee')).toEqual([
      'Aisha',
      'Kai Lee',
    ]);
    expect(withPresetMemberRenamed(['Aisha', 'Kai'], 'Kai', 'AISHA')).toBe('taken');
    expect(withPresetMemberRenamed(['Aisha', 'Kai'], 'Kai', 'KAI')).toEqual(['Aisha', 'KAI']);
  });
});
