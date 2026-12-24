import {
  arch,
  C,
  courses,
  D,
  darker,
  dome,
  E,
  fade,
  G,
  lit,
  nightOnly,
  onion,
  P,
  paler,
  pillars,
  R,
  repeat,
  S,
  shadeRight,
  windows,
} from '../draw.mjs';
import {
  birds,
  bush,
  ferry,
  flowers,
  house,
  hull,
  peak,
  pine,
  ridge,
  tram,
  tree,
} from '../parts.mjs';

// --- Copenhagen ---------------------------------------------------------

/** The painted merchants' houses of Nyhavn. */
const nyhavn = () => {
  const specs = [
    [0, 22, 44, '#C8553D', '#7A4A3C'],
    [22, 25, 53, '#E9B84F', '#A9563F'],
    [47, 20, 47, '#F1E6D2', '#7A4A3C'],
    [67, 26, 56, '#5F8FAE', '#5B5F68'],
    [93, 22, 48, '#D9765A', '#A9563F'],
    [115, 24, 55, '#EFC978', '#7A4A3C'],
    [139, 22, 46, '#8FB0A0', '#5B5F68'],
    [161, 24, 52, '#C8695A', '#A9563F'],
  ];
  return G(
    specs.map(([x, w, h, wall, roof]) =>
      G([
        house(x, w, h, wall, {
          roof,
          gable: 'mansard',
          rise: 12,
          cols: 3,
          rows: 4,
          pane: '#7F93A3',
          door: '#4F5F66',
          on: 0.65,
        }),
        // Two dormers in every roof.
        ...[0.3, 0.7].map((share) =>
          G([
            R(x + w * share - 2, h + 1.4, 4, 5, '#F3EADB'),
            P(
              [
                [x + w * share - 2.8, h + 6.2],
                [x + w * share, h + 9.4],
                [x + w * share + 2.8, h + 6.2],
              ],
              roof,
            ),
            lit((f) => R(x + w * share - 1.2, h + 2.2, 2.4, 3.4, f), '#7F93A3', 0.8),
          ]),
        ),
        R(x + w * 0.48, h + 10, 2.6, 5, '#8E5B49'),
        R(x, h - 1.4, w, 1.4, '#F3EADB'),
      ]),
    ),
  );
};

/** The roofs behind the harbour, and two of the city's spires. */
const spires = () => {
  const haze = '#C9D0CF';
  const copper = '#A9C3B8';
  const spire = (x, body, h, fill) =>
    G([
      R(x - 5, 0, 10, body, haze),
      lit((f) => arch(x - 1.6, body - 10, 3.2, 6.6, f), '#AEB6B6', 1),
      P(
        [
          [x - 6, body],
          [x, h],
          [x + 6, body],
        ],
        fill,
      ),
      C(x, h, 1, '#D9B25E'),
    ]);
  return G([
    ...[0, 18, 34, 54, 72, 92, 112].map((x, i) =>
      G([
        R(x + 6, 0, 18, 34 + ((i * 5) % 12), i % 2 ? '#D6CFC6' : '#CBD2D0'),
        windows(x + 8, 12, 14, 18 + ((i * 5) % 12), 3, 3, { day: '#B3BABA', on: 0.55 }),
      ]),
    ),
    spire(24, 62, 100, copper),
    spire(96, 70, 118, '#B5B9B4'),
    ...[0, 1, 2, 3].map((i) =>
      S(
        [
          [91 + i, 78 + i * 9],
          [101 - i, 82 + i * 9],
        ],
        '#D9C28E',
        1,
      ),
    ),
  ]);
};

/** A wooden ship at the quay, sails furled. */
const tallShip = (w = 58, h = 74, keel = '#6E4A3A', stripe = '#F3EADB') => {
  const mast = (x, top) =>
    G([
      S(
        [
          [x, 8],
          [x, top],
        ],
        '#7A5B45',
        1.4,
      ),
      ...[0.5, 0.72, 0.9].map((share, i) =>
        S(
          [
            [x - w * (0.17 - i * 0.04), top * share],
            [x + w * (0.17 - i * 0.04), top * share],
          ],
          '#8A6547',
          1.1,
        ),
      ),
      ...[0.5, 0.72].map((share, i) =>
        S(
          [
            [x - w * (0.15 - i * 0.04), top * share + 1.2],
            [x + w * (0.15 - i * 0.04), top * share + 1.2],
          ],
          '#EFE4CE',
          1.7,
        ),
      ),
      fade(
        0.55,
        G([
          S(
            [
              [x, top],
              [x - w * 0.2, 11],
            ],
            '#5F5650',
            0.4,
          ),
          S(
            [
              [x, top],
              [x + w * 0.2, 11],
            ],
            '#5F5650',
            0.4,
          ),
          S(
            [
              [x, top * 0.7],
              [x - w * 0.14, 11],
            ],
            '#5F5650',
            0.4,
          ),
          S(
            [
              [x, top * 0.7],
              [x + w * 0.14, 11],
            ],
            '#5F5650',
            0.4,
          ),
        ]),
      ),
    ]);
  return G([
    S(
      [
        [w * 0.84, 10],
        [w * 1.08, 18],
      ],
      '#7A5B45',
      1.2,
    ),
    fade(
      0.55,
      S(
        [
          [w * 1.08, 18],
          [w * 0.66, h],
        ],
        '#5F5650',
        0.4,
      ),
    ),
    mast(w * 0.34, h * 0.92),
    mast(w * 0.66, h),
    R(w * 0.1, 10, w * 0.2, 4.6, '#B98A5E', 0.6),
    ...[0, 1, 2].map((i) =>
      lit((f) => R(w * (0.12 + i * 0.055), 11.2, w * 0.036, 2.2, f), '#54382E', 1),
    ),
    hull(0, w, 11, keel, { bow: w * 0.2, stripe }),
  ]);
};

// --- Stockholm ----------------------------------------------------------

