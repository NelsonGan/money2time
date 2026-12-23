// What many places share: hills, trees, houses, boats and trains.
import {
  C,
  D,
  darker,
  E,
  fade,
  G,
  lightLeft,
  lit,
  nightOnly,
  P,
  paler,
  R,
  rand,
  repeat,
  S,
  shadeRight,
  windows,
} from './draw.mjs';

const n = (value) => Math.round(value * 100) / 100;

// --- Land ---------------------------------------------------------------

/** A ridge line from `[x, y]` tops, smoothed, down to the ground at both ends. */
export function ridge(points, fill) {
  const [first] = points;
  let d = `M${n(first[0])} 0L${n(first[0])} ${n(first[1])}`;
  for (let i = 1; i < points.length; i += 1) {
    const [px, py] = points[i - 1];
    const [x, y] = points[i];
    const mid = (px + x) / 2;
    d += `C${n(mid)} ${n(py)} ${n(mid)} ${n(y)} ${n(x)} ${n(y)}`;
  }
  return D(`${d}L${n(points.at(-1)[0])} 0Z`, fill);
}

/** A peak with a lit and a shaded face, and snow from `snow` (a share of its height) up. */
export function peak(cx, w, h, { fill, snow = 0, snowFill = '#F6F4EF', lean = 0 } = {}) {
  const top = cx + lean;
  const left = cx - w / 2;
  const right = cx + w / 2;
  const parts = [
    P(
      [
        [left, 0],
        [top, h],
        [right, 0],
      ],
      fill,
    ),
    fade(
      0.16,
      P(
        [
          [top, h],
          [right, 0],
          [top + w * 0.06, 0],
          [top - w * 0.05, h * 0.45],
        ],
        '#1F2A48',
      ),
    ),
  ];
  if (snow > 0) {
    const y = h * (1 - snow);
    const edge = (side) => top + (side - top) * snow;
    const l = edge(left);
    const r = edge(right);
    const s = r - l;
    parts.push(
      P(
        [
          [top, h],
          [r, y],
          [r - s * 0.14, y + h * snow * 0.2],
          [r - s * 0.27, y - h * snow * 0.16],
          [r - s * 0.42, y + h * snow * 0.16],
          [r - s * 0.58, y - h * snow * 0.22],
          [r - s * 0.74, y + h * snow * 0.14],
          [r - s * 0.87, y - h * snow * 0.08],
          [l, y],
        ],
        snowFill,
      ),
      fade(
        0.14,
        P(
          [
            [top, h],
            [r, y],
            [r - s * 0.14, y + h * snow * 0.2],
            [r - s * 0.27, y - h * snow * 0.16],
            [r - s * 0.42, y + h * snow * 0.16],
          ],
          '#33466E',
        ),
      ),
    );
  }
  return parts.join('');
}

export const cloud = (cx, cy, w, fill = '#FFFFFF') =>
  G([
    E(cx, cy, w * 0.5, w * 0.13, fill),
    C(cx - w * 0.18, cy + w * 0.07, w * 0.15, fill),
    C(cx + w * 0.05, cy + w * 0.12, w * 0.2, fill),
    C(cx + w * 0.25, cy + w * 0.05, w * 0.13, fill),
  ]);

// --- Plants -------------------------------------------------------------

/** A round crown on a trunk, lit from the top left. */
export function tree(
  cx,
  h,
  crown = '#7E9A63',
  { trunk = '#7A5B45', w = h * 0.62, stem = 0.34 } = {},
) {
  const r = w / 2;
  const cy = h - r * 0.98;
  return G([
    P(
      [
        [cx - w * 0.06, 0],
        [cx - w * 0.035, h * (stem + 0.2)],
        [cx + w * 0.035, h * (stem + 0.2)],
        [cx + w * 0.06, 0],
      ],
      trunk,
    ),
    C(cx - r * 0.42, cy - r * 0.34, r * 0.66, darker(crown, 0.12)),
    C(cx + r * 0.44, cy - r * 0.3, r * 0.64, darker(crown, 0.2)),
    C(cx, cy + r * 0.1, r * 0.82, crown),
    C(cx - r * 0.3, cy + r * 0.36, r * 0.4, paler(crown, 0.16)),
  ]);
}

