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
  balloon,
  birds,
  blossom,
  bush,
  car,
  ferry,
  house,
  hull,
  palm,
  peak,
  pine,
  ridge,
  tree,
} from '../parts.mjs';
import { tower } from './east-asia.mjs';

// --- New York -----------------------------------------------------------

/** A setback tower of the 1930s, stepping up to its mast. */
const decoTower = () => {
  const stone = '#CFC3B0';
  const cx = 22;
  const steps = [
    [0, 40, 24],
    [24, 32, 58],
    [82, 25, 22],
    [104, 18, 12],
  ];
  return G([
    ...steps.map(([y, w, h]) =>
      G([
        R(cx - w / 2, y, w, h, stone),
        pillars(cx - w / 2, y, w, h, 3.1, '#A89B88', 0.6, 0.6),
        windows(
          cx - w / 2 + 0.4,
          y + 1,
          w - 0.8,
          h - 2.4,
          Math.round(w / 3.1),
          Math.round(h / 4.4),
          { day: '#8C8A88', ww: 1.5, wh: 2.4, on: 0.6 },
        ),
        R(cx - w / 2 - 0.5, y + h - 1.4, w + 1, 1.6, paler(stone, 0.4)),
        shadeRight(cx - w / 2, y, w, h, 0.28, 0.13),
      ]),
    ),
    R(cx - 5.4, 116, 10.8, 8, stone),
    ...[-3.4, 0, 3.4].map((dx) => lit((f) => R(cx + dx - 0.8, 117, 1.6, 6, f), '#8C8A88', 1)),
    P(
      [
        [cx - 5.4, 124],
        [cx - 2.6, 134],
        [cx + 2.6, 134],
        [cx + 5.4, 124],
      ],
      '#B9C3C8',
    ),
    lit((f) => R(cx - 1, 125, 2, 8, f), '#DDE3E6', 1),
    dome(cx, 134, 5.2, 3.6, '#B9C3C8'),
    S(
      [
        [cx, 137],
        [cx, 157],
      ],
      '#A9B3B8',
      1.2,
    ),
    lit((f) => C(cx, 157, 1, f), '#C8553D', 1),
  ]);
};

/** The Statue of Liberty on her pedestal. */
const liberty = () => {
  const green = '#8FB8A8';
  const dark = '#6F9A8B';
  const cx = 19;
  return G([
    P(
      [
        [0, 0],
        [4, 7],
        [34, 7],
        [38, 0],
      ],
      '#C2B49C',
    ),
    P(
      [
        [cx - 9, 7],
        [cx - 7, 28],
        [cx + 7, 28],
        [cx + 9, 7],
      ],
      '#DCCDB2',
    ),
    courses(cx - 9, 7, 18, 20, 3, '#B9A98C', 0.5, 0.5),
    ...[-4, 2].map((dx) => lit((f) => R(cx + dx, 14, 2.4, 7, f), '#8D7F68', 1)),
    R(cx - 8.4, 27, 16.8, 2, '#EFE3CB'),
    // The robe, in long folds.
    D(
      `M${cx - 7} 29Q${cx - 7.4} 48 ${cx - 4.4} 62Q${cx} 65 ${cx + 4} 62Q${cx + 6.6} 47 ${cx + 6.4} 29Z`,
      green,
    ),
    ...[-4, -1.4, 1.4, 4].map((dx) =>
      fade(0.6, S(`M${cx + dx} 30Q${cx + dx * 1.1} 46 ${cx + dx * 0.4} 60`, dark, 0.8)),
    ),
    fade(
      0.12,
      D(
        `M${cx + 2} 29Q${cx + 3} 48 ${cx + 1.4} 63.4Q${cx + 3} 63 ${cx + 4} 62Q${cx + 6.6} 47 ${cx + 6.4} 29Z`,
        '#1A2238',
      ),
    ),
    // The raised arm and the torch.
    S(
      [
        [cx - 3.6, 60],
        [cx - 7.4, 70],
        [cx - 7.8, 78],
      ],
      green,
      3,
    ),
    R(cx - 9.4, 77.6, 3.4, 3, dark),
    R(cx - 10.4, 80.2, 5.4, 1.2, dark),
    D(
      `M${cx - 9.6} 81.4Q${cx - 10.4} 85 ${cx - 7.6} 88.4Q${cx - 5.2} 85 ${cx - 5.8} 81.4Z`,
      '#E2B15B',
    ),
    nightOnly(
      D(
        `M${cx - 9.6} 81.4Q${cx - 10.4} 85 ${cx - 7.6} 88.4Q${cx - 5.2} 85 ${cx - 5.8} 81.4Z`,
        'LIT',
      ),
    ),
    // The tablet in the other arm.
    S(
      [
        [cx + 3.4, 60],
        [cx + 6, 53],
        [cx + 3.6, 50],
      ],
      green,
      2.6,
    ),
    P(
      [
        [cx + 2.6, 48],
        [cx + 4.4, 57],
        [cx + 8, 56.4],
        [cx + 6.4, 47.4],
      ],
      '#A9CCBE',
    ),
    // The head and its seven rays.
    E(cx, 66.6, 2.7, 3.3, green),
    R(cx - 3.2, 68, 6.4, 1.8, dark, 0.7),
    ...[-66, -44, -22, 0, 22, 44, 66].map((deg) =>
      G(
        P(
          [
            [cx - 0.55, 69.4],
            [cx, 74.6],
            [cx + 0.55, 69.4],
          ],
          green,
        ),
        `transform="rotate(${deg} ${cx} 67.6)"`,
      ),
    ),
  ]);
};