/** Stockholm City Hall: dark brick, a green lantern and three gold crowns on top. */
const stadshuset = () => {
  const brick = '#A9594A';
  const green = '#7FA79B';
  const gold = '#E2B15B';
  return G([
    R(26, 0, 62, 32, brick),
    courses(26, 0, 62, 32, 2, '#8E4539', 0.4, 0.4),
    repeat(
      8,
      (i) =>
        arch(29 + i * 7.4, 0, 5.4, 11, '#7A3F35') +
        lit((f) => arch(29.8 + i * 7.4, 0, 3.8, 9.4, f), '#C99A84', 0.85),
    ),
    repeat(8, (i) => lit((f) => R(30.2 + i * 7.4, 17, 3, 9, f), '#6B4A45', 0.75)),
    P(
      [
        [25, 32],
        [30, 38],
        [84, 38],
        [89, 32],
      ],
      green,
    ),
    ...[72].map((x) =>
      G([
        R(x, 32, 9, 12, brick),
        dome(x + 4.5, 44, 10, 7, green),
        S(
          [
            [x + 4.5, 50],
            [x + 4.5, 55],
          ],
          gold,
          0.9,
        ),
      ]),
    ),
    // The tower.
    P(
      [
        [2, 0],
        [4, 100],
        [26, 100],
        [28, 0],
      ],
      brick,
    ),
    courses(2, 0, 26, 100, 2, '#8E4539', 0.4, 0.4),
    ...[14, 34, 54, 72].map((y) =>
      repeat(2, (i) => lit((f) => arch(9 + i * 8, y, 3.4, 8, f), '#6B4A45', 0.7)),
    ),
    repeat(
      4,
      (i) =>
        arch(5.8 + i * 5, 84, 3.8, 11, '#7A3F35') +
        lit((f) => arch(6.5 + i * 5, 84, 2.4, 9.6, f), '#5C3530', 0.9),
    ),
    fade(
      0.14,
      P(
        [
          [19, 0],
          [19.6, 100],
          [26, 100],
          [28, 0],
        ],
        '#1A2238',
      ),
    ),
    R(3, 99, 24, 2, '#D9A08E'),
    ...[7, 13, 19, 23].map((x) => R(x - 0.7, 101, 1.4, 12, green)),
    lit((f) => R(8.6, 101, 12.8, 10, f), '#5F8279', 1),
    R(5, 112, 20, 2.2, green),
    P(
      [
        [7, 114],
        [10, 121],
        [20, 121],
        [23, 114],
      ],
      green,
    ),
    ...[11, 15, 19].map((x) => R(x - 0.6, 121, 1.2, 7, green)),
    dome(15, 128, 11, 6, green),
    S(
      [
        [15, 133],
        [15, 146],
      ],
      gold,
      1,
    ),
    // Tre Kronor.
    ...[
      [15, 142.6],
      [11.6, 137.4],
      [18.4, 137.4],
    ].map(([x, y]) =>
      P(
        [
          [x - 2, y],
          [x - 2.4, y + 3],
          [x - 1, y + 1.7],
          [x, y + 3.6],
          [x + 1, y + 1.7],
          [x + 2.4, y + 3],
          [x + 2, y],
        ],
        gold,
      ),
    ),
  ]);
};

/** A red cottage with white corners. */
export const redCottage = (x, w, h, { stilts = 0, wall = '#A9493F' } = {}) =>
  G([
    ...(stilts
      ? Array.from({ length: 5 }, (_, i) =>
          S(
            [
              [x + 2 + (i * (w - 4)) / 4, 0],
              [x + 2 + (i * (w - 4)) / 4, stilts],
            ],
            '#6B5243',
            1.1,
          ),
        )
      : []),
    stilts ? R(x - 1.4, stilts - 1.4, w + 2.8, 1.6, '#8A6A52') : '',
    R(x, stilts, w, h * 0.56, wall),
    pillars(x, stilts, w, h * 0.56, 2, darker(wall, 0.26), 0.4, 0.6),
    P(
      [
        [x, stilts + h * 0.56],
        [x + w / 2, stilts + h],
        [x + w, stilts + h * 0.56],
      ],
      wall,
    ),
    ...[x, x + w - 1.6].map((px) => R(px, stilts, 1.6, h * 0.56, '#F6F0E4')),
    S(
      [
        [x - 1.6, stilts + h * 0.53],
        [x + w / 2, stilts + h],
        [x + w + 1.6, stilts + h * 0.53],
      ],
      '#6E6A70',
      2,
    ),
    S(
      [
        [x - 1, stilts + h * 0.51],
        [x + w / 2, stilts + h * 0.95],
        [x + w + 1, stilts + h * 0.51],
      ],
      '#F6F0E4',
      0.9,
    ),
    ...[0.16, 0.6].map((share) =>
      G([
        R(x + w * share - 0.7, stilts + h * 0.18, w * 0.24 + 1.4, h * 0.25, '#F6F0E4'),
        lit((f) => R(x + w * share, stilts + h * 0.2, w * 0.24, h * 0.21, f), '#7F93A3', 0.95),
        S(
          [
            [x + w * (share + 0.12), stilts + h * 0.2],
            [x + w * (share + 0.12), stilts + h * 0.41],
          ],
          '#F6F0E4',
          0.5,
        ),
      ]),
    ),
    lit((f) => R(x + w * 0.42, stilts + h * 0.62, w * 0.16, h * 0.14, f), '#7F93A3', 0.9),
  ]);

/** A birch, white bark and small light leaves. */
export const birch = (cx, h, crown = '#A3B96A') =>
  G([
    S(
      [
        [cx, 0],
        [cx + h * 0.02, h * 0.82],
      ],
      '#F3F0E8',
      h * 0.045,
    ),
    ...[0.1, 0.22, 0.34, 0.47].map((share, i) =>
      S(
        [
          [cx - h * 0.016 + (i % 2) * h * 0.016, h * share],
          [cx + (i % 2) * h * 0.02, h * share],
        ],
        '#4A4650',
        h * 0.014,
      ),
    ),
    E(cx - h * 0.09, h * 0.6, h * 0.12, h * 0.17, darker(crown, 0.12)),
    E(cx + h * 0.12, h * 0.63, h * 0.12, h * 0.18, darker(crown, 0.18)),
    E(cx + h * 0.02, h * 0.76, h * 0.15, h * 0.24, crown),
    E(cx - h * 0.04, h * 0.84, h * 0.07, h * 0.12, paler(crown, 0.18)),
  ]);

