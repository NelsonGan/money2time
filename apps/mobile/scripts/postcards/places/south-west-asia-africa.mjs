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
  pointed,
  R,
  rand,
  repeat,
  S,
  shadeRight,
  windows,
} from '../draw.mjs';
import { birds, blossom, bush, cypress, ferry, palm, peak, pine, ridge, tree } from '../parts.mjs';
import { kite, lotus, threeWheeler } from './south-east-asia.mjs';

// --- Agra ---------------------------------------------------------------

/** The Taj Mahal, the same on both sides of its middle. */
const taj = () => {
  const marble = '#F5EFE6';
  const shade = '#D9CFC4';
  const cx = 77;
  const iwan = (x, y, w, h) =>
    G([
      R(x, y, w, h, marble),
      S(
        [
          [x + 0.6, y],
          [x + 0.6, y + h - 0.6],
          [x + w - 0.6, y + h - 0.6],
          [x + w - 0.6, y],
        ],
        shade,
        0.7,
      ),
      pointed(x + w * 0.17, y, w * 0.66, h * 0.84, shade),
      lit((f) => pointed(x + w * 0.3, y, w * 0.4, h * 0.54, f), '#A89A90', 1),
    ]);
  const small = (x, y, w, h) =>
    pointed(x, y, w, h, shade) +
    lit((f) => pointed(x + w * 0.24, y, w * 0.52, h * 0.7, f), '#A89A90', 0.8);
  const minaret = (x) =>
    G([
      P(
        [
          [x - 3.6, 9],
          [x - 2.4, 76],
          [x + 2.4, 76],
          [x + 3.6, 9],
        ],
        marble,
      ),
      ...[30, 53, 75].map((y) => R(x - 4.2, y, 8.4, 1.8, '#FBF8F2')),
      fade(
        0.12,
        P(
          [
            [x + 0.8, 9],
            [x + 0.6, 76],
            [x + 2.4, 76],
            [x + 3.6, 9],
          ],
          '#1A2238',
        ),
      ),
      R(x - 2.6, 76.8, 5.2, 5, shade),
      repeat(2, (i) => lit((f) => R(x - 1.9 + i * 2.2, 77.2, 1.4, 3.6, f), '#A89A90', 1)),
      dome(x, 81.6, 6.4, 5.4, marble),
      S(
        [
          [x, 86.6],
          [x, 90],
        ],
        '#D9A84E',
        0.7,
      ),
    ]);
  const chhatri = (x) =>
    G([
      R(x - 5, 60, 10, 8.6, shade),
      repeat(3, (i) => lit((f) => pointed(x - 4.2 + i * 3, 60.4, 2.3, 6.6, f), '#A89A90', 1)),
      R(x - 6, 68.2, 12, 1.4, marble),
      onion(x, 69.6, 12.6, 14, marble),
      S(
        [
          [x, 83],
          [x, 87],
        ],
        '#D9A84E',
        0.8,
      ),
    ]);
  return G([
    minaret(10),
    minaret(144),
    R(0, 0, 154, 9, '#EDE5DA'),
    repeat(19, (i) => pointed(2 + i * 8, 0.8, 5, 6.6, shade)),
    R(0, 8.4, 154, 1.6, '#FBF8F2'),
    // The body, its corners cut.
    P(
      [
        [34, 10],
        [34, 50],
        [39, 53],
        [115, 53],
        [120, 50],
        [120, 10],
      ],
      marble,
    ),
    fade(
      0.1,
      P(
        [
          [107, 10],
          [107, 53],
          [115, 53],
          [120, 50],
          [120, 10],
        ],
        '#1A2238',
      ),
    ),
    ...[37.4, 48.4].map((x) => small(x, 11, 8, 17) + small(x, 31.6, 8, 17)),
    ...[97.6, 108.6].map((x) => small(x, 11, 8, 17) + small(x, 31.6, 8, 17)),
    chhatri(47),
    chhatri(107),
    iwan(cx - 17, 10, 34, 51),
    ...[-18, 18].map((dx) =>
      S(
        [
          [cx + dx, 10],
          [cx + dx, 65],
        ],
        marble,
        1.6,
      ),
    ),
    R(cx - 14, 60, 28, 11, marble),
    R(cx - 15, 69.6, 30, 1.8, shade),
    onion(cx, 71, 37, 44, marble),
    fade(
      0.13,
      D(
        `M${cx + 6} 71C${cx + 22} 86 ${cx + 15} 98 ${cx + 5} 105Q${cx + 1} 109 ${cx} 115Q${cx + 1.2} 109 ${cx + 6} 104.6C${cx + 17} 97 ${cx + 23} 84 ${cx + 12.6} 71Z`,
        '#1A2238',
      ),
    ),
    S(
      [
        [cx, 113],
        [cx, 122],
      ],
      '#D9A84E',
      1,
    ),
    C(cx, 117.4, 1.1, '#D9A84E'),
  ]);
};

/** The great gate of red sandstone that opens onto the garden, and the trees along the Yamuna. */
const greatGate = () => {
  const red = '#CF9A80';
  const white = '#F1E4D6';
  return G([
    ridge(
      [
        [0, 0],
        [40, 12],
        [120, 18],
        [200, 14],
        [262, 20],
      ],
      '#C3CFA3',
    ),
    ...[
      [84, 26],
      [104, 31],
      [214, 28],
      [236, 33],
      [254, 27],
    ].map(([x, h]) => tree(x, h, '#A9BD8B', { trunk: '#B39C86' })),
    G(
      [
        ...[0, 44].map((x) =>
          G([
            R(x, 0, 10, 41, red),
            R(x - 0.8, 40, 11.6, 1.6, white),
            R(x + 1.6, 41.6, 6.8, 5, white),
            onion(x + 5, 46, 8.6, 9, white),
          ]),
        ),
        R(8, 0, 38, 37, red),
        R(7, 36, 40, 1.8, white),
        pointed(14, 0, 26, 32, white),
        pointed(16, 0, 22, 29, darker(red, 0.12)),
        lit((f) => pointed(22, 0, 10, 16, f), '#A87662', 1),
        ...Array.from({ length: 7 }, (_, i) =>
          G([R(10.4 + i * 5, 37.8, 3, 3, white), dome(11.9 + i * 5, 40.6, 3.6, 2.8, white)]),
        ),
      ],
      'transform="translate(20 6)"',
    ),
  ]);
};