/** A tree in flower: the crown is made of loose blossom. */
export function blossom(
  cx,
  h,
  colors = ['#E9A9B8', '#F3C6CF', '#D98CA0'],
  { trunk = '#6E4E44', w = h * 0.95 } = {},
) {
  const r = w / 2;
  const cy = h - r * 0.72;
  const puffs = [
    [-0.55, -0.16, 0.42, 2],
    [0.56, -0.12, 0.42, 2],
    [-0.2, -0.24, 0.46, 0],
    [0.24, -0.22, 0.46, 0],
    [-0.4, 0.2, 0.42, 0],
    [0.38, 0.22, 0.4, 0],
    [0, 0.34, 0.44, 1],
    [-0.2, 0.42, 0.26, 1],
  ];
  return G([
    S(
      `M${n(cx)} 0C${n(cx - w * 0.03)} ${n(h * 0.2)} ${n(cx + w * 0.02)} ${n(h * 0.3)} ${n(cx - w * 0.02)} ${n(h * 0.55)}`,
      trunk,
      h * 0.07,
    ),
    S(
      `M${n(cx)} ${n(h * 0.24)}Q${n(cx + w * 0.12)} ${n(h * 0.36)} ${n(cx + w * 0.24)} ${n(h * 0.5)}`,
      trunk,
      h * 0.045,
    ),
    S(
      `M${n(cx)} ${n(h * 0.28)}Q${n(cx - w * 0.14)} ${n(h * 0.4)} ${n(cx - w * 0.26)} ${n(h * 0.5)}`,
      trunk,
      h * 0.04,
    ),
    ...puffs.map(([dx, dy, size, c]) => C(cx + dx * r, cy + dy * r, size * r, colors[c])),
    ...Array.from({ length: 12 }, () =>
      C(cx + rand(-0.75, 0.75) * r, cy + rand(-0.4, 0.65) * r, h * 0.018, colors[1]),
    ),
  ]);
}

/** A spruce or pine, in three skirts. */
export function pine(cx, h, fill = '#5E7F63', { trunk = '#6E5140', w = h * 0.46 } = {}) {
  return G([
    R(cx - w * 0.06, 0, w * 0.12, h * 0.2, trunk),
    ...[
      [0.1, 0.5, 1],
      [0.34, 0.76, 0.78],
      [0.58, 1, 0.54],
    ].map(([from, to, wide], i) =>
      G([
        P(
          [
            [cx - (w * wide) / 2, h * from],
            [cx, h * to],
            [cx + (w * wide) / 2, h * from],
          ],
          i === 2 ? paler(fill, 0.08) : fill,
        ),
        fade(
          0.14,
          P(
            [
              [cx, h * to],
              [cx + (w * wide) / 2, h * from],
              [cx + w * 0.02, h * from],
            ],
            '#1A2238',
          ),
        ),
      ]),
    ),
  ]);
}

/** A tall narrow cypress. */
export const cypress = (cx, h, fill = '#5B7A58') =>
  G([
    R(cx - h * 0.02, 0, h * 0.04, h * 0.12, '#6E5140'),
    E(cx, h * 0.54, h * 0.115, h * 0.46, fill),
    fade(0.14, E(cx + h * 0.04, h * 0.52, h * 0.07, h * 0.42, '#1A2238')),
  ]);

/** A coconut palm: a leaning trunk and arching fronds. */
export function palm(cx, h, { lean = h * 0.12, fill = '#6F9466', trunk = '#93735A' } = {}) {
  const x = cx + lean;
  const y = h * 0.8;
  const frond = (dx, dy, bend, color) =>
    D(
      `M${n(x)} ${n(y)}Q${n(x + dx * 0.45)} ${n(y + dy + bend)} ${n(x + dx)} ${n(y + dy)}Q${n(x + dx * 0.48)} ${n(y + dy + bend * 0.42)} ${n(x)} ${n(y - h * 0.02)}Z`,
      color,
    );
  const dark = darker(fill, 0.16);
  return G([
    D(
      `M${n(cx - h * 0.028)} 0Q${n(cx + lean * 0.25)} ${n(h * 0.42)} ${n(x - h * 0.012)} ${n(y)}L${n(x + h * 0.018)} ${n(y)}Q${n(cx + lean * 0.4 + h * 0.03)} ${n(h * 0.4)} ${n(cx + h * 0.034)} 0Z`,
      trunk,
    ),
    frond(-h * 0.34, -h * 0.2, h * 0.2, dark),
    frond(h * 0.34, -h * 0.2, h * 0.2, dark),
    frond(-h * 0.4, -h * 0.02, h * 0.2, fill),
    frond(h * 0.4, -h * 0.02, h * 0.2, fill),
    frond(-h * 0.2, h * 0.12, h * 0.12, paler(fill, 0.1)),
    frond(h * 0.22, h * 0.12, h * 0.12, fill),
    frond(-h * 0.14, -h * 0.26, h * 0.1, dark),
    frond(h * 0.15, -h * 0.26, h * 0.1, fill),
    C(x - h * 0.03, y - h * 0.03, h * 0.026, '#8A5E3F'),
    C(x + h * 0.025, y - h * 0.035, h * 0.026, '#74492F'),
  ]);
}