/** Coloured old-town fronts, narrow and tall. */
const gamlaStan = () =>
  G(
    [
      [0, 17, 46, '#D9A05E'],
      [17, 15, 52, '#B4604A'],
      [32, 17, 44, '#E8CE9A'],
      [49, 15, 50, '#C97B55'],
    ].map(([x, w, h, wall], i) =>
      house(x, w, h, wall, {
        gable: i % 2 ? 'bell' : 'mansard',
        rise: i % 2 ? 11 : 8,
        roof: '#6E5F5C',
        cols: 2,
        rows: 5,
        pane: '#7F93A3',
        trim: '#F3EADB',
        door: '#4F5F57',
        on: 0.6,
      }),
    ),
  );

// --- Lofoten ------------------------------------------------------------

/** The walls of rock over Reinefjord. */
const reine = () =>
  G([
    peak(44, 104, 82, { fill: '#8FA0AE', snow: 0.4, lean: -8 }),
    peak(206, 112, 96, { fill: '#8FA0AE', snow: 0.44, lean: 10 }),
    G([
      D('M58 0L82 38L92 74L106 104L116 124L122 126L130 112L140 92L146 70L164 42L186 0Z', '#7C8FA0'),
      fade(
        0.2,
        D('M116 124L122 126L130 112L140 92L146 70L164 42L186 0H120L112 52L118 92Z', '#26365E'),
      ),
      D('M92 74L106 104L116 124L118 92L112 100L108 82L102 88L98 70Z', '#F7F5F0'),
      D('M116 124L122 126L130 112L137 98L130 102L126 90L118 92Z', '#DFE6EE'),
      D('M82 38L92 74L95 60L88 52L90 40L84 30Z', '#F7F5F0'),
      ...[
        [104, 76, 100, 40],
        [122, 84, 126, 46],
        [136, 80, 144, 50],
      ].map(([x1, y1, x2, y2]) =>
        fade(
          0.35,
          S(
            [
              [x1, y1],
              [x2, y2],
            ],
            '#56687A',
            1,
          ),
        ),
      ),
    ]),
    ridge(
      [
        [0, 0],
        [40, 9],
        [90, 7],
        [150, 12],
        [210, 8],
        [262, 12],
      ],
      '#7F9A7C',
    ),
  ]);

/**
 * The northern lights, only at night. Written as `rgb()`, which the night
 * palette leaves alone.
 */
const aurora = () =>
  nightOnly(
    G([
      ...[
        [
          'M4 30Q50 74 104 44Q150 18 206 52L206 78Q150 46 104 72Q50 100 4 58Z',
          'rgb(127,227,180)',
          0.62,
        ],
        [
          'M30 18Q84 50 130 26Q170 8 212 34L212 52Q170 28 130 46Q84 70 30 38Z',
          'rgb(111,208,216)',
          0.5,
        ],
        [
          'M0 48Q46 92 100 62Q148 36 200 70L200 82Q148 52 100 78Q46 106 0 64Z',
          'rgb(185,154,224)',
          0.42,
        ],
      ].map(([d, fill, opacity]) => `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`),
    ]),
  );

/** A coastal fishing boat. */
const fishingBoat = () =>
  G([
    S(
      [
        [17, 9],
        [17, 33],
      ],
      '#6E5140',
      1.1,
    ),
    S(
      [
        [17, 30],
        [4, 14],
      ],
      '#5F5650',
      0.5,
    ),
    S(
      [
        [17, 30],
        [54, 12],
      ],
      '#5F5650',
      0.5,
    ),
    R(24, 9, 17, 11, '#F6F0E4', 0.8),
    R(23, 19.4, 19, 1.8, '#C8553D'),
    repeat(3, (i) => lit((f) => R(26 + i * 5, 13, 3.4, 4.2, f), '#6F8796', 1)),
    S(
      [
        [36, 21],
        [36, 29],
      ],
      '#8C9BA7',
      0.8,
    ),
    lit((f) => C(36, 29, 1.1, f), '#F6E7B8', 1),
    hull(0, 58, 10, '#3F5B70', { bow: 13, stripe: '#F6F0E4' }),
    ...[46, 49].map((x) => C(x, 11.6, 1.5, '#E27D5E')),
  ]);

/** The rack where cod dries in the wind. */
const dryingRack = (x) =>
  G([
    ...[0, 15, 30].map((dx) =>
      S(
        [
          [x + dx - 5, 0],
          [x + dx, 16],
          [x + dx + 5, 0],
        ],
        '#8A6A52',
        1.1,
      ),
    ),
    ...[7, 11.4, 15.6].map((y) =>
      S(
        [
          [x - 3, y],
          [x + 33, y],
        ],
        '#8A6A52',
        0.9,
      ),
    ),
    ...Array.from({ length: 11 }, (_, i) =>
      E(x - 0.4 + i * 3, 12.6 - (i % 2) * 4.4, 0.9, 2.3, '#D3CBBB'),
    ),
  ]);

// --- Warsaw -------------------------------------------------------------