// --- Lahore -------------------------------------------------------------

/** Minar-e-Pakistan: petals of stone at its foot, a fluted shaft, a dome. */
const minarePakistan = () => {
  const stone = '#E6DCCB';
  const cx = 32;
  return G([
    ...[0, 1, 2].map((i) => R(i * 4, i * 3, 64 - i * 8, 3, i % 2 ? '#CDBFA8' : '#D9CDB8')),
    ...[-17, 17, -9, 9].map((dx) =>
      D(
        `M${cx + dx - 6} 9Q${cx + dx - 7} 21 ${cx + dx * 0.56} 32Q${cx + dx + 7} 21 ${cx + dx + 6} 9Z`,
        Math.abs(dx) > 10 ? '#D3C6B0' : '#DED2BE',
      ),
    ),
    D(`M${cx - 8} 9Q${cx - 9} 26 ${cx} 40Q${cx + 9} 26 ${cx + 8} 9Z`, stone),
    lit((f) => pointed(cx - 3, 9, 6, 13, f), '#9A8A74', 1),
    P(
      [
        [cx - 7, 24],
        [cx - 4.6, 112],
        [cx + 4.6, 112],
        [cx + 7, 24],
      ],
      stone,
    ),
    ...[-0.5, 0, 0.5].map((share) =>
      S(
        [
          [cx + share * 9, 30],
          [cx + share * 6.4, 110],
        ],
        '#BFB199',
        0.7,
      ),
    ),
    fade(
      0.13,
      P(
        [
          [cx + 2, 30],
          [cx + 1.6, 112],
          [cx + 4.6, 112],
          [cx + 7, 24],
        ],
        '#1A2238',
      ),
    ),
    ...[56, 82].map((y) => R(cx - 7.4, y, 14.8, 2.2, '#F3ECDF')),
    R(cx - 8, 110, 16, 3, '#F3ECDF'),
    R(cx - 5, 113, 10, 9, stone),
    repeat(3, (i) => lit((f) => pointed(cx - 4.2 + i * 3, 113.4, 2.2, 7, f), '#9A8A74', 1)),
    R(cx - 6.4, 121.4, 12.8, 1.8, '#F3ECDF'),
    onion(cx, 123, 13, 13, '#DCE3E0'),
    S(
      [
        [cx, 135],
        [cx, 141],
      ],
      '#D9A84E',
      1,
    ),
  ]);
};

/** A gate of Lahore Fort: two round bastions, fluted at the foot, a kiosk on each. */
const lahoreGate = () => {
  const plaster = '#D9BC95';
  const bastion = (x) =>
    G([
      P(
        [
          [x - 1.6, 0],
          [x, 34],
          [x + 20, 34],
          [x + 21.6, 0],
        ],
        plaster,
      ),
      repeat(5, (i) =>
        D(
          `M${x - 1 + i * 4.4} 0Q${x + 1.2 + i * 4.4} 9 ${x + 3.4 + i * 4.4} 0Z`,
          darker(plaster, 0.16),
        ),
      ),
      fade(
        0.14,
        P(
          [
            [x + 13, 0],
            [x + 13, 34],
            [x + 20, 34],
            [x + 21.6, 0],
          ],
          '#1A2238',
        ),
      ),
      repeat(5, (i) => pointed(x + 0.6 + i * 3.9, 34, 3.2, 4.4, plaster)),
      ...[2.6, 7.4, 12.2, 17].map((dx) => R(x + dx - 0.6, 37, 1.2, 8, '#C9A679')),
      R(x + 0.6, 44.4, 18.8, 1.6, '#F0DDBF'),
      ...[4.2, 10, 15.8].map((dx, i) =>
        onion(x + dx, 46, i === 1 ? 10 : 7, i === 1 ? 10 : 7, '#EADFCB'),
      ),
      lit((f) => R(x + 4, 37.4, 12, 5.6, f), '#8D7455', 1),
    ]);
  return G([
    R(18, 0, 34, 31, plaster),
    pointed(24, 0, 22, 25, '#F0DDBF'),
    pointed(26.4, 0, 17.2, 21, '#7A5B45'),
    lit((f) => pointed(29.6, 0, 10.8, 15, f), '#5C4538', 1),
    repeat(6, (i) => pointed(20 + i * 5.2, 31, 4.2, 4.6, plaster)),
    bastion(1.6),
    bastion(48.4),
  ]);
};