/** Brownstones with stoops, a water tower on the roof. */
const brownstones = () =>
  G([
    ...[
      [0, 21, 42, '#A9644F'],
      [21, 20, 46, '#8E5545'],
      [41, 22, 41, '#BC7B5C'],
      [63, 18, 47, '#9C5B4A'],
    ].map(([x, w, h, wall]) =>
      G([
        R(x, 0, w, h, wall),
        windows(x + 1, 10, w - 2, h - 14, 3, 3, { day: '#7F8F98', ww: 3.2, wh: 6.4, on: 0.65 }),
        R(x - 0.8, h - 2, w + 1.6, 3.2, darker(wall, 0.24)),
        repeat(4, (i) => R(x + 1 + i * (w / 4), h - 4, 1.6, 2.2, darker(wall, 0.24))),
        lit((f) => arch(x + w * 0.58, 4, 4.8, 9, f), '#5C3530', 0.9),
        ...[0, 1, 2].map((i) =>
          R(x + w * 0.54 - i * 0.8, 4 - (i + 1) * 1.35, 6.4 + i * 1.6, 1.4, '#C9A08C'),
        ),
        shadeRight(x, 0, w, h, 0.14, 0.12),
      ]),
    ),
    ...[25, 33].map((x) =>
      S(
        [
          [x, 47],
          [x + 1, 54],
        ],
        '#5C4538',
        0.9,
      ),
    ),
    R(23.6, 53.6, 12, 10, '#9A764F', 0.6),
    pillars(23.6, 53.6, 12, 10, 2, '#7A5B3C', 0.5, 0.7),
    P(
      [
        [22.6, 63.4],
        [29.6, 69.6],
        [36.6, 63.4],
      ],
      '#7A6A5C',
    ),
  ]);

// --- Banff --------------------------------------------------------------

const rockies = () =>
  G([
    peak(38, 96, 78, { fill: '#8FA3B5', snow: 0.5, lean: 4 }),
    peak(92, 100, 104, { fill: '#7F94A8', snow: 0.46, lean: -4 }),
    peak(210, 112, 88, { fill: '#8FA3B5', snow: 0.5, lean: -6 }),
    peak(148, 122, 122, { fill: '#7387A0', snow: 0.46, lean: 6 }),
    peak(248, 80, 66, { fill: '#7F94A8', snow: 0.5 }),
    ridge(
      [
        [0, 0],
        [40, 14],
        [100, 20],
        [160, 16],
        [220, 22],
        [262, 18],
      ],
      '#7F9C7C',
    ),
  ]);

const logCabin = () => {
  const wood = '#9A6A47';
  return G([
    R(4, 0, 42, 19, wood),
    ...Array.from({ length: 5 }, (_, i) =>
      fade(
        0.6,
        S(
          [
            [3, 3.6 + i * 3.6],
            [47, 3.6 + i * 3.6],
          ],
          '#6E4A33',
          0.8,
        ),
      ),
    ),
    ...Array.from(
      { length: 5 },
      (_, i) => C(4, 1.8 + i * 3.6, 1.7, '#C79A6E') + C(46, 1.8 + i * 3.6, 1.7, '#C79A6E'),
    ),
    R(20.4, 0, 9, 13.4, '#6E4A33'),
    lit((f) => R(21.8, 6, 6.2, 5.6, f), '#8FA5B0', 1),
    ...[8, 33].map((x) =>
      G([
        R(x, 5.4, 9, 8.6, '#F0E1C8'),
        lit((f) => R(x + 1, 6.4, 7, 6.6, f), '#8FA5B0', 1),
        S(
          [
            [x + 4.5, 6],
            [x + 4.5, 13.4],
          ],
          '#F0E1C8',
          0.8,
        ),
      ]),
    ),
    P(
      [
        [-2, 18],
        [25, 38],
        [52, 18],
      ],
      '#5F7A66',
    ),
    P(
      [
        [4, 19],
        [25, 34],
        [46, 19],
      ],
      wood,
    ),
    ...[22, 26, 30].map((y) =>
      fade(
        0.5,
        S(
          [
            [25 - (34 - y) * 1.4, y],
            [25 + (34 - y) * 1.4, y],
          ],
          '#6E4A33',
          0.7,
        ),
      ),
    ),
    lit((f) => C(25, 26, 3, f), '#8FA5B0', 1),
    S(
      [
        [-2, 18.6],
        [25, 38.6],
        [52, 18.6],
      ],
      '#F6F2EA',
      1.6,
    ),
    R(37, 27, 5.4, 13, '#A9A294'),
    fade(0.6, G([E(41, 45, 3, 2, '#FFFFFF'), E(45, 49, 4.4, 2.6, '#FFFFFF')])),
  ]);
};

/** A red canoe with a paddle and a pack in it. */
const canoe = () =>
  G([
    R(24, 5, 9, 7, '#6F8F62', 1.6),
    R(25.4, 9.6, 6.2, 1.2, '#4F6F46'),
    S(
      [
        [36, 5],
        [56, 15],
      ],
      '#C9A36B',
      1.2,
    ),
    E(57.6, 15.8, 3.4, 1.5, '#D9B77E').replace(
      '<ellipse',
      '<ellipse transform="rotate(27 57.6 15.8)"',
    ),
    D('M0 12Q3 0 14 0H56Q67 0 70 12Q64 6.4 54 6.4H16Q6 6.4 0 12Z', '#C8403F'),
    S('M1.4 10.4Q6.6 5 16 5H54Q63.4 5 68.6 10.4', '#E9C48F', 1),
  ]);

/** Geese going south. */
const geese = (list) => birds(list, '#6A6258');

// --- Mexico City --------------------------------------------------------

