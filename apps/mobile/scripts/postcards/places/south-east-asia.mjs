import {
  arch,
  at,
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
  R,
  repeat,
  S,
  shadeRight,
  windows,
} from '../draw.mjs';
import { birds, bush, hull, palm, ridge, train, tree } from '../parts.mjs';

// --- Kuala Lumpur -------------------------------------------------------

function petronas(cx) {
  const steel = '#B9C3CB';
  const tiers = [
    [0, 88, 23],
    [88, 14, 19.5],
    [102, 11, 16],
    [113, 8, 12],
    [121, 6, 8],
  ];
  return G([
    ...tiers.map(([y, h, w]) =>
      G([
        R(cx - w / 2, y, w, h, steel),
        // The star-shaped plan shows as upright folds in the steel.
        fade(0.5, R(cx - w * 0.36, y, w * 0.13, h, '#DDE3E6')),
        fade(0.45, R(cx - w * 0.06, y, w * 0.14, h, '#DDE3E6')),
        fade(0.2, R(cx + w * 0.16, y, w * 0.12, h, '#44566C')),
        fade(0.24, R(cx + w * 0.34, y, w * 0.16, h, '#2F4058')),
        windows(
          cx - w / 2 + 0.8,
          y + 0.6,
          w - 1.6,
          h - 1.2,
          Math.max(3, Math.round(w / 3.2)),
          Math.max(2, Math.round(h / 3.5)),
          { day: '#7C91A3', wh: 1.3, on: 0.7 },
        ),
        R(cx - w / 2 - 0.7, y + h - 1.2, w + 1.4, 1.5, '#E2E7E9'),
      ]),
    ),
    P(
      [
        [cx - 3.2, 127],
        [cx - 1, 137],
        [cx + 1, 137],
        [cx + 3.2, 127],
      ],
      '#C9D1D6',
    ),
    C(cx, 138.4, 1.9, '#E2E7E9'),
    S(
      [
        [cx, 139],
        [cx, 154],
      ],
      '#C9D1D6',
      1.1,
    ),
    lit((f) => C(cx, 154, 0.9, f), '#C9D1D6', 1),
  ]);
}

const klTowers = () =>
  G([
    // The bustle, the shorter round tower at each one's side.
    ...[14.5, 65.5].map((cx, i) => {
      const x = i ? cx + 9 : cx - 17.6;
      return G([
        R(x, 0, 8.6, 58, '#A9B5BF'),
        windows(x + 0.8, 1, 7, 55, 3, 15, { day: '#7C91A3', wh: 1.3, on: 0.6 }),
        R(x - 0.5, 57, 9.6, 1.4, '#DDE3E6'),
        shadeRight(x, 0, 8.6, 58, 0.3, 0.14),
      ]);
    }),
    // The skybridge on its two slanting legs.
    S(
      [
        [26, 40],
        [40, 55],
      ],
      '#8C9BA7',
      1.3,
    ),
    S(
      [
        [54, 40],
        [40, 55],
      ],
      '#8C9BA7',
      1.3,
    ),
    R(24, 55, 32, 2.4, '#DDE3E6'),
    R(24, 58, 32, 2.4, '#C9D1D6'),
    petronas(14.5),
    petronas(65.5),
  ]);

/** Sultan Abdul Samad Building: brick with cream bands, a clock tower, copper domes. */
const samad = () => {
  const brick = '#C17A62';
  const cream = '#F1E3CF';
  const copper = '#B9764F';
  const arcade = (x, w, floors, count) =>
    G([
      R(x, 0, w, floors * 11, brick),
      courses(x, 0, w, floors * 11, 2.2, cream, 0.5, 0.55),
      ...Array.from({ length: floors }, (_, f) =>
        repeat(count, (i) => {
          const cell = w / count;
          const ax = x + i * cell + cell * 0.18;
          return (
            arch(ax - 0.5, f * 11 + 1, cell * 0.64 + 1, 8.4, cream) +
            lit((c) => arch(ax, f * 11 + 1, cell * 0.64, 7.6, c), '#7B5A54', 0.7)
          );
        }),
      ),
      R(x - 0.6, floors * 11 - 1, w + 1.2, 1.6, cream),
    ]);
  const round = (cx) =>
    G([
      R(cx - 5, 0, 10, 31, brick),
      courses(cx - 5, 0, 10, 31, 2.2, cream, 0.5, 0.55),
      repeat(3, (i) => lit((c) => arch(cx - 1.4, 2 + i * 9.5, 2.8, 6.4, c), '#7B5A54', 0.8)),
      R(cx - 5.8, 30, 11.6, 1.5, cream),
      dome(cx, 31.5, 11, 9, copper),
      S(
        [
          [cx, 40],
          [cx, 44],
        ],
        copper,
        0.8,
      ),
    ]);
  return G([
    arcade(5, 100, 2, 14),
    round(10),
    round(100),
    R(47, 0, 16, 50, brick),
    courses(47, 0, 16, 50, 2.2, cream, 0.5, 0.55),
    arch(50.4, 0, 9.2, 13, cream),
    arch(51.4, 0, 7.2, 12, '#6B4B45'),
    repeat(2, (i) => lit((c) => arch(50 + i * 5.6, 18, 4, 9, c), '#7B5A54', 1)),
    C(55, 38, 5, cream),
    lit((c) => C(55, 38, 4, c), '#FBF5E8', 1),
    S(
      [
        [55, 38],
        [55, 41],
      ],
      '#4A3B38',
      0.6,
    ),
    S(
      [
        [55, 38],
        [57, 37],
      ],
      '#4A3B38',
      0.6,
    ),
    R(46, 49, 18, 1.8, cream),
    repeat(3, (i) => arch(48.4 + i * 4.6, 51, 3.4, 6, '#7B5A54')),
    R(47, 50.8, 1.2, 7.4, cream),
    R(61.8, 50.8, 1.2, 7.4, cream),
    R(46.4, 57.4, 17.2, 1.4, cream),
    dome(55, 58.6, 15, 12, copper),
    fade(0.16, dome(58, 58.6, 8, 10, '#1A2238')),
    S(
      [
        [55, 70],
        [55, 77],
      ],
      copper,
      0.9,
    ),
    shadeRight(47, 0, 16, 50, 0.24, 0.1),
  ]);
};

/**
 * Wau bulan, the moon kite of Kelantan: the horns of its crescent point up, so
 * that the gap under the wings is a full moon.
 */
const wau = () => {
  const red = '#B1525F';
  const gold = '#E2B15B';
  const green = '#4F7A63';
  return G([
    S('M27 26Q16 12 2 6', '#8A6A52', 0.45),
    // The bow at the head that hums in the wind.
    S('M18 47Q27 53 36 47', '#8A6A52', 0.9),
    S(
      [
        [27, 40],
        [27, 49.6],
      ],
      '#8A6A52',
      0.9,
    ),
    // The moon.
    D('M11.5 23A17 17 0 1 1 42.5 23A15.5 15.5 0 0 0 11.5 23Z', red),
    D('M14.4 14.6A13.4 13.4 0 0 1 39.6 14.6A15.4 15.4 0 0 0 14.4 14.6Z', gold),
    // The wings: one long leaf, its tips drooping.
    D('M0 27Q12 42 27 42Q42 42 54 27Q40 31.4 27 29.6Q14 31.4 0 27Z', green),
    D('M4.4 29.4Q14 39.4 27 39.4Q40 39.4 49.6 29.4Q39 33.4 27 31.8Q15 33.4 4.4 29.4Z', gold),
    D('M10 32Q17 37.4 27 37.4Q37 37.4 44 32Q36 34.8 27 33.6Q18 34.8 10 32Z', red),
    // The body, down to the moon.
    D('M27 43Q22.6 33 25.6 9Q27 5 28.4 9Q31.4 33 27 43Z', green),
    D('M27 40Q24.8 32 26.2 20Q27 17 27.8 20Q29.2 32 27 40Z', gold),
    C(27, 35.6, 2.1, red),
    C(27, 35.6, 0.9, gold),
  ]);
};