/** A painted lorry, every panel of it decorated, the crown over the cab highest of all. */
const paintedTruck = () => {
  const panel = ['#C8424F', '#4F8F7E', '#E2B15B', '#4F78A8', '#D9778F'];
  const flower = (x, y, r, a, b) =>
    G([
      ...[0, 72, 144, 216, 288].map((deg) =>
        G(E(x, y + r * 0.6, r * 0.34, r * 0.5, a), `transform="rotate(${deg} ${x} ${y})"`),
      ),
      C(x, y, r * 0.3, b),
    ]);
  return G([
    R(0, 6, 39, 24, '#C8424F', 0.8),
    ...Array.from({ length: 4 }, (_, i) =>
      G([
        R(1.4 + i * 9.4, 9, 8, 12.4, panel[(i + 1) % 5], 0.6),
        flower(5.4 + i * 9.4, 15.2, 4, i % 2 ? '#F7F1E4' : '#F6D98C', panel[i % 5]),
        R(1.4 + i * 9.4, 23, 8, 5, i % 2 ? '#F7F1E4' : '#E2B15B', 0.6),
        C(5.4 + i * 9.4, 25.4, 1.5, panel[(i + 2) % 5]),
      ]),
    ),
    S(
      [
        [0, 7.6],
        [39, 7.6],
      ],
      '#E2B15B',
      1.2,
    ),
    S(
      [
        [0, 22],
        [39, 22],
      ],
      '#F7F1E4',
      0.8,
    ),
    ...Array.from({ length: 10 }, (_, i) => C(2 + i * 3.9, 5, 0.9, i % 2 ? '#E2B15B' : '#D3D6D2')),
    // The cab, and the crown that leans out over it.
    D('M40 5V24H57Q60 22 60.6 15L61 5Z', '#4F8F7E'),
    lit((f) => D('M50.6 15.4V22.6H56.6Q58.8 20.6 59.2 15.4Z', f), '#7F97A8', 0.5),
    lit((f) => R(42.4, 15.4, 6.4, 7.2, f, 0.5), '#7F97A8', 0.5),
    R(40, 11.4, 21, 2, '#E2B15B'),
    flower(46, 8, 2.8, '#F7F1E4', '#C8424F'),
    D('M37 24L39 38Q52 42 65 37L60 24Z', '#E2B15B'),
    D('M39.6 26L41 36Q52 39 62 35.4L58.4 26Z', '#C8424F'),
    flower(50.4, 31.4, 4.6, '#F7F1E4', '#4F78A8'),
    flower(43.6, 31, 2.8, '#F6D98C', '#4F8F7E'),
    flower(57, 31, 2.8, '#F6D98C', '#4F8F7E'),
    ...[42, 46, 50, 54, 58, 62].map((x) =>
      S(
        [
          [x, 24.4],
          [x, 22.8],
        ],
        '#D3D6D2',
        0.6,
      ),
    ),
    ...[9, 30, 51].map((x) => C(x, 4.2, 4.2, '#3B3A45') + C(x, 4.2, 1.9, '#E2B15B')),
    lit((f) => C(60.4, 9, 1.3, f), '#F6E7B8', 1),
    nightOnly(
      fade(
        0.3,
        P(
          [
            [61.4, 8.4],
            [80, 4],
            [80, 14],
            [61.4, 9.6],
          ],
          'LIT',
        ),
      ),
    ),
  ]);
};

// --- Dhaka --------------------------------------------------------------

/** Ahsan Manzil, the pink palace on the Buriganga. */
const ahsanManzil = () => {
  const pink = '#D9849A';
  const cream = '#F6EADB';
  const wing = (x, w, count) =>
    G([
      R(x, 6, w, 30, pink),
      ...[0, 1].map((floor) =>
        repeat(count, (i) => {
          const cell = w / count;
          const ax = x + i * cell + cell * 0.17;
          return (
            arch(ax - 0.6, 7.4 + floor * 14.4, cell * 0.66 + 1.2, 11.4, cream) +
            lit((f) => arch(ax, 7.4 + floor * 14.4, cell * 0.66, 10.6, f), '#8C5564', 0.75)
          );
        }),
      ),
      R(x - 0.8, 19.6, w + 1.6, 1.6, cream),
      R(x - 1, 34.6, w + 2, 2, cream),
      repeat(Math.round(w / 3), (i) => R(x + 0.6 + i * 3, 36.6, 1.3, 2.4, cream)),
    ]);
  return G([
    R(0, 0, 144, 6, '#E3D5C2'),
    wing(4, 46, 7),
    wing(94, 46, 7),
    R(48, 6, 48, 42, pink),
    // Three tall arches, and the wide stair down to the river.
    ...[0, 1, 2].map(
      (i) =>
        arch(51 + i * 14.6, 20.4, 12.6, 22, cream) +
        lit((f) => arch(52.2 + i * 14.6, 20.4, 10.2, 20, f), '#8C5564', 1),
    ),
    ...[0, 1, 2, 3, 4, 5, 6].map((i) =>
      R(48 + i * 1.6, i * 2.9, 48 - i * 3.2, 3, i % 2 ? '#E3D5C2' : '#F2E7D6'),
    ),
    R(46.6, 46, 50.8, 2.2, cream),
    R(58, 48, 28, 8, pink),
    repeat(5, (i) => lit((f) => arch(60 + i * 5.2, 49, 3.4, 5.8, f), '#8C5564', 1)),
    R(56.6, 55.4, 30.8, 1.8, cream),
    dome(72, 57, 25, 19, '#C96F88'),
    ...[-0.3, 0, 0.3].map((share) =>
      fade(0.4, S(`M${72 + share * 24} 57.6Q${72 + share * 23} 70 72 76`, cream, 0.7)),
    ),
    fade(0.14, dome(76.6, 57, 14, 16, '#1A2238')),
    S(
      [
        [72, 75],
        [72, 82],
      ],
      '#D9A84E',
      1,
    ),
    ...[5.4, 48.6, 95.4, 138.6].map((x) =>
      G([
        R(x - 2, 6, 4, 33, cream),
        dome(x, 39, 5, 4.4, '#C96F88'),
        S(
          [
            [x, 43],
            [x, 46],
          ],
          '#D9A84E',
          0.6,
        ),
      ]),
    ),
    fade(0.09, R(118, 6, 22, 30, '#1A2238')),
  ]);
};

/** A nouka, a country boat under a patched sail. */
const nouka = () =>
  G([
    S(
      [
        [40, 5],
        [40, 58],
      ],
      '#7A5B45',
      1.3,
    ),
    S(
      [
        [14, 52],
        [64, 57],
      ],
      '#7A5B45',
      1.1,
    ),
    D('M14 51.4L64 56.4Q70 36 60 16Q40 11 20 15Q11 33 14 51.4Z', '#E3A35A'),
    D('M14 51.4L34 53.4Q37 34 35 13.2Q27 13.4 20 15Q11 33 14 51.4Z', '#C8553D'),
    D('M35.4 30H65.6Q64 22 60 16Q48 12.6 35 13.2Q35.8 22 35.4 30Z', '#5B8794'),
    S('M12.6 32Q38 28 66 32', '#8A4F35', 0.5),
    D('M50 4.6Q58 12 68 5L70 8Q59 16.6 47.6 7Z', '#B99463'),
    D('M0 13Q10 4 24 1.6Q40 -1 58 1.6Q74 4 86 14Q70 7.6 43 7Q16 7 0 13Z', '#6E4A3A'),
    S('M2 11.8Q18 6 43 5.6Q70 6 84 12.6', '#B07C55', 0.9),
  ]);