/** The Palace of Fine Arts under its tiled dome. */
const bellasArtes = () => {
  const marble = '#F2E9DB';
  const cx = 68;
  const domed = (x, y, w, h, fill = '#E39A4E') =>
    G([
      dome(x, y, w, h, fill),
      ...[-0.3, -0.1, 0.1, 0.3].map((share) =>
        fade(
          0.6,
          S(
            `M${x + share * w} ${y}Q${x + share * w * 0.96} ${y + h * 0.7} ${x} ${y + h}`,
            '#F6D98C',
            0.8,
          ),
        ),
      ),
      fade(0.14, dome(x + w * 0.2, y, w * 0.52, h * 0.82, '#1A2238')),
    ]);
  return G([
    R(0, 0, 136, 5, '#DDD0BC'),
    R(6, 5, 124, 27, marble),
    repeat(5, (i) => lit((f) => arch(10 + i * 7.4, 8, 4.6, 15, f), '#A9998A', 0.85)),
    repeat(5, (i) => lit((f) => arch(91.6 + i * 7.4, 8, 4.6, 15, f), '#A9998A', 0.85)),
    R(5, 30.4, 126, 2.2, '#FBF6EC'),
    ...[18, 118].map((x) =>
      G([
        R(x - 9, 32, 18, 6, marble),
        domed(x, 38, 16, 9),
        S(
          [
            [x, 46],
            [x, 50],
          ],
          '#C9A36B',
          0.8,
        ),
      ]),
    ),
    R(cx - 22, 5, 44, 37, marble),
    D(`M${cx - 15} 5V20A15 15 0 0 0 ${cx + 15} 20V5Z`, '#FBF6EC'),
    lit((f) => D(`M${cx - 12.4} 5V20A12.4 12.4 0 0 0 ${cx + 12.4} 20V5Z`, f), '#A9998A', 1),
    ...[-7.4, -2.4, 2.4, 7.4].map((dx) => R(cx + dx - 0.9, 5, 1.8, 23, '#FBF6EC')),
    P(
      [
        [cx - 23, 42],
        [cx, 51],
        [cx + 23, 42],
      ],
      '#FBF6EC',
    ),
    P(
      [
        [cx - 16, 42.8],
        [cx, 49],
        [cx + 16, 42.8],
      ],
      '#DDD0BC',
    ),
    R(cx - 24, 46, 48, 9, marble),
    P(
      [
        [cx - 23, 42],
        [cx, 51],
        [cx + 23, 42],
      ],
      '#FBF6EC',
    ),
    repeat(9, (i) => lit((f) => R(cx - 21 + i * 4.8, 50.6, 2.6, 3.4, f), '#A9998A', 0.9)),
    R(cx - 25, 54.4, 50, 1.8, '#FBF6EC'),
    domed(cx, 56, 46, 23),
    R(cx - 5, 78, 10, 5, marble),
    domed(cx, 83, 10, 6),
    S(
      [
        [cx, 88],
        [cx, 96],
      ],
      '#C9A36B',
      1.2,
    ),
    fade(0.09, R(100, 5, 30, 27, '#1A2238')),
  ]);
};

/** The two volcanoes to the south-east: the sleeping woman, and the one that smokes. */
const volcanoes = () =>
  G([
    D('M0 0Q26 20 44 44L54 50L64 44L78 52L92 46L104 50L116 40Q136 16 160 0Z', '#A3AFC0'),
    D(
      'M44 44L54 50L64 44L78 52L92 46L104 50L116 40L108 42L98 38L90 41L78 40L66 38L56 42Z',
      '#F7F5F0',
    ),
    D('M118 0Q150 16 172 62Q176 70 182 70H190Q196 70 200 62Q222 16 262 0Z', '#93A1B5'),
    D(
      'M172 62Q176 70 182 70H190Q196 70 200 62L206 48L199 54L193 45L187 55L181 46L175 55L166 48Z',
      '#F7F5F0',
    ),
    fade(0.7, G([E(190, 76, 6, 3, '#FFFFFF'), E(200, 80, 9, 3.6, '#FFFFFF')])),
    fade(0.14, D('M187 70H190Q196 70 200 62Q222 16 262 0H200Q196 40 187 70Z', '#26365E')),
    ridge(
      [
        [0, 0],
        [50, 12],
        [110, 10],
        [170, 16],
        [230, 12],
        [262, 14],
      ],
      '#B3C08F',
    ),
  ]);

/** Monarch butterflies on their way home. `[x, y, size, degrees]` each. */
const monarchs = (list) =>
  G(
    list.map(([x, y, s, deg]) =>
      G(
        [
          ...[1, -1].map((side) =>
            G(
              [
                D('M0 1Q7 11 13 9Q15 4 8 0Q3 -1 0 1Z', '#3B3A45'),
                D('M0 -1Q9 -2 10 -6Q7 -10.4 2.4 -7Q0 -4 0 -1Z', '#3B3A45'),
                D('M1.6 1.4Q7 8.6 11.4 7.6Q12.4 4.4 7.4 1.4Q3.6 0.2 1.6 1.4Z', '#E88A3A'),
                D('M1.2 -1.6Q7.4 -2.4 8.4 -5.6Q6.4 -8.6 3 -6.2Q1.2 -4 1.2 -1.6Z', '#E88A3A'),
                S(
                  [
                    [1.6, 1.4],
                    [9, 5.4],
                  ],
                  '#3B3A45',
                  0.6,
                ),
                ...[
                  [12, 7.4],
                  [12.6, 5.6],
                  [9.4, -6.4],
                ].map(([cx, cy]) => C(cx, cy, 0.55, '#FBF8F2')),
              ],
              `transform="scale(${side} 1)"`,
            ),
          ),
          E(0, -0.6, 0.9, 5, '#2F2F3A'),
          S('M0 4Q1 8 3 8.6', '#2F2F3A', 0.5),
          S('M0 4Q-1 8 -3 8.6', '#2F2F3A', 0.5),
        ],
        `transform="translate(${x} ${y}) rotate(${deg}) scale(${s})"`,
      ),
    ),
  );

const agave = (x, s) =>
  G(
    [-70, -48, -26, -8, 10, 28, 50, 72].map((deg, i) =>
      G(
        P(
          [
            [x - s * 0.11, 0],
            [x, s],
            [x + s * 0.11, 0],
          ],
          i % 2 ? '#8FB3A6' : '#7A9F92',
        ),
        `transform="rotate(${deg} ${x} 1)"`,
      ),
    ),
  );

// --- Rio de Janeiro -----------------------------------------------------

