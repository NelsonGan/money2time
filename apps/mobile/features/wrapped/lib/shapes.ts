/** The drawings on the posters, as SVG paths. All of them are counts of something. */

/** The same small wobble every time, so a replay draws the same marks. */
function wobble(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647 - 0.5;
  };
}

export interface TallyRow {
  path: string;
  /** How far along the row its last mark ends, for the pen to stop there. */
  width: number;
}

export interface Tally {
  rows: TallyRow[];
  rowHeight: number;
  stroke: number;
}

/** `count` pen strokes in bundles of five, as big as they can be in the box. */
export function tallyMarks(count: number, width: number, height: number): Tally {
  const bundles = Math.ceil(count / 5);
  let columns = 3;
  while (columns < 40 && Math.ceil(bundles / columns) * (width / columns) * 0.98 > height) {
    columns += 1;
  }
  const cell = width / columns;
  const rowHeight = cell * 0.98;
  const gap = cell * 0.165;
  const tall = cell * 0.66;
  const jitter = cell * 0.05;
  const next = wobble(77);
  const off = (value: number) => (value + next() * jitter).toFixed(1);
  const rows = Array.from({ length: Math.ceil(bundles / columns) }, (_, row) => {
    const first = row * columns * 5;
    const marks = Math.min(columns * 5, count - first);
    let path = '';
    for (let mark = 0; mark < marks; mark += 1) {
      const left = Math.floor(mark / 5) * cell + jitter;
      const top = cell * 0.12;
      if (mark % 5 < 4) {
        const x = left + gap * (0.6 + (mark % 5));
        path += `M${off(x)} ${off(top)}Q${off(x)} ${off(top + tall / 2)} ${off(x)} ${off(top + tall)}`;
      } else {
        path +=
          `M${off(left)} ${off(top + tall * 0.8)}` +
          `Q${off(left + gap * 2.1)} ${off(top + tall * 0.5)} ${off(left + gap * 4.3)} ${off(top + tall * 0.18)}`;
      }
    }
    return { path, width: Math.ceil(marks / 5) * cell };
  });
  return { rows, rowHeight, stroke: Math.max(1.4, cell * 0.06) };
}

/** Upright lines, one per value, standing on the bottom of the box. */
export function upright(heights: readonly number[], pitch: number, height: number): string {
  return heights
    .map((share, index) => {
      const x = (index * pitch + pitch / 2).toFixed(2);
      return `M${x} ${height}V${(height * (1 - share)).toFixed(1)}`;
    })
    .join('');
}

export function dot(x: number, y: number, radius: number): string {
  const r = radius.toFixed(2);
  return `M${(x - radius).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${(radius * 2).toFixed(2)} 0a${r} ${r} 0 1 0 ${(-radius * 2).toFixed(2)} 0`;
}

/**
 * Shares of `room` by value, none shorter than `least`, or all alike in a window
 * too short for that.
 */
export function shareOut(values: readonly number[], space: number, floor: number): number[] {
  const room = Math.max(0, space);
  const least = Math.min(floor, room / Math.max(1, values.length));
  const small = new Set<number>();
  for (;;) {
    const left = room - small.size * least;
    const sum = values.reduce(
      (total, value, index) => (small.has(index) ? total : total + value),
      0,
    );
    const short = values.findIndex(
      (value, index) => !small.has(index) && (sum <= 0 || (value / sum) * left < least),
    );
    if (short < 0 || small.size === values.length - 1) {
      return values.map((value, index) =>
        small.has(index) ? least : sum > 0 ? (value / sum) * left : left,
      );
    }
    small.add(short);
  }
}