// --- George Town --------------------------------------------------------

/** Kek Lok Si on its hill: a Chinese base, a Thai middle and a Burmese crown. */
const kekLokSi = () => {
  const cream = '#F3E6CB';
  const tiers = [
    [0, 25, 13],
    [13, 22, 11.4],
    [24.4, 19.4, 10.4],
    [34.8, 16.8, 9.6],
    [44.4, 14.2, 9],
    [53.4, 11.6, 8.4],
  ];
  const cx = 150;
  return G([
    ridge(
      [
        [0, 0],
        [44, 20],
        [92, 34],
        [150, 52],
        [206, 44],
        [262, 30],
      ],
      '#A9BF97',
    ),
    G(
      [
        ...tiers.map(([y, w, h], i) =>
          G([
            R(-w / 2, y, w, h, cream),
            repeat(3, (k) =>
              lit(
                (f) => arch(-w * 0.36 + k * w * 0.27, y + 1.4, w * 0.17, h * 0.6, f),
                '#A9764F',
                0.95,
              ),
            ),
            R(-w / 2 - 1.8, y + h - 2, w + 3.6, 1.7, i < 2 ? '#4F8F7E' : '#D9A84E'),
            shadeRight(-w / 2, y, w, h, 0.26, 0.1),
          ]),
        ),
        P(
          [
            [-5.6, 61.8],
            [-3.4, 70],
            [3.4, 70],
            [5.6, 61.8],
          ],
          '#E9C46A',
        ),
        D('M-4.4 70Q-5 77 -1.2 82L0 94L1.2 82Q5 77 4.4 70Z', '#DDA63A'),
      ],
      `transform="translate(${cx} 46)"`,
    ),
    ridge(
      [
        [0, 0],
        [60, 12],
        [120, 24],
        [180, 30],
        [262, 18],
      ],
      '#8FAB80',
    ),
  ]);
};

/** A clan house: stone stairs, carved red beams, a roof that ends in swallow tails. */
const clanHouse = () => {
  const red = '#B4483C';
  const gold = '#E2B15B';
  const tile = '#C9713F';
  const cx = 62;
  const roof = (y, w, h, lift) =>
    G([
      D(`M${cx - w / 2} ${y}L${cx - w * 0.42} ${y + h}H${cx + w * 0.42}L${cx + w / 2} ${y}Z`, tile),
      ...Array.from({ length: Math.round(w / 3.4) }, (_, i) => {
        const share = (i + 0.5) / Math.round(w / 3.4) - 0.5;
        return fade(
          0.45,
          S(
            [
              [cx + share * w, y + 0.4],
              [cx + share * w * 0.84, y + h],
            ],
            '#93492A',
            0.7,
          ),
        );
      }),
      R(cx - w / 2, y - 1, w, 1.8, '#4F8F7E'),
      // The ridge, curved up at both ends.
      S(
        `M${cx - w * 0.47} ${y + h + lift}Q${cx - w * 0.36} ${y + h + 0.6} ${cx} ${y + h + 0.8}Q${cx + w * 0.36} ${y + h + 0.6} ${cx + w * 0.47} ${y + h + lift}`,
        '#F3E6CB',
        2.2,
      ),
      S(
        `M${cx - w * 0.47} ${y + h + lift}Q${cx - w * 0.36} ${y + h + 0.6} ${cx} ${y + h + 0.8}Q${cx + w * 0.36} ${y + h + 0.6} ${cx + w * 0.47} ${y + h + lift}`,
        '#4F8F7E',
        0.8,
      ),
      ...[-0.24, -0.12, 0, 0.12, 0.24].map((share, i) =>
        C(
          cx + share * w,
          y + h + 2.8,
          i === 2 ? 2 : 1.4,
          ['#D9667F', '#E2B15B', '#5B87A6', '#E2B15B', '#D9667F'][i],
        ),
      ),
    ]);
  return G([
    R(2, 0, 120, 13, '#CFC4B0'),
    courses(2, 0, 120, 13, 3.2, '#A99E8A', 0.5, 0.6),
    ...[0, 1, 2, 3, 4].map((i) =>
      R(cx - 16 + i * 1.2, i * 2.6, 32 - i * 2.4, 2.7, i % 2 ? '#E0D6C4' : '#C4B8A2'),
    ),
    repeat(14, (i) => (i > 4 && i < 9 ? '' : R(4 + i * 8.6, 13, 1.4, 4.4, '#E9DFCB'))),
    S(
      [
        [3, 17.4],
        [44, 17.4],
      ],
      '#E9DFCB',
      1.2,
    ),
    S(
      [
        [80, 17.4],
        [121, 17.4],
      ],
      '#E9DFCB',
      1.2,
    ),
    R(12, 13, 100, 24, '#8D3A31'),
    ...[15.4, 34, 71, 89.6].map((x) =>
      G([
        R(x, 15, 15, 16, '#6B2F2A'),
        lit((f) => R(x + 1.4, 16.4, 12.2, 13, f), '#D9A84E', 0.9),
        S(
          [
            [x + 7.5, 16],
            [x + 7.5, 30],
          ],
          red,
          1,
        ),
        S(
          [
            [x + 1, 23],
            [x + 14, 23],
          ],
          red,
          0.8,
        ),
      ]),
    ),
    R(52.6, 13, 18.8, 19, '#6B2F2A'),
    lit((f) => R(54.4, 13, 15.2, 17, f), '#C98A4E', 1),
    ...[12, 31, 50, 72, 91, 110].map((x) => R(x - 0.4, 13, 2.8, 24, red)),
    R(10, 33, 104, 5, '#4F8F7E'),
    ...Array.from({ length: 26 }, (_, i) =>
      R(11.4 + i * 4, 34, 2.4, 2.8, ['#E2B15B', '#D9667F', '#5B87A6'][i % 3]),
    ),
    ...[41, 83].map((x) =>
      G([
        S(
          [
            [x, 33],
            [x, 30.6],
          ],
          '#4A3B38',
          0.6,
        ),
        lit((f) => E(x, 27, 3, 3.6, f), '#C8424F', 1),
        S(
          [
            [x, 23.4],
            [x, 20.6],
          ],
          gold,
          0.7,
        ),
      ]),
    ),
    roof(38, 122, 13, 7),
    R(cx - 22, 52, 44, 5, red),
    ...Array.from({ length: 10 }, (_, i) =>
      R(cx - 21 + i * 4.4, 53, 2.4, 2.8, i % 2 ? gold : '#4F8F7E'),
    ),
    roof(57, 58, 10, 6),
  ]);
};