/** The clock tower of the Royal Castle. */
const royalCastle = () => {
  const brick = '#C66A55';
  const trim = '#F0E1C8';
  const helm = '#5F8279';
  return G([
    R(0, 0, 96, 34, brick),
    repeat(10, (i) => {
      const x = 3 + i * 9.4;
      return i === 4 || i === 5
        ? ''
        : G([
            R(x - 0.7, 4.4, 5.4, 9.4, trim),
            lit((f) => R(x, 5, 4, 8, f), '#6F8796', 0.75),
            R(x - 0.7, 18.4, 5.4, 10.4, trim),
            lit((f) => R(x, 19, 4, 9, f), '#6F8796', 0.7),
          ]);
    }),
    R(-1, 32.6, 98, 2, trim),
    P(
      [
        [-1, 34.4],
        [6, 43],
        [90, 43],
        [97, 34.4],
      ],
      '#A9563F',
    ),
    ...[14, 28, 66, 80].map((x) =>
      G([R(x - 2.4, 35.6, 4.8, 5, trim), lit((f) => R(x - 1.5, 36.2, 3, 3.6, f), '#6F8796', 0.9)]),
    ),
    ...[0, 88].map((x) =>
      G([
        R(x, 34, 8, 6, brick),
        dome(x + 4, 40, 9, 7, helm),
        S(
          [
            [x + 4, 46],
            [x + 4, 51],
          ],
          '#D9A84E',
          0.8,
        ),
      ]),
    ),
    R(36, 0, 24, 66, brick),
    ...[37, 57.6].map((x) => R(x, 0, 1.4, 66, trim)),
    arch(42, 0, 12, 15, trim),
    lit((f) => arch(43.4, 0, 9.2, 13.4, f), '#6B4138', 1),
    ...[20, 34].map((y) =>
      repeat(2, (i) =>
        G([
          R(41.4 + i * 8, y, 5.2, 9.4, trim),
          lit((f) => R(42.2 + i * 8, y + 0.7, 3.6, 8, f), '#6F8796', 0.8),
        ]),
      ),
    ),
    C(48, 55.4, 7, trim),
    lit((f) => C(48, 55.4, 5.8, f), '#FBF5E8', 1),
    S(
      [
        [48, 55.4],
        [48, 59.6],
      ],
      '#4A3B38',
      0.8,
    ),
    S(
      [
        [48, 55.4],
        [51, 54],
      ],
      '#4A3B38',
      0.9,
    ),
    R(34.6, 65, 26.8, 2.2, trim),
    shadeRight(36, 0, 24, 66, 0.24, 0.12),
    D('M37 67Q37.6 76 43 78H53Q58.4 76 59 67Z', helm),
    R(43, 78, 10, 8, trim),
    repeat(3, (i) => lit((f) => arch(43.8 + i * 3.1, 78.6, 2.2, 6.4, f), '#6F8796', 1)),
    D('M42 86Q42.4 92 46.4 93.4Q47.4 99 48 112Q48.6 99 49.6 93.4Q53.6 92 54 86Z', helm),
    C(48, 104, 1.3, '#D9A84E'),
    S(
      [
        [48, 108],
        [48, 116],
      ],
      '#D9A84E',
      0.9,
    ),
  ]);
};

/** The Vistula's green bank and the old church towers above the roofs. */
const vistula = () =>
  G([
    ridge(
      [
        [0, 0],
        [40, 14],
        [100, 24],
        [160, 22],
        [262, 18],
      ],
      '#B9CBA6',
    ),
    ...[
      [172, 74],
      [214, 60],
    ].map(([x, h], i) =>
      G([
        R(x - 7, 0, 14, h, i ? '#D9BBA6' : '#D3AE9C'),
        lit((f) => arch(x - 2.4, h - 18, 4.8, 11, f), '#A98E80', 1),
        R(x - 8, h - 1, 16, 2, '#EADBC8'),
        i
          ? dome(x, h + 1, 13, 9, '#9DB5A8')
          : P(
              [
                [x - 8, h],
                [x, h + 22],
                [x + 8, h],
              ],
              '#B08D7E',
            ),
        S(
          [
            [x, h + (i ? 9 : 20)],
            [x, h + (i ? 16 : 27)],
          ],
          '#C9A95E',
          0.9,
        ),
      ]),
    ),
    ...[
      [30, 22],
      [52, 27],
      [74, 24],
      [244, 26],
    ].map(([x, h]) => tree(x, h, '#A5BD8E', { trunk: '#A39584' })),
  ]);

/** King Sigismund's Column. */
const column = (x) =>
  G([
    R(x - 7, 0, 14, 3, '#C9BDA6'),
    R(x - 5, 3, 10, 13, '#DED2BE'),
    R(x - 6, 15.4, 12, 1.8, '#F0E6D4'),
    R(x - 2.4, 17, 4.8, 37, '#C9A99A'),
    fade(0.16, R(x + 0.8, 17, 1.6, 37, '#1A2238')),
    P(
      [
        [x - 4, 57],
        [x - 2.4, 54],
        [x + 2.4, 54],
        [x + 4, 57],
      ],
      '#F0E6D4',
    ),
    D(`M${x - 2.2} 57Q${x - 2.8} 65 ${x} 67.6Q${x + 2.8} 65 ${x + 2.2} 57Z`, '#5F8279'),
    C(x, 69, 1.5, '#5F8279'),
    S(
      [
        [x + 2, 63],
        [x + 4.4, 73],
      ],
      '#5F8279',
      0.8,
    ),
  ]);

/** A weeping willow, as in every picture of Chopin. */
const willow = (cx, h, fill = '#9DB06A') =>
  G([
    S(`M${cx} 0Q${cx - h * 0.05} ${h * 0.3} ${cx + h * 0.02} ${h * 0.56}`, '#7A5B45', h * 0.075),
    E(cx, h * 0.74, h * 0.34, h * 0.24, darker(fill, 0.1)),
    ...Array.from({ length: 15 }, (_, i) => {
      const x = cx + (i / 14 - 0.5) * h * 0.72;
      const top = h * (0.9 - Math.abs(i / 14 - 0.5) * 0.42);
      return S(
        `M${x} ${top}Q${x + (x - cx) * 0.18} ${h * 0.5} ${x + (x - cx) * 0.12} ${h * (0.14 + ((i * 5) % 7) * 0.022)}`,
        i % 3 === 0 ? paler(fill, 0.16) : i % 3 === 1 ? fill : darker(fill, 0.1),
        h * 0.05,
      );
    }),
  ]);