// --- Dubai --------------------------------------------------------------

/** Burj Khalifa, stepping in as it winds up. */
const burjKhalifa = () => {
  const glass = '#A9BCC8';
  const cx = 28;
  const steps = [
    [0, 26, -1, 17, 1],
    [20, 22, -1, 14.6, 1],
    [36, 19, -1, 12.6, 1],
    [54, 16, -1, 10.4, 1],
    [72, 12.4, -1, 8.4, 1],
    [90, 9.4, -1, 6.6, 1],
    [106, 6.4, -1, 4.6, 1],
    [120, 4, -1, 2.8, 1],
  ];
  return G([
    ...steps.map(([y, left, , right], i) => {
      const top = (steps[i + 1]?.[0] ?? 132) + 7 + (i % 2) * 4;
      return G([
        R(cx - left, y, left, top - y, i % 2 ? '#B6C7D1' : glass),
        R(cx, y, right + (i % 2 ? 1.6 : -0.6), top - y + 3, i % 2 ? '#93A9B8' : '#9DB1BF'),
        S(
          [
            [cx - left, top],
            [cx, top],
          ],
          '#E5ECEE',
          0.9,
        ),
        S(
          [
            [cx, top + 3],
            [cx + right + (i % 2 ? 1.6 : -0.6), top + 3],
          ],
          '#D3DEE3',
          0.8,
        ),
      ]);
    }),
    ...Array.from({ length: 28 }, (_, i) => {
      const y = 3 + i * 4.6;
      const half = steps.filter(([from]) => from <= y).at(-1);
      const cells = Math.max(1, Math.round(half[1] / 4));
      return (
        repeat(cells, (k) =>
          lit((f) => R(cx - half[1] + 1.2 + k * 4, y, 2, 1.7, f), '#7F98A8', 0.55),
        ) +
        repeat(Math.max(1, Math.round(half[3] / 5)), (k) =>
          lit((f) => R(cx + 1.6 + k * 4, y, 2, 1.7, f), '#7F98A8', 0.55),
        )
      );
    }),
    ...[-14, -7, 0].map((dx) =>
      fade(
        0.4,
        S(
          [
            [cx + dx, 0],
            [cx + dx * 0.5, 80],
          ],
          '#DCE6EA',
          0.7,
        ),
      ),
    ),
    P(
      [
        [cx - 1.8, 130],
        [cx - 0.5, 158],
        [cx + 0.5, 158],
        [cx + 1.8, 130],
      ],
      '#C6D3DA',
    ),
    lit((f) => C(cx, 158, 1, f), '#C6D3DA', 1),
  ]);
};

/** Old houses of the creek, each under a wind tower that cools it. */
const windTowers = () => {
  const mud = '#DDBF94';
  const block = (x, w, h) =>
    G([
      R(x, 0, w, h, mud),
      repeat(Math.round(w / 4), (i) => R(x + 0.8 + i * 4, h, 2.4, 1.8, mud)),
      repeat(Math.round(w / 9), (i) =>
        lit((f) => arch(x + 3 + i * 9, 6, 3.6, 7.6, f), '#8D6B4A', 0.8),
      ),
      shadeRight(x, 0, w, h, 0.16, 0.1),
    ]);
  const wind = (x, h) =>
    G([
      R(x, 0, 11, h, mud),
      ...[0, 1, 2].map((i) => R(x + 1.2 + i * 3.1, h - 13, 2.4, 11, '#9A764F')),
      R(x - 0.6, h - 1.6, 12.2, 1.6, '#EAD3AE'),
      R(x - 0.6, h - 14.6, 12.2, 1.4, '#EAD3AE'),
      ...[2, 5.4, 8.8].map((dx) =>
        S(
          [
            [x + dx, h - 17],
            [x + dx, h - 19],
          ],
          '#8A6547',
          0.8,
        ),
      ),
      shadeRight(x, 0, 11, h, 0.24, 0.12),
    ]);
  return G([
    block(0, 28, 20),
    wind(17, 41),
    block(24, 22, 25),
    block(44, 24, 18),
    wind(50, 34),
    lit((f) => arch(33, 0, 6, 11, f), '#7A5B45', 1),
  ]);
};

/** A dhow with one lateen sail. */
const dhow = () =>
  G([
    S(
      [
        [34, 6],
        [38, 56],
      ],
      '#6E5140',
      1.4,
    ),
    S(
      [
        [6, 21],
        [66, 64],
      ],
      '#6E5140',
      1.1,
    ),
    D('M6 21L65 63Q58 36 62 15Q34 10 6 21Z', '#F3EADB'),
    fade(0.4, S('M22 18Q42 32 60 52', '#CDBFA6', 0.8)),
    fade(0.4, S('M38 14Q50 24 60 38', '#CDBFA6', 0.8)),
    R(8, 9.4, 14, 5, '#A9764F', 0.6),
    lit((f) => R(10.4, 10.6, 3.4, 2.6, f), '#54382E', 1),
    lit((f) => R(15.8, 10.6, 3.4, 2.6, f), '#54382E', 1),
    D('M0 14L6 0H60Q72 4 82 18Q70 10 58 9H8Z', '#8A5A3F'),
    S('M1.4 11Q30 6 58 6.4Q70 8 79 15', '#E2B15B', 0.9),
  ]);