/** A low mound of leaves, with flowers when `flower` is given. */
export function bush(cx, w, h, fill = '#7E9A63', flower, count = 5) {
  return G([
    `<g clip-path="url(#above)">`,
    E(cx - w * 0.24, h * 0.3, w * 0.28, h * 0.6, darker(fill, 0.12)),
    E(cx + w * 0.26, h * 0.26, w * 0.26, h * 0.56, darker(fill, 0.18)),
    E(cx, h * 0.38, w * 0.32, h * 0.62, fill),
    '</g>',
    ...(flower
      ? Array.from({ length: count }, (_, i) =>
          C(
            cx + ((i + 0.5) / count - 0.5) * w * 0.8,
            h * rand(0.3, 0.8),
            Math.max(1.1, h * 0.09),
            flower,
          ),
        )
      : []),
  ]);
}

/** A row of the same small flower on stems. */
export function flowers(x, w, h, petal, { count = 7, leaf = '#7E9A63', head = h * 0.2 } = {}) {
  return G(
    Array.from({ length: count }, (_, i) => {
      const cx = x + ((i + 0.5) / count) * w;
      const tall = h * rand(0.72, 1);
      const color = Array.isArray(petal) ? petal[i % petal.length] : petal;
      return [
        S(
          [
            [cx, 0],
            [cx, tall],
          ],
          leaf,
          h * 0.05,
        ),
        S(
          [
            [cx, tall * 0.2],
            [cx - h * 0.1, tall * 0.5],
          ],
          leaf,
          h * 0.06,
        ),
        E(cx, tall, head * 0.72, head, color),
      ].join('');
    }),
  );
}

// --- Buildings ----------------------------------------------------------

/**
 * A town house, front on. `gable`: how the wall ends at the top.
 */
export function house(
  x,
  w,
  h,
  wall,
  {
    roof = '#B4654C',
    gable = 'triangle',
    rise = w * 0.42,
    cols = 2,
    rows = 3,
    door = '#6B4B3C',
    trim = '#F3EADB',
    pane = '#7F97A8',
    on = 0.6,
  } = {},
) {
  const parts = [];
  const top = {
    triangle: () =>
      P(
        [
          [x - w * 0.04, h],
          [x + w / 2, h + rise],
          [x + w * 1.04, h],
        ],
        roof,
      ),
    front: () =>
      G([
        P(
          [
            [x, h],
            [x + w / 2, h + rise],
            [x + w, h],
          ],
          wall,
        ),
        S(
          [
            [x - 0.6, h],
            [x + w / 2, h + rise + 0.6],
            [x + w + 0.6, h],
          ],
          roof,
          1.6,
        ),
      ]),
    flat: () => R(x - w * 0.04, h, w * 1.08, rise * 0.24, roof),
    mansard: () =>
      P(
        [
          [x - w * 0.03, h],
          [x + w * 0.09, h + rise],
          [x + w * 0.91, h + rise],
          [x + w * 1.03, h],
        ],
        roof,
      ),
    step: () =>
      G([
        R(x + w * 0.1, h, w * 0.8, rise * 0.34, wall),
        R(x + w * 0.22, h + rise * 0.34, w * 0.56, rise * 0.33, wall),
        R(x + w * 0.36, h + rise * 0.67, w * 0.28, rise * 0.33, wall),
        ...[
          [0.1, 0.8, 0.34],
          [0.22, 0.56, 0.67],
          [0.36, 0.28, 1],
        ].map(([dx, dw, dy]) => R(x + w * dx - 0.3, h + rise * dy - 0.9, w * dw + 0.6, 0.9, trim)),
      ]),
    bell: () =>
      G([
        D(
          `M${n(x)} ${n(h)}Q${n(x + w * 0.2)} ${n(h + rise * 0.1)} ${n(x + w * 0.24)} ${n(h + rise * 0.62)}Q${n(x + w * 0.3)} ${n(h + rise)} ${n(x + w / 2)} ${n(h + rise)}Q${n(x + w * 0.7)} ${n(h + rise)} ${n(x + w * 0.76)} ${n(h + rise * 0.62)}Q${n(x + w * 0.8)} ${n(h + rise * 0.1)} ${n(x + w)} ${n(h)}Z`,
          wall,
        ),
        R(x + w * 0.3, h + rise - 0.4, w * 0.4, 1.1, trim),
      ]),
  };
  parts.push(top[gable]());
  parts.push(R(x, 0, w, h, wall));
  if (gable === 'step' || gable === 'bell') {
    parts.push(lit((f) => R(x + w * 0.42, h + rise * 0.22, w * 0.16, rise * 0.3, f), pane, on));
  }
  const floor = h / (rows + 0.9);
  parts.push(
    windows(x + w * 0.08, floor * 0.95, w * 0.84, h - floor * 1.02, cols, rows, { day: pane, on }),
  );
  if (door) parts.push(R(x + w * 0.4, 0, w * 0.22, floor * 0.74, door, 0.5));
  parts.push(shadeRight(x, 0, w, h, 0.18, 0.1), lightLeft(x, 0, w, h, 0.08, 0.16));
  return G(parts);
}

