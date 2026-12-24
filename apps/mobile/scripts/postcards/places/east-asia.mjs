import {
  arch,
  C,
  courses,
  D,
  darker,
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
import { birds, blossom, bus, bush, pine, ridge, train, tree } from '../parts.mjs';
import { junk } from './south-east-asia.mjs';

// --- Mount Fuji ---------------------------------------------------------

const fuji = () =>
  G([
    D(
      'M0 0C42 12 76 42 104 98Q110 108 115 107L121 109.4L127 106.4L133 109.4L139 107Q144 108 150 98C178 42 212 12 254 0Z',
      '#7F9BB8',
    ),
    fade(
      0.16,
      D(
        'M133 109.4L139 107Q144 108 150 98C178 42 212 12 254 0H164C156 38 144 76 133 109.4Z',
        '#26365E',
      ),
    ),
    // Snow runs down the gullies.
    D(
      'M86 68Q97 84 104 98Q110 108 115 107L121 109.4L127 106.4L133 109.4L139 107Q144 108 150 98Q157 84 168 68L159 75L153 60L146 77L139 55L131 78L124 52L117 77L109 58L103 76L95 62L91 74Z',
      '#F7F5F0',
    ),
    fade(
      0.12,
      D(
        'M133 109.4L139 107Q144 108 150 98Q157 84 168 68L159 75L153 60L146 77L139 55L133.6 72Z',
        '#33466E',
      ),
    ),
  ]);

/** Five roofs, each smaller than the one below, and the ringed spire. */
const pagoda = () => {
  const red = '#B4513F';
  const tile = '#54605F';
  const cx = 25;
  return G([
    R(7, 0, 36, 3.4, '#B9AC9C'),
    ...Array.from({ length: 5 }, (_, i) => {
      const y = 3.4 + i * 15.6;
      const body = 23 - i * 2.7;
      const eave = 47 - i * 5;
      return G([
        R(cx - body / 2, y, body, 11, red),
        R(cx - body / 2, y + 1, body, 1.6, '#E7D3B5'),
        ...[-0.3, 0, 0.3].map((share) =>
          lit((f) => R(cx + share * body - 1.7, y + 3.8, 3.4, 5, f), '#F1E3CF', 0.9),
        ),
        ...[-0.5, -0.17, 0.17, 0.5].map((share) =>
          R(cx + share * body - 0.7, y, 1.4, 11, '#8F3E31'),
        ),
        D(
          `M${cx - eave / 2} ${y + 13.6}Q${cx - eave * 0.3} ${y + 10.8} ${cx} ${y + 10.8}Q${cx + eave * 0.3} ${y + 10.8} ${cx + eave / 2} ${y + 13.6}Q${cx + body * 0.6} ${y + 14.4} ${cx + body * 0.4} ${y + 17}H${cx - body * 0.4}Q${cx - body * 0.6} ${y + 14.4} ${cx - eave / 2} ${y + 13.6}Z`,
          tile,
        ),
        S(
          `M${cx - eave / 2 + 1} ${y + 13}Q${cx} ${y + 9.8} ${cx + eave / 2 - 1} ${y + 13}`,
          '#8F3E31',
          0.8,
        ),
      ]);
    }),
    S(
      [
        [cx, 81],
        [cx, 102],
      ],
      '#8C7A52',
      1.3,
    ),
    ...Array.from({ length: 6 }, (_, i) => R(cx - 2, 85 + i * 2.4, 4, 1, '#B59A5C')),
  ]);
};

// --- Seoul --------------------------------------------------------------

/** N Seoul Tower on Namsan. */
const namsan = () =>
  G([
    ridge(
      [
        [0, 0],
        [30, 14],
        [62, 34],
        [90, 47],
        [118, 36],
        [160, 18],
        [214, 0],
      ],
      '#93AE82',
    ),
    ridge(
      [
        [0, 0],
        [40, 9],
        [80, 22],
        [116, 25],
        [156, 11],
        [214, 0],
      ],
      '#7F9C6E',
    ),
    ...[24, 44, 128, 150].map((x, i) =>
      tree(x, 16 + (i % 2) * 4, ['#86A56C', '#D9A84E', '#C98552', '#86A56C'][i]),
    ),
    R(83, 45, 14, 4, '#C9CFCB'),
    P(
      [
        [87.6, 49],
        [88.4, 86],
        [91.6, 86],
        [92.4, 49],
      ],
      '#E5E6E1',
    ),
    D('M81 86H99L96.6 81.4H83.4Z', '#B9C3C6'),
    R(80, 86, 20, 6, '#E5E6E1', 1.4),
    repeat(6, (i) => lit((f) => R(81.6 + i * 2.9, 87.6, 1.9, 2.6, f), '#7F97A8', 1)),
    R(82.6, 92, 14.8, 4.6, '#C9D1D3', 1.2),
    repeat(4, (i) => lit((f) => R(84.2 + i * 3.1, 93.2, 2, 2, f), '#7F97A8', 1)),
    R(87.4, 96.6, 5.2, 9, '#E5E6E1'),
    R(88.4, 105.6, 3.2, 14, '#C8553D'),
    R(88.4, 109, 3.2, 3.4, '#F3EADB'),
    R(88.4, 115, 3.2, 3.4, '#F3EADB'),
    S(
      [
        [90, 119],
        [90, 132],
      ],
      '#8C9BA7',
      1,
    ),
    lit((f) => C(90, 132, 1, f), '#C8553D', 1),
  ]);

/** A throne hall: red pillars, painted beams, two dark tiled roofs. */
const throneHall = () => {
  const tile = '#5B6468';
  const roof = (x, w, y, h) =>
    G([
      D(
        `M${x} ${y + 3.4}Q${x + w * 0.12} ${y} ${x + w * 0.26} ${y - 0.4}H${x + w * 0.74}Q${x + w * 0.88} ${y} ${x + w} ${y + 3.4}Q${x + w * 0.88} ${y + h * 0.42} ${x + w * 0.8} ${y + h}H${x + w * 0.2}Q${x + w * 0.12} ${y + h * 0.42} ${x} ${y + 3.4}Z`,
        tile,
      ),
      ...Array.from({ length: Math.round(w / 4.4) }, (_, i) => {
        const share = (i + 0.5) / Math.round(w / 4.4);
        const from = x + w * (0.05 + share * 0.9);
        return fade(
          0.35,
          S(
            [
              [from, y + 1 + Math.abs(share - 0.5) * 3],
              [x + w * (0.2 + share * 0.6), y + h - 0.6],
            ],
            '#3C4448',
            0.6,
          ),
        );
      }),
      S(
        `M${x + 0.6} ${y + 3}Q${x + w * 0.12} ${y - 0.4} ${x + w * 0.26} ${y - 0.8}H${x + w * 0.74}Q${x + w * 0.88} ${y - 0.4} ${x + w - 0.6} ${y + 3}`,
        '#4F7A63',
        1.2,
      ),
      R(x + w * 0.19, y + h - 0.6, w * 0.62, 1.8, '#E5E0D4', 0.7),
    ]);
  const bays = (x, w, y, h, count) =>
    G([
      R(x, y, w, h, '#6B4138'),
      ...Array.from({ length: count }, (_, i) => {
        const cell = w / count;
        return lit((f) => R(x + i * cell + 1.6, y + 0.6, cell - 1.8, h * 0.6, f), '#4F7A63', 0.9);
      }),
      ...Array.from({ length: count + 1 }, (_, i) =>
        R(x + (i * w) / count - 1, y, 2, h, '#B4513F'),
      ),
      R(x - 1, y + h * 0.66, w + 2, h * 0.18, '#4F7A63'),
      ...Array.from({ length: count * 2 }, (_, i) =>
        R(x + 0.8 + (i * w) / (count * 2), y + h * 0.7, 2, h * 0.1, i % 2 ? '#E2B15B' : '#C8553D'),
      ),
    ]);
  return G([
    R(4, 0, 120, 4, '#CFC8BA'),
    R(10, 4, 108, 4, '#DED8CB'),
    courses(4, 0, 120, 8, 2, '#A9A294', 0.4, 0.5),
    R(56, 0, 16, 8, '#C2BBAC'),
    bays(20, 88, 8, 18, 5),
    roof(2, 124, 25, 13),
    bays(32, 64, 37.6, 9, 5),
    roof(17, 94, 46, 17),
    ...[37, 91].map((x) =>
      S(`M${x} 64Q${x + (x < 64 ? -1.6 : 1.6)} 66 ${x + (x < 64 ? 0.6 : -0.6)} 68`, '#E5E0D4', 1.4),
    ),
  ]);
};

/** Bangpae-yeon, the shield kite, with the round hole that lets it fly in strong wind. */
const shieldKite = () =>
  G([
    S('M13 12Q9 4 15 -2', '#8A6A52', 0.5),
    `<path d="M1 12H25V42H1ZM13 22A4.6 4.6 0 1 0 13 31.2A4.6 4.6 0 1 0 13 22Z" fill="#F7F1E4" fill-rule="evenodd"/>`,
    R(1, 36, 24, 6, '#5B7F95'),
    R(1, 12, 12, 6, '#C8553D'),
    R(13, 12, 12, 6, '#E2B15B'),
    `<circle cx="13" cy="26.6" r="4.6" fill="none" stroke="#4A4650" stroke-width="0.9"/>`,
  ]);

// --- Beijing ------------------------------------------------------------

/** The Great Wall along a ridge, a watchtower on every rise. */
const greatWall = () => {
  const stone = '#CDBFA6';
  const line = [
    [0, 18],
    [30, 32],
    [62, 44],
    [92, 38],
    [126, 60],
    [160, 74],
    [192, 62],
    [226, 80],
    [262, 70],
  ];
  const at_ = (x) => {
    for (let i = 1; i < line.length; i += 1) {
      const [x1, y1] = line[i - 1];
      const [x2, y2] = line[i];
      if (x <= x2) {
        const t = (x - x1) / (x2 - x1);
        const s = t * t * (3 - 2 * t);
        return y1 + (y2 - y1) * s;
      }
    }
    return line.at(-1)[1];
  };
  const points = Array.from({ length: 67 }, (_, i) => [i * 4, at_(i * 4)]);
  const tower = (x) =>
    G([
      R(x - 6, at_(x) - 4, 12, 16, stone),
      repeat(4, (i) => R(x - 6.4 + i * 3.5, at_(x) + 12, 2.2, 2.2, stone)),
      lit((f) => arch(x - 3.8, at_(x) + 2, 2.8, 5, f), '#7E6F5C', 1),
      lit((f) => arch(x + 1, at_(x) + 2, 2.8, 5, f), '#7E6F5C', 1),
      shadeRight(x - 6, at_(x) - 4, 12, 16, 0.24, 0.12),
    ]);
  return G([
    ridge(
      line.map(([x, y]) => [x, y + 1]),
      '#A9BC94',
    ),
    G([
      S(
        points.map(([x, y]) => [x, y + 2.4]),
        stone,
        6.4,
        'butt',
      ),
      ...points.filter((_, i) => i % 1 === 0).map(([x, y]) => R(x - 1, y + 5, 2, 2, stone)),
      fade(
        0.4,
        S(
          points.map(([x, y]) => [x, y + 0.4]),
          '#9E8F76',
          0.7,
          'butt',
        ),
      ),
    ]),
    ridge(
      [
        [0, 8],
        [40, 20],
        [84, 26],
        [130, 30],
        [176, 46],
        [220, 48],
        [262, 44],
      ],
      '#94AD82',
    ),
    tower(62),
    tower(160),
    tower(226),
    ridge(
      [
        [0, 0],
        [50, 10],
        [100, 16],
        [160, 22],
        [210, 30],
        [262, 28],
      ],
      '#7F9C6E',
    ),
  ]);
};

/** The Hall of Prayer for Good Harvests at the Temple of Heaven. */
const templeOfHeaven = () => {
  const blue = '#41648F';
  const cx = 55;
  const roof = (y, w, top, h) =>
    G([
      D(
        `M${cx - w / 2} ${y + 2.4}Q${cx} ${y - 2.6} ${cx + w / 2} ${y + 2.4}Q${cx + w * 0.38} ${y + h * 0.56} ${cx + top / 2} ${y + h}H${cx - top / 2}Q${cx - w * 0.38} ${y + h * 0.56} ${cx - w / 2} ${y + 2.4}Z`,
        blue,
      ),
      ...Array.from({ length: 11 }, (_, i) => {
        const share = (i + 0.5) / 11 - 0.5;
        return fade(
          0.4,
          S(
            [
              [cx + share * w * 0.96, y + 1.6 - (0.25 - share * share) * 7],
              [cx + share * top, y + h - 0.6],
            ],
            '#2C4668',
            0.6,
          ),
        );
      }),
      S(`M${cx - w / 2} ${y + 2}Q${cx} ${y - 3.2} ${cx + w / 2} ${y + 2}`, '#E2B15B', 1.1),
    ]);
  const drum = (y, w, h, count) =>
    G([
      R(cx - w / 2, y, w, h, '#A8473A'),
      ...Array.from({ length: count }, (_, i) => {
        const cell = w / count;
        return lit(
          (f) => R(cx - w / 2 + i * cell + cell * 0.24, y + h * 0.12, cell * 0.52, h * 0.5, f),
          '#7C332B',
          0.95,
        );
      }),
      R(cx - w / 2, y + h * 0.7, w, h * 0.3, '#4F7A63'),
      ...Array.from({ length: count * 2 }, (_, i) =>
        R(
          cx - w / 2 + (i + 0.3) * (w / (count * 2)),
          y + h * 0.76,
          w / (count * 5),
          h * 0.16,
          '#E2B15B',
        ),
      ),
      shadeRight(cx - w / 2, y, w, h, 0.22, 0.14),
    ]);
  return G([
    ...[
      [0, 110, 0],
      [8, 94, 5],
      [16, 78, 10],
    ].map(([x, w, y]) =>
      G([
        R(x, y, w, 5, '#EDE7DB'),
        R(x - 0.8, y + 4, w + 1.6, 1.2, '#FBF7EE'),
        ...Array.from({ length: Math.round(w / 5) }, (_, i) =>
          R(x + 1.6 + i * 5, y + 5, 1, 2, '#FBF7EE'),
        ),
        courses(x, y, w, 4, 2, '#C2B9A8', 0.4, 0.5),
      ]),
    ),
    P(
      [
        [47, 0],
        [50, 15],
        [60, 15],
        [63, 0],
      ],
      '#D9D1C2',
    ),
    drum(15, 52, 21, 9),
    roof(36, 76, 44, 10),
    drum(45, 40, 9, 7),
    roof(54, 60, 30, 10),
    drum(63, 27, 8, 5),
    roof(71, 44, 5, 18),
    C(cx, 91, 3.1, '#E2B15B'),
    R(cx - 1.4, 93, 2.8, 4, '#E2B15B', 1.2),
  ]);
};

/** Shayan, the Beijing swallow kite. */
const swallowKite = () => {
  const navy = '#3C5878';
  const red = '#C8553D';
  return G([
    S('M23 8Q20 2 25 -3', '#8A6A52', 0.5),
    D('M23 27Q10 38 0 33Q3 23 14 21Q19 20 23 22Z', navy),
    D('M23 27Q36 38 46 33Q43 23 32 21Q27 20 23 22Z', navy),
    D('M20 26Q11 33.4 4.4 31.4Q7 25 14 23.6Q18 23 20 24Z', '#E2B15B'),
    D('M26 26Q35 33.4 41.6 31.4Q39 25 32 23.6Q28 23 26 24Z', '#E2B15B'),
    C(10.4, 28.4, 1.8, red),
    C(35.6, 28.4, 1.8, red),
    D(
      'M23 40Q17 38 18 28Q19 18 22 14L10 2Q20 5 23 11Q26 5 36 2L24 14Q27 18 28 28Q29 38 23 40Z',
      navy,
    ),
    E(23, 26, 2.8, 7, '#F7F1E4'),
    C(23, 29, 1.6, red),
    C(23, 24.4, 1.2, red),
    C(20.8, 35.6, 1.5, '#F7F1E4'),
    C(25.2, 35.6, 1.5, '#F7F1E4'),
    C(20.8, 35.6, 0.7, '#2F2F3A'),
    C(25.2, 35.6, 0.7, '#2F2F3A'),
  ]);
};

// --- Taipei -------------------------------------------------------------

/** Taipei 101: eight flared sections, like a stalk of bamboo. */
const taipei101 = () => {
  const glass = '#8FB3AC';
  const cx = 24;
  return G([
    P(
      [
        [4, 0],
        [10, 34],
        [38, 34],
        [44, 0],
      ],
      glass,
    ),
    windows(9, 1, 30, 32, 8, 8, { day: '#6D948F', on: 0.65, wh: 2 }),
    fade(
      0.14,
      P(
        [
          [34, 0],
          [31, 34],
          [38, 34],
          [44, 0],
        ],
        '#1A2238',
      ),
    ),
    ...Array.from({ length: 8 }, (_, i) => {
      const y = 34 + i * 11.4;
      const w = 23 - i * 0.7;
      return G([
        P(
          [
            [cx - w / 2 + 2.6, y],
            [cx - w / 2 - 0.6, y + 10.6],
            [cx + w / 2 + 0.6, y + 10.6],
            [cx + w / 2 - 2.6, y],
          ],
          glass,
        ),
        fade(
          0.4,
          P(
            [
              [cx - w / 2 + 3.6, y],
              [cx - w / 2 + 1.4, y + 10.6],
              [cx - w / 2 + 5, y + 10.6],
              [cx - w / 2 + 6, y],
            ],
            '#C9DDD8',
          ),
        ),
        fade(
          0.16,
          P(
            [
              [cx + w * 0.2, y],
              [cx + w * 0.24, y + 10.6],
              [cx + w / 2 + 0.6, y + 10.6],
              [cx + w / 2 - 2.6, y],
            ],
            '#1A2238',
          ),
        ),
        windows(cx - w / 2 + 2.6, y + 0.8, w - 5.2, 8.6, 6, 3, {
          day: '#6D948F',
          on: 0.7,
          wh: 1.5,
        }),
        R(cx - w / 2 - 1.2, y + 10.2, w + 2.4, 1.4, '#D9E5E1'),
        C(cx, y + 10.6, 1.1, '#E2B15B'),
      ]);
    }),
    P(
      [
        [cx - 6, 125.2],
        [cx - 4, 133],
        [cx + 4, 133],
        [cx + 6, 125.2],
      ],
      glass,
    ),
    R(cx - 5, 132.4, 10, 1.3, '#D9E5E1'),
    R(cx - 2.6, 133.6, 5.2, 8, glass),
    R(cx - 3.2, 141, 6.4, 1.1, '#D9E5E1'),
    S(
      [
        [cx, 142],
        [cx, 156],
      ],
      '#A9BDB8',
      1.6,
    ),
    lit((f) => C(cx, 156, 1.1, f), '#C8553D', 1),
  ]);
};

/** A hill-town teahouse hung with red lanterns. */
const teahouse = () => {
  const wood = '#7A5445';
  const lantern = (x, y) =>
    G([
      S(
        [
          [x, y + 3],
          [x, y + 5],
        ],
        '#4A3B38',
        0.5,
      ),
      lit((f) => E(x, y, 2.3, 2.9, f), '#C8424F', 1),
      E(x, y, 2.3, 2.9, '#C8424F').replace('<ellipse', '<ellipse opacity="0.62"'),
      R(x - 1, y + 2.4, 2, 0.8, '#E2B15B'),
      S(
        [
          [x, y - 3],
          [x, y - 5],
        ],
        '#E2B15B',
        0.6,
      ),
    ]);
  const floor = (x, w, y) =>
    G([
      R(x, y, w, 13, wood),
      windows(x + 1, y + 2, w - 2, 9, Math.round(w / 7), 1, {
        day: '#D9BE93',
        ww: 5,
        wh: 7,
        on: 0.95,
      }),
      ...Array.from({ length: Math.round(w / 7) + 1 }, (_, i) =>
        R(x + i * (w / Math.round(w / 7)) - 0.6, y, 1.2, 13, '#5C3E33'),
      ),
      P(
        [
          [x - 4, y + 12.6],
          [x + 1, y + 18],
          [x + w - 1, y + 18],
          [x + w + 4, y + 12.6],
        ],
        '#5E7B6E',
      ),
      courses(x, y + 13, w, 5, 1.6, '#43594F', 0.5, 0.6),
    ]);
  return G([
    R(0, 0, 60, 7, '#A9A294'),
    courses(0, 0, 60, 7, 2.3, '#857E70', 0.5, 0.6),
    floor(6, 49, 6),
    floor(12, 35, 23),
    ...[8, 20, 32, 44, 54].map((x) => lantern(x, 13)),
    ...[15, 29.4, 44].map((x) => lantern(x, 30)),
  ]);
};

/** Tiandeng, the sky lanterns of Pingxi: `[x, y, size, colour]` each. */
const skyLanterns = (list) =>
  G(
    list.map(([x, y, s, fill]) =>
      G([
        D(
          `M${x - s * 0.34} ${y}L${x - s * 0.56} ${y + s * 0.9}Q${x - s * 0.5} ${y + s * 1.42} ${x} ${y + s * 1.46}Q${x + s * 0.5} ${y + s * 1.42} ${x + s * 0.56} ${y + s * 0.9}L${x + s * 0.34} ${y}Z`,
          fill,
        ),
        nightOnly(
          fade(
            0.72,
            D(
              `M${x - s * 0.34} ${y}L${x - s * 0.5} ${y + s * 0.8}Q${x - s * 0.3} ${y + s * 1.2} ${x} ${y + s * 1.2}Q${x + s * 0.3} ${y + s * 1.2} ${x + s * 0.5} ${y + s * 0.8}L${x + s * 0.34} ${y}Z`,
              'LIT',
            ),
          ),
        ),
        fade(
          0.3,
          S(
            [
              [x - s * 0.12, y + 0.4],
              [x - s * 0.2, y + s * 1.34],
            ],
            '#7A2F2B',
            0.5,
          ),
        ),
        fade(
          0.3,
          S(
            [
              [x + s * 0.12, y + 0.4],
              [x + s * 0.2, y + s * 1.34],
            ],
            '#7A2F2B',
            0.5,
          ),
        ),
        E(x, y + 0.2, s * 0.35, s * 0.08, '#8A5E3F'),
        lit((f) => C(x, y + s * 0.16, s * 0.13, f), '#F6D37A', 1),
      ]),
    ),
  );

/** The little red engine of the Alishan forest railway and its car. */
const forestTrain = () =>
  G([
    R(0, 3.4, 34, 13, '#F1E8DA', 1.2),
    R(0, 3.4, 34, 5, '#C8424F'),
    R(-0.8, 15.6, 35.6, 2, '#A9353F', 0.9),
    repeat(5, (i) => lit((f) => R(2.4 + i * 6.3, 9.6, 4.4, 4.8, f, 0.5), '#5F7482', 0.95)),
    R(35.6, 3.4, 27, 9.4, '#C8424F', 1.2),
    R(35.6, 3.4, 12, 14.6, '#C8424F', 1.2),
    R(35, 17, 13.4, 1.8, '#A9353F', 0.8),
    lit((f) => R(38.4, 11, 6.4, 4.4, f, 0.5), '#5F7482', 1),
    R(35.6, 6.4, 27, 1.6, '#F1E8DA'),
    R(52, 12.6, 4, 3, '#4A4650'),
    ...[6, 13, 22, 29, 40, 48, 57].map((x) => C(x, 2.4, 2.4, '#3B3A45')),
    lit((f) => C(62, 10, 1.3, f), '#F6E7B8', 1),
    nightOnly(
      fade(
        0.3,
        P(
          [
            [62.8, 9.4],
            [80, 5],
            [80, 15],
            [62.8, 10.6],
          ],
          'LIT',
        ),
      ),
    ),
  ]);

// --- Hong Kong ----------------------------------------------------------

export const tower = (
  x,
  w,
  h,
  fill,
  { pane = darker(fill, 0.26), on = 0.6, cols = Math.round(w / 3.6), cap = true } = {},
) =>
  G([
    R(x, 0, w, h, fill),
    windows(x + 0.8, 1, w - 1.6, h - 3, Math.max(2, cols), Math.round(h / 4.6), {
      day: pane,
      on,
      wh: 2,
    }),
    cap ? R(x - 0.4, h - 1.4, w + 0.8, 1.6, paler(fill, 0.3)) : '',
    shadeRight(x, 0, w, h, 0.26, 0.12),
  ]);

/** Bank of China Tower: four triangular shafts of different heights. */
const bankOfChina = (x) => {
  const glass = '#93B0C2';
  const line = '#EAF0F0';
  const w = 26;
  const q = 28;
  return G([
    R(x, 0, w, q * 2, glass),
    P(
      [
        [x, q * 2],
        [x, q * 3],
        [x + w / 2, q * 2.5],
        [x + w, q * 3],
        [x + w, q * 2],
      ],
      glass,
    ),
    P(
      [
        [x + w / 2, q * 2.4],
        [x + w / 2, q * 4.3],
        [x + w, q * 3.8],
        [x + w, q * 2.4],
      ],
      glass,
    ),
    fade(
      0.18,
      P(
        [
          [x + w / 2, 0],
          [x + w / 2, q * 4.3],
          [x + w, q * 3.8],
          [x + w, 0],
        ],
        '#1F3350',
      ),
    ),
    windows(x + 1, 2, w - 2, q * 2 - 3, 7, 11, { day: '#7D9CB0', on: 0.45, wh: 1.6 }),
    windows(x + w / 2 + 1, q * 2 + 2, w / 2 - 2, q * 1.6, 3, 9, {
      day: '#6F8FA5',
      on: 0.45,
      wh: 1.6,
    }),
    // Its braces, a diamond over every quarter.
    ...[0, 1, 2].map((i) =>
      G([
        S(
          [
            [x, q * i],
            [x + w, q * (i + 1)],
          ],
          line,
          1,
        ),
        S(
          [
            [x + w, q * i],
            [x, q * (i + 1)],
          ],
          line,
          1,
        ),
      ]),
    ),
    S(
      [
        [x + w / 2, q * 3.5],
        [x + w, q * 3],
      ],
      line,
      1,
    ),
    S(
      [
        [x + w / 2, q * 3.5],
        [x + w, q * 3.8],
      ],
      line,
      0.9,
    ),
    S(
      [
        [x, 0],
        [x, q * 3],
      ],
      line,
      1,
    ),
    S(
      [
        [x + w, 0],
        [x + w, q * 3.8],
      ],
      line,
      1,
    ),
    S(
      [
        [x + w / 2, q * 2.5],
        [x + w / 2, q * 4.3],
        [x + w, q * 3.8],
      ],
      line,
      1,
    ),
    S(
      [
        [x + w * 0.66, q * 4.1],
        [x + w * 0.66, q * 5],
      ],
      '#C9D1D6',
      1,
    ),
    S(
      [
        [x + w * 0.84, q * 3.95],
        [x + w * 0.84, q * 4.85],
      ],
      '#C9D1D6',
      1,
    ),
    lit((f) => C(x + w * 0.66, q * 5, 0.9, f), '#C9D1D6', 1),
  ]);
};

/** Two IFC, narrowing to a crown of claws. */
const ifc = (x) => {
  const skin = '#C6CED0';
  return G([
    P(
      [
        [x, 0],
        [x, 96],
        [x + 2, 96],
        [x + 2, 118],
        [x + 4, 132],
        [x + 18, 132],
        [x + 20, 118],
        [x + 20, 96],
        [x + 22, 96],
        [x + 22, 0],
      ],
      skin,
    ),
    windows(x + 1, 1, 20, 94, 6, 22, { day: '#97A7AE', on: 0.6, wh: 2 }),
    windows(x + 3.4, 98, 15.2, 30, 4, 7, { day: '#97A7AE', on: 0.6, wh: 2 }),
    ...[4.6, 7.4, 10.2, 13, 15.8].map((dx, i) =>
      P(
        [
          [x + dx, 131],
          [x + dx + 0.4 + (2 - i) * 0.3, 138 - Math.abs(i - 2)],
          [x + dx + 2, 131],
        ],
        '#E5E9E8',
      ),
    ),
    shadeRight(x, 0, 22, 96, 0.24, 0.12),
  ]);
};

/** The Star Ferry, green below and white above, the same at both ends. */
export const starFerry = () =>
  G([
    R(10, 13, 56, 5, '#F3EDE0', 0.8),
    R(15, 18, 46, 4.6, '#F3EDE0', 0.8),
    R(9, 17.6, 58, 1.2, '#4F7A63'),
    R(14, 22.4, 48, 1.2, '#4F7A63'),
    repeat(11, (i) => lit((f) => R(12 + i * 4.8, 13.9, 3.2, 2.8, f), '#6F8796', 0.95)),
    repeat(9, (i) => lit((f) => R(16.6 + i * 4.8, 19, 3.2, 2.6, f), '#6F8796', 0.95)),
    R(35, 23.4, 6, 6, '#F3EDE0', 0.6),
    R(35, 27.4, 6, 2.4, '#3B3A45', 0.6),
    R(20, 23.4, 7, 3.4, '#F3EDE0', 0.6),
    R(49, 23.4, 7, 3.4, '#F3EDE0', 0.6),
    D('M0 13L5 0H71L76 13Z', '#4F7A63'),
    R(1.4, 9.6, 73.2, 1.2, '#F3EDE0'),
  ]);

// --- Macau --------------------------------------------------------------

/** The stone front of St Paul's, all that the fire of 1835 left standing. */
const stPauls = () => {
  const stone = '#D6C6A9';
  const cx = 44;
  const column = (x, y, h) =>
    G([
      R(x - 1.1, y, 2.2, h, paler(stone, 0.3)),
      R(x - 1.8, y + h - 1, 3.6, 1.2, paler(stone, 0.42)),
      R(x - 1.8, y, 3.6, 1, paler(stone, 0.42)),
    ]);
  const tier = (y, h, w, xs) =>
    G([
      R(cx - w / 2, y, w, h, stone),
      courses(cx - w / 2, y, w, h, 3, '#B5A486', 0.4, 0.5),
      ...xs.map((dx) => column(cx + dx, y, h - 1.4)),
      R(cx - w / 2 - 1.4, y + h - 1.6, w + 2.8, 2, paler(stone, 0.34)),
    ]);
  return G([
    ...[0, 1, 2, 3, 4].map((i) =>
      R(i * 2.6, i * 2.6, 88 - i * 5.2, 2.6, i % 2 ? '#C9BDA6' : '#D9CEB8'),
    ),
    tier(13, 24, 66, [-31, -23, -12, 12, 23, 31]),
    lit((f) => R(cx - 6, 13, 12, 17, f), '#8F7F68', 1),
    ...[-17.6, 17.6].map((dx) => lit((f) => R(cx + dx - 3.6, 13, 7.2, 13, f), '#8F7F68', 1)),
    tier(37, 21, 66, [-31, -23, -12, -5, 5, 12, 23, 31]),
    lit((f) => arch(cx - 3.4, 39, 6.8, 13, f), '#8F7F68', 1),
    ...[-17.6, 17.6].map((dx) => lit((f) => arch(cx + dx - 3, 39, 6, 11, f), '#8F7F68', 1)),
    ...[-27, 27].map((dx) => arch(cx + dx - 1.6, 40, 3.2, 8, '#A3917A')),
    P(
      [
        [cx - 34, 58],
        [cx - 31, 70],
        [cx - 27, 60],
      ],
      stone,
    ),
    P(
      [
        [cx + 34, 58],
        [cx + 31, 70],
        [cx + 27, 60],
      ],
      stone,
    ),
    D(`M${cx - 26} 58Q${cx - 20} 60 ${cx - 19} 74H${cx + 19}Q${cx + 20} 60 ${cx + 26} 58Z`, stone),
    tier(58, 16, 40, [-18, -9, 9, 18]),
    lit((f) => arch(cx - 3, 60, 6, 10.4, f), '#8F7F68', 1),
    ...[-13.4, 13.4].map((dx) => arch(cx + dx - 1.8, 60, 3.6, 8, '#A3917A')),
    tier(74, 13, 28, [-12.4, -5.6, 5.6, 12.4]),
    arch(cx - 2.8, 75.6, 5.6, 8.6, '#8F7F68'),
    P(
      [
        [cx - 16, 87],
        [cx, 101],
        [cx + 16, 87],
      ],
      paler(stone, 0.16),
    ),
    P(
      [
        [cx - 11, 88.4],
        [cx, 98],
        [cx + 11, 88.4],
      ],
      stone,
    ),
    C(cx, 91.6, 1.8, '#A3917A'),
    S(
      [
        [cx, 100],
        [cx, 108],
      ],
      '#9A8A70',
      1.1,
    ),
    S(
      [
        [cx - 2.4, 105.2],
        [cx + 2.4, 105.2],
      ],
      '#9A8A70',
      1.1,
    ),
    fade(0.09, R(cx + 20, 13, 13, 45, '#1A2238')),
  ]);
};

/** Macau Tower. */
const macauTower = () =>
  G([
    P(
      [
        [14, 0],
        [18.6, 86],
        [21.4, 86],
        [26, 0],
      ],
      '#D3D6D2',
    ),
    fade(
      0.14,
      P(
        [
          [20, 0],
          [20, 86],
          [21.4, 86],
          [26, 0],
        ],
        '#1A2238',
      ),
    ),
    D('M10 92L15.4 84H24.6L30 92Z', '#A9B5BA'),
    R(9, 92, 22, 5.4, '#E5E6E1', 1.6),
    repeat(6, (i) => lit((f) => R(10.8 + i * 3.2, 93.4, 2.1, 2.5, f), '#7F97A8', 1)),
    P(
      [
        [12, 97.4],
        [15, 102],
        [25, 102],
        [28, 97.4],
      ],
      '#C9CFCB',
    ),
    R(17.6, 102, 4.8, 8, '#D3D6D2'),
    S(
      [
        [20, 110],
        [20, 126],
      ],
      '#A9B5BA',
      1.2,
    ),
    lit((f) => C(20, 126, 1, f), '#C8553D', 1),
  ]);

/** Pastel town houses with white trim and round-topped shutters. */
export const pastelRow = (specs) => {
  let x = 0;
  return G(
    specs.map(([wall, w, h, cols]) => {
      const left = x;
      x += w;
      const floors = 2;
      return G([
        R(left, 0, w, h, wall),
        R(left - 0.4, h - 1.6, w + 0.8, 2.4, '#FBF6EA'),
        P(
          [
            [left + w * 0.2, h + 0.8],
            [left + w / 2, h + 6.4],
            [left + w * 0.8, h + 0.8],
          ],
          wall,
        ),
        S(
          [
            [left + w * 0.2, h + 0.8],
            [left + w / 2, h + 6.4],
            [left + w * 0.8, h + 0.8],
          ],
          '#FBF6EA',
          1,
        ),
        ...Array.from({ length: floors }, (_, f) =>
          repeat(cols, (i) => {
            const cell = w / cols;
            const ax = left + i * cell + cell * 0.2;
            const y = 2 + f * (h / floors);
            return (
              arch(ax - 0.6, y, cell * 0.6 + 1.2, h * 0.36, '#FBF6EA') +
              lit(
                (c) => arch(ax, y, cell * 0.6, h * 0.33, c),
                f ? '#5E7F72' : darker(wall, 0.4),
                0.8,
              )
            );
          }),
        ),
        R(left, h / 2 - 0.6, w, 1.2, '#FBF6EA'),
        shadeRight(left, 0, w, h, 0.12, 0.1),
      ]);
    }),
  );
};

export default [
  {
    id: 'fuji',
    sky: ['#FBDCE0', '#FDF4F0'],
    ground: '#A8B58C',
    petal: ['sakura', '#EFB0BE'],
    pieces: [
      { kind: 'back', x: 98, w: 254, h: 112, draw: fuji },
      { kind: 'hero', x: 278, w: 50, h: 104, draw: pagoda },
      {
        kind: 'front',
        x: 208,
        w: 156,
        h: 54,
        draw: () =>
          G([
            blossom(26, 42),
            blossom(122, 52),
            blossom(148, 38),
            bush(60, 48, 16, '#7E9A63'),
            bush(92, 34, 12, '#8FA45F'),
          ]),
      },
      {
        kind: 'ride',
        x: 62,
        w: 122,
        h: 15,
        draw: () => train(122, 15, '#F7F4EE', { band: '#3F6FA8', cars: 3, nose: 22 }),
      },
    ],
  },
  {
    id: 'seoul',
    sky: ['#D8E6EE', '#FBF4E8'],
    ground: '#A9A79A',
    petal: ['ginkgo', '#E5B23F'],
    pieces: [
      { kind: 'back', x: 128, w: 214, h: 134, draw: namsan },
      { kind: 'hero', x: 232, w: 128, h: 68, draw: throneHall },
      {
        kind: 'front',
        x: 164,
        w: 80,
        h: 50,
        draw: () =>
          G([
            tree(16, 42, '#E0AE43', { w: 28 }),
            pine(40, 48, '#5E7F63', { w: 24 }),
            tree(62, 36, '#D08A4E', { w: 25 }),
            bush(40, 60, 9, '#7E9A63'),
          ]),
      },
      {
        kind: 'ride',
        x: 82,
        w: 62,
        h: 19,
        draw: () => bus(62, 19, '#4F86B4', { trim: '#F3EADB' }),
      },
      { kind: 'fly', x: 152, y: 84, w: 27, h: 44, draw: shieldKite },
    ],
  },
  {
    id: 'beijing',
    sky: ['#FBE0CE', '#FEF6EA'],
    ground: '#B9AD98',
    petal: ['petal', '#E493A6'],
    pieces: [
      { kind: 'back', x: 102, w: 262, h: 98, draw: greatWall },
      { kind: 'hero', x: 200, w: 110, h: 98, draw: templeOfHeaven },
      {
        kind: 'front',
        x: 172,
        w: 190,
        h: 52,
        draw: () =>
          G([
            pine(12, 44, '#5E7F63', { w: 22 }),
            blossom(154, 48, ['#E08DA0', '#F0B9C4', '#CE7088']),
            pine(180, 40, '#5E7F63', { w: 22 }),
            bush(150, 50, 9, '#7E9A63'),
          ]),
      },
      {
        kind: 'ride',
        x: 58,
        w: 118,
        h: 15,
        draw: () => train(118, 15, '#E9EAE6', { band: '#C8424F', cars: 3, nose: 24 }),
      },
      { kind: 'fly', x: 146, y: 88, w: 46, h: 44, draw: swallowKite },
    ],
  },
  {
    id: 'taipei',
    sky: ['#F6DDE2', '#FDF5EC'],
    ground: '#9DAF86',
    petal: ['flower', '#FBF7EC'],
    pieces: [
      {
        kind: 'back',
        x: 104,
        w: 260,
        h: 74,
        draw: () =>
          G([
            ridge(
              [
                [0, 0],
                [40, 26],
                [80, 46],
                [116, 34],
                [156, 58],
                [196, 50],
                [230, 70],
                [260, 58],
              ],
              '#AFC2A6',
            ),
            ridge(
              [
                [10, 0],
                [56, 18],
                [104, 24],
                [150, 38],
                [200, 30],
                [260, 44],
              ],
              '#8FAB84',
            ),
            ...[40, 86, 132, 186].map((x, i) =>
              fade(
                0.4,
                S(
                  `M${x} ${10 + i * 2}Q${x + 20} ${16 + i * 2} ${x + 42} ${12 + i * 2}`,
                  '#6F8F66',
                  1.2,
                ),
              ),
            ),
          ]),
      },
      { kind: 'hero', x: 214, w: 48, h: 158, draw: taipei101 },
      { kind: 'side', x: 288, w: 62, h: 44, draw: teahouse },
      {
        kind: 'front',
        x: 174,
        w: 190,
        h: 40,
        draw: () =>
          G([
            blossom(18, 34, ['#EFE9DA', '#FBF8EF', '#DDE3C8'], { trunk: '#7A5B45' }),
            bush(44, 30, 10, '#7E9A63', '#FBF8EF'),
            blossom(96, 38, ['#EFE9DA', '#FBF8EF', '#DDE3C8'], { trunk: '#7A5B45' }),
            bush(184, 22, 12, '#6F9058', '#FBF8EF', 3),
          ]),
      },
      { kind: 'ride', x: 84, w: 64, h: 19, draw: forestTrain },
      {
        kind: 'fly',
        x: 146,
        y: 78,
        w: 50,
        h: 50,
        draw: () =>
          skyLanterns([
            [12, 18, 13, '#D8574A'],
            [34, 4, 9, '#E8934F'],
            [38, 32, 8, '#E07C8A'],
          ]),
      },
    ],
  },
  {
    id: 'hong-kong',
    sky: ['#F8DAD0', '#FDF3E8'],
    ground: '#7FA6AC',
    petal: ['petal', '#C985B5'],
    pieces: [
      {
        kind: 'back',
        x: 100,
        w: 264,
        h: 96,
        draw: () =>
          G([
            ridge(
              [
                [0, 0],
                [40, 22],
                [88, 50],
                [128, 68],
                [164, 92],
                [198, 78],
                [230, 84],
                [264, 62],
              ],
              '#A9BFA0',
            ),
            ...[
              [20, 14, 40],
              [38, 12, 54],
              [54, 13, 46],
              [188, 14, 72],
              [204, 12, 60],
              [222, 14, 78],
              [240, 14, 64],
            ].map(([x, w, h], i) =>
              tower(x, w, h, ['#D9D3C6', '#CFD6D6', '#E0D0C2'][i % 3], { cap: false, on: 0.5 }),
            ),
          ]),
      },
      {
        kind: 'hero',
        x: 196,
        w: 104,
        h: 142,
        draw: () =>
          G([
            tower(24, 15, 82, '#D8C8B4'),
            ifc(0),
            tower(76, 15, 92, '#C3CEC9'),
            bankOfChina(46),
            tower(90, 14, 68, '#DDBBA6'),
          ]),
      },
      { kind: 'side', x: 284, w: 80, h: 32, draw: starFerry },
      {
        kind: 'ride',
        x: 82,
        w: 78,
        h: 66,
        draw: () => junk(78, 66, { sail: '#C24A46', keel: '#6B4537' }),
      },
      {
        kind: 'fly',
        x: 152,
        y: 92,
        w: 40,
        h: 24,
        draw: () =>
          birds([
            [10, 14, 7],
            [28, 18, 5],
            [30, 6, 5],
          ]),
      },
    ],
  },
  {
    id: 'macau',
    sky: ['#FAE4C6', '#FEF7E8'],
    ground: '#C2B8A4',
    petal: ['petal', '#F0B9C4'],
    pieces: [
      { kind: 'back', x: 150, w: 40, h: 128, draw: macauTower },
      { kind: 'hero', x: 204, w: 88, h: 110, draw: stPauls },
      {
        kind: 'side',
        x: 290,
        w: 72,
        h: 44,
        draw: () =>
          pastelRow([
            ['#EBC467', 26, 34, 3],
            ['#E39C94', 22, 38, 2],
            ['#93BBA4', 26, 33, 3],
          ]),
      },
      {
        kind: 'front',
        x: 176,
        w: 186,
        h: 40,
        draw: () =>
          G([
            tree(14, 38, '#6F9058', { w: 36, stem: 0.26 }),
            bush(36, 24, 9, '#7E9A63', '#F0B9C4'),
            bush(116, 28, 10, '#7E9A63', '#F0B9C4'),
            tree(180, 26, '#7E9A63'),
          ]),
      },
      {
        kind: 'ride',
        x: 88,
        w: 56,
        h: 19,
        draw: () => bus(56, 19, '#F1E8DA', { trim: '#4F9A94', roof: '#4F9A94' }),
      },
    ],
  },
];
