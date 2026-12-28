import { shareOut, tallyMarks, upright } from '~/features/wrapped/lib/shapes';

const marksIn = (path: string) => path.split('M').length - 1;

describe('tallyMarks', () => {
  it.each([10, 182, 365, 2400])('draws exactly %i marks inside the box', (count) => {
    const { rows, rowHeight } = tallyMarks(count, 353, 400);
    expect(rows.reduce((sum, { path }) => sum + marksIn(path), 0)).toBe(count);
    expect(rows.length * rowHeight).toBeLessThanOrEqual(400);
  });

  it('draws the same marks every time', () => {
    expect(tallyMarks(33, 353, 400)).toEqual(tallyMarks(33, 353, 400));
  });
});

describe('shareOut', () => {
  it('fills the room in proportion', () => {
    expect(shareOut([3, 1], 400, 20)).toEqual([300, 100]);
  });

  it('keeps small shares readable and still fills the room', () => {
    const heights = shareOut([1000, 500, 1, 1], 600, 34);
    expect(heights[2]).toBe(34);
    expect(heights[3]).toBe(34);
    expect(heights.reduce((sum, value) => sum + value, 0)).toBeCloseTo(600);
    expect(heights[0]).toBeCloseTo(heights[1] * 2);
  });

  it('never goes below nothing in a window too short for its bands', () => {
    expect(shareOut([100, 80, 60, 40, 20, 10], 150, 34)).toEqual([25, 25, 25, 25, 25, 25]);
    expect(shareOut([5, 1], -40, 34)).toEqual([0, 0]);
  });

  it('copes with nothing to share', () => {
    expect(shareOut([0, 0], 100, 34).every(Number.isFinite)).toBe(true);
  });
});

it('stands one line for each value on the bottom of the box', () => {
  expect(upright([1, 0.5], 10, 50)).toBe('M5.00 50V0.0M15.00 50V25.0');
});