// --- Things that go by, all facing right --------------------------------

const wheel = (cx, r, tyre = '#3B3A45', hub = '#C9C4B8') =>
  C(cx, r, r, tyre) + C(cx, r, r * 0.42, hub);
/** What the headlights throw ahead, at night. */
const beam = (x, y, length) =>
  nightOnly(
    fade(
      0.32,
      P(
        [
          [x, y - 0.6],
          [x + length, y - 5],
          [x + length, y + 4],
          [x, y + 0.8],
        ],
        'LIT',
      ),
    ),
  );

/** Rail cars, `cars` long, with a rounded nose at the front. */
export function train(
  w,
  h,
  body,
  { band = '#5B7F95', cars = 2, nose = h * 0.7, pane = '#4F6474', roof } = {},
) {
  const gap = 1.4;
  const carW = (w - nose - gap * (cars - 1)) / cars;
  const base = h * 0.16;
  const tall = h - base;
  return G([
    ...Array.from({ length: cars }, (_, i) => {
      const x = i * (carW + gap);
      const last = i === cars - 1;
      const count = Math.max(2, Math.round(carW / (h * 0.42)));
      return G([
        last
          ? D(
              `M${n(x)} ${n(base)}V${n(h - 1.2)}Q${n(x)} ${n(h)} ${n(x + 1.2)} ${n(h)}H${n(x + carW)}Q${n(x + carW + nose * 0.62)} ${n(h * 0.92)} ${n(x + carW + nose)} ${n(base + tall * 0.2)}Q${n(x + carW + nose)} ${n(base)} ${n(x + carW + nose * 0.86)} ${n(base)}Z`,
              body,
            )
          : R(x, base, carW, tall, body, 1.2),
        R(x, base + tall * 0.2, last ? carW + nose * 0.9 : carW, tall * 0.15, band),
        roof ? R(x + 1, h - tall * 0.12, carW - 1, tall * 0.12, roof) : '',
        ...Array.from({ length: count }, (__, k) => {
          const cell = (carW - 2) / count;
          return lit(
            (f) =>
              R(
                x + 1 + k * cell + cell * 0.14,
                base + tall * 0.46,
                cell * 0.72,
                tall * 0.32,
                f,
                0.7,
              ),
            pane,
            0.95,
          );
        }),
        last
          ? D(
              `M${n(x + carW + nose * 0.12)} ${n(base + tall * 0.48)}V${n(base + tall * 0.84)}Q${n(x + carW + nose * 0.5)} ${n(base + tall * 0.78)} ${n(x + carW + nose * 0.72)} ${n(base + tall * 0.48)}Z`,
              pane,
            )
          : '',
        ...[0.2, 0.8].map((share) => C(x + carW * share, h * 0.1, h * 0.1, '#4A4650')),
      ]);
    }),
    beam(w, base + tall * 0.18, h * 1.5),
  ]);
}