/** White storks, wings wide, necks out. */
const storks = (list) =>
  G(
    list.map(([x, y, s]) =>
      G(
        [
          D('M10 7Q2 14 -9 13.6Q-1 8.6 6 4.6Z', '#FBF8F2'),
          D('M10 7Q20 15 30 13Q23 8 15 4.4Z', '#FBF8F2'),
          D('M-9 13.6Q-3.6 10 0.6 7.6L5 6.6Q-2 13 -9 13.6Z', '#3B3A45'),
          D('M30 13Q25 9.6 21.4 7.4L15.4 6Q22 12.6 30 13Z', '#3B3A45'),
          E(10.6, 5.4, 7, 2.3, '#FBF8F2'),
          S('M16.6 5.8Q20 6 22.4 7.2', '#FBF8F2', 1.7),
          S(
            [
              [22.4, 7.4],
              [27.6, 7.8],
            ],
            '#D9553D',
            1,
          ),
          S(
            [
              [4.4, 4.8],
              [-2.6, 3.4],
            ],
            '#D9553D',
            0.8,
          ),
        ],
        `transform="translate(${x} ${y}) scale(${s})"`,
      ),
    ),
  );

/** Old Town houses of the market square, rebuilt stone by stone. */
const oldTown = () =>
  G(
    [
      [0, 16, 46, '#E3A65C'],
      [16, 15, 50, '#C97B6A'],
      [31, 16, 44, '#9DB59A'],
      [47, 16, 49, '#E8CE9A'],
      [63, 15, 45, '#B9786A'],
    ].map(([x, w, h, wall], i) =>
      house(x, w, h, wall, {
        gable: i % 2 ? 'triangle' : 'mansard',
        rise: 9,
        roof: '#A9563F',
        cols: 2,
        rows: 4,
        pane: '#7F93A3',
        door: '#5C4538',
        on: 0.65,
      }),
    ),
  );

// --- Saint Petersburg ---------------------------------------------------

/** The Church of the Saviour, a different pattern on every dome. */
const saviour = () => {
  const brick = '#B4705A';
  const trim = '#F3E6D0';
  const drum = (cx, y, w, h, fill, bands, dh = w * 1.35) =>
    G([
      R(cx - w * 0.32, y, w * 0.64, h, trim),
      repeat(3, (i) =>
        lit(
          (f) => arch(cx - w * 0.27 + i * w * 0.2, y + h * 0.16, w * 0.12, h * 0.66, f),
          '#8E5545',
          0.95,
        ),
      ),
      R(cx - w * 0.4, y + h - 1, w * 0.8, 1.6, '#D9A84E'),
      onion(cx, y + h, w, dh, fill),
      ...bands.map(([color, share], i) =>
        fade(
          0.95,
          S(
            `M${cx - w * (0.44 - i * 0.075)} ${y + h + dh * share}Q${cx} ${y + h + dh * (share + 0.17)} ${cx + w * (0.44 - i * 0.075)} ${y + h + dh * share}`,
            color,
            w * 0.085,
          ),
        ),
      ),
      fade(
        0.14,
        D(
          `M${cx + w * 0.12} ${y + h}C${cx + w * 0.44} ${y + h + dh * 0.36} ${cx + w * 0.26} ${y + h + dh * 0.6} ${cx + w * 0.03} ${y + h + dh * 0.86}Q${cx + w * 0.7} ${y + h + dh * 0.5} ${cx + w * 0.34} ${y + h}Z`,
          '#1A2238',
        ),
      ),
      S(
        [
          [cx, y + h + dh * 0.95],
          [cx, y + h + dh * 1.17],
        ],
        '#D9A84E',
        0.9,
      ),
      S(
        [
          [cx - w * 0.09, y + h + dh * 1.09],
          [cx + w * 0.09, y + h + dh * 1.09],
        ],
        '#D9A84E',
        0.8,
      ),
    ]);
  const gable = (x, y, w) =>
    D(
      `M${x} ${y}Q${x + w * 0.02} ${y + w * 0.5} ${x + w / 2} ${y + w * 0.8}Q${x + w * 0.98} ${y + w * 0.5} ${x + w} ${y}Z`,
      trim,
    ) +
    D(
      `M${x + w * 0.16} ${y}Q${x + w * 0.18} ${y + w * 0.38} ${x + w / 2} ${y + w * 0.6}Q${x + w * 0.82} ${y + w * 0.38} ${x + w * 0.84} ${y}Z`,
      '#7FA3A8',
    );
  return G([
    R(16, 0, 66, 40, brick),
    courses(16, 0, 66, 40, 2.6, '#D9A890', 0.5, 0.5),
    ...[19, 32, 57, 70].map((x) =>
      G([
        arch(x - 0.9, 6, 9.8, 22, trim),
        lit((f) => arch(x, 6, 8, 20.4, f), '#8E5545', 0.95),
        S(
          [
            [x + 4, 6],
            [x + 4, 26],
          ],
          trim,
          0.7,
        ),
      ]),
    ),
    R(15, 30, 68, 2, trim),
    arch(43.4, 0, 12.2, 22, trim),
    lit((f) => arch(45, 0, 9, 20, f), '#7A4538', 1),
    ...[16, 32.5, 49, 65.5].map((x) => gable(x, 38, 16.5)),
    // The bell tower on the left, under a gilded dome.
    R(2, 0, 20, 52, brick),
    courses(2, 0, 20, 52, 2.6, '#D9A890', 0.5, 0.5),
    ...[8, 26].map((y) =>
      G([arch(6.4, y, 11.2, 14, trim), lit((f) => arch(7.6, y, 8.8, 12.6, f), '#8E5545', 1)]),
    ),
    R(1, 50.6, 22, 2, trim),
    drum(12, 52.6, 17, 9, '#DDA63A', [
      ['#F2CF77', 0.24],
      ['#F2CF77', 0.44],
    ]),
    drum(30, 50, 14, 11, '#5B87B0', [
      ['#F3EADB', 0.2],
      ['#F3EADB', 0.4],
      ['#F3EADB', 0.58],
    ]),
    drum(68, 50, 14, 11, '#5F9A7E', [
      ['#E2B15B', 0.2],
      ['#E2B15B', 0.42],
    ]),
    // The tent roof in the middle, the tallest.
    P(
      [
        [40, 50],
        [44.4, 84],
        [53.6, 84],
        [58, 50],
      ],
      '#C98A6A',
    ),
    ...[0, 1, 2, 3, 4].map((i) =>
      S(
        [
          [41 + i * 0.66, 56 + i * 5.6],
          [57 - i * 0.66, 56 + i * 5.6],
        ],
        i % 2 ? '#E2B15B' : trim,
        1.2,
      ),
    ),
    drum(49, 84, 13.4, 7, '#7FA3A8', [
      ['#D9765A', 0.2],
      ['#F3EADB', 0.38],
      ['#E2B15B', 0.56],
    ]),
    drum(83, 32, 13, 8, '#D9765A', [
      ['#F3EADB', 0.22],
      ['#F3EADB', 0.42],
    ]),
    R(76, 0, 14, 32, brick),
    courses(76, 0, 14, 32, 2.6, '#D9A890', 0.5, 0.5),
    lit((f) => arch(79.6, 7, 6.8, 16, f), '#8E5545', 1),
    R(75, 30.6, 16, 2, trim),
    shadeRight(76, 0, 14, 32, 0.4, 0.12),
  ]);
};

