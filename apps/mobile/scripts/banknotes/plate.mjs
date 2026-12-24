// The line work every banknote shares: its frame, the braid that runs behind the
// figures and the rosette, as one ink on nothing.

/** The note, in points. */
export const NOTE = { w: 362, h: 176 };

const n = (value) => Math.round(value * 100) / 100;
const line = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('');

/** Sine waves out of step with each other, pinched where they meet. */
function braid({ y, reach, waves, count, from, to, turns }) {
  const lines = [];
  for (let i = 0; i < count; i += 1) {
    const phase = (i / count) * Math.PI * 2;
    const points = [];
    for (let x = from; x <= to; x += 2) {
      const t = (x - from) / (to - from);
      const swell = 0.35 + 0.65 * Math.sin(t * Math.PI * turns) ** 2;
      points.push([
        x,
        y +
          reach * swell * Math.sin(t * Math.PI * 2 * waves + phase) +
          reach * 0.32 * Math.sin(t * Math.PI * 2 * waves * 2.5 - phase * 2),
      ]);
    }
    lines.push(line(points));
  }
  return lines;
}

/**
 * A ring woven on a rose engine: `count` lines that each wave `waves` times
 * between two circles, every one a little ahead of the last.
 */
function weave({ x, y, r, swing, waves, count, bend = 0 }) {
  const lines = [];
  for (let i = 0; i < count; i += 1) {
    const phase = (i / count) * Math.PI * 2;
    const points = [];
    for (let a = 0; a < 360; a += 360 / (waves * 18)) {
      const turn = (a * Math.PI) / 180;
      const radius =
        r + swing * Math.cos(waves * turn + phase) + bend * Math.cos((waves / 2) * turn);
      points.push([x + radius * Math.cos(turn), y + radius * Math.sin(turn)]);
    }
    lines.push(`${line(points)}Z`);
  }
  return lines;
}

/** The lathe-turned edge: loops along a line. */
function loops(x0, y0, x1, y1, size, step) {
  const length = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / length;
  const uy = (y1 - y0) / length;
  const count = Math.round(length / step);
  const points = [];
  for (let i = 0; i <= count * 16; i += 1) {
    const t = i / 16;
    const along = (t / count) * length + size * 0.9 * Math.sin(t * Math.PI * 2);
    const out = size * Math.cos(t * Math.PI * 2);
    points.push([x0 + ux * along - uy * out, y0 + uy * along + ux * out]);
  }
  return line(points);
}

export function plateSvg(scale, ink = '#000') {
  const { w, h } = NOTE;
  const inset = 9;
  const thin = (d, width, opacity) =>
    `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${width}" stroke-opacity="${opacity}" stroke-linejoin="round"/>`;
  const frame = `
    <rect x="${inset}" y="${inset}" width="${w - inset * 2}" height="${h - inset * 2}" rx="7" fill="none" stroke="${ink}" stroke-width="0.9" stroke-opacity="0.75"/>
    <rect x="${inset + 6.4}" y="${inset + 6.4}" width="${w - inset * 2 - 12.8}" height="${h - inset * 2 - 12.8}" rx="3" fill="none" stroke="${ink}" stroke-width="0.45" stroke-opacity="0.6"/>
    ${[
      loops(inset + 12, inset + 3.2, w - inset - 12, inset + 3.2, 1.9, 3.1),
      loops(inset + 12, h - inset - 3.2, w - inset - 12, h - inset - 3.2, 1.9, 3.1),
      loops(inset + 3.2, inset + 12, inset + 3.2, h - inset - 12, 1.9, 3.1),
      loops(w - inset - 3.2, inset + 12, w - inset - 3.2, h - inset - 12, 1.9, 3.1),
    ]
      .map((d) => thin(d, 0.45, 0.6))
      .join('')}`;
  const field = [
    ...[
      { r: 86, swing: 15, waves: 16, count: 9, bend: 3 },
      { r: 57, swing: 13, waves: 12, count: 9, bend: 3 },
      { r: 31, swing: 11, waves: 8, count: 8, bend: 2 },
      { r: 11, swing: 7, waves: 6, count: 6 },
    ].flatMap((ring) => weave({ x: 100, y: 84, ...ring })),
  ]
    .map((d) => thin(d, 0.4, 0.3))
    .concat(
      braid({ y: 96, reach: 26, waves: 3, count: 16, from: 150, to: w - 14, turns: 2 }).map((d) =>
        thin(d, 0.36, 0.24),
      ),
    )
    .join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}">
<defs><clipPath id="in"><rect x="${inset + 7}" y="${inset + 7}" width="${w - inset * 2 - 14}" height="${h - inset * 2 - 14}" rx="3"/></clipPath></defs>
<g clip-path="url(#in)">${field}</g>${frame}</svg>`);
}