/** A saker falcon on the glide. */
const falcon = () =>
  G([
    D('M27 16Q14 26 0 24Q8 19 14 13Q18 9 25 10Z', '#9A7A5E'),
    D('M27 16Q36 28 52 28Q46 20 40 14Q35 9 27 10Z', '#8A6A50'),
    D('M0 24Q7 22.6 11 18.6L14 13Q8 19 0 24Z', '#5F4A3C'),
    D('M52 28Q45 26 42 21L40 14Q46 20 52 28Z', '#5F4A3C'),
    D('M20 9Q14 6 12 0Q20 2 24 7Z', '#7A5F4A'),
    E(28, 12.4, 8.6, 3.8, '#B99B7B'),
    C(36.4, 14.4, 3, '#C9AE8E'),
    D('M38.6 14.6Q41.6 14.4 41.4 12.4Q39.6 13 38.6 13Z', '#4A4650'),
    C(37.2, 15.2, 0.7, '#2F2F3A'),
  ]);

// --- Istanbul -----------------------------------------------------------

/** Galata Tower, round and stone, under its long pointed cap. */
const galata = () => {
  const stone = '#D8C6A8';
  const cx = 21;
  return G([
    P(
      [
        [cx - 16, 0],
        [cx - 14, 70],
        [cx + 14, 70],
        [cx + 16, 0],
      ],
      stone,
    ),
    ...Array.from({ length: 62 }, () => {
      const y = rand(3, 67);
      return fade(
        0.45,
        R(cx + rand(-13, 9.4), y, rand(2.4, 4.6), 1.3, rand() > 0.5 ? '#BFA985' : '#E8DABF', 0.4),
      );
    }),
    ...[14, 30, 46].map((y, row) =>
      repeat(3, (i) =>
        lit((f) => arch(cx - 9.6 + i * 7.6 + (row % 2) * 0.6, y, 3.4, 6.6, f), '#7E6A54', 0.7),
      ),
    ),
    R(cx - 15, 60, 30, 2, '#E8DABF'),
    lit((f) => arch(cx - 3, 0, 6, 9, f), '#6B5243', 1),
    // The gallery, the balcony and the cap.
    R(cx - 13, 70, 26, 12, '#CDB995'),
    repeat(6, (i) => lit((f) => arch(cx - 11.6 + i * 4, 71.4, 3, 8.4, f), '#7E6A54', 0.95)),
    R(cx - 16.4, 81.4, 32.8, 2.4, '#E8DABF'),
    repeat(10, (i) =>
      S(
        [
          [cx - 15.4 + i * 3.42, 83.8],
          [cx - 15.4 + i * 3.42, 86.6],
        ],
        '#8C7B66',
        0.6,
      ),
    ),
    S(
      [
        [cx - 15.6, 86.6],
        [cx + 15.6, 86.6],
      ],
      '#8C7B66',
      0.8,
    ),
    R(cx - 10.4, 83.8, 20.8, 9, '#CDB995'),
    repeat(5, (i) => lit((f) => arch(cx - 9 + i * 3.8, 84.6, 2.6, 6.8, f), '#7E6A54', 1)),
    P(
      [
        [cx - 13, 92.6],
        [cx, 126],
        [cx + 13, 92.6],
      ],
      '#6F7F8E',
    ),
    ...[-0.5, -0.17, 0.17, 0.5].map((share) =>
      fade(
        0.35,
        S(
          [
            [cx + share * 22, 93],
            [cx, 125],
          ],
          '#4C5A68',
          0.7,
        ),
      ),
    ),
    fade(
      0.16,
      P(
        [
          [cx, 126],
          [cx + 13, 92.6],
          [cx + 2, 92.6],
        ],
        '#1A2238',
      ),
    ),
    S(
      [
        [cx, 125],
        [cx, 132],
      ],
      '#D9A84E',
      1.1,
    ),
    fade(
      0.12,
      P(
        [
          [cx + 5, 0],
          [cx + 5, 92.6],
          [cx + 10.4, 92.6],
          [cx + 14, 70],
          [cx + 16, 0],
        ],
        '#1A2238',
      ),
    ),
  ]);
};

/** The old city across the water: domes and minarets, far off. */
const oldCity = () => {
  const haze = '#D8C9C0';
  const minaret = (x, h) =>
    G([
      R(x - 1.1, 0, 2.2, h, haze),
      P(
        [
          [x - 1.5, h],
          [x, h + 9],
          [x + 1.5, h],
        ],
        haze,
      ),
      R(x - 1.9, h * 0.72, 3.8, 1.2, haze),
    ]);
  return G([
    ridge(
      [
        [0, 0],
        [30, 14],
        [80, 24],
        [130, 20],
        [190, 26],
        [240, 16],
        [262, 12],
      ],
      '#C9CDB9',
    ),
    G(
      [
        minaret(-4, 40),
        minaret(50, 40),
        R(0, 0, 46, 16, haze),
        dome(23, 15, 27, 16, haze),
        dome(8, 13, 13, 8, haze),
        dome(38, 13, 13, 8, haze),
        S(
          [
            [23, 30],
            [23, 34],
          ],
          haze,
          0.9,
        ),
        repeat(6, (i) => lit((f) => arch(3 + i * 7, 4, 3, 6, f), '#C2B1A8', 0.8)),
      ],
      'transform="translate(66 20)"',
    ),
    ...Array.from({ length: 12 }, (_, i) => {
      const x = 124 + i * 11;
      const h = 14 + ((i * 7) % 9);
      return G([
        R(x, 8, 9.6, h, ['#D9BFAE', '#D3CBBB', '#CBB8A8'][i % 3]),
        P(
          [
            [x - 0.6, 8 + h],
            [x + 4.8, 12 + h],
            [x + 10.2, 8 + h],
          ],
          '#C08F7C',
        ),
        windows(x + 1, 11, 7.6, h - 5, 2, 2, { day: '#A8988C', on: 0.6 }),
      ]);
    }),
  ]);
};