/** The old yellow ferry across to Butterworth. */
const penangFerry = () =>
  G([
    R(5, 8, 76, 9, '#EDB93C', 0.8),
    repeat(8, (i) => lit((f) => R(9 + i * 8.8, 9.6, 6, 5, f, 0.6), '#7E6A3E', 0.95)),
    R(8, 17, 70, 7, '#F0C75A', 0.8),
    repeat(11, (i) => lit((f) => R(11 + i * 6, 18.6, 4, 3.6, f, 0.4), '#7E6A3E', 0.95)),
    R(6, 16.4, 74, 1.4, '#FBF6EA'),
    R(7, 23.4, 72, 1.4, '#FBF6EA'),
    ...[16, 63].map(
      (x) =>
        R(x, 24.6, 7, 5, '#F0C75A', 0.8) + lit((f) => R(x + 1.2, 26, 4.6, 2.4, f), '#7E6A3E', 1),
    ),
    R(39.4, 24.6, 7, 9, '#C8553D', 0.6),
    R(39.4, 31, 7, 2.6, '#3B3A45', 0.6),
    D('M0 8.6L6 0H80L86 8.6Z', '#C98A2E'),
    R(3.6, 5, 78.8, 1.3, '#FBF6EA'),
  ]);

// --- Singapore ----------------------------------------------------------

/** One Supertree: a planted trunk that opens into a wide crown of rods. */
function supertree(cx, h, w) {
  const neck = h * 0.62;
  const steel = '#A4788F';
  return G([
    D(
      `M${cx - w * 0.13} 0Q${cx - w * 0.06} ${h * 0.4} ${cx - w * 0.07} ${neck}H${cx + w * 0.07}Q${cx + w * 0.06} ${h * 0.4} ${cx + w * 0.13} 0Z`,
      '#6F8F62',
    ),
    ...Array.from({ length: 9 }, (_, i) =>
      C(
        cx + Math.sin(i * 2.3) * w * 0.05,
        4 + (i / 9) * neck * 0.92,
        w * 0.045,
        ['#8FA96A', '#B5677F', '#5C7F5E'][i % 3],
      ),
    ),
    ...Array.from({ length: 13 }, (_, i) => {
      const share = i / 12 - 0.5;
      return S(
        `M${cx + share * w * 0.12} ${neck - 1}Q${cx + share * w * 0.3} ${h * 0.84} ${cx + share * w} ${h - Math.abs(share) * h * 0.05}`,
        i % 2 ? darker(steel, 0.12) : steel,
        1,
      );
    }),
    S(`M${cx - w * 0.5} ${h * 0.975}Q${cx} ${h * 1.02} ${cx + w * 0.5} ${h * 0.975}`, steel, 1.5),
    S(`M${cx - w * 0.3} ${h * 0.86}Q${cx} ${h * 0.89} ${cx + w * 0.3} ${h * 0.86}`, steel, 0.9),
    ...Array.from({ length: 7 }, (_, i) =>
      lit(
        (f) => C(cx + (i / 6 - 0.5) * w * 0.94, h * 0.985 - Math.abs(i / 6 - 0.5) * h * 0.03, 1, f),
        '#E9C9A0',
        1,
      ),
    ),
    nightOnly(fade(0.4, G([1, 2, 3].map((i) => C(cx, neck * (i / 3.4), w * 0.05, 'LIT'))))),
  ]);
}

const supertrees = () =>
  G([
    supertree(20, 74, 34),
    supertree(88, 92, 42),
    // The skyway, a bridge from crown to crown.
    S('M20 50Q52 45 88 56', '#C98A5A', 2),
    S('M20 52.4Q52 47.4 88 58.4', '#E6D3B7', 0.8),
    supertree(54, 126, 56),
  ]);

/** The observation wheel, one that turns: `size` across. */
export function wheel(size, rim = '#A9B6BF', pods = '#5B7F95', count = 16) {
  const c = size / 2;
  const r = c - 3;
  return G([
    ...Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return S(
        [
          [c, c],
          [c + Math.cos(a) * r, c + Math.sin(a) * r],
        ],
        rim,
        0.4,
      );
    }),
    `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${rim}" stroke-width="1.7"/>`,
    `<circle cx="${c}" cy="${c}" r="${r - 2.6}" fill="none" stroke="${rim}" stroke-width="0.6"/>`,
    ...Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      const [x, y] = [c + Math.cos(a) * (r + 1), c + Math.sin(a) * (r + 1)];
      return lit((f) => C(x, y, 1.7, f), pods, 0.9);
    }),
    C(c, c, 2.4, darker(rim, 0.2)),
  ]);
}

/** The Esplanade's two shells, spiked like a durian. */
const esplanade = () => {
  const shell = (cx, w, h) =>
    G([
      dome(cx, 5, w, h, '#C2B48E'),
      ...Array.from({ length: 5 }, (_, row) =>
        repeat(9 - row, (i) => {
          const y = 6 + row * (h / 5.4);
          const half = (w / 2) * Math.sqrt(Math.max(0, 1 - ((y - 5) / (h * 1.04)) ** 2)) * 0.94;
          const x = cx - half + ((i + 0.5) / (9 - row)) * half * 2;
          return P(
            [
              [x - 1.8, y],
              [x, y + 3],
              [x + 1.8, y],
            ],
            row % 2 ? '#A99B76' : '#D9CDA9',
          );
        }),
      ),
      shadeRight(cx, 5, w / 2, h * 0.5, 0.5, 0.1),
    ]);
  return G([
    shell(18, 34, 24),
    shell(47, 32, 21),
    R(0, 0, 66, 5.6, '#E9DFCC'),
    repeat(12, (i) => lit((f) => R(2 + i * 5.3, 1.2, 3.4, 3, f), '#8FA5B5', 0.9)),
  ]);
};

/** Three shophouses with louvred shutters. */
const shophouses = (x = 0, colors = ['#8FB3A6', '#E3B07C', '#D59AA0']) =>
  G(
    colors.map((wall, i) => {
      const hx = x + i * 18;
      const h = 33 + (i % 2) * 2;
      return G([
        R(hx, 0, 17.4, h, wall),
        P(
          [
            [hx - 0.8, h],
            [hx + 1.4, h + 6],
            [hx + 16, h + 6],
            [hx + 18.2, h],
          ],
          '#B4654C',
        ),
        courses(hx + 0.6, h, 16.2, 6, 1.6, '#8E4B39', 0.5, 0.6),
        R(hx, h - 2, 17.4, 1.6, '#F3EADB'),
        repeat(
          3,
          (k) =>
            arch(hx + 1.6 + k * 5, 17.4, 4, 11.4, '#F3EADB') +
            lit((f) => arch(hx + 2.2 + k * 5, 17.4, 2.8, 10.4, f), darker(wall, 0.34), 0.7),
        ),
        R(hx, 14.4, 17.4, 1.7, '#F3EADB'),
        R(hx + 1.4, 0, 14.6, 12.4, darker(wall, 0.42)),
        lit((f) => R(hx + 3, 1, 4.6, 9.4, f), '#C9A98A', 0.9),
        lit((f) => R(hx + 9.6, 1, 4.6, 9.4, f), '#C9A98A', 0.7),
        shadeRight(hx, 0, 17.4, h, 0.14, 0.12),
      ]);
    }),
  );

/** The bumboat of the Singapore River, eyes on its bow to see the way. */
const bumboat = () =>
  G([
    R(14, 12.6, 42, 1.8, '#C8553D', 0.8),
    ...[16, 26, 36, 46, 54].map((x) =>
      S(
        [
          [x, 7],
          [x, 13],
        ],
        '#6B4B3C',
        0.8,
      ),
    ),
    lit((f) => R(20, 8, 30, 3.4, f), '#E9DFCC', 1),
    hull(0, 74, 8, '#7A4E3A', { bow: 14, stripe: '#4F7A63' }),
    D('M60 5.2Q66 5.4 72.4 9.4L74 9.4Q71 3 63 0H58Z', '#C8424F'),
    C(66.4, 5.2, 1.9, '#FBF5E8'),
    C(66.9, 5.2, 0.9, '#2F2F3A'),
  ]);