/** Palace Bridge with its two leaves raised for the ships, as on a white night. */
const drawbridge = () => {
  const iron = '#6F8798';
  const leaf = (x, dir) =>
    G([
      P(
        [
          [x, 16],
          [x + dir * 34, 58],
          [x + dir * 37, 55.6],
          [x + dir * 5, 12],
        ],
        iron,
      ),
      ...[0.2, 0.4, 0.6, 0.8].map((t) =>
        S(
          [
            [x + dir * 34 * t, 16 + 42 * t],
            [x + dir * (5 + 32 * t) + dir * 1, 12 + 43.6 * t],
          ],
          '#9DB1BF',
          0.8,
        ),
      ),
      S(
        [
          [x, 17],
          [x + dir * 34, 59],
        ],
        '#C9D3D8',
        0.9,
      ),
    ]);
  const pier = (x) =>
    G([
      P(
        [
          [x - 9, 0],
          [x - 7, 13],
          [x + 7, 13],
          [x + 9, 0],
        ],
        '#B9AFA0',
      ),
      R(x - 8, 12, 16, 3, '#D3CBBB'),
      ...[-5, 5].map((dx) =>
        G([
          S(
            [
              [x + dx, 15],
              [x + dx, 22],
            ],
            '#5F6670',
            0.8,
          ),
          lit((f) => C(x + dx, 22.6, 1.3, f), '#F6E7B8', 1),
        ]),
      ),
    ]);
  return G([
    D('M-6 12H22V15H-6Z', iron),
    D('M112 12H140V15H112Z', iron),
    S('M-6 6Q8 14 22 12', iron, 1.6),
    S('M112 12Q126 14 140 6', iron, 1.6),
    leaf(22, 1),
    leaf(112, -1),
    pier(22),
    pier(112),
  ]);
};

/** Pastel fronts with white columns along the embankment. */
const embankment = () =>
  G(
    [
      [0, 26, 30, '#E9C870'],
      [26, 24, 34, '#8FB5A6'],
      [50, 26, 29, '#E3A79A'],
    ].map(([x, w, h, wall]) =>
      G([
        R(x, 0, w, h, wall),
        ...[0, 1, 2, 3].map((i) => R(x + 1 + i * ((w - 3.6) / 3), 9, 1.6, h - 12, '#FBF6EA')),
        ...[0, 1, 2].map((i) => {
          const wx = x + 3.8 + i * ((w - 3.6) / 3);
          return (
            lit((f) => arch(wx, 11, 4, 9, f), '#7F8F9C', 0.8) +
            lit((f) => R(wx, 2, 4, 5, f), '#7F8F9C', 0.7) +
            lit((f) => R(wx, h - 7, 4, 3.4, f), '#7F8F9C', 0.7)
          );
        }),
        R(x, 8, w, 1.2, '#FBF6EA'),
        R(x - 0.4, h - 1.6, w + 0.8, 2.2, '#FBF6EA'),
        P(
          [
            [x + w * 0.24, h + 0.4],
            [x + w / 2, h + 6],
            [x + w * 0.76, h + 0.4],
          ],
          '#FBF6EA',
        ),
      ]),
    ),
  );

// --- Kyiv ---------------------------------------------------------------

/** The bell tower of Saint Sophia, turquoise and white under gold. */
const sophia = () => {
  const blue = '#7FB4BF';
  const white = '#FBF8F0';
  const gold = '#DDA63A';
  const tier = (cx, y, w, h, windowsAt) =>
    G([
      R(cx - w / 2, y, w, h, blue),
      ...[-0.5, -0.2, 0.12, 0.42].map((share) => R(cx + share * w, y, w * 0.08, h, white)),
      ...windowsAt.map((share) =>
        G([
          arch(cx + share * w - w * 0.095, y + h * 0.16, w * 0.19, h * 0.62, white),
          lit(
            (f) => arch(cx + share * w - w * 0.065, y + h * 0.16, w * 0.13, h * 0.54, f),
            '#5F7F8E',
            0.95,
          ),
        ]),
      ),
      R(cx - w / 2 - 1.2, y + h - 1.4, w + 2.4, 2.2, white),
      shadeRight(cx - w / 2, y, w, h, 0.22, 0.1),
    ]);
  const small = (cx, y, w, h, fill = '#5F9A7E') =>
    G([
      R(cx - w * 0.3, y, w * 0.6, h * 0.34, white),
      repeat(2, (i) =>
        lit(
          (f) => arch(cx - w * 0.2 + i * w * 0.22, y + 0.6, w * 0.15, h * 0.26, f),
          '#7F8F9C',
          0.9,
        ),
      ),
      onion(cx, y + h * 0.32, w, h * 0.62, fill),
      S(
        [
          [cx, y + h * 0.9],
          [cx, y + h * 1.08],
        ],
        gold,
        0.8,
      ),
    ]);
  return G([
    // The cathedral, lower and to the right.
    R(38, 0, 74, 26, white),
    repeat(8, (i) => lit((f) => arch(41 + i * 9, 5, 4.6, 13, f), '#8FA5B0', 0.8)),
    R(37, 24.6, 76, 2, '#DCE3DF'),
    ...[
      [46, 26, 15, 24],
      [62, 26, 17, 28],
      [92, 26, 17, 28],
      [106, 26, 14, 23],
    ].map(([cx, y, w, h]) => small(cx, y, w, h)),
    small(77, 26, 25, 42, gold),
    // The bell tower.
    tier(19, 0, 34, 30, [-0.3, 0.02, 0.31]),
    lit((f) => arch(15.4, 0, 7.2, 14, f), '#5F7F8E', 1),
    tier(19, 30, 29, 26, [-0.3, 0.02, 0.31]),
    tier(19, 56, 24, 24, [-0.29, 0.02, 0.32]),
    tier(19, 80, 18, 20, [-0.12, 0.2]),
    R(12, 100.6, 14, 5, white),
    onion(19, 105, 19, 21, gold),
    fade(0.14, D('M21 105C27 112 25 118 20 122Q31 117 25.4 105Z', '#1A2238')),
    S(
      [
        [19, 125],
        [19, 134],
      ],
      gold,
      1,
    ),
    S(
      [
        [16.8, 130.6],
        [21.2, 130.6],
      ],
      gold,
      0.9,
    ),
  ]);
};