/** One or two boxy street cars with a pole on the roof. */
export function tram(
  w,
  h,
  body,
  {
    trim = '#F3EADB',
    band,
    pane = '#5F7482',
    doors = '#7A5B45',
    cars = 1,
    roof = darker(body, 0.18),
  } = {},
) {
  const gap = 1.6;
  const carW = (w - gap * (cars - 1)) / cars;
  const base = h * 0.14;
  const tall = h * 0.72;
  return G([
    S(
      [
        [w * 0.42, base + tall],
        [w * 0.54, h * 1.04],
      ],
      '#4A4650',
      0.8,
    ),
    S(
      [
        [w * 0.46, h * 1.04],
        [w * 0.62, h * 1.04],
      ],
      '#4A4650',
      0.8,
    ),
    ...Array.from({ length: cars }, (_, i) => {
      const x = i * (carW + gap);
      const count = Math.max(3, Math.round(carW / (h * 0.34)));
      const cell = (carW - 3) / count;
      return G([
        R(x + 1.4, base + tall - 0.4, carW - 2.8, h * 0.09, roof, 1),
        R(x, base, carW, tall, body, 1.8),
        R(x, base + tall * 0.42, carW, tall * 0.44, trim),
        band ? R(x, base + tall * 0.34, carW, tall * 0.08, band) : '',
        ...Array.from({ length: count }, (__, k) =>
          k === count - 1 || k === 0
            ? R(x + 1.5 + k * cell + cell * 0.16, base, cell * 0.68, tall * 0.82, doors, 0.6) +
              lit(
                (f) =>
                  R(
                    x + 1.5 + k * cell + cell * 0.24,
                    base + tall * 0.46,
                    cell * 0.52,
                    tall * 0.32,
                    f,
                  ),
                pane,
                0.95,
              )
            : lit(
                (f) =>
                  R(
                    x + 1.5 + k * cell + cell * 0.12,
                    base + tall * 0.47,
                    cell * 0.76,
                    tall * 0.33,
                    f,
                    0.4,
                  ),
                pane,
                0.95,
              ),
        ),
        ...[0.24, 0.76].map((share) => C(x + carW * share, h * 0.09, h * 0.09, '#3B3A45')),
      ]);
    }),
    beam(w, base + tall * 0.18, h * 1.3),
  ]);
}

/** A bus: `decks` 1 or 2. */
export function bus(w, h, body, { decks = 1, pane = '#5F7482', trim = '#F3EADB', roof } = {}) {
  const base = h * 0.1;
  const tall = h - base;
  const deck = tall / decks;
  const count = Math.round(w / (deck * 0.46));
  const cell = (w - 3) / count;
  return G([
    R(0, base, w, tall, body, 2),
    roof ? R(1, h - 1.6, w - 2, 1.8, roof, 0.9) : '',
    ...Array.from({ length: decks }, (_, d) =>
      Array.from({ length: count }, (__, k) =>
        lit(
          (f) =>
            R(
              1.5 + k * cell + cell * 0.1,
              base + d * deck + deck * 0.42,
              cell * 0.8,
              deck * 0.36,
              f,
              0.5,
            ),
          pane,
          0.95,
        ),
      ).join(''),
    ),
    decks === 2
      ? R(0, base + deck * 0.94, w, deck * 0.08, trim)
      : R(0, base + deck * 0.24, w, deck * 0.08, trim),
    wheel(w * 0.2, (h * 0.13) / Math.max(1, decks * 0.72)),
    wheel(w * 0.8, (h * 0.13) / Math.max(1, decks * 0.72)),
    beam(w, base + deck * 0.2, h * 1.1),
  ]);
}