// --- Jakarta ------------------------------------------------------------

/** Monas, the National Monument: a tapering marble shaft on a cup, a gilded flame on top. */
const monas = () => {
  const marble = '#EDE6DA';
  return G([
    P(
      [
        [24, 14],
        [27.4, 124],
        [32.6, 124],
        [36, 14],
      ],
      marble,
    ),
    fade(
      0.12,
      P(
        [
          [31, 14],
          [31, 124],
          [32.6, 124],
          [36, 14],
        ],
        '#1A2238',
      ),
    ),
    ...[28, 30, 32].map((x) =>
      fade(
        0.35,
        S(
          [
            [x + (x - 30) * 0.7, 16],
            [x, 122],
          ],
          '#B9AF9F',
          0.4,
        ),
      ),
    ),
    // The cup.
    D('M1 23.6H59L58 20.4Q46 19 41 9.4L39.4 0H20.6L19 9.4Q14 19 2 20.4Z', '#E2D9CA'),
    fade(0.12, D('M40 23.6H59L58 20.4Q46 19 41 9.4L39.4 0H34Q36 14 40 23.6Z', '#1A2238')),
    R(0.4, 22.6, 59.2, 1.8, '#F7F2E8'),
    ...[24.6, 30, 35.4].map((x) => lit((f) => arch(x - 1.6, 1, 3.2, 7.4, f), '#8D8478', 1)),
    // The viewing deck and the flame.
    P(
      [
        [25, 128],
        [27, 124],
        [33, 124],
        [35, 128],
      ],
      '#D9CFBE',
    ),
    R(24.6, 128, 10.8, 3.2, marble),
    repeat(4, (i) => lit((f) => R(25.8 + i * 2.3, 128.7, 1.4, 1.8, f), '#8D8478', 1)),
    D(
      'M25.6 131.2Q22.4 138 28.4 142.6Q29.2 146 31 150Q31.4 145.4 34 142.4Q38 137.6 34.4 131.2Z',
      '#DDA63A',
    ),
    D(
      'M28.6 131.2Q26.6 136 30 139.8Q30.8 142 31.2 144.2Q32.4 141 33 138.4Q34.2 135 32 131.2Z',
      '#F2CF77',
    ),
    nightOnly(
      fade(
        0.55,
        D(
          'M26.6 131.2Q24 137.6 28.8 141.8Q30 145 31 148Q31.4 144.6 33.6 141.8Q36.8 137.4 33.6 131.2Z',
          'LIT',
        ),
      ),
    ),
  ]);
};

/** Rumah gadang of the Minangkabau: a roof that sweeps up like horns. */
const rumahGadang = () => {
  const thatch = '#6E5A4E';
  const horn = (x1, x2, y, peak, fill) =>
    D(
      `M${x1} ${peak}Q${x1 + (x2 - x1) * 0.16} ${y + 5} ${(x1 + x2) / 2} ${y + 4}Q${x2 - (x2 - x1) * 0.16} ${y + 5} ${x2} ${peak}Q${x2 - (x2 - x1) * 0.06} ${y + 2} ${x2 - (x2 - x1) * 0.1} ${y - 6}H${x1 + (x2 - x1) * 0.1}Q${x1 + (x2 - x1) * 0.06} ${y + 2} ${x1} ${peak}Z`,
      fill,
    );
  return G([
    ...[14, 26, 42, 58, 70].map((x) => R(x - 1, 0, 2, 8, '#5C4538')),
    P(
      [
        [12, 7],
        [9.6, 21],
        [74.4, 21],
        [72, 7],
      ],
      '#A85443',
    ),
    ...Array.from({ length: 13 }, (_, i) =>
      R(13 + i * 4.6, 7.6, 1.2, 12.6, i % 2 ? '#D9A84E' : '#8D3F34'),
    ),
    R(10.4, 12.6, 63.2, 1.6, '#D9A84E'),
    ...[19, 30, 54, 65].map((x) => lit((f) => R(x - 2.2, 14.6, 4.4, 4.6, f, 0.4), '#54382E', 0.9)),
    horn(2, 82, 25, 45, thatch),
    horn(17, 67, 33, 52, darker(thatch, 0.1)),
    S('M2 45Q14.8 30 42 29Q69.2 30 82 45', '#D9A84E', 0.8),
    S('M17 52Q25 38 42 37Q59 38 67 52', '#D9A84E', 0.8),
    R(37, 0, 10, 14, '#8D3F34'),
    lit((f) => R(39.4, 1, 5.2, 10, f), '#54382E', 1),
    ...[0, 1, 2].map((i) => R(35.6 + i * 1, i * 2, 12.8 - i * 2, 2, '#C9B79F')),
  ]);
};

/** Bajaj, the three-wheeler: `body` is its colour, `roof` its hood. */
export function threeWheeler(body, roof, { w = 32, trim = '#F3EADB' } = {}) {
  const h = w * 0.8;
  const u = w / 32;
  return (
    at(
      0,
      0,
      [
        D(
          'M2 5Q0.6 15 3 18H9L10.6 9H20L22 18.4Q25.6 18 27.4 12.6L30.6 10.4Q31.4 7.6 30.6 5Z',
          body,
        ),
        D(
          'M1.6 17.6Q2 24.6 6.6 25.2H19Q23.6 24.6 26.4 17.6H23.6Q21.6 22 18.4 22.4H7.6Q5 22 4.6 17.6Z',
          roof,
        ),
        R(1.6, 17, 3.4, 2, roof),
        lit((f) => D('M22.4 17.6L19.4 21.8Q22 20.6 24.6 17Z', f), '#9DB3BF', 0.4),
        S(
          [
            [20.6, 9],
            [22.4, 18],
          ],
          darker(body, 0.3),
          0.8,
        ),
        R(9, 8, 9, 2.4, '#4A3B3A', 0.8),
        R(2, 8.6, 6.8, 1, trim),
        C(7, 3.6, 3.6, '#3B3A45'),
        C(7, 3.6, 1.5, '#C9C4B8'),
        C(26.6, 3.2, 3.2, '#3B3A45'),
        C(26.6, 3.2, 1.3, '#C9C4B8'),
        lit((f) => C(29.6, 10.4, 1.2, f), '#F6E7B8', 1),
        nightOnly(
          fade(
            0.3,
            P(
              [
                [30.4, 9.8],
                [46, 6],
                [46, 14.6],
                [30.4, 11],
              ],
              'LIT',
            ),
          ),
        ),
      ],
      u,
    ) + (h ? '' : '')
  );
}

/** A diamond kite with a tail. */
export const kite = (cx, cy, size, a, b, tail = a) =>
  G([
    S(
      `M${cx} ${cy - size}Q${cx + size * 0.5} ${cy - size * 1.5} ${cx - size * 0.1} ${cy - size * 1.9}Q${cx - size * 0.5} ${cy - size * 2.2} ${cx + size * 0.1} ${cy - size * 2.6}`,
      tail,
      size * 0.09,
    ),
    P(
      [
        [cx, cy + size],
        [cx + size * 0.78, cy + size * 0.1],
        [cx, cy - size],
        [cx - size * 0.78, cy + size * 0.1],
      ],
      a,
    ),
    P(
      [
        [cx, cy + size],
        [cx + size * 0.78, cy + size * 0.1],
        [cx, cy + size * 0.1],
      ],
      b,
    ),
    P(
      [
        [cx, cy + size * 0.1],
        [cx - size * 0.78, cy + size * 0.1],
        [cx, cy - size],
      ],
      b,
    ),
  ]);