/** A chestnut in May, its white candles lit. */
const chestnut = (cx, h) =>
  G([
    tree(cx, h, '#6F9058', { w: h * 0.86, stem: 0.24 }),
    ...[
      [-0.26, 0.62],
      [0.02, 0.76],
      [0.26, 0.64],
      [-0.1, 0.5],
      [0.16, 0.5],
      [-0.02, 0.92],
    ].map(([dx, dy]) =>
      P(
        [
          [cx + dx * h - h * 0.028, h * dy],
          [cx + dx * h, h * (dy + 0.13)],
          [cx + dx * h + h * 0.028, h * dy],
        ],
        '#FBF4E8',
      ),
    ),
  ]);

export const sunflowers = (list) =>
  G(
    list.map(([x, h, s]) =>
      G([
        S(
          [
            [x, 0],
            [x, h],
          ],
          '#6F9058',
          s * 0.18,
        ),
        E(x - s * 0.55, h * 0.45, s * 0.44, s * 0.2, '#7E9A63'),
        E(x + s * 0.55, h * 0.6, s * 0.44, s * 0.2, '#7E9A63'),
        ...Array.from({ length: 10 }, (_, i) =>
          G(
            E(x, h + s * 0.66, s * 0.2, s * 0.42, i % 2 ? '#EDB93C' : '#F3CC5E'),
            `transform="rotate(${i * 36} ${x} ${h})"`,
          ),
        ),
        C(x, h, s * 0.5, '#7A4E32'),
        C(x - s * 0.08, h + s * 0.08, s * 0.24, '#8F6140'),
      ]),
    ),
  );