/** A small car, seen from the side. */
export function car(w, body, { pane = '#6F8796', sign, checks } = {}) {
  const h = w * 0.44;
  return G([
    D(
      `M${n(w * 0.02)} ${n(h * 0.24)}Q0 ${n(h * 0.56)} ${n(w * 0.1)} ${n(h * 0.6)}L${n(w * 0.22)} ${n(h * 0.64)}Q${n(w * 0.32)} ${n(h)} ${n(w * 0.48)} ${n(h)}Q${n(w * 0.66)} ${n(h)} ${n(w * 0.76)} ${n(h * 0.64)}L${n(w * 0.92)} ${n(h * 0.56)}Q${n(w)} ${n(h * 0.5)} ${n(w * 0.99)} ${n(h * 0.24)}Z`,
      body,
    ),
    lit(
      (f) =>
        D(
          `M${n(w * 0.28)} ${n(h * 0.62)}Q${n(w * 0.35)} ${n(h * 0.9)} ${n(w * 0.47)} ${n(h * 0.9)}V${n(h * 0.62)}Z`,
          f,
        ),
      pane,
      0.2,
    ),
    lit(
      (f) =>
        D(
          `M${n(w * 0.51)} ${n(h * 0.62)}V${n(h * 0.9)}Q${n(w * 0.62)} ${n(h * 0.88)} ${n(w * 0.7)} ${n(h * 0.62)}Z`,
          f,
        ),
      pane,
      0.2,
    ),
    sign ? R(w * 0.43, h, w * 0.14, h * 0.13, sign, 0.6) : '',
    checks
      ? repeat(9, (i) =>
          i % 2 ? '' : R(w * 0.1 + i * w * 0.085, h * 0.42, w * 0.085, h * 0.09, checks),
        )
      : '',
    wheel(w * 0.22, h * 0.22),
    wheel(w * 0.78, h * 0.22),
    lit((f) => C(w * 0.965, h * 0.44, h * 0.06, f), '#F6E7B8', 1),
    beam(w, h * 0.44, w * 0.7),
  ]);
}

/** A boat's hull, `w` long, floating from `y` down. */
export const hull = (x, w, h, fill, { bow = w * 0.14, stern = w * 0.07, stripe } = {}) =>
  G([
    D(
      `M${n(x)} ${n(h)}L${n(x + stern)} 0H${n(x + w - bow)}Q${n(x + w - bow * 0.3)} ${n(h * 0.3)} ${n(x + w)} ${n(h * 1.16)}Z`,
      fill,
    ),
    stripe
      ? D(
          `M${n(x)} ${n(h)}L${n(x + stern * 0.3)} ${n(h * 0.72)}H${n(x + w - bow * 0.18)}L${n(x + w)} ${n(h * 1.16)}Z`,
          stripe,
        )
      : '',
  ]);

/** A small passenger ferry with `decks` rows of windows. */
export function ferry(
  w,
  h,
  {
    body = '#F3EADB',
    keel = '#3F6076',
    decks = 2,
    funnel = '#C8553D',
    pane = '#5F7482',
    stripe,
  } = {},
) {
  const base = h * 0.26;
  const deck = (h * 0.52) / decks;
  return G([
    ...Array.from({ length: decks }, (_, d) => {
      const x = w * (0.1 + d * 0.07);
      const dw = w * (0.74 - d * 0.16);
      const count = Math.round(dw / (deck * 0.95));
      const cell = dw / count;
      return G([
        R(x, base + d * deck, dw, deck, body, 0.8),
        R(x - 0.8, base + (d + 1) * deck - 0.9, dw + 1.6, 1, paler(keel, 0.3)),
        ...Array.from({ length: count }, (__, k) =>
          lit(
            (f) =>
              R(
                x + k * cell + cell * 0.2,
                base + d * deck + deck * 0.26,
                cell * 0.6,
                deck * 0.42,
                f,
                0.4,
              ),
            pane,
            0.95,
          ),
        ),
      ]);
    }),
    funnel ? R(w * 0.34, base + deck * decks, w * 0.07, h * 0.2, funnel, 0.5) : '',
    funnel ? R(w * 0.34, base + deck * decks + h * 0.15, w * 0.07, h * 0.05, '#3B3A45', 0.4) : '',
    hull(0, w, base, keel, { stripe }),
  ]);
}

/** Gulls, or any bird far away. `[x, y, size]` each. */
export const birds = (list, fill = '#6A7480') =>
  G(
    list.map(([x, y, size]) =>
      D(
        `M${n(x - size)} ${n(y + size * 0.32)}Q${n(x - size * 0.45)} ${n(y + size * 0.62)} ${n(x)} ${n(y)}Q${n(x + size * 0.45)} ${n(y + size * 0.62)} ${n(x + size)} ${n(y + size * 0.32)}Q${n(x + size * 0.42)} ${n(y + size * 0.34)} ${n(x)} ${n(y - size * 0.2)}Q${n(x - size * 0.42)} ${n(y + size * 0.34)} ${n(x - size)} ${n(y + size * 0.32)}Z`,
        fill,
      ),
    ),
  );