// --- Bangkok ------------------------------------------------------------

/** A prang: a tower like an ear of corn, on steps. */
function prang(cx, h, w) {
  const stone = '#EDE1CB';
  const steps = 5;
  const footH = h * 0.36;
  return G([
    ...Array.from({ length: steps }, (_, i) => {
      const sw = w * (1 - i * 0.13);
      const y = (footH / steps) * i;
      return G([
        P(
          [
            [cx - sw / 2, y],
            [cx - sw / 2 + w * 0.03, y + footH / steps],
            [cx + sw / 2 - w * 0.03, y + footH / steps],
            [cx + sw / 2, y],
          ],
          i % 2 ? '#E0D2B8' : stone,
        ),
        ...Array.from({ length: Math.round(sw / 4) }, (__, k) =>
          C(
            cx - sw / 2 + 2.4 + (k * (sw - 4.8)) / Math.max(1, Math.round(sw / 4) - 1),
            y + footH / steps / 2,
            h * 0.007,
            ['#7FA79B', '#D59A7A', '#8FA5C0'][k % 3],
          ),
        ),
        R(cx - sw / 2 - 0.4, y + footH / steps - 0.8, sw + 0.8, 1, '#FBF5E8'),
      ]);
    }),
    // The niches on its four sides.
    P(
      [
        [cx - w * 0.2, footH],
        [cx - w * 0.2, h * 0.46],
        [cx, h * 0.55],
        [cx + w * 0.2, h * 0.46],
        [cx + w * 0.2, footH],
      ],
      '#E0D2B8',
    ),
    lit((f) => arch(cx - w * 0.055, footH + 0.6, w * 0.11, h * 0.085, f), '#8A6F5B', 1),
    D(
      `M${cx - w * 0.17} ${h * 0.45}Q${cx - w * 0.19} ${h * 0.72} ${cx - w * 0.06} ${h * 0.89}Q${cx} ${h * 0.94} ${cx + w * 0.06} ${h * 0.89}Q${cx + w * 0.19} ${h * 0.72} ${cx + w * 0.17} ${h * 0.45}Z`,
      stone,
    ),
    ...[-0.11, -0.055, 0, 0.055, 0.11].map((share) =>
      fade(
        0.5,
        S(
          `M${cx + w * share} ${h * 0.46}Q${cx + w * share * 1.15} ${h * 0.7} ${cx + w * share * 0.3} ${h * 0.9}`,
          '#C3AF8E',
          0.6,
        ),
      ),
    ),
    ...Array.from({ length: 8 }, (_, i) => {
      const y = h * (0.49 + i * 0.05);
      const half = w * 0.175 * (1 - (i / 8.6) ** 2.4);
      return fade(
        0.75,
        S(
          [
            [cx - half, y],
            [cx + half, y],
          ],
          ['#D59A7A', '#7FA79B'][i % 2],
          0.7,
        ),
      );
    }),
    S(
      [
        [cx, h * 0.91],
        [cx, h],
      ],
      '#D9A84E',
      h * 0.012,
    ),
    S(
      [
        [cx - w * 0.04, h * 0.955],
        [cx + w * 0.04, h * 0.955],
      ],
      '#D9A84E',
      0.7,
    ),
    fade(
      0.1,
      D(
        `M${cx + w * 0.05} ${h * 0.45}V${h * 0.91}Q${cx + w * 0.19} ${h * 0.72} ${cx + w * 0.17} ${h * 0.45}Z`,
        '#1A2238',
      ),
    ),
  ]);
}

const watArun = () => G([prang(17, 74, 32), prang(93, 74, 32), prang(55, 154, 62)]);

/** A river pavilion under layered roofs, gilded at the tips. */
const sala = () => {
  const tier = (x, w, y, h) =>
    G([
      D(
        `M${x} ${y}Q${x + w * 0.2} ${y + h * 0.3} ${x + w * 0.32} ${y + h}H${x + w * 0.68}Q${x + w * 0.8} ${y + h * 0.3} ${x + w} ${y}Z`,
        '#C9683E',
      ),
      D(
        `M${x + w * 0.09} ${y + h * 0.16}Q${x + w * 0.24} ${y + h * 0.42} ${x + w * 0.35} ${y + h}H${x + w * 0.65}Q${x + w * 0.76} ${y + h * 0.42} ${x + w * 0.91} ${y + h * 0.16}Z`,
        '#4F7A63',
      ),
      S(`M${x} ${y}Q${x - 2.4} ${y + 1.6} ${x - 2} ${y + 4.4}`, '#D9A84E', 1),
      S(`M${x + w} ${y}Q${x + w + 2.4} ${y + 1.6} ${x + w + 2} ${y + 4.4}`, '#D9A84E', 1),
      S(
        `M${x + w * 0.32} ${y + h}Q${x + w * 0.28} ${y + h + 2} ${x + w * 0.3} ${y + h + 4.4}`,
        '#D9A84E',
        1,
      ),
      S(
        `M${x + w * 0.68} ${y + h}Q${x + w * 0.72} ${y + h + 2} ${x + w * 0.7} ${y + h + 4.4}`,
        '#D9A84E',
        1,
      ),
    ]);
  return G([
    R(3, 0, 50, 4, '#E9DFCC'),
    lit((f) => R(9, 4, 38, 11, f), '#EAD2A6', 1),
    ...[8, 17, 26.4, 35.6, 45].map((x) => R(x, 4, 2.4, 12, '#FBF5E8')),
    ...[8, 17, 26.4, 35.6, 45].map((x) => R(x - 0.4, 14, 3.2, 1.4, '#D9A84E')),
    tier(2, 52, 15, 11),
    tier(12, 32, 24, 10),
    P(
      [
        [26, 33],
        [28, 46],
        [30, 33],
      ],
      '#D9A84E',
    ),
  ]);
};

/** Ruea hang yao, the long-tail boat: a high prow tied with ribbons. */
const longTail = () =>
  G([
    S(
      [
        [10, 8.6],
        [-6, 1.4],
      ],
      '#4A4650',
      1,
    ),
    R(8, 7.4, 8, 5, '#7F8890', 1),
    ...[24, 36, 48, 60].map((x) =>
      S(
        [
          [x, 5],
          [x, 14],
        ],
        '#8A6A52',
        0.8,
      ),
    ),
    D('M20 13.4Q42 17.6 64 13.4L64 15.2Q42 19.6 20 15.2Z', '#4F7A63'),
    lit((f) => R(26, 8.6, 32, 2.4, f), '#E9DFCC', 0.9),
    D('M2 7.4Q36 4.4 66 7Q82 9 92 21L94 20.4Q87 6 76 1.6Q70 0 62 0H12Q5 0 2 7.4Z', '#9A6646'),
    S('M3 6.6Q36 3.8 66 6.2Q80 8 90.4 18.6', '#E2B15B', 0.9),
    S(
      [
        [86.6, 13],
        [84, 6.4],
      ],
      '#C8424F',
      1.4,
    ),
    S(
      [
        [88, 14.4],
        [86.6, 7],
      ],
      '#E2B15B',
      1.3,
    ),
    S(
      [
        [89.4, 16.2],
        [89, 9],
      ],
      '#5B7F95',
      1.3,
    ),
  ]);

// --- Mayon --------------------------------------------------------------

