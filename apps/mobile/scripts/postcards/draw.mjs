// The drawing kit of the postcard scenes (scripts/generate-postcards.mjs).
//
// Everything is drawn in points with y going UP from the ground, so a building
// starts at y = 0 and a taller one has a larger height. Colours are written as
// `#RRGGBB` for daylight; the night card darkens each of them, except what is
// drawn with `lit`, which glows.

let seed = 1;

/** The same "random" numbers on every run, so an unchanged scene stays byte for byte the same. */
export function reseed(value) {
  seed = value;
}

export function rand(min = 0, max = 1) {
  seed = (seed * 16807) % 2147483647;
  return min + ((seed - 1) / 2147483646) * (max - min);
}

const n = (value) => Math.round(value * 100) / 100;

export const R = (x, y, w, h, fill, rx = 0) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${rx ? ` rx="${n(rx)}"` : ''}/>`;

export const C = (cx, cy, r, fill) =>
  `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"/>`;

export const E = (cx, cy, rx, ry, fill) =>
  `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"/>`;

/** A polygon from `[x, y]` pairs. */
export const P = (points, fill) =>
  `<polygon points="${points.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" fill="${fill}"/>`;

export const D = (d, fill) => `<path d="${d}" fill="${fill}"/>`;

/** An open line: `d` is a path, or `[x, y]` pairs. */
export const S = (d, stroke, width = 1, cap = 'round') =>
  `<path d="${
    typeof d === 'string' ? d : d.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('')
  }" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;

export const G = (children, attrs = '') =>
  `<g ${attrs}>${Array.isArray(children) ? children.join('') : children}</g>`;

export const at = (x, y, children, scale = 1, flip = false) =>
  G(children, `transform="translate(${n(x)} ${n(y)}) scale(${flip ? -scale : scale} ${scale})"`);

export const turn = (deg, cx, cy, children) =>
  G(children, `transform="rotate(${deg} ${n(cx)} ${n(cy)})"`);

export const fade = (opacity, children) => G(children, `opacity="${opacity}"`);

/** Left out by day: stars, a glow, headlights. */
export const nightOnly = (children) => G(children, 'data-night=""');

/**
 * A window or a lamp: `day` by day, warm light at night. A share of them stay
 * dark (`on`), as in any real street.
 */
export function lit(shape, day, on = 0.75) {
  return rand() < on
    ? `<g data-lit="">${shape('LIT')}</g><g data-day="">${shape(day)}</g>`
    : shape(day);
}

/** The side of a building away from the light, and the one facing it. */
export const shadeRight = (x, y, w, h, share = 0.34, strength = 0.1) =>
  fade(strength, R(x + w * (1 - share), y, w * share, h, '#1A2238'));
export const lightLeft = (x, y, w, h, share = 0.16, strength = 0.2) =>
  fade(strength, R(x, y, w * share, h, '#FFFFFF'));

/** A doorway or window with a round top. */
export const arch = (x, y, w, h, fill) =>
  D(
    `M${n(x)} ${n(y)}V${n(y + h - w / 2)}A${n(w / 2)} ${n(w / 2)} 0 0 0 ${n(x + w)} ${n(y + h - w / 2)}V${n(y)}Z`,
    fill,
  );

/** One with a pointed top, as in Mughal and Gothic buildings. */
export const pointed = (x, y, w, h, fill) =>
  D(
    `M${n(x)} ${n(y)}V${n(y + h * 0.62)}Q${n(x)} ${n(y + h * 0.86)} ${n(x + w / 2)} ${n(y + h)}Q${n(x + w)} ${n(y + h * 0.86)} ${n(x + w)} ${n(y + h * 0.62)}V${n(y)}Z`,
    fill,
  );

/** Half a ball on a wall, `h` tall. */
export const dome = (cx, y, w, h, fill) =>
  D(
    `M${n(cx - w / 2)} ${n(y)}C${n(cx - w / 2)} ${n(y + h * 0.72)} ${n(cx - w * 0.28)} ${n(y + h)} ${n(cx)} ${n(y + h)}C${n(cx + w * 0.28)} ${n(y + h)} ${n(cx + w / 2)} ${n(y + h * 0.72)} ${n(cx + w / 2)} ${n(y)}Z`,
    fill,
  );

/** A dome that swells above its base and ends in a point. */
export const onion = (cx, y, w, h, fill) =>
  D(
    `M${n(cx - w * 0.34)} ${n(y)}C${n(cx - w * 0.62)} ${n(y + h * 0.3)} ${n(cx - w * 0.46)} ${n(y + h * 0.58)} ${n(cx - w * 0.16)} ${n(y + h * 0.76)}Q${n(cx - w * 0.03)} ${n(y + h * 0.86)} ${n(cx)} ${n(y + h)}Q${n(cx + w * 0.03)} ${n(y + h * 0.86)} ${n(cx + w * 0.16)} ${n(y + h * 0.76)}C${n(cx + w * 0.46)} ${n(y + h * 0.58)} ${n(cx + w * 0.62)} ${n(y + h * 0.3)} ${n(cx + w * 0.34)} ${n(y)}Z`,
    fill,
  );

/** A grid of windows inside a box. */
export function windows(
  x,
  y,
  w,
  h,
  cols,
  rows,
  { ww, wh, day = '#8FA5B5', on = 0.6, rx = 0, top } = {},
) {
  const cellW = w / cols;
  const cellH = h / rows;
  const winW = ww ?? cellW * 0.52;
  const winH = wh ?? cellH * 0.58;
  const shapes = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const wx = x + col * cellW + (cellW - winW) / 2;
      const wy = y + row * cellH + (cellH - winH) / 2;
      shapes.push(
        lit(
          (fill) =>
            top === 'arch' ? arch(wx, wy, winW, winH, fill) : R(wx, wy, winW, winH, fill, rx),
          day,
          on,
        ),
      );
    }
  }
  return shapes.join('');
}

/** Thin level lines across a box: floors, planks, courses of stone. */
export function courses(x, y, w, h, gap, stroke, width = 0.5, opacity = 0.5) {
  const lines = [];
  for (let at_ = y + gap; at_ < y + h - 0.01; at_ += gap) {
    lines.push(
      S(
        [
          [x, at_],
          [x + w, at_],
        ],
        stroke,
        width,
        'butt',
      ),
    );
  }
  return fade(opacity, lines);
}

/** The same, standing. */
export function pillars(x, y, w, h, gap, stroke, width = 0.5, opacity = 0.5) {
  const lines = [];
  for (let at_ = x + gap; at_ < x + w - 0.01; at_ += gap) {
    lines.push(
      S(
        [
          [at_, y],
          [at_, y + h],
        ],
        stroke,
        width,
        'butt',
      ),
    );
  }
  return fade(opacity, lines);
}

/** `count` copies, side by side. */
export const repeat = (count, make) => Array.from({ length: count }, (_, i) => make(i)).join('');

// --- Colour -------------------------------------------------------------

const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const format = (rgb) =>
  `#${rgb
    .map((v) =>
      Math.max(0, Math.min(255, Math.round(v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

export const mix = (a, b, share) => {
  const [from, to] = [parse(a), parse(b)];
  return format(from.map((v, i) => v + (to[i] - v) * share));
};
export const darker = (hex, share = 0.16) => mix(hex, '#2A2B45', share);
export const paler = (hex, share = 0.2) => mix(hex, '#FFFFFF', share);

/** A daylight colour under the moon: dimmed, and pulled towards navy. */
export function night(hex) {
  const rgb = parse(hex);
  const grey = rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11;
  const muted = rgb.map((v) => v + (grey - v) * 0.22);
  return format([muted[0] * 0.44 + 13, muted[1] * 0.47 + 17, muted[2] * 0.56 + 36]);
}