/** The Maiden's Tower on its rock in the Bosphorus. */
const maidensTower = () => {
  const white = '#F1E8DA';
  return G([
    D('M0 0Q3 6 12 5.4H38Q48 6 52 0Z', '#A9A294'),
    R(8, 5, 30, 10, white),
    repeat(6, (i) => lit((f) => R(10 + i * 4.6, 7.4, 2.6, 4.4, f), '#8C7B6E', 0.9)),
    R(7, 14.4, 32, 1.8, '#B4654C'),
    R(17, 15, 15, 19, white),
    windows(18, 17, 13, 15, 3, 2, { day: '#8C7B6E', on: 0.9, top: 'arch' }),
    R(15.4, 33.4, 18.2, 1.6, '#D9CDB8'),
    R(19.4, 35, 10.2, 7, white),
    repeat(3, (i) => lit((f) => R(20.6 + i * 3, 36, 1.9, 4.4, f), '#8C7B6E', 1)),
    dome(24.5, 42, 12.6, 9, '#7F8FA0'),
    S(
      [
        [24.5, 50],
        [24.5, 60],
      ],
      '#8C7B6E',
      1,
    ),
    shadeRight(17, 15, 15, 19, 0.26, 0.12),
  ]);
};

/** Wooden houses along the shore, their upper floors leaning out. */
const yali = () =>
  G(
    [
      [0, 19, 25, '#C8695A'],
      [19, 17, 30, '#E8D2A6'],
      [36, 19, 26, '#8FB0AE'],
    ].map(([x, w, h, wall]) =>
      G([
        R(x + 1, 0, w - 2, h * 0.42, darker(wall, 0.12)),
        R(x, h * 0.4, w, h * 0.6, wall),
        courses(x, h * 0.4, w, h * 0.6, 2, darker(wall, 0.3), 0.4, 0.45),
        ...[0, 1, 2].map(
          (i) =>
            R(x + 1.8 + i * ((w - 3) / 3), h * 0.5, (w - 3) / 3 - 1.2, h * 0.34, '#F6EFE2') +
            lit(
              (f) => R(x + 2.4 + i * ((w - 3) / 3), h * 0.53, (w - 3) / 3 - 2.4, h * 0.28, f),
              '#6F8796',
              0.8,
            ),
        ),
        lit((f) => R(x + w * 0.38, 0, w * 0.24, h * 0.32, f), '#6B4B3C', 1),
        P(
          [
            [x - 1.6, h],
            [x + w * 0.2, h + 6],
            [x + w * 0.8, h + 6],
            [x + w + 1.6, h],
          ],
          '#B4654C',
        ),
        shadeRight(x, 0, w, h, 0.14, 0.1),
      ]),
    ),
  );

// --- Cape Town ----------------------------------------------------------

/** Table Mountain between Devil's Peak and Lion's Head, cloud laid over it like a cloth. */
const tableMountain = () =>
  G([
    D('M0 0Q20 12 34 40Q42 62 50 60Q58 40 72 30V0Z', '#A6B79C'),
    D('M54 0Q66 30 84 56L92 88L98 95H208L214 87Q222 62 240 70Q250 34 268 0Z', '#93A0A4'),
    D(
      'M54 0Q66 30 84 56Q100 44 116 54Q132 40 150 52Q168 40 184 52Q200 42 216 56Q232 44 246 58Q256 28 268 0Z',
      '#94AD82',
    ),
    ...[100, 116, 130, 146, 162, 178, 194].map((x, i) =>
      fade(
        0.3,
        S(
          [
            [x, 92],
            [x - 2 + (i % 3), 60 + (i % 2) * 4],
          ],
          '#5F6E78',
          1.3,
        ),
      ),
    ),
    fade(0.14, D('M176 95H208L214 87Q222 62 240 70Q250 34 268 0H206Q200 50 176 95Z', '#26365E')),
    fade(
      0.94,
      G([
        D(
          'M90 92Q88 99 100 100Q112 104 130 101Q150 105 170 101Q194 104 206 100Q219 99 217 90Q212 82 207 90Q202 84 196 91Q188 86 181 92Q168 87 157 93Q146 88 136 93Q124 87 114 92Q104 86 99 91Q93 85 90 92Z',
          '#FBF8F2',
        ),
      ]),
    ),
  ]);

/** The painted houses of the Bo-Kaap. */
const boKaap = () =>
  G(
    ['#E58A73', '#8FC0A9', '#F0C35E', '#8FB2D9', '#D98AA8', '#B7D07A', '#EE9F5A'].map((wall, i) => {
      const w = 20.4;
      const x = i * w;
      const h = 21 + (i % 3) * 1.8;
      return G([
        R(x, 0, w, h, wall),
        R(x, h - 1, w, 2.4, '#FBF6EA'),
        i % 2
          ? D(`M${x + 4} ${h + 1}Q${x + w / 2} ${h + 8} ${x + w - 4} ${h + 1}Z`, wall) +
            S(`M${x + 4} ${h + 1.2}Q${x + w / 2} ${h + 8.4} ${x + w - 4} ${h + 1.2}`, '#FBF6EA', 1)
          : '',
        ...[2.6, 13].map(
          (dx) =>
            R(x + dx - 0.7, 7.3, 6.2, 9.4, '#FBF6EA') +
            lit((f) => R(x + dx, 8, 4.8, 8, f), '#6F8796', 0.75) +
            S(
              [
                [x + dx + 2.4, 8],
                [x + dx + 2.4, 16],
              ],
              '#FBF6EA',
              0.6,
            ),
        ),
        R(x + 8.4, 0, 4, 11, '#FBF6EA'),
        lit((f) => R(x + 9, 0, 2.8, 10.2, f), darker(wall, 0.45), 0.3),
        R(x, 0, w, 1.8, darker(wall, 0.2)),
      ]);
    }),
  );

/** King proteas. */
const proteas = (list) =>
  G(
    list.map(([x, h, s]) =>
      G([
        S(
          [
            [x, 0],
            [x, h],
          ],
          '#6F8F62',
          1.6,
        ),
        E(x - s * 0.5, h * 0.5, s * 0.36, s * 0.16, '#7E9A63'),
        E(x + s * 0.5, h * 0.36, s * 0.36, s * 0.16, '#7E9A63'),
        ...[-64, -42, -21, 0, 21, 42, 64].map((deg, i) =>
          G(
            P(
              [
                [x - s * 0.15, h],
                [x, h + s * 1.08],
                [x + s * 0.15, h],
              ],
              i % 2 ? '#DB7F93' : '#C9667E',
            ),
            `transform="rotate(${deg} ${x} ${h})"`,
          ),
        ),
        D(
          `M${x - s * 0.36} ${h}Q${x - s * 0.34} ${h + s * 0.62} ${x} ${h + s * 0.66}Q${x + s * 0.34} ${h + s * 0.62} ${x + s * 0.36} ${h}Z`,
          '#F3E3D6',
        ),
      ]),
    ),
  );