/** The most even volcano there is, a wisp of steam at its mouth. */
const mayon = () =>
  G([
    fade(
      0.7,
      G([
        E(98, 118, 5, 2.6, '#FFFFFF'),
        E(106, 122, 8, 3.2, '#FFFFFF'),
        E(118, 125.6, 7, 2.6, '#FFFFFF'),
      ]),
    ),
    D('M0 0C44 10 74 46 90 110Q92 114 96 113Q100 114 102 110C118 46 148 10 192 0Z', '#8296A8'),
    D(
      'M0 0C30 7 52 22 68 46Q74 36 80 44Q86 34 92 42Q100 32 106 44Q112 36 118 44Q123 40 126 44C141 21 163 7 192 0Z',
      '#8FA97C',
    ),
    fade(
      0.16,
      D('M98 113Q100 114 102 110C118 46 148 10 192 0H120C116 38 108 80 98 113Z', '#26365E'),
    ),
    ...[
      [88, 100, 74, 52],
      [94, 104, 90, 48],
      [99, 102, 108, 50],
    ].map(([x1, y1, x2, y2]) =>
      fade(
        0.35,
        S(
          [
            [x1, y1],
            [x2, y2],
          ],
          '#5E7288',
          1,
        ),
      ),
    ),
  ]);

/** Bahay kubo, the nipa hut on stilts. */
const bahayKubo = () => {
  const bamboo = '#C9A36B';
  const nipa = '#A98352';
  return G([
    ...[10, 22, 36, 48].map((x) => R(x - 1.1, 0, 2.2, 15, darker(bamboo, 0.24))),
    S(
      [
        [10, 4],
        [22, 13],
      ],
      darker(bamboo, 0.2),
      0.8,
    ),
    S(
      [
        [48, 4],
        [36, 13],
      ],
      darker(bamboo, 0.2),
      0.8,
    ),
    R(6, 13.6, 46, 2, darker(bamboo, 0.12)),
    R(8, 15.4, 42, 15, bamboo),
    ...Array.from({ length: 10 }, (_, i) =>
      fade(
        0.4,
        S(
          [
            [10 + i * 4.2, 15.6],
            [10 + i * 4.2, 30],
          ],
          '#8A6A42',
          0.6,
        ),
      ),
    ),
    lit((f) => R(12.4, 19.6, 9.6, 7.6, f), '#6B4F38', 1),
    lit((f) => R(36.4, 19.6, 9.6, 7.6, f), '#6B4F38', 1),
    // The window panel, propped open.
    P(
      [
        [11.4, 27.6],
        [23, 27.6],
        [25, 23.6],
        [13.4, 23.6],
      ],
      nipa,
    ),
    P(
      [
        [35.4, 27.6],
        [47, 27.6],
        [49, 23.6],
        [37.4, 23.6],
      ],
      nipa,
    ),
    lit((f) => R(25.4, 15.6, 7.6, 12, f), '#54382E', 0.9),
    S(
      [
        [24, 0],
        [26.6, 15.4],
      ],
      darker(bamboo, 0.2),
      0.9,
    ),
    S(
      [
        [32, 0],
        [32.4, 15.4],
      ],
      darker(bamboo, 0.2),
      0.9,
    ),
    ...[3, 6.4, 9.8, 13].map((y) =>
      S(
        [
          [24.4 + y * 0.16, y],
          [32.2, y],
        ],
        darker(bamboo, 0.2),
        0.8,
      ),
    ),
    P(
      [
        [0, 27],
        [17, 50],
        [41, 50],
        [58, 27],
      ],
      nipa,
    ),
    ...[32, 37, 42, 47].map((y, i) =>
      fade(
        0.55,
        S(
          [
            [3.4 + i * 3.7, y],
            [54.6 - i * 3.7, y],
          ],
          '#7E5C36',
          0.9,
        ),
      ),
    ),
    R(15.6, 48.6, 26.8, 2.6, darker(nipa, 0.2), 1),
  ]);
};

/** A jeepney: long, loud with paint, a chrome bonnet. */
const jeepney = () =>
  G([
    R(0, 4, 40, 17, '#C8553D', 1.4),
    R(0, 4, 40, 5, '#E9DFCC'),
    P(
      [
        [0, 9],
        [40, 9],
        [40, 11.4],
        [0, 11.4],
      ],
      '#E2B15B',
    ),
    ...Array.from({ length: 6 }, (_, i) =>
      C(4 + i * 6.4, 6.6, 1.4, ['#5B7F95', '#C8424F', '#4F7A63'][i % 3]),
    ),
    ...Array.from({ length: 5 }, (_, i) =>
      lit((f) => R(2 + i * 7.4, 12.8, 5.8, 5.4, f, 0.6), '#54616C', 0.95),
    ),
    R(-1, 20.2, 44, 2, '#5B7F95', 0.9),
    ...Array.from({ length: 9 }, (_, i) =>
      R(1 + i * 4.6, 22, 2.4, 1.3, i % 2 ? '#E2B15B' : '#C8424F'),
    ),
    P(
      [
        [40, 4],
        [40, 19.6],
        [43.6, 19.6],
        [46, 12.4],
        [56, 11.4],
        [57, 4],
      ],
      '#C9D1D6',
    ),
    lit(
      (f) =>
        P(
          [
            [41, 12.6],
            [41, 18.6],
            [43, 18.6],
            [44.8, 12.6],
          ],
          f,
        ),
      '#7F97A8',
      0.3,
    ),
    R(46, 9, 10.4, 1, '#FBF5E8'),
    S(
      [
        [50, 11.8],
        [50, 14.8],
      ],
      '#E2B15B',
      0.9,
    ),
    C(10, 3.8, 3.8, '#3B3A45'),
    C(10, 3.8, 1.6, '#C9C4B8'),
    C(48.6, 3.8, 3.8, '#3B3A45'),
    C(48.6, 3.8, 1.6, '#C9C4B8'),
    lit((f) => C(56.4, 8.2, 1.4, f), '#F6E7B8', 1),
    nightOnly(
      fade(
        0.3,
        P(
          [
            [57.4, 7.6],
            [76, 3.6],
            [76, 13],
            [57.4, 8.8],
          ],
          'LIT',
        ),
      ),
    ),
  ]);

// --- Ha Long ------------------------------------------------------------

/** A limestone tower rising out of the bay, green on top. */
const karst = (x, w, h, stone, green) =>
  G([
    D(
      `M${x + w * 0.05} 0Q${x - w * 0.02} ${h * 0.34} ${x + w * 0.08} ${h * 0.62}Q${x + w * 0.14} ${h * 0.94} ${x + w * 0.36} ${h * 0.97}Q${x + w * 0.54} ${h * 1.03} ${x + w * 0.7} ${h * 0.86}Q${x + w * 0.96} ${h * 0.7} ${x + w * 0.93} ${h * 0.4}Q${x + w} ${h * 0.18} ${x + w * 0.96} 0Z`,
      stone,
    ),
    D(
      `M${x + w * 0.06} ${h * 0.56}Q${x + w * 0.12} ${h * 0.94} ${x + w * 0.36} ${h * 0.97}Q${x + w * 0.54} ${h * 1.03} ${x + w * 0.7} ${h * 0.86}Q${x + w * 0.96} ${h * 0.7} ${x + w * 0.94} ${h * 0.46}Q${x + w * 0.84} ${h * 0.6} ${x + w * 0.76} ${h * 0.52}Q${x + w * 0.66} ${h * 0.72} ${x + w * 0.52} ${h * 0.6}Q${x + w * 0.42} ${h * 0.78} ${x + w * 0.3} ${h * 0.62}Q${x + w * 0.2} ${h * 0.72} ${x + w * 0.06} ${h * 0.56}Z`,
      green,
    ),
    ...[0.24, 0.42, 0.6, 0.76].map((share, i) =>
      fade(
        0.3,
        S(
          [
            [x + w * share, h * (0.5 - (i % 2) * 0.1)],
            [x + w * (share - 0.02), h * 0.12],
          ],
          darker(stone, 0.4),
          1,
        ),
      ),
    ),
    ...[0.2, 0.58, 0.84].map((share) => E(x + w * share, h * 0.12, w * 0.09, h * 0.07, green)),
    fade(
      0.12,
      D(
        `M${x + w * 0.62} 0Q${x + w * 0.7} ${h * 0.5} ${x + w * 0.62} ${h * 0.92}Q${x + w * 0.96} ${h * 0.72} ${x + w * 0.93} ${h * 0.4}Q${x + w} ${h * 0.18} ${x + w * 0.96} 0Z`,
        '#1A2238',
      ),
    ),
  ]);

