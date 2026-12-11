import { sharePercents } from '~/features/albums/lib/sharePercents';

describe('sharePercents', () => {
  it('adds up to 100 when the shares do not divide evenly', () => {
    expect(sharePercents([3.33, 3.33, 3.34])).toEqual([33, 33, 34]);
    expect(sharePercents([1, 1, 1])).toEqual([34, 33, 33]);
    expect(sharePercents([90000, 80000, 70000])).toEqual([38, 33, 29]);
  });

  it('keeps exact splits as they are', () => {
    expect(sharePercents([42500, 42500])).toEqual([50, 50]);
    expect(sharePercents([10])).toEqual([100]);
  });

  it('gives 0 to every share when there is nothing to split', () => {
    expect(sharePercents([0, 0])).toEqual([0, 0]);
    expect(sharePercents([])).toEqual([]);
  });
});