/** A hot-air balloon with coloured gores. */
export function balloon(w, a, b, basket = '#8A6547') {
  const h = w * 1.36;
  const cx = w / 2;
  const cy = h - w / 2;
  const skin = `M${n(cx - w * 0.12)} ${n(h * 0.24)}C${n(cx - w * 0.3)} ${n(h * 0.42)} 0 ${n(cy - w * 0.12)} 0 ${n(cy)}A${n(w / 2)} ${n(w / 2)} 0 0 0 ${n(w)} ${n(cy)}C${n(w)} ${n(cy - w * 0.12)} ${n(cx + w * 0.3)} ${n(h * 0.42)} ${n(cx + w * 0.12)} ${n(h * 0.24)}Z`;
  return G([
    S(
      [
        [cx - w * 0.1, h * 0.24],
        [cx - w * 0.07, h * 0.1],
      ],
      '#6E5140',
      0.6,
    ),
    S(
      [
        [cx + w * 0.1, h * 0.24],
        [cx + w * 0.07, h * 0.1],
      ],
      '#6E5140',
      0.6,
    ),
    R(cx - w * 0.09, 0, w * 0.18, h * 0.1, basket, 0.8),
    D(skin, a),
    E(cx, cy, w * 0.3, w * 0.5, b),
    P(
      [
        [cx - w * 0.26, cy - w * 0.2],
        [cx - w * 0.08, h * 0.24],
        [cx + w * 0.08, h * 0.24],
        [cx + w * 0.26, cy - w * 0.2],
      ],
      b,
    ),
    E(cx, cy, w * 0.12, w * 0.5, a),
    P(
      [
        [cx - w * 0.1, cy - w * 0.2],
        [cx - w * 0.03, h * 0.24],
        [cx + w * 0.03, h * 0.24],
        [cx + w * 0.1, cy - w * 0.2],
      ],
      a,
    ),
    fade(
      0.1,
      D(
        `M${n(cx)} ${n(h)}A${n(w / 2)} ${n(w / 2)} 0 0 0 ${n(w)} ${n(cy)}C${n(w)} ${n(cy - w * 0.12)} ${n(cx + w * 0.3)} ${n(h * 0.42)} ${n(cx + w * 0.12)} ${n(h * 0.24)}Q${n(cx + w * 0.36)} ${n(cy)} ${n(cx)} ${n(h)}Z`,
        '#1A2238',
      ),
    ),
  ]);
}

/** Four sails, meant to turn round their middle: drawn as a piece of their own. */
export function sails(size, frame = '#6B5243', cloth = '#F3EADB') {
  const c = size / 2;
  return (
    G(
      [45, 135, 225, 315].map((angle) =>
        G(
          [
            S(
              [
                [c, c],
                [c + c * 0.98, c],
              ],
              frame,
              size * 0.032,
            ),
            R(c + c * 0.18, c, c * 0.78, c * 0.3, cloth),
            ...[0.18, 0.44, 0.7, 0.96].map((at_) =>
              S(
                [
                  [c + c * at_, c],
                  [c + c * at_, c + c * 0.3],
                ],
                frame,
                size * 0.014,
              ),
            ),
            S(
              [
                [c + c * 0.18, c + c * 0.3],
                [c + c * 0.96, c + c * 0.3],
              ],
              frame,
              size * 0.014,
            ),
          ],
          `transform="rotate(${angle} ${c} ${c})"`,
        ),
      ),
    ) + C(c, c, size * 0.045, frame)
  );
}

/** A sail boat with one or two sails. */
export function sailboat(w, h, { keel = '#7A4E3A', sail = '#F3EADB', jib, stripe } = {}) {
  return G([
    hull(0, w, h * 0.16, keel, { stripe }),
    S(
      [
        [w * 0.5, h * 0.14],
        [w * 0.5, h],
      ],
      '#6E5140',
      1,
    ),
    P(
      [
        [w * 0.47, h * 0.22],
        [w * 0.47, h * 0.97],
        [w * 0.06, h * 0.22],
      ],
      sail,
    ),
    P(
      [
        [w * 0.54, h * 0.22],
        [w * 0.54, h * 0.86],
        [w * 0.92, h * 0.22],
      ],
      jib ?? darker(sail, 0.08),
    ),
  ]);
}