/** Sugarloaf and the lower Urca, and the wire between them. */
const sugarloaf = () =>
  G([
    D('M0 0Q4 20 20 32Q34 42 50 36Q64 28 70 0Z', '#8FAA84'),
    D('M52 0Q62 36 76 74Q88 106 108 110Q128 110 136 84Q146 48 158 24L170 0Z', '#A09A92'),
    fade(0.15, D('M108 110Q128 110 136 84Q146 48 158 24L170 0H122Q128 60 108 110Z', '#26365E')),
    ...[
      [84, 86, 78, 50],
      [98, 100, 96, 60],
      [116, 100, 122, 56],
    ].map(([x1, y1, x2, y2]) =>
      fade(
        0.35,
        S(`M${x1} ${y1}Q${(x1 + x2) / 2 - 2} ${(y1 + y2) / 2} ${x2} ${y2}`, '#7C756E', 1.1),
      ),
    ),
    D(
      'M52 0Q56 16 62 30Q72 40 82 34Q92 24 104 32Q116 40 126 30Q140 22 150 34L158 24L170 0Z',
      '#7F9C6E',
    ),
    S('M30 36Q66 68 106 110', '#5F6670', 0.7),
    R(24, 34, 9, 5, '#F3EADB', 0.6),
    R(102, 109, 10, 4.4, '#F3EADB', 0.6),
    lit((f) => R(104, 110.2, 6, 2, f), '#7F97A8', 1),
  ]);

/** The open yellow tram of Santa Teresa. */
const bonde = () =>
  G([
    R(0, 4, 46, 6, '#EDBE4C', 0.8),
    R(2, 5.6, 42, 1.2, '#4F6F9A'),
    R(-1, 21, 48, 3, '#F3EADB', 1.2),
    ...[1, 9.6, 18.2, 26.8, 35.4, 43.6].map((x) => R(x, 9, 1.5, 12.4, '#EDBE4C')),
    ...[4, 12.6, 21.2, 29.8, 38.4].map((x) => R(x, 9.6, 3.4, 4.6, '#8A5A3F', 0.6)),
    ...[5.6, 14.2, 22.8, 31.4, 40].map((x) => lit((f) => C(x, 19.4, 1, f), '#FBF5E8', 1)),
    ...[11, 35].map((x) => C(x, 3.2, 3.2, '#3B3A45') + C(x, 3.2, 1.3, '#C9C4B8')),
    lit((f) => C(46, 7.4, 1.2, f), '#F6E7B8', 1),
    nightOnly(
      fade(
        0.3,
        P(
          [
            [46.6, 6.8],
            [62, 3],
            [62, 12],
            [46.6, 8],
          ],
          'LIT',
        ),
      ),
    ),
  ]);

/** Blue-and-yellow macaws in flight. */
const macaws = (list) =>
  G(
    list.map(([x, y, s]) =>
      G(
        [
          D('M12 8Q4 18 -7 17Q1 11 7 5Z', '#4F86B4'),
          D('M12 8Q22 19 32 16Q24 11 17 5Z', '#3F739F'),
          D('M12 8Q5 14 0 14.4Q4 10 8 5.6Z', '#EDBE4C'),
          D('M12 8Q21 14.6 26 14Q21 10 16 5.4Z', '#E3AE3A'),
          D('M6 6Q-6 4 -15 -2Q-4 0 8 2.6Z', '#4F86B4'),
          E(13, 5.4, 7.4, 3, '#EDBE4C'),
          D('M6 7Q12 10.4 19 8.4L20 6Q12 7.6 6 5Z', '#4F86B4'),
          C(20.4, 7.2, 2.9, '#4F86B4'),
          E(21.4, 6.8, 1.7, 1.5, '#FBF8F2'),
          C(21.4, 7.2, 0.6, '#2F2F3A'),
          D('M22.8 8.4Q26.4 7.6 24.6 3.8Q23.4 5.6 22.4 5.6Z', '#3B3A45'),
        ],
        `transform="translate(${x} ${y}) scale(${s})"`,
      ),
    ),
  );

// --- Sydney -------------------------------------------------------------

const harbourBridge = () => {
  const steel = '#8C99A5';
  const half = 92;
  const cx = 110;
  const y = (x, top, foot) => top - (top - foot) * (Math.abs(x - cx) / half) ** 2;
  const line = (top, foot) =>
    Array.from({ length: 33 }, (_, i) => [
      cx - half + (i * half * 2) / 32,
      y(cx - half + (i * half * 2) / 32, top, foot),
    ]);
  const pylon = (x) =>
    G([
      P(
        [
          [x - 7, 0],
          [x - 5.6, 44],
          [x + 5.6, 44],
          [x + 7, 0],
        ],
        '#D6C6A9',
      ),
      courses(x - 6, 0, 12, 44, 3.4, '#B5A486', 0.4, 0.5),
      lit((f) => arch(x - 2, 28, 4, 9, f), '#8D7F68', 1),
      R(x - 6.6, 43, 13.2, 2.2, '#E8DBC2'),
      R(x - 4.6, 45, 9.2, 3, '#D6C6A9'),
    ]);
  return G([
    S(line(66, 30), steel, 2.6),
    S(line(55, 8), steel, 2.4),
    ...Array.from({ length: 24 }, (_, i) => {
      const x = cx - half + 8 + i * 7.3;
      return G([
        S(
          [
            [x, y(x, 55, 8)],
            [x, y(x, 66, 30)],
          ],
          steel,
          0.8,
        ),
        i < 23
          ? S(
              [
                [x, y(x, 55, 8)],
                [x + 7.3, y(x + 7.3, 66, 30)],
              ],
              steel,
              0.6,
            )
          : '',
      ]);
    }),
    R(-10, 21, 240, 4, darker(steel, 0.12)),
    ...Array.from({ length: 17 }, (_, i) => {
      const x = cx - half + 18 + i * 9.2;
      const top = y(x, 55, 8);
      return top > 26
        ? S(
            [
              [x, 24],
              [x, top],
            ],
            steel,
            0.6,
          )
        : '';
    }),
    ...Array.from({ length: 12 }, (_, i) => lit((f) => C(8 + i * 18.6, 26, 0.9, f), '#C9D1D6', 1)),
    pylon(14),
    pylon(206),
  ]);
};