/** The white minibus taxi that carries the city, a yellow stripe down its side. */
const minibus = () =>
  G([
    D('M0 4V17Q0.6 20 4 20H36Q41 19.6 44 13L50.6 11Q52.6 10 52.6 7V4Z', '#F5F0E6'),
    R(0, 8.6, 52, 2.2, '#EDBE4C'),
    repeat(4, (i) => lit((f) => R(2.6 + i * 8, 12.4, 6.6, 5.4, f, 0.7), '#6F8796', 0.95)),
    lit((f) => D('M35 12.4V17.8H36.6Q39.4 17 41.4 12.4Z', f), '#6F8796', 0.5),
    C(10, 3.6, 3.6, '#3B3A45'),
    C(10, 3.6, 1.5, '#C9C4B8'),
    C(42, 3.6, 3.6, '#3B3A45'),
    C(42, 3.6, 1.5, '#C9C4B8'),
    lit((f) => C(51.6, 7.6, 1.2, f), '#F6E7B8', 1),
    nightOnly(
      fade(
        0.3,
        P(
          [
            [52.6, 7],
            [70, 3],
            [70, 12.4],
            [52.6, 8.4],
          ],
          'LIT',
        ),
      ),
    ),
  ]);

/** The cableway's round car on its wire. */
export const cableCar = (w, cabin = '#C8553D') => {
  const h = w * 0.86;
  return G([
    S(
      [
        [-6, h * 0.94],
        [w + 6, h * 1.06],
      ],
      '#7F8890',
      0.8,
    ),
    S(
      [
        [w * 0.5, h],
        [w * 0.5, h * 0.66],
      ],
      '#5F6670',
      1.4,
    ),
    R(0, 0, w, h * 0.62, cabin, w * 0.14),
    lit((f) => R(w * 0.08, h * 0.24, w * 0.84, h * 0.27, f, 1), '#7F97A8', 1),
    ...[0.36, 0.64].map((share) => R(w * share - 0.5, h * 0.24, 1, h * 0.27, cabin)),
    R(w * 0.06, h * 0.12, w * 0.88, h * 0.06, '#F6EADB'),
  ]);
};

