import { sameData } from '~/utils/sameData';

describe('sameData', () => {
  it('compares database rows all the way down', () => {
    const row = () => ({ id: 'a', name: 'Cash', amount: 1.5, archivedAt: null, tags: ['x'] });
    expect(sameData([row(), row()], [row(), row()])).toBe(true);
    expect(sameData([row()], [{ ...row(), amount: 2 }])).toBe(false);
    expect(sameData([row()], [{ ...row(), archivedAt: undefined }])).toBe(false);
    expect(sameData([row()], [row(), row()])).toBe(false);
    expect(sameData({ a: 1 }, { a: 1, b: undefined })).toBe(false);
  });

  it('handles Maps, Sets, Dates and NaN', () => {
    expect(sameData(new Map([['a', { x: 1 }]]), new Map([['a', { x: 1 }]]))).toBe(true);
    expect(sameData(new Map([['a', 1]]), new Map([['a', 2]]))).toBe(false);
    expect(sameData(new Set(['a']), new Set(['a']))).toBe(true);
    expect(sameData(new Set(['a']), new Set(['b']))).toBe(false);
    expect(sameData(new Date(5), new Date(5))).toBe(true);
    expect(sameData(new Date(5), new Date(6))).toBe(false);
    expect(sameData(NaN, NaN)).toBe(true);
  });

  it('never equates different shapes or class instances', () => {
    expect(sameData([], {})).toBe(false);
    expect(sameData({}, [])).toBe(false);
    expect(sameData(null, {})).toBe(false);
    class Box {
      constructor(public value: number) {}
    }
    expect(sameData(new Box(1), new Box(1))).toBe(false);
    const fn = () => 1;
    expect(sameData({ fn }, { fn })).toBe(true);
    expect(sameData({ fn }, { fn: () => 1 })).toBe(false);
  });
});