/** The Opera House: white shells on a broad stair. */
const operaHouse = () => {
  const shell = '#F8F4EA';
  const shade = '#D8D3C8';
  const sail = (x, w, h, dir = 1) =>
    G(
      [
        D(`M0 0Q${w * 0.04} ${h * 0.72} ${w} ${h}Q${w * 0.72} ${h * 0.5} ${w * 0.78} 0Z`, shell),
        D(
          `M${w} ${h}Q${w * 0.72} ${h * 0.5} ${w * 0.78} 0H${w * 0.62}Q${w * 0.6} ${h * 0.52} ${w} ${h}Z`,
          shade,
        ),
        ...[0.2, 0.38, 0.54].map((share) =>
          fade(
            0.4,
            S(
              `M${w * share * 0.9} 0Q${w * (share * 0.9 + 0.06)} ${h * 0.6} ${w} ${h}`,
              '#B9B3A6',
              0.5,
            ),
          ),
        ),
        nightOnly(
          fade(
            0.5,
            D(
              `M${w * 0.62} 0Q${w * 0.6} ${h * 0.4} ${w * 0.86} ${h * 0.76}Q${w * 0.72} ${h * 0.4} ${w * 0.78} 0Z`,
              'LIT',
            ),
          ),
        ),
      ],
      `transform="translate(${x} 10) scale(${dir} 1)"`,
    );
  return G([
    sail(58, 30, 40),
    sail(36, 30, 46),
    sail(12, 28, 34),
    sail(98, 17, 22, 1),
    sail(96, 15, 20, -1),
    P(
      [
        [0, 0],
        [4, 10],
        [112, 10],
        [118, 0],
      ],
      '#C9AE93',
    ),
    courses(2, 0, 114, 10, 2.5, '#A98C70', 0.5, 0.6),
    repeat(14, (i) => lit((f) => R(10 + i * 7, 5, 4.4, 2.8, f), '#8D7564', 0.9)),
  ]);
};

/** Sulphur-crested cockatoos. */
const cockatoos = (list) =>
  G(
    list.map(([x, y, s]) =>
      G(
        [
          D('M11 7Q3 17 -8 15Q0 10 6 4.4Z', '#FBF9F3'),
          D('M11 7Q21 18 31 15Q23 10 16 4.4Z', '#EFEBE1'),
          D('M4 5Q-3 4 -7 0Q0 0.6 7 2.4Z', '#FBF9F3'),
          E(12, 5, 7.4, 3.1, '#FBF9F3'),
          C(19.6, 7, 3, '#FBF9F3'),
          D('M18.6 9.4Q15.4 13.6 11.6 13.4Q15 11 17 8.8Z', '#F0CC4A'),
          D('M19.8 9.8Q18 14.6 14.6 15.4Q17.4 12 18 9.6Z', '#E9BD33'),
          C(20.6, 7.6, 0.6, '#2F2F3A'),
          D('M22.2 7.8Q25 7 23.4 4.6Q22.4 5.6 21.8 5.8Z', '#4A4650'),
        ],
        `transform="translate(${x} ${y}) scale(${s})"`,
      ),
    ),
  );

/** A gum tree: pale trunk, open grey-green crown. */
const gumTree = (cx, h) =>
  G([
    S(`M${cx} 0Q${cx + h * 0.05} ${h * 0.34} ${cx - h * 0.02} ${h * 0.66}`, '#E3D8C6', h * 0.06),
    S(
      [
        [cx + h * 0.02, h * 0.42],
        [cx + h * 0.2, h * 0.68],
      ],
      '#E3D8C6',
      h * 0.034,
    ),
    S(
      [
        [cx, h * 0.5],
        [cx - h * 0.2, h * 0.72],
      ],
      '#D3C6B2',
      h * 0.03,
    ),
    ...[
      [-0.22, 0.78, 0.16],
      [0.22, 0.75, 0.16],
      [0, 0.88, 0.19],
      [-0.08, 0.72, 0.13],
      [0.1, 0.68, 0.1],
    ].map(([dx, dy, r], i) =>
      E(
        cx + dx * h,
        h * dy,
        r * h,
        r * h * 0.66,
        ['#8FA68E', '#7F987F', '#9DB39A', '#86A085', '#7F987F'][i],
      ),
    ),
  ]);

// --- Queenstown ---------------------------------------------------------

const remarkables = () =>
  G([
    D(
      'M0 0L20 28L34 52L44 46L58 72L68 88L78 76L88 84L100 104L110 112L118 100L128 104L140 88L150 94L162 74L174 80L186 60L200 64L214 42L230 36L246 14L262 0Z',
      '#8799AC',
    ),
    D(
      'M34 52L44 46L58 72L68 88L78 76L88 84L100 104L110 112L118 100L128 104L140 88L150 94L162 74L174 80L186 60L200 64L206 54L196 56L186 48L176 64L166 60L158 74L148 70L140 78L130 84L122 78L114 88L106 78L98 86L90 68L80 66L70 72L62 58L52 56L46 38L38 42Z',
      '#F8F5F0',
    ),
    fade(
      0.15,
      D(
        'M110 112L118 100L128 104L140 88L150 94L162 74L174 80L186 60L200 64L214 42L230 36L246 14L262 0H140Q138 60 110 112Z',
        '#26365E',
      ),
    ),
    ridge(
      [
        [0, 0],
        [40, 16],
        [90, 26],
        [140, 20],
        [196, 30],
        [262, 18],
      ],
      '#93AD82',
    ),
    ridge(
      [
        [0, 0],
        [60, 8],
        [130, 12],
        [200, 10],
        [262, 14],
      ],
      '#7F9C6E',
    ),
  ]);