/** A junk whose ribbed sails open like fans. */
export function junk(w, h, { sail = '#B9693F', keel = '#6E4A3A', trim = '#E2B15B' } = {}) {
  const fan = (x, y, sw, sh) =>
    G([
      S(
        [
          [x, y - 4],
          [x, y + sh + 2],
        ],
        '#5C4538',
        1.1,
      ),
      D(
        `M${x - sw * 0.34} ${y}Q${x - sw * 0.5} ${y + sh * 0.5} ${x - sw * 0.24} ${y + sh * 0.94}L${x + sw * 0.08} ${y + sh}Q${x + sw * 0.6} ${y + sh * 0.62} ${x + sw * 0.62} ${y}Z`,
        sail,
      ),
      ...[0.2, 0.4, 0.6, 0.8].map((share) =>
        S(
          `M${x - sw * (0.42 - share * 0.14)} ${y + sh * share}Q${x + sw * 0.1} ${y + sh * (share + 0.02)} ${x + sw * (0.62 - share * share * 0.44)} ${y + sh * share * 0.96}`,
          darker(sail, 0.26),
          0.7,
        ),
      ),
    ]);
  return G([
    fan(w * 0.2, h * 0.32, w * 0.24, h * 0.44),
    fan(w * 0.47, h * 0.3, w * 0.38, h * 0.66),
    fan(w * 0.78, h * 0.32, w * 0.24, h * 0.44),
    R(w * 0.08, h * 0.18, w * 0.7, h * 0.09, '#A9764F', 0.6),
    ...Array.from({ length: 8 }, (_, i) =>
      lit((f) => R(w * (0.11 + i * 0.083), h * 0.195, w * 0.042, h * 0.055, f), '#54382E', 0.95),
    ),
    D(
      `M0 ${h * 0.24}L${w * 0.07} 0H${w * 0.88}Q${w * 0.95} ${h * 0.1} ${w} ${h * 0.24}L${w * 0.9} ${h * 0.18}H${w * 0.08}Z`,
      keel,
    ),
    S(
      [
        [w * 0.03, h * 0.14],
        [w * 0.95, h * 0.14],
      ],
      trim,
      0.8,
    ),
  ]);
}

/** Lotus: round leaves on the water, pink flowers above them. */
export const lotus = (list, { petal = '#E79BB0', leaf = '#6F9A74' } = {}) =>
  G(
    list.map(([x, h, size]) =>
      h === 0
        ? E(x, size * 0.22, size, size * 0.3, leaf)
        : G([
            S(
              [
                [x, 0],
                [x, h],
              ],
              leaf,
              0.9,
            ),
            ...[-52, -26, 0, 26, 52].map((deg) =>
              G(
                E(
                  x,
                  h + size * 0.62,
                  size * 0.27,
                  size * 0.68,
                  Math.abs(deg) === 26 ? paler(petal, 0.24) : petal,
                ),
                `transform="rotate(${deg} ${x} ${h})"`,
              ),
            ),
          ]),
    ),
  );