export default [
  {
    id: 'agra',
    sky: ['#FBDCC2', '#FEF5E6'],
    ground: '#B9C08E',
    petal: ['petal', '#EE9A3A'],
    pieces: [
      { kind: 'back', x: 102, w: 262, h: 64, draw: greatGate },
      { kind: 'hero', x: 184, w: 154, h: 122, draw: taj },
      {
        kind: 'front',
        x: 154,
        w: 208,
        h: 46,
        draw: () =>
          G([
            tree(14, 42, '#6F9058', { w: 32, stem: 0.24 }),
            cypress(38, 32),
            cypress(54, 24),
            bush(32, 44, 8, '#7E9A63', '#EE9A3A', 7),
            cypress(160, 24),
            cypress(174, 32),
            tree(196, 44, '#7E9A63', { w: 32, stem: 0.24 }),
            bush(180, 48, 8, '#7E9A63', '#EE9A3A', 7),
          ]),
      },
      {
        kind: 'ride',
        x: 94,
        w: 36,
        h: 30,
        draw: () => threeWheeler('#4F8F62', '#EDBE4C', { w: 36, trim: '#EDBE4C' }),
      },
      {
        kind: 'fly',
        x: 146,
        y: 78,
        w: 46,
        h: 50,
        draw: () =>
          G([
            kite(13, 36, 11, '#C8424F', '#F6D98C'),
            kite(35, 26, 9, '#4F78A8', '#F3EADB'),
            kite(24, 12, 6, '#4F8F62', '#EE9A3A'),
          ]),
      },
    ],
  },
  {
    id: 'lahore',
    sky: ['#D9E8E2', '#FBF6E8'],
    ground: '#9DB386',
    petal: ['flower', '#FBF7EC'],
    pieces: [
      {
        kind: 'back',
        x: 108,
        w: 256,
        h: 88,
        draw: () =>
          G([
            peak(62, 124, 66, { fill: '#B6C4CF', snow: 0.42 }),
            peak(204, 120, 74, { fill: '#B6C4CF', snow: 0.42, lean: 6 }),
            peak(136, 128, 86, { fill: '#A5B6C4', snow: 0.44, lean: -4 }),
            ridge(
              [
                [0, 0],
                [50, 16],
                [120, 14],
                [180, 20],
                [256, 18],
              ],
              '#A3BA8D',
            ),
          ]),
      },
      { kind: 'hero', x: 204, w: 64, h: 141, draw: minarePakistan },
      { kind: 'side', x: 280, w: 72, h: 58, draw: lahoreGate },
      {
        kind: 'front',
        x: 166,
        w: 198,
        h: 48,
        draw: () =>
          G([
            pine(12, 46, '#5E7F63', { w: 24 }),
            tree(34, 34, '#7E9A63'),
            bush(26, 46, 9, '#7E9A63', '#FBF7EC', 7),
            bush(114, 26, 9, '#6F9058', '#FBF7EC'),
            tree(190, 32, '#7E9A63'),
          ]),
      },
      { kind: 'ride', x: 82, w: 66, h: 42, draw: paintedTruck },
      {
        kind: 'fly',
        x: 146,
        y: 92,
        w: 44,
        h: 26,
        draw: () =>
          birds(
            [
              [12, 16, 6],
              [28, 20, 5],
              [34, 8, 6],
            ],
            '#7F8890',
          ),
      },
    ],
  },
  {
    id: 'dhaka',
    sky: ['#CFE6E2', '#FBF6E6'],
    ground: '#7FAC9E',
    petal: ['petal', '#D5533F'],
    pieces: [
      {
        kind: 'back',
        x: 128,
        w: 234,
        h: 60,
        draw: () =>
          G([
            ridge(
              [
                [0, 0],
                [40, 16],
                [90, 22],
                [150, 18],
                [200, 24],
                [234, 18],
              ],
              '#A9C09A',
            ),
            palm(24, 48, { fill: '#8FAD84' }),
            palm(196, 56, { fill: '#8FAD84' }),
            palm(218, 44, { fill: '#8FAD84', lean: -5 }),
          ]),
      },
      { kind: 'hero', x: 196, w: 144, h: 82, draw: ahsanManzil },
      {
        kind: 'front',
        x: 176,
        w: 188,
        h: 40,
        draw: () =>
          G([
            palm(14, 38),
            bush(20, 30, 9, '#7E9A63', '#D5533F'),
            blossom(174, 34, ['#D5533F', '#E37B5E', '#B9432F'], { trunk: '#7A5B45' }),
            lotus(
              [
                [52, 0, 9],
                [66, 7, 6],
                [80, 0, 9],
                [118, 0, 9],
                [128, 6, 6],
                [142, 0, 8],
              ],
              { petal: '#F1EEE6' },
            ),
          ]),
      },
      { kind: 'ride', x: 84, w: 86, h: 58, draw: nouka },
      {
        kind: 'fly',
        x: 150,
        y: 86,
        w: 44,
        h: 26,
        draw: () =>
          birds(
            [
              [12, 16, 6],
              [28, 20, 5],
              [34, 8, 6],
            ],
            '#5F7A84',
          ),
      },
    ],
  },
  {
    id: 'dubai',
    sky: ['#FBD9BC', '#FEF3E0'],
    ground: '#7FB4BC',
    petal: ['petal', '#CF6A97'],
    pieces: [
      {
        kind: 'back',
        x: 104,
        w: 262,
        h: 52,
        draw: () =>
          G([
            ridge(
              [
                [0, 0],
                [54, 22],
                [104, 12],
                [160, 30],
                [214, 16],
                [262, 34],
              ],
              '#EFD6AE',
            ),
            ridge(
              [
                [20, 0],
                [80, 10],
                [140, 18],
                [196, 10],
                [262, 20],
              ],
              '#E5C596',
            ),
            ...[
              [146, 46],
              [158, 36],
              [170, 50],
              [206, 40],
              [218, 30],
            ].map(([x, h]) =>
              G([
                R(x, 0, 9, h, '#D3D3CB'),
                windows(x + 0.8, 2, 7.4, h - 4, 2, Math.round(h / 6), { day: '#B3BBBC', on: 0.6 }),
              ]),
            ),
          ]),
      },
      { kind: 'hero', x: 214, w: 56, h: 159, draw: burjKhalifa },
      { kind: 'side', x: 284, w: 68, h: 44, draw: windTowers },
      {
        kind: 'front',
        x: 176,
        w: 186,
        h: 46,
        draw: () =>
          G([
            palm(18, 44, { lean: 2, trunk: '#A07C58' }),
            palm(38, 34, { lean: -3, trunk: '#A07C58' }),
            bush(26, 34, 8, '#7E9A63', '#CF6A97'),
            palm(98, 38, { lean: 3, trunk: '#A07C58' }),
            palm(178, 40, { lean: -4, trunk: '#A07C58' }),
            bush(172, 30, 8, '#7E9A63', '#CF6A97'),
          ]),
      },
      { kind: 'ride', x: 78, w: 84, h: 64, draw: dhow },
      { kind: 'fly', x: 146, y: 90, w: 54, h: 30, draw: falcon },
    ],
  },
  {
    id: 'istanbul',
    sky: ['#F8D9D4', '#FDF3E8'],
    ground: '#7FA8B8',
    petal: ['petal', '#C679A6'],
    pieces: [
      { kind: 'back', x: 104, w: 262, h: 70, draw: oldCity },
      { kind: 'hero', x: 226, w: 42, h: 132, draw: galata },
      { kind: 'side', x: 300, w: 52, h: 60, draw: maidensTower },
      {
        kind: 'front',
        x: 168,
        w: 126,
        h: 42,
        draw: () =>
          G([
            yali(),
            blossom(72, 34, ['#C679A6', '#DDA3C4', '#AE5F8F']),
            blossom(106, 38, ['#C679A6', '#DDA3C4', '#AE5F8F']),
            bush(88, 30, 9, '#7E9A63'),
          ]),
      },
      {
        kind: 'ride',
        x: 78,
        w: 86,
        h: 30,
        draw: () =>
          ferry(86, 30, { decks: 2, funnel: '#EDBE4C', keel: '#3F4F60', stripe: '#F3EADB' }),
      },
      {
        kind: 'fly',
        x: 146,
        y: 82,
        w: 50,
        h: 40,
        draw: () =>
          birds(
            [
              [12, 26, 9],
              [34, 34, 7],
              [38, 12, 9],
              [20, 8, 6],
            ],
            '#F7F4EE',
          ),
      },
    ],
  },
  {
    id: 'cape-town',
    sky: ['#CFE4F0', '#FBF6EA'],
    ground: '#A9A79A',
    petal: ['petal', '#DB7F93'],
    pieces: [
      { kind: 'back', x: 92, w: 268, h: 106, draw: tableMountain },
      { kind: 'side', x: 200, w: 144, h: 32, draw: boKaap },
      {
        kind: 'front',
        x: 176,
        w: 188,
        h: 44,
        draw: () =>
          G([
            palm(12, 42),
            bush(16, 28, 9, '#7E9A63'),
            proteas([
              [166, 14, 14],
              [178, 8, 11],
              [156, 7, 10],
            ]),
          ]),
      },
      { kind: 'ride', x: 96, w: 54, h: 20, draw: minibus },
      { kind: 'fly', x: 150, y: 90, w: 22, h: 19, draw: () => cableCar(22, '#F1E8DA') },
    ],
  },
];