const sheep = (x, s, flip = false) =>
  G(
    [
      ...[3, 5.4, 11, 13.4].map((dx) =>
        S(
          [
            [dx, 0],
            [dx, 4],
          ],
          '#4A4650',
          1,
        ),
      ),
      E(8.4, 6.8, 7, 4.4, '#F8F4EA'),
      ...[
        [3, 8],
        [6, 10],
        [10, 10.4],
        [13.4, 8.4],
      ].map(([cx, cy]) => C(cx, cy, 2.4, '#F8F4EA')),
      E(16.4, 8.6, 2.6, 2.1, '#5A5058'),
      E(14.8, 10.2, 1.2, 0.7, '#5A5058'),
      C(17, 9.2, 0.5, '#FBF8F2'),
    ],
    `transform="translate(${x} 0) scale(${flip ? -s : s} ${s})"`,
  );

/** Lupins, tall spires of colour by the lake. */
const lupins = (x, w, count) =>
  G(
    Array.from({ length: count }, (_, i) => {
      const cx = x + ((i + 0.5) / count) * w;
      const h = 13 + ((i * 7) % 6) * 1.6;
      const color = ['#8F7AB8', '#D98AA8', '#A98FCB', '#E3A7BE', '#6F78B8'][i % 5];
      return G([
        S(
          [
            [cx, 0],
            [cx, h * 0.5],
          ],
          '#6F9058',
          0.9,
        ),
        ...Array.from({ length: 5 }, (__, k) =>
          E(cx, h * (0.36 + k * 0.14), 2.3 - k * 0.38, 1.5, k > 3 ? paler(color, 0.3) : color),
        ),
        E(cx - 1.8, h * 0.16, 1.9, 0.8, '#7E9A63'),
        E(cx + 1.8, h * 0.2, 1.9, 0.8, '#7E9A63'),
      ]);
    }),
  );

/** The old coal-fired steamer that still crosses the lake. */
const steamship = () =>
  G([
    R(12, 9, 58, 7, '#FBF6EA', 0.8),
    R(18, 16, 44, 5.4, '#FBF6EA', 0.8),
    repeat(9, (i) => lit((f) => R(15 + i * 6, 10.8, 3.8, 3, f), '#6F8796', 0.95)),
    repeat(7, (i) => lit((f) => R(21 + i * 5.8, 17.2, 3.4, 2.6, f), '#6F8796', 0.95)),
    R(11, 15.6, 60, 1.2, '#C9A36B'),
    R(17, 21, 46, 1.2, '#C9A36B'),
    R(36, 22, 7, 14, '#C8403F'),
    R(36, 32.6, 7, 3.6, '#3B3A45'),
    fade(0.6, G([E(37, 41, 5, 2.6, '#FFFFFF'), E(29, 45, 6.6, 3.2, '#FFFFFF')])),
    S(
      [
        [20, 21],
        [20, 34],
      ],
      '#8A6A52',
      0.9,
    ),
    S(
      [
        [64, 16],
        [64, 32],
      ],
      '#8A6A52',
      0.9,
    ),
    hull(0, 86, 10, '#4A4F5C', { bow: 12, stern: 7, stripe: '#FBF6EA' }),
  ]);

const cabbageTree = (cx, h) =>
  G([
    S(
      [
        [cx, 0],
        [cx, h * 0.6],
      ],
      '#9A8670',
      h * 0.06,
    ),
    ...[
      [0, 0.72, 1],
      [-0.16, 0.62, 0.8],
      [0.16, 0.64, 0.8],
    ].map(([dx, dy, k]) =>
      G([
        S(
          [
            [cx, h * 0.46],
            [cx + dx * h, h * dy],
          ],
          '#9A8670',
          h * 0.04,
        ),
        ...[-100, -72, -46, -22, 0, 22, 46, 72, 100].map((deg, i) =>
          G(
            P(
              [
                [cx + dx * h - h * 0.02, h * dy],
                [cx + dx * h, h * (dy + 0.26 * k)],
                [cx + dx * h + h * 0.02, h * dy],
              ],
              i % 2 ? '#7E9A63' : '#6F8F5C',
            ),
            `transform="rotate(${deg} ${cx + dx * h} ${h * dy})"`,
          ),
        ),
      ]),
    ),
  ]);

// --- Anywhere -----------------------------------------------------------

/** A signpost with a suitcase at its foot: somewhere, not one place. */
const signpost = () => {
  const board = (y, w, fill, right) =>
    P(
      right
        ? [
            [26, y],
            [26 + w, y],
            [30 + w, y + 5],
            [26 + w, y + 10],
            [26, y + 10],
          ]
        : [
            [30, y],
            [30 - w, y],
            [26 - w, y + 5],
            [30 - w, y + 10],
            [30, y + 10],
          ],
      fill,
    );
  return G([
    R(26.4, 0, 3.4, 70, '#9A764F', 0.8),
    board(52, 22, '#5B87A6', true),
    board(38, 24, '#D9765A', false),
    board(24, 20, '#6F9A7A', true),
    ...[
      [33, 56, 40, 56],
      [10, 42, 22, 42],
      [33, 28, 42, 28],
    ].map(([x1, y1, x2, y2]) =>
      S(
        [
          [x1, y1 + 1],
          [x2, y2 + 1],
        ],
        '#F6EFE2',
        1.4,
      ),
    ),
    C(28, 71, 2.6, '#E2B15B'),
    // The suitcase.
    S('M43 15V18.6H51V15', '#7A4E36', 1.4),
    R(36, 0, 22, 15.4, '#B9774F', 1.8),
    R(40, 0, 2.2, 15.4, '#8A5638'),
    R(51.8, 0, 2.2, 15.4, '#8A5638'),
    C(47, 8, 2.7, '#EDC667'),
    R(36, 7, 4, 1, '#8A5638'),
  ]);
};

