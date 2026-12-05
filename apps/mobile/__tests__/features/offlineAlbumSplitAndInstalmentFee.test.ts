import {
  albumPeople,
  MAX_ALBUM_PEOPLE,
  parseSplitWithJson,
  serializeSplitWith,
  splitWithPeople,
  withPersonAdded,
  withPersonRemoved,
  withPersonRenamed,
} from '~/features/albums/lib/albumPeople';
import { computeInstalmentFee } from '~/features/instalments/lib/instalmentPlan';

describe('offline album splitWith people', () => {
  it('parses and serializes split_with_json safely', () => {
    const raw = serializeSplitWith([
      { id: '1', name: '  Aisha ' },
      { id: '2', name: 'Kai' },
    ]);
    expect(parseSplitWithJson(raw)).toEqual([
      { id: '1', name: 'Aisha' },
      { id: '2', name: 'Kai' },
    ]);
    expect(parseSplitWithJson(null)).toEqual([]);
    expect(parseSplitWithJson('not json')).toEqual([]);
    expect(serializeSplitWith([])).toBeNull();
  });

  it('adds, renames, and removes offline album people with validation', () => {
    expect(withPersonAdded([], '  ', '1')).toBe('blank');
    const step1 = withPersonAdded([], 'Aisha', '1');
    expect(step1).toEqual([{ id: '1', name: 'Aisha' }]);
    if (!Array.isArray(step1)) return;

    expect(withPersonAdded(step1, 'aisha', '2')).toBe('taken');
    const step2 = withPersonAdded(step1, 'Kai', '2');
    expect(step2).toEqual([
      { id: '1', name: 'Aisha' },
      { id: '2', name: 'Kai' },
    ]);
    if (!Array.isArray(step2)) return;

    expect(withPersonRenamed(step2, '2', 'Aisha')).toBe('taken');
    const step3 = withPersonRenamed(step2, '2', 'Kai Lim');
    expect(step3).toEqual([
      { id: '1', name: 'Aisha' },
      { id: '2', name: 'Kai Lim' },
    ]);
    if (!Array.isArray(step3)) return;

    expect(withPersonRemoved(step3, '1')).toEqual([{ id: '2', name: 'Kai Lim' }]);

    const full = Array.from({ length: MAX_ALBUM_PEOPLE }, (_, i) => ({
      id: `p${i}`,
      name: `Friend ${i}`,
    }));
    expect(withPersonAdded(full, 'One More', 'x')).toBe('full');
  });

  it('includes offline friends in albumPeople and splitWithPeople(people, false)', () => {
    const people = albumPeople(null, null, 'Me', [
      { id: 'a', name: 'Aisha' },
      { id: 'k', name: 'Kai' },
    ]);
    expect(people).toEqual([
      { id: null, name: 'Me', isSelf: true, joined: true },
      { id: 'a', name: 'Aisha', isSelf: false, joined: false },
      { id: 'k', name: 'Kai', isSelf: false, joined: false },
    ]);
    expect(splitWithPeople(people, false)).toEqual([
      { id: 'a', name: 'Aisha' },
      { id: 'k', name: 'Kai' },
    ]);
    // Shared-only default still excludes unjoined entries.
    expect(splitWithPeople(people, true)).toEqual([]);
  });
});

describe('computeInstalmentFee', () => {
  it('computes flat amount, total percent, and per-payment percent fees rounded to cents', () => {
    expect(computeInstalmentFee(300, 3, { mode: 'amount', value: 15 })).toEqual({
      feeAmount: 15,
      total: 315,
    });
    expect(computeInstalmentFee(300, 3, { mode: 'percent', value: 5 })).toEqual({
      feeAmount: 15,
      total: 315,
    });
    expect(computeInstalmentFee(300, 3, { mode: 'percent_per_payment', value: 1.5 })).toEqual({
      feeAmount: 13.5,
      total: 313.5,
    });
    expect(computeInstalmentFee(1000, 6, { mode: 'percent_per_payment', value: 1.25 })).toEqual({
      feeAmount: 75,
      total: 1075,
    });
  });

  it('returns zero fee for null, zero, or invalid inputs', () => {
    expect(computeInstalmentFee(300, 3, null)).toEqual({ feeAmount: 0, total: 300 });
    expect(computeInstalmentFee(300, 3, { mode: 'amount', value: 0 })).toEqual({
      feeAmount: 0,
      total: 300,
    });
    expect(computeInstalmentFee(300, 3, { mode: 'percent', value: -5 })).toEqual({
      feeAmount: 0,
      total: 300,
    });
  });
});