export default [
  {
    id: 'copenhagen',
    sky: ['#D5E4EE', '#FBF4E6'],
    ground: '#7F9CB0',
    petal: ['leaf', '#A9C07A'],
    pieces: [
      { kind: 'back', x: 188, w: 138, h: 119, draw: spires },
      { kind: 'hero', x: 180, w: 186, h: 74, draw: nyhavn },
      { kind: 'side', x: 196, w: 64, h: 78, draw: () => tallShip(58, 76) },
      { kind: 'front', x: 292, w: 52, h: 60, draw: () => tallShip(46, 58, '#4F6F66', '#E2B15B') },
      {
        kind: 'ride',
        x: 82,
        w: 84,
        h: 22,
        draw: () =>
          ferry(84, 22, {
            decks: 1,
            body: '#EDC24C',
            keel: '#3F5B8A',
            funnel: null,
            stripe: '#F6F0E4',
          }),
      },
      {
        kind: 'fly',
        x: 146,
        y: 90,
        w: 44,
        h: 32,
        draw: () =>
          birds(
            [
              [12, 20, 8],
              [30, 25, 6],
              [30, 9, 7],
            ],
            '#7F8F9C',
          ),
      },
    ],
  },
  {
    id: 'stockholm',
    sky: ['#D3E4F0', '#FCF3E2'],
    ground: '#7A9AB2',
    petal: ['leaf', '#C3B45E'],
    pieces: [
      {
        kind: 'back',
        x: 108,
        w: 256,
        h: 34,
        draw: () =>
          G([
            ridge(
              [
                [0, 0],
                [40, 14],
                [96, 20],
                [150, 16],
                [206, 24],
                [256, 20],
              ],
              '#B3C4A6',
            ),
            ...Array.from({ length: 11 }, (_, i) =>
              G(
                pine(0, 14 + (i % 3) * 4, '#9DB394'),
                `transform="translate(${18 + i * 22} ${8 + (i % 4) * 2})"`,
              ),
            ),
          ]),
      },
      { kind: 'hero', x: 198, w: 92, h: 148, draw: stadshuset },
      { kind: 'side', x: 292, w: 66, h: 64, draw: gamlaStan },
      {
        kind: 'front',
        x: 158,
        w: 206,
        h: 50,
        draw: () =>
          G([
            D('M0 0Q4 8 18 7H48Q58 6 62 0Z', '#A9A9A2'),
            G(redCottage(8, 24, 26), 'transform="translate(4 5)"'),
            G(birch(0, 42), 'transform="translate(48 4)"'),
            birch(136, 40),
            bush(194, 22, 8, '#8FA46A'),
          ]),
      },
      {
        kind: 'ride',
        x: 74,
        w: 82,
        h: 30,
        draw: () =>
          ferry(82, 30, {
            decks: 2,
            body: '#FBF6EA',
            keel: '#4B5F70',
            funnel: '#E2B15B',
            stripe: '#FBF6EA',
          }),
      },
      {
        kind: 'fly',
        x: 146,
        y: 92,
        w: 44,
        h: 30,
        draw: () =>
          birds(
            [
              [12, 18, 8],
              [30, 24, 6],
              [32, 8, 6],
            ],
            '#7F8F9C',
          ),
      },
    ],
  },
  {
    id: 'lofoten',
    sky: ['#CFDDEA', '#F6EFE6'],
    ground: '#5F8296',
    petal: ['snow', '#FFFFFF'],
    pieces: [
      { kind: 'sky', x: 60, y: 62, w: 212, h: 110, draw: aurora },
      { kind: 'back', x: 104, w: 262, h: 128, draw: reine },
      {
        kind: 'side',
        x: 214,
        w: 146,
        h: 38,
        draw: () =>
          G([
            D('M0 0Q8 7 26 6H122Q138 6 146 0Z', '#9AA39F'),
            redCottage(10, 26, 26, { stilts: 5 }),
            redCottage(42, 24, 23, { stilts: 5, wall: '#B4543F' }),
            redCottage(72, 28, 28, { stilts: 5 }),
            redCottage(106, 24, 24, { stilts: 5, wall: '#D9A84E' }),
          ]),
      },
      {
        kind: 'front',
        x: 166,
        w: 52,
        h: 22,
        draw: () =>
          G([
            D('M0 0Q4 5 14 4H40Q48 4 52 0Z', '#8C9793'),
            G(dryingRack(10), 'transform="translate(0 3)"'),
          ]),
      },
      { kind: 'ride', x: 84, w: 60, h: 34, draw: fishingBoat },
      {
        kind: 'fly',
        x: 146,
        y: 96,
        w: 40,
        h: 26,
        draw: () =>
          birds(
            [
              [10, 14, 7],
              [28, 20, 5],
              [28, 7, 6],
            ],
            '#7F8F9C',
          ),
      },
    ],
  },
  {
    id: 'warsaw',
    sky: ['#DCE8EC', '#FCF4E2'],
    ground: '#ABA596',
    petal: ['petal', '#D5533F'],
    pieces: [
      { kind: 'back', x: 102, w: 262, h: 103, draw: vistula },
      { kind: 'hero', x: 194, w: 98, h: 117, draw: royalCastle },
      { kind: 'side', x: 288, w: 80, h: 60, draw: oldTown },
      {
        kind: 'front',
        x: 146,
        w: 214,
        h: 74,
        draw: () =>
          G([
            willow(22, 54),
            column(58),
            flowers(4, 34, 11, ['#D5533F', '#E37B5E', '#C24A3C'], { count: 9, head: 2.6 }),
            bush(140, 26, 8, '#7E9A63', '#D5533F', 5),
            tree(206, 30, '#8FA45F'),
          ]),
      },
      {
        kind: 'ride',
        x: 78,
        w: 80,
        h: 24,
        draw: () =>
          tram(80, 24, '#C8453D', { cars: 2, trim: '#F1C95E', doors: '#8E3530', roof: '#8E3530' }),
      },
      {
        kind: 'fly',
        x: 146,
        y: 88,
        w: 54,
        h: 34,
        draw: () =>
          storks([
            [10, 14, 0.78],
            [30, 1, 0.6],
          ]),
      },
    ],
  },
  {
    id: 'saint-petersburg',
    sky: ['#E6DCEB', '#FCF0E4'],
    ground: '#7F9BB0',
    petal: ['leaf', '#DDB04E'],
    pieces: [
      { kind: 'back', x: 104, w: 136, h: 62, draw: drawbridge },
      { kind: 'hero', x: 204, w: 92, h: 126, draw: saviour },
      { kind: 'side', x: 292, w: 76, h: 42, draw: embankment },
      {
        kind: 'front',
        x: 188,
        w: 172,
        h: 44,
        draw: () =>
          G([
            birch(10, 42, '#D9B45A'),
            bush(16, 24, 7, '#8FA46A'),
            birch(110, 36, '#D9B45A'),
            birch(166, 38, '#C9B05A'),
          ]),
      },
      {
        kind: 'ride',
        x: 80,
        w: 84,
        h: 22,
        draw: () =>
          ferry(84, 22, {
            decks: 1,
            body: '#FBF6EA',
            keel: '#4F7A9A',
            funnel: null,
            stripe: '#D9765A',
          }),
      },
      {
        kind: 'fly',
        x: 150,
        y: 92,
        w: 40,
        h: 26,
        draw: () =>
          birds(
            [
              [10, 14, 7],
              [28, 20, 5],
              [28, 7, 5],
            ],
            '#8A86A0',
          ),
      },
    ],
  },
  {
    id: 'kyiv',
    sky: ['#CFE3F0', '#FDF5DE'],
    ground: '#C9B45E',
    petal: ['petal', '#EDB93C'],
    pieces: [
      {
        kind: 'back',
        x: 108,
        w: 256,
        h: 48,
        draw: () =>
          G([
            ridge(
              [
                [0, 0],
                [46, 20],
                [100, 34],
                [150, 28],
                [206, 42],
                [256, 32],
              ],
              '#A9C09A',
            ),
            ridge(
              [
                [0, 0],
                [60, 10],
                [130, 16],
                [200, 14],
                [256, 20],
              ],
              '#93AD82',
            ),
          ]),
      },
      { kind: 'hero', x: 204, w: 114, h: 136, draw: sophia },
      {
        kind: 'front',
        x: 158,
        w: 206,
        h: 46,
        draw: () =>
          G([
            chestnut(22, 44),
            bush(46, 28, 8, '#7E9A63'),
            sunflowers([
              [150, 14, 7],
              [162, 21, 8.4],
              [176, 15, 7.4],
              [189, 23, 9],
              [202, 13, 7],
            ]),
          ]),
      },
      {
        kind: 'ride',
        x: 82,
        w: 72,
        h: 24,
        draw: () =>
          tram(72, 24, '#E9B93C', {
            cars: 1,
            trim: '#F6F0E4',
            doors: '#4F78A8',
            band: '#4F78A8',
            roof: '#4F78A8',
          }),
      },
      {
        kind: 'fly',
        x: 146,
        y: 90,
        w: 46,
        h: 30,
        draw: () =>
          birds(
            [
              [12, 18, 8],
              [32, 23, 6],
              [30, 8, 6],
            ],
            '#4F6072',
          ),
      },
    ],
  },
];