const village = () =>
  G([
    house(0, 22, 26, '#EAD9BF', { roof: '#B4654C', rows: 2, cols: 2 }),
    house(23, 18, 34, '#DDA98C', { roof: '#7F8FA0', rows: 3, cols: 2 }),
    house(42, 24, 24, '#A9C0B0', { roof: '#B4654C', rows: 2, cols: 3 }),
  ]);

/** A paper plane and the loop it has flown. */
const paperPlane = () =>
  G([
    `<path d="M0 6Q10 0 18 8Q24 16 16 18Q9 18 14 9Q20 1 32 14" fill="none" stroke="#9AA5AC" stroke-width="0.9" stroke-dasharray="2.4 2.4" stroke-linecap="round"/>`,
    P(
      [
        [30, 14],
        [58, 28],
        [44, 8],
        [40, 14],
      ],
      '#FBF8F2',
    ),
    P(
      [
        [40, 14],
        [58, 28],
        [38, 5],
      ],
      '#D9DDDC',
    ),
    P(
      [
        [30, 14],
        [58, 28],
        [40, 14],
      ],
      '#EDEEEA',
    ),
  ]);

export default [
  {
    id: 'new-york',
    sky: ['#F8DECF', '#FDF4E8'],
    ground: '#9C9C9A',
    petal: ['maple', '#D98A3E'],
    pieces: [
      {
        kind: 'back',
        x: 122,
        w: 242,
        h: 108,
        draw: () =>
          G(
            [
              [0, 16, 46],
              [16, 14, 62],
              [30, 18, 50],
              [50, 14, 76],
              [64, 16, 58],
              [130, 16, 84],
              [148, 14, 66],
              [162, 18, 96],
              [182, 14, 72],
              [198, 18, 88],
              [218, 16, 60],
            ].map(([x, w, h], i) =>
              tower(x, w, h, ['#D6CFC6', '#C9CFD3', '#DDCBBB'][i % 3], { cap: false, on: 0.5 }),
            ),
          ),
      },
      { kind: 'hero', x: 216, w: 44, h: 158, draw: decoTower },
      { kind: 'side', x: 166, w: 38, h: 89, draw: liberty },
      {
        kind: 'front',
        x: 262,
        w: 100,
        h: 70,
        draw: () =>
          G([
            G(brownstones(), 'transform="translate(18 0)"'),
            tree(8, 34, '#D98A4E', { w: 24 }),
            tree(60, 24, '#E0AE43', { w: 17 }),
          ]),
      },
      {
        kind: 'ride',
        x: 94,
        w: 46,
        h: 23,
        draw: () => car(46, '#EDB93C', { sign: '#F6EFE2', checks: '#3B3A45' }),
      },
    ],
  },
  {
    id: 'banff',
    sky: ['#CFE2F0', '#FAF4EA'],
    ground: '#6FAFB5',
    petal: ['maple', '#C8453D'],
    pieces: [
      { kind: 'back', x: 100, w: 264, h: 124, draw: rockies },
      { kind: 'side', x: 268, w: 56, h: 54, draw: logCabin },
      {
        kind: 'front',
        x: 158,
        w: 206,
        h: 56,
        draw: () =>
          G([
            pine(12, 48),
            pine(28, 38, '#6A8B6E'),
            pine(44, 52),
            pine(60, 34, '#6A8B6E'),
            pine(76, 44),
            pine(92, 30, '#6A8B6E'),
            tree(104, 24, '#D9663E', { w: 18 }),
            pine(176, 50),
            pine(192, 40, '#6A8B6E'),
            pine(204, 52),
          ]),
      },
      { kind: 'ride', x: 82, w: 72, h: 18, draw: canoe },
      {
        kind: 'fly',
        x: 146,
        y: 94,
        w: 50,
        h: 28,
        draw: () =>
          geese([
            [8, 8, 5],
            [18, 14, 5],
            [28, 20, 5],
            [36, 13, 5],
            [44, 6, 5],
          ]),
      },
    ],
  },
  {
    id: 'mexico-city',
    sky: ['#F9DCC6', '#FEF5E4'],
    ground: '#B9A893',
    petal: ['petal', '#A98FCB'],
    pieces: [
      { kind: 'back', x: 98, w: 264, h: 86, draw: volcanoes },
      { kind: 'hero', x: 196, w: 136, h: 97, draw: bellasArtes },
      {
        kind: 'front',
        x: 156,
        w: 206,
        h: 52,
        draw: () =>
          G([
            blossom(22, 48, ['#A98FCB', '#C3B0DD', '#8F78B4'], { trunk: '#7A5B45' }),
            agave(46, 13),
            blossom(188, 50, ['#A98FCB', '#C3B0DD', '#8F78B4'], { trunk: '#7A5B45' }),
            agave(166, 11),
          ]),
      },
      {
        kind: 'ride',
        x: 96,
        w: 42,
        h: 21,
        draw: () =>
          G([
            car(42, '#5F9A6E'),
            D(
              'M9.4 11.6Q13.6 18.4 20.2 18.4Q27.6 18.4 32 11.6L32 12.4Q27.6 19.4 20.2 19.4Q13 19.4 8.6 12.2Z',
              '#F6F0E4',
            ),
          ]),
      },
      {
        kind: 'fly',
        x: 144,
        y: 82,
        w: 54,
        h: 44,
        draw: () =>
          monarchs([
            [16, 30, 0.9, -18],
            [40, 32, 0.68, 14],
            [32, 11, 0.74, -6],
          ]),
      },
    ],
  },
  {
    id: 'rio-de-janeiro',
    sky: ['#CDE6EC', '#FDF4DE'],
    ground: '#DCC796',
    petal: ['petal', '#EFC23E'],
    pieces: [
      { kind: 'back', x: 188, w: 172, h: 116, draw: sugarloaf },
      {
        kind: 'side',
        x: 112,
        w: 90,
        h: 40,
        draw: () =>
          ridge(
            [
              [0, 0],
              [22, 18],
              [44, 36],
              [64, 26],
              [90, 0],
            ],
            '#A9C0A0',
          ),
      },
      {
        kind: 'front',
        x: 168,
        w: 196,
        h: 64,
        draw: () =>
          G([
            palm(18, 62),
            palm(42, 46, { lean: -7 }),
            palm(182, 54, { lean: -6 }),
            bush(26, 36, 9, '#7E9A63', '#EFC23E'),
            bush(176, 30, 9, '#6F9058', '#D9778F'),
            ...[
              [78, '#D9553D'],
              [102, '#EDBE4C'],
              [126, '#4F86B4'],
            ].map(([x, fill]) =>
              G([
                S(
                  [
                    [x, 0],
                    [x + 1.4, 12],
                  ],
                  '#C9A36B',
                  0.9,
                ),
                D(`M${x - 8.6} 9.4Q${x + 1.4} 20 ${x + 11.4} 9.4Z`, fill),
                D(`M${x - 2} 9.4Q${x + 1.4} 19 ${x + 4.8} 9.4Z`, '#FBF6EA'),
              ]),
            ),
          ]),
      },
      { kind: 'ride', x: 100, w: 48, h: 24, draw: bonde },
      {
        kind: 'fly',
        x: 146,
        y: 82,
        w: 54,
        h: 42,
        draw: () =>
          macaws([
            [20, 20, 0.94],
            [24, 0, 0.72],
          ]),
      },
    ],
  },
  {
    id: 'sydney',
    sky: ['#CBE3F0', '#FCF5E4'],
    ground: '#6E9FB8',
    petal: ['pom', '#EDC23E'],
    pieces: [
      { kind: 'back', x: 98, w: 220, h: 70, draw: harbourBridge },
      { kind: 'hero', x: 222, w: 118, h: 57, draw: operaHouse },
      {
        kind: 'front',
        x: 168,
        w: 196,
        h: 60,
        draw: () =>
          G([
            D('M0 0Q6 7 20 6H40Q50 5 54 0Z', '#8FA87C'),
            G(gumTree(0, 50), 'transform="translate(20 5)"'),
            gumTree(182, 58),
            bush(176, 30, 10, '#8FA87C', '#EDC23E', 6),
          ]),
      },
      {
        kind: 'ride',
        x: 76,
        w: 84,
        h: 27,
        draw: () =>
          ferry(84, 27, {
            decks: 2,
            body: '#F1DFA8',
            keel: '#4F7A5E',
            funnel: '#4F7A5E',
            stripe: '#F1DFA8',
          }),
      },
      {
        kind: 'fly',
        x: 146,
        y: 84,
        w: 52,
        h: 42,
        draw: () =>
          cockatoos([
            [14, 20, 0.92],
            [22, 0, 0.72],
          ]),
      },
    ],
  },
  {
    id: 'queenstown',
    sky: ['#CFE0F0', '#FAF3EA'],
    ground: '#6C9DB5',
    petal: ['petal', '#C8453D'],
    pieces: [
      { kind: 'back', x: 98, w: 264, h: 114, draw: remarkables },
      {
        kind: 'side',
        x: 208,
        w: 158,
        h: 34,
        draw: () =>
          G([
            D('M0 0Q14 12 44 12H128Q146 12 158 8V0Z', '#93B07A'),
            G(sheep(56, 0.94), 'transform="translate(0 11)"'),
            G(sheep(108, 0.78, true), 'transform="translate(0 11)"'),
            G(sheep(118, 0.86), 'transform="translate(0 11)"'),
          ]),
      },
      {
        kind: 'front',
        x: 180,
        w: 184,
        h: 52,
        draw: () =>
          G([cabbageTree(16, 46), lupins(34, 62, 15), lupins(120, 60, 14), cabbageTree(170, 50)]),
      },
      { kind: 'ride', x: 74, w: 88, h: 49, draw: steamship },
      {
        kind: 'fly',
        x: 150,
        y: 96,
        w: 40,
        h: 26,
        draw: () =>
          birds(
            [
              [10, 14, 7],
              [28, 20, 5],
              [28, 7, 5],
            ],
            '#5F7A6E',
          ),
      },
    ],
  },
  {
    id: 'anywhere',
    sky: ['#D3E6EC', '#FDF6E8'],
    ground: '#9DB386',
    petal: ['leaf', '#C3B45E'],
    pieces: [
      {
        kind: 'back',
        x: 100,
        w: 264,
        h: 56,
        draw: () =>
          G([
            ridge(
              [
                [0, 0],
                [44, 24],
                [92, 40],
                [140, 26],
                [196, 50],
                [264, 34],
              ],
              '#B9CDB0',
            ),
            ridge(
              [
                [0, 0],
                [60, 12],
                [120, 20],
                [190, 16],
                [264, 26],
              ],
              '#A3BC98',
            ),
          ]),
      },
      { kind: 'fly', x: 224, y: 74, w: 46, h: 64, draw: () => balloon(46, '#E8C27A', '#D9765A') },
      { kind: 'side', x: 272, w: 68, h: 46, draw: village },
      {
        kind: 'front',
        x: 176,
        w: 190,
        h: 76,
        draw: () =>
          G([
            G(signpost(), 'transform="translate(8 0)"'),
            tree(88, 28, '#8FA45F'),
            tree(178, 34, '#7E9A63'),
            bush(8, 16, 7, '#7E9A63', '#EDBE4C', 4),
          ]),
      },
      {
        kind: 'ride',
        x: 92,
        w: 42,
        h: 24,
        draw: () =>
          G([
            car(42, '#5B87A6'),
            S(
              [
                [12, 19],
                [28, 19],
              ],
              '#6B5243',
              0.7,
            ),
            R(13, 19, 7, 4, '#B9774F', 0.6),
            R(20.4, 19, 6, 3, '#EDC667', 0.6),
          ]),
      },
      { kind: 'fly', x: 142, y: 88, w: 60, h: 32, draw: paperPlane },
    ],
  },
];