export default [
  {
    id: 'kuala-lumpur',
    sky: ['#FBE3D2', '#FEF6EC'],
    ground: '#A9A79A',
    petal: ['petal', '#C8424F'],
    pieces: [
      {
        kind: 'back',
        x: 110,
        w: 260,
        h: 66,
        draw: () =>
          G([
            ridge(
              [
                [0, 0],
                [34, 22],
                [70, 34],
                [104, 27],
                [150, 56],
                [190, 44],
                [222, 62],
                [260, 40],
              ],
              '#B3C4A0',
            ),
            ridge(
              [
                [20, 0],
                [62, 16],
                [112, 22],
                [160, 36],
                [204, 26],
                [260, 38],
              ],
              '#94AD82',
            ),
          ]),
      },
      { kind: 'hero', x: 206, w: 84, h: 156, draw: klTowers },
      { kind: 'side', x: 108, w: 110, h: 78, draw: samad },
      {
        kind: 'front',
        x: 290,
        w: 74,
        h: 66,
        draw: () =>
          G([
            palm(17, 62),
            palm(48, 50, { lean: -8 }),
            bush(10, 30, 15, '#7E9A63', '#C8424F'),
            bush(40, 40, 18, '#6F9058', '#C8424F'),
            bush(64, 26, 13, '#7E9A63', '#C8424F', 4),
          ]),
      },
      {
        kind: 'ride',
        x: 74,
        w: 80,
        h: 16,
        draw: () => train(80, 16, '#F1E8DA', { band: '#5B7F95', cars: 2, nose: 8 }),
      },
      { kind: 'fly', x: 146, y: 86, w: 54, h: 52, draw: wau },
    ],
  },
  {
    id: 'george-town',
    sky: ['#FBDFD0', '#FEF5E8'],
    ground: '#86ACB4',
    petal: ['petal', '#D0608A'],
    pieces: [
      { kind: 'back', x: 102, w: 262, h: 142, draw: kekLokSi },
      { kind: 'hero', x: 172, w: 124, h: 78, draw: clanHouse },
      {
        kind: 'side',
        x: 302,
        w: 56,
        h: 42,
        draw: () => shophouses(0, ['#7FA3C4', '#E9C46A', '#8FB3A0']),
      },
      {
        kind: 'front',
        x: 160,
        w: 204,
        h: 40,
        draw: () =>
          G([
            palm(10, 38, { lean: 3 }),
            bush(16, 26, 8, '#7E9A63', '#D0608A', 5),
            bush(138, 18, 8, '#7E9A63', '#D0608A', 4),
            bush(198, 20, 9, '#6F9058', '#D0608A', 3),
          ]),
      },
      { kind: 'ride', x: 70, w: 86, h: 35, draw: penangFerry },
      {
        kind: 'fly',
        x: 146,
        y: 92,
        w: 44,
        h: 28,
        draw: () =>
          birds(
            [
              [12, 16, 7],
              [30, 21, 5],
              [32, 8, 6],
            ],
            '#7F8890',
          ),
      },
    ],
  },
  {
    id: 'singapore',
    sky: ['#D9ECEB', '#FBF7EC'],
    ground: '#86AFB8',
    petal: ['petal', '#B777A8'],
    pieces: [
      {
        kind: 'back',
        x: 112,
        w: 70,
        h: 84,
        spin: { size: 66, x: 2, y: 16, draw: () => wheel(66) },
        draw: () =>
          G([
            S(
              [
                [35, 49],
                [20, 0],
              ],
              '#8C9BA7',
              2,
            ),
            S(
              [
                [35, 49],
                [50, 0],
              ],
              '#8C9BA7',
              2,
            ),
            R(12, 0, 46, 5, '#C9CFCB', 1),
            repeat(9, (i) => lit((f) => R(14.6 + i * 4.8, 1.4, 3, 2.2, f), '#8FA5B5', 0.9)),
          ]),
      },
      { kind: 'hero', x: 196, w: 110, h: 130, draw: supertrees },
      { kind: 'side', x: 300, w: 66, h: 32, draw: esplanade },
      {
        kind: 'front',
        x: 176,
        w: 184,
        h: 42,
        draw: () =>
          G([
            shophouses(0),
            tree(66, 24, '#7E9A63'),
            bush(92, 34, 12, '#7E9A63', '#B777A8'),
            bush(160, 30, 9, '#6F9058', '#B777A8', 4),
          ]),
      },
      { kind: 'ride', x: 82, w: 74, h: 15, draw: bumboat },
    ],
  },
  {
    id: 'jakarta',
    sky: ['#FCE3CC', '#FEF7EA'],
    ground: '#A9A79A',
    petal: ['flower', '#FBF7EC'],
    pieces: [
      {
        kind: 'back',
        x: 108,
        w: 262,
        h: 74,
        draw: () =>
          G([
            D('M0 0Q50 14 82 56Q92 70 100 58Q136 12 190 0Z', '#A3B4C2'),
            D('M120 0Q160 12 194 62Q204 74 214 60Q236 22 262 14V0Z', '#B4C1CB'),
            ridge(
              [
                [10, 0],
                [60, 14],
                [130, 12],
                [200, 20],
                [262, 16],
              ],
              '#9DB38C',
            ),
          ]),
      },
      { kind: 'hero', x: 214, w: 60, h: 152, draw: monas },
      { kind: 'side', x: 276, w: 84, h: 54, draw: rumahGadang },
      {
        kind: 'front',
        x: 176,
        w: 188,
        h: 58,
        draw: () =>
          G([
            palm(18, 56),
            palm(40, 42, { lean: -6 }),
            bush(12, 30, 12, '#7E9A63', '#FBF7EC'),
            bush(34, 26, 10, '#6F9058', '#FBF7EC'),
            bush(178, 26, 13, '#7E9A63', '#FBF7EC'),
          ]),
      },
      {
        kind: 'ride',
        x: 96,
        w: 34,
        h: 28,
        draw: () => threeWheeler('#4F86B4', '#3F6076', { w: 34 }),
      },
      {
        kind: 'fly',
        x: 150,
        y: 86,
        w: 40,
        h: 44,
        draw: () =>
          G([kite(12, 32, 10, '#C8553D', '#E2B15B'), kite(32, 21, 7, '#5B7F95', '#F3EADB')]),
      },
    ],
  },
  {
    id: 'bangkok',
    sky: ['#FBE0C4', '#FEF6E8'],
    ground: '#8FAFA8',
    petal: ['petal', '#EDBE4C'],
    pieces: [
      {
        kind: 'back',
        x: 104,
        w: 262,
        h: 40,
        draw: () =>
          G([
            ridge(
              [
                [0, 0],
                [30, 14],
                [70, 20],
                [120, 16],
                [180, 26],
                [230, 18],
                [262, 24],
              ],
              '#B9C7A8',
            ),
            ...[18, 52, 226].map((x, i) =>
              at(
                x,
                12,
                G([
                  R(0, 0, 16, 8, '#EFE3CE'),
                  P(
                    [
                      [-3, 8],
                      [8, 22 + i * 2],
                      [19, 8],
                    ],
                    '#D89B72',
                  ),
                ]),
              ),
            ),
          ]),
      },
      { kind: 'hero', x: 194, w: 110, h: 156, draw: watArun },
      { kind: 'side', x: 298, w: 58, h: 48, draw: sala },
      {
        kind: 'front',
        x: 166,
        w: 190,
        h: 50,
        draw: () =>
          G([
            palm(16, 48),
            bush(14, 32, 11, '#7E9A63', '#EDBE4C'),
            bush(40, 26, 9, '#6F9058', '#EDBE4C'),
            bush(136, 26, 10, '#7E9A63', '#EDBE4C'),
            bush(184, 20, 11, '#6F9058', '#EDBE4C', 3),
          ]),
      },
      { kind: 'ride', x: 76, w: 96, h: 22, draw: longTail },
      {
        kind: 'fly',
        x: 146,
        y: 90,
        w: 46,
        h: 24,
        draw: () =>
          birds(
            [
              [12, 14, 7],
              [30, 20, 6],
              [38, 8, 5],
            ],
            '#8A8F95',
          ),
      },
    ],
  },
  {
    id: 'mayon',
    sky: ['#CFE6EA', '#FDF7EA'],
    ground: '#A3B982',
    petal: ['flower', '#FBF7EC'],
    pieces: [
      { kind: 'back', x: 146, w: 196, h: 134, draw: mayon },
      { kind: 'side', x: 292, w: 58, h: 52, draw: bahayKubo },
      {
        kind: 'front',
        x: 168,
        w: 196,
        h: 66,
        draw: () =>
          G([
            palm(20, 64),
            palm(44, 48, { lean: -8 }),
            palm(112, 40, { lean: 6 }),
            bush(14, 32, 12, '#7E9A63', '#FBF7EC'),
            bush(40, 28, 10, '#6F9058', '#FBF7EC'),
            bush(108, 30, 10, '#7E9A63', '#E9828C'),
            bush(188, 22, 13, '#6F9058', '#E9828C', 4),
          ]),
      },
      { kind: 'ride', x: 84, w: 60, h: 25, draw: jeepney },
      {
        kind: 'fly',
        x: 146,
        y: 88,
        w: 30,
        h: 36,
        draw: () => kite(14, 24, 11, '#5B7F95', '#E2B15B', '#C8424F'),
      },
    ],
  },
  {
    id: 'ha-long',
    sky: ['#D3E7E0', '#FBF6E6'],
    ground: '#7FAFA2',
    petal: ['petal', '#E79BB0'],
    pieces: [
      {
        kind: 'back',
        x: 120,
        w: 246,
        h: 96,
        draw: () =>
          G([
            karst(0, 46, 52, '#C6D1C9', '#B3C7B2'),
            karst(38, 52, 74, '#BFCBC4', '#A9C0AA'),
            karst(150, 60, 92, '#C6D1C9', '#B3C7B2'),
            karst(204, 46, 66, '#BFCBC4', '#A9C0AA'),
          ]),
      },
      {
        kind: 'hero',
        x: 206,
        w: 92,
        h: 126,
        draw: () =>
          G([karst(30, 62, 124, '#B8B6A6', '#7FA074'), karst(0, 48, 78, '#C3C0B0', '#8FAD7F')]),
      },
      {
        kind: 'side',
        x: 292,
        w: 72,
        h: 66,
        draw: () =>
          G([karst(22, 50, 64, '#B8B6A6', '#7FA074'), karst(0, 36, 38, '#C3C0B0', '#8FAD7F')]),
      },
      {
        kind: 'front',
        x: 224,
        w: 134,
        h: 22,
        draw: () =>
          lotus([
            [10, 0, 11],
            [30, 0, 9],
            [24, 9, 7],
            [58, 0, 10],
            [72, 11, 8],
            [80, 0, 11],
            [104, 0, 12],
            [112, 9, 7],
            [126, 0, 8],
          ]),
      },
      { kind: 'ride', x: 80, w: 82, h: 66, draw: () => junk(82, 66) },
      {
        kind: 'fly',
        x: 156,
        y: 96,
        w: 40,
        h: 24,
        draw: () =>
          birds([
            [10, 14, 6],
            [26, 18, 5],
            [32, 7, 5],
          ]),
      },
    ],
  },
];
