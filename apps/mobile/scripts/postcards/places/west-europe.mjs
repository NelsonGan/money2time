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
  P,
  paler,
  pillars,
  pointed,
  R,
  rand,
  repeat,
  S,
  shadeRight,
  windows,
} from '../draw.mjs';
import {
  balloon,
  birds,
  bus,
  bush,
  car,
  cypress,
  ferry,
  flowers,
  house,
  hull,
  pine,
  ridge,
  sails,
  train,
  tram,
  tree,
} from '../parts.mjs';
import { cableCar } from './south-west-asia-africa.mjs';
import { wheel } from './south-east-asia.mjs';

// --- London -------------------------------------------------------------

/** The Elizabeth Tower. */
const bigBen = () => {
  const stone = '#D2B27C';
  const gold = '#E2B15B';
  const cx = 17;
  return G([
    R(cx - 10, 0, 20, 98, stone),
    pillars(cx - 10, 4, 20, 92, 2.85, '#A98A58', 0.7, 0.6),
    ...[16, 32, 48, 64, 80].map((y) => R(cx - 10.6, y, 21.2, 1.7, '#E8D3A6')),
    ...[20, 36, 52, 68, 84].map((y) =>
      repeat(3, (i) => lit((f) => pointed(cx - 7.6 + i * 5.6, y, 3, 8.4, f), '#8D7450', 0.75)),
    ),
    fade(0.13, R(cx + 4, 0, 6, 98, '#1A2238')),
    // The clock stage leans out.
    P(
      [
        [cx - 10, 98],
        [cx - 12.6, 101],
        [cx + 12.6, 101],
        [cx + 10, 98],
      ],
      '#E8D3A6',
    ),
    R(cx - 12.6, 101, 25.2, 23, stone),
    R(cx - 12.6, 101, 25.2, 1.4, gold),
    R(cx - 12.6, 122.4, 25.2, 1.6, gold),
    C(cx, 112, 9.6, gold),
    lit((f) => C(cx, 112, 8.4, f), '#FBF5E8', 1),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return S(
        [
          [cx + Math.sin(a) * 6.6, 112 + Math.cos(a) * 6.6],
          [cx + Math.sin(a) * 7.8, 112 + Math.cos(a) * 7.8],
        ],
        '#3F4A5E',
        0.8,
      );
    }),
    S(
      [
        [cx, 112],
        [cx - 0.2, 118],
      ],
      '#3F4A5E',
      1,
    ),
    S(
      [
        [cx, 112],
        [cx + 4.2, 113.6],
      ],
      '#3F4A5E',
      1.2,
    ),
    ...[-12.6, 10.8].map((dx) =>
      G([
        R(cx + dx, 101, 1.8, 27, '#E8D3A6'),
        P(
          [
            [cx + dx - 0.4, 128],
            [cx + dx + 0.9, 133],
            [cx + dx + 2.2, 128],
          ],
          gold,
        ),
      ]),
    ),
    // The belfry and the two-step roof.
    R(cx - 10.6, 124, 21.2, 8, stone),
    repeat(7, (i) => lit((f) => pointed(cx - 9.8 + i * 2.9, 124.6, 2, 6.6, f), '#7A6544', 0.9)),
    P(
      [
        [cx - 11.4, 132],
        [cx - 6, 142],
        [cx + 6, 142],
        [cx + 11.4, 132],
      ],
      '#5E6E7A',
    ),
    R(cx - 6, 142, 12, 4.4, gold),
    repeat(4, (i) => lit((f) => pointed(cx - 5.2 + i * 2.8, 142.4, 1.9, 3.8, f), '#7A6544', 1)),
    P(
      [
        [cx - 6.8, 146.2],
        [cx, 158],
        [cx + 6.8, 146.2],
      ],
      '#5E6E7A',
    ),
    fade(
      0.18,
      P(
        [
          [cx, 158],
          [cx + 6.8, 146.2],
          [cx + 1, 146.2],
        ],
        '#1A2238',
      ),
    ),
    S(
      [
        [cx, 157],
        [cx, 161],
      ],
      gold,
      1,
    ),
  ]);
};

/** The long river front of the Palace of Westminster. */
const westminster = () => {
  const stone = '#DCC190';
  return G([
    R(0, 0, 112, 32, stone),
    pillars(0, 0, 112, 32, 7, '#B0925F', 1.1, 0.7),
    ...[4, 17].map((y) =>
      repeat(16, (i) => lit((f) => pointed(1.6 + i * 7, y, 4, 9, f), '#8D7450', 0.7)),
    ),
    ...[14.4, 28].map((y) => R(0, y, 112, 1.4, '#F0DFB9')),
    repeat(17, (i) =>
      P(
        [
          [i * 7 - 1, 32],
          [i * 7, 39],
          [i * 7 + 1, 32],
        ],
        stone,
      ),
    ),
    P(
      [
        [4, 32],
        [8, 38],
        [108, 38],
        [112, 32],
      ],
      '#6E7C84',
    ),
    // The Victoria Tower at the far end.
    R(84, 0, 24, 66, stone),
    pillars(84, 0, 24, 66, 6, '#B0925F', 0.9, 0.6),
    ...[6, 24, 42].map((y) =>
      repeat(2, (i) => lit((f) => pointed(87.4 + i * 10, y, 6.6, 14, f), '#8D7450', 0.8)),
    ),
    ...[22, 40, 62].map((y) => R(83.4, y, 25.2, 1.6, '#F0DFB9')),
    ...[84, 108].map((x) =>
      P(
        [
          [x - 2.4, 64],
          [x, 80],
          [x + 2.4, 64],
        ],
        '#CDAE78',
      ),
    ),
    shadeRight(84, 0, 24, 66, 0.24, 0.1),
  ]);
};

/** A telephone box. */
const phoneBox = (x) =>
  G([
    R(x, 0, 10, 21, '#C23B3B', 0.8),
    R(x - 0.8, 0, 11.6, 2, '#A9302F'),
    D(`M${x - 0.4} 21Q${x + 5} 25.4 ${x + 10.4} 21Z`, '#C23B3B'),
    lit((f) => R(x + 1.6, 4, 6.8, 13.6, f), '#AFC2C9', 1),
    ...[3.9, 6.1].map((dx) =>
      S(
        [
          [x + dx, 4],
          [x + dx, 17.6],
        ],
        '#C23B3B',
        0.6,
      ),
    ),
    ...[7.4, 10.8, 14.2].map((y) =>
      S(
        [
          [x + 1.6, y],
          [x + 8.4, y],
        ],
        '#C23B3B',
        0.6,
      ),
    ),
    lit((f) => R(x + 1.4, 18.6, 7.2, 1.6, f), '#F6EADB', 1),
  ]);

// --- Paris --------------------------------------------------------------

/** The Eiffel Tower. */
const eiffel = () => {
  const iron = '#A4805F';
  const dark = '#7A5A45';
  const cx = 33;
  // Half its width at each height.
  const profile = [
    [0, 32],
    [8, 26.5],
    [16, 22.4],
    [26, 18.4],
    [36, 14.6],
    [46, 11.6],
    [54, 9.6],
    [66, 7.6],
    [80, 6],
    [96, 4.7],
    [112, 3.7],
    [130, 2.9],
  ];
  const outline = `M${profile.map(([y, half]) => `${cx - half} ${y}`).join('L')}L${[...profile]
    .reverse()
    .map(([y, half]) => `${cx + half} ${y}`)
    .join('L')}Z`;
  const inner = [
    [0, 17],
    [8, 14.6],
    [26, 7.6],
    [30.6, 8.6],
    [36, 7],
    [46, 4.7],
    [50, 4],
  ];
  const hole = `M${cx - 17} 0C${cx - 15.4} 11 ${cx - 9} 19 ${cx} 19C${cx + 9} 19 ${cx + 15.4} 11 ${cx + 17} 0Z`;
  const gap = `M${cx - 8.4} 31L${cx - 4.4} 49H${cx + 4.4}L${cx + 8.4} 31Z`;
  return G([
    `<clipPath id="iron"><path d="${outline}${hole}${gap}" clip-rule="evenodd"/></clipPath>`,
    `<path d="${outline}${hole}${gap}" fill="${iron}" fill-rule="evenodd"/>`,
    G(
      [
        ...Array.from({ length: 34 }, (_, i) =>
          S(
            [
              [-10, i * 5 - 26],
              [76, i * 5 + 40],
            ],
            dark,
            0.55,
          ),
        ),
        ...Array.from({ length: 34 }, (_, i) =>
          S(
            [
              [76, i * 5 - 26],
              [-10, i * 5 + 40],
            ],
            dark,
            0.55,
          ),
        ),
        fade(
          0.5,
          P(
            [
              [cx + 1, 160],
              [cx + 34, 160],
              [cx + 34, -2],
              [cx + 10, -2],
            ],
            '#6A4E3E',
          ),
        ),
      ],
      'clip-path="url(#iron)" opacity="0.62"',
    ),
    S(
      `M${cx - 17} 0.4C${cx - 15.4} 11.4 ${cx - 9} 19.6 ${cx} 19.6C${cx + 9} 19.6 ${cx + 15.4} 11.4 ${cx + 17} 0.4`,
      dark,
      1.2,
    ),
    R(cx - 20.4, 25.4, 40.8, 4.6, iron),
    R(cx - 21.2, 29.4, 42.4, 1.5, paler(iron, 0.36)),
    R(cx - 21.2, 24.6, 42.4, 1.1, dark),
    repeat(10, (i) => lit((f) => R(cx - 18.6 + i * 3.9, 26.6, 2, 2.1, f), dark, 0.85)),
    R(cx - 11.4, 50, 22.8, 3.6, iron),
    R(cx - 12.2, 53.2, 24.4, 1.4, paler(iron, 0.36)),
    repeat(5, (i) => lit((f) => R(cx - 9 + i * 3.8, 51, 1.8, 1.7, f), dark, 0.85)),
    R(cx - 4.4, 128.4, 8.8, 3, iron),
    R(cx - 5, 131, 10, 1.3, paler(iron, 0.36)),
    R(cx - 2.6, 132.2, 5.2, 5.4, iron),
    dome(cx, 137.4, 5.2, 3.6, dark),
    S(
      [
        [cx, 140],
        [cx, 153],
      ],
      dark,
      1,
    ),
    lit((f) => C(cx, 135, 1.4, f), dark, 1),
    fade(0, S(`M${inner.map(([y, half]) => `${cx - half} ${y}`).join('L')}`, dark, 0.1)),
    S(
      `M${profile.map(([y, half]) => `${cx - half + 0.3} ${y}`).join('L')}`,
      paler(iron, 0.36),
      0.7,
    ),
    ...[-28, 28].map((dx) => R(cx + dx - 6, 0, 12, 2.6, '#CFC3B2')),
  ]);
};

/** A Paris street: cream stone, zinc roofs, a café awning. */
const haussmann = () => {
  const stone = '#EAD9BF';
  const zinc = '#7F8FA0';
  const block = (x, w, h, cols) =>
    G([
      house(x, w, h, stone, {
        roof: zinc,
        gable: 'mansard',
        rise: 9,
        cols,
        rows: 4,
        door: null,
        pane: '#7F93A3',
        on: 0.65,
      }),
      ...[1, 2, 3].map((f) =>
        S(
          [
            [x + 1, (h / 4.9) * (f + 0.86)],
            [x + w - 1, (h / 4.9) * (f + 0.86)],
          ],
          '#6A6470',
          0.55,
        ),
      ),
      repeat(cols - 1, (i) =>
        lit((f) => arch(x + (w / cols) * (i + 0.76), h + 2, 3, 5, f), '#5F7080', 0.7),
      ),
      R(x + w * 0.16, h + 8, 3, 5, '#C08B6B'),
      R(x + w * 0.78, h + 8, 3, 6, '#C08B6B'),
    ]);
  return G([
    block(0, 30, 41, 4),
    block(30, 26, 45, 3),
    block(56, 26, 39, 3),
    ...[3, 33, 60].map((x, i) =>
      D(`M${x} 8.6H${x + 20}L${x + 21.6} 5H${x - 1.6}Z`, ['#B1525F', '#4F7A63', '#C98A3E'][i]),
    ),
  ]);
};

/** Montmartre, with the white domes at the top of it. */
const montmartre = () => {
  const white = '#F4EDE2';
  return G([
    ridge(
      [
        [0, 0],
        [16, 12],
        [40, 30],
        [74, 32],
        [100, 14],
        [118, 0],
      ],
      '#A3BA8D',
    ),
    ...[
      [14, 10, 11, 9],
      [26, 18, 10, 10],
      [78, 16, 11, 11],
      [90, 9, 10, 10],
    ].map(([x, y, w, h], i) =>
      G([
        R(x, y, w, h, ['#EAD9BF', '#E3C7A8', '#EAD9BF', '#DDB79F'][i]),
        P(
          [
            [x - 0.8, y + h],
            [x + w / 2, y + h + 4.4],
            [x + w + 0.8, y + h],
          ],
          '#7F8FA0',
        ),
        windows(x + 1, y + 1, w - 2, h - 2, 2, 2, { day: '#8C9BA7', on: 0.8 }),
      ]),
    ),
    G(
      [
        R(12, 0, 28, 15, white),
        ...[9, 43].map((cx) =>
          G([
            R(cx - 3.8, 0, 7.6, 15, white),
            dome(cx, 15, 8.4, 10, white),
            S(
              [
                [cx, 24],
                [cx, 27],
              ],
              '#C9BFAF',
              0.6,
            ),
          ]),
        ),
        dome(26, 14, 19, 25, white),
        fade(0.14, dome(30.6, 14, 10, 20, '#1A2238')),
        R(23.8, 38, 4.4, 4.6, white),
        dome(26, 42, 5.4, 4.4, white),
        repeat(3, (i) => lit((f) => arch(16.4 + i * 7, 0, 5, 9, f), '#9A8F88', 1)),
      ],
      'transform="translate(30 28)"',
    ),
  ]);
};

// --- Amsterdam ----------------------------------------------------------

/** A tower mill on a brick foot, its cap waiting for the sails. */
const mill = () => {
  const cx = 26;
  return G([
    P(
      [
        [cx - 18, 0],
        [cx - 15, 26],
        [cx + 15, 26],
        [cx + 18, 0],
      ],
      '#B4705A',
    ),
    courses(cx - 18, 0, 36, 26, 2.4, '#D9A38C', 0.4, 0.4),
    R(cx - 21, 25, 42, 2.4, '#F3EADB'),
    repeat(11, (i) =>
      S(
        [
          [cx - 20 + i * 4, 27],
          [cx - 20 + i * 4, 31],
        ],
        '#6B5243',
        0.7,
      ),
    ),
    S(
      [
        [cx - 20.6, 31],
        [cx + 20.6, 31],
      ],
      '#6B5243',
      0.9,
    ),
    P(
      [
        [cx - 14, 27],
        [cx - 8.6, 70],
        [cx + 8.6, 70],
        [cx + 14, 27],
      ],
      '#8D7B62',
    ),
    ...[-0.5, 0, 0.5].map((share) =>
      fade(
        0.35,
        S(
          [
            [cx + share * 24, 28],
            [cx + share * 15, 69],
          ],
          '#6A5B47',
          0.8,
        ),
      ),
    ),
    fade(
      0.16,
      P(
        [
          [cx + 4, 27],
          [cx + 3, 70],
          [cx + 8.6, 70],
          [cx + 14, 27],
        ],
        '#1A2238',
      ),
    ),
    ...[34, 48, 60].map(
      (y) =>
        lit((f) => R(cx - 2.2, y, 4.4, 5.4, f, 0.4), '#54453A', 0.9) +
        S(
          [
            [cx - 2.2, y + 2.7],
            [cx + 2.2, y + 2.7],
          ],
          '#F3EADB',
          0.5,
        ),
    ),
    lit((f) => arch(cx - 4, 0, 8, 13, f), '#4F7A63', 0),
    arch(cx - 4, 0, 8, 13, '#4F7A63'),
    ...[-11, 7].map((dx) => lit((f) => R(cx + dx, 9, 4.4, 6, f), '#54453A', 1)),
    D(`M${cx - 10} 69.4Q${cx - 11} 82 ${cx} 84Q${cx + 11} 82 ${cx + 10} 69.4Z`, '#5F6E60'),
    R(cx - 10.6, 69, 21.2, 2, '#F3EADB'),
  ]);
};

/** The far bank: elms, a drawbridge, the spire of the Westerkerk. */
const farBank = () =>
  G([
    ridge(
      [
        [0, 0],
        [30, 10],
        [90, 14],
        [160, 12],
        [250, 16],
      ],
      '#B9C9AC',
    ),
    ...[
      [58, 22],
      [74, 26],
      [92, 21],
      [150, 24],
      [168, 27],
    ].map(([x, h]) => tree(x, h, '#A9BE98', { trunk: '#A39584' })),
    G(
      [
        R(-6, 0, 12, 46, '#D3C3B2'),
        R(-7, 45, 14, 1.8, '#E6DCCB'),
        R(-4.6, 46.8, 9.2, 13, '#E0D3C0'),
        repeat(2, (i) => lit((f) => arch(-3.6 + i * 4, 48, 2.8, 9, f), '#B5A694', 1)),
        R(-5.4, 59.6, 10.8, 1.6, '#E6DCCB'),
        R(-3, 61.2, 6, 9, '#E0D3C0'),
        dome(0, 70, 7, 7, '#8FA9BC'),
        S(
          [
            [0, 76],
            [0, 86],
          ],
          '#C9A95E',
          1,
        ),
      ],
      'transform="translate(122 6)"',
    ),
    ...[190, 206, 222, 238].map((x, i) =>
      house(x, 14, 34 + (i % 2) * 6, ['#D6C2B4', '#C9CCC6', '#DBC9B2', '#CDBFB8'][i], {
        gable: i % 2 ? 'step' : 'bell',
        rise: 10,
        cols: 2,
        rows: 3,
        pane: '#B5B3AE',
        trim: '#E6DFD2',
        door: null,
      }),
    ),
  ]);

const canalHouses = () => {
  const specs = [
    [0, 17, 42, '#9C4F42', 'step', 16],
    [17, 15, 50, '#4B5A62', 'bell', 14],
    [32, 18, 45, '#C98A5A', 'step', 17],
    [50, 15, 53, '#7E3F3A', 'bell', 14],
    [65, 17, 44, '#5E7B73', 'step', 15],
    [82, 16, 50, '#B4654C', 'bell', 14],
  ];
  return G(
    specs.map(([x, w, h, wall, gable, rise]) =>
      house(x, w, h, wall, {
        gable,
        rise,
        cols: 3,
        rows: 4,
        pane: '#C3D0D4',
        trim: '#F7F1E4',
        door: '#3F5B52',
        on: 0.65,
      }),
    ),
  );
};

/** A bicycle against the railing. */
const bicycle = (x, frame = '#3F6076') =>
  G([
    ...[3.6, 15].map(
      (dx) =>
        `<circle cx="${x + dx}" cy="3.8" r="3.4" fill="none" stroke="#3B3A45" stroke-width="0.8"/>`,
    ),
    S(
      [
        [x + 3.6, 3.8],
        [x + 6.8, 9],
        [x + 13, 9],
        [x + 9, 3.8],
        [x + 3.6, 3.8],
      ],
      frame,
      0.9,
    ),
    S(
      [
        [x + 9, 3.8],
        [x + 6.2, 10.6],
      ],
      frame,
      0.9,
    ),
    S(
      [
        [x + 15, 3.8],
        [x + 12.6, 11.4],
        [x + 15, 12],
      ],
      frame,
      0.9,
    ),
    S(
      [
        [x + 4.8, 10.8],
        [x + 7.8, 10.8],
      ],
      '#3B3A45',
      1.3,
    ),
    R(x + 13.6, 8, 4.4, 3.4, '#C9A36B', 0.6),
    C(x + 14.8, 12, 1, '#E27D8B'),
    C(x + 16.8, 12.2, 1, '#E2B15B'),
  ]);

/** A glass-roofed canal boat. */
const canalBoat = () =>
  G([
    D('M9 7.4Q11 14.6 17 14.8H60Q68 14.4 72 7.4Z', '#C6D6DA'),
    lit((f) => D('M11.4 7.8Q13 13.4 17.6 13.6H59.4Q66 13.2 69.4 7.8Z', f), '#A9C0C8', 1),
    ...Array.from({ length: 8 }, (_, i) =>
      S(
        [
          [17 + i * 6.2, 7.4],
          [17 + i * 6.2, 14.6],
        ],
        '#F3EADB',
        0.8,
      ),
    ),
    S('M9 7.4Q11 14.8 17 15H60Q68 14.6 72 7.4', '#F3EADB', 0.9),
    hull(0, 80, 8, '#3F5B70', { bow: 14, stern: 8, stripe: '#F3EADB' }),
  ]);

// --- Berlin -------------------------------------------------------------

/** The Brandenburg Gate and its four horses. */
const brandenburgGate = () => {
  const stone = '#DCCBAE';
  const cx = 58;
  const horse = (x) =>
    D(
      `M${x} 66.4L${x + 0.6} 71.6L${x + 3} 73.4L${x + 5.6} 73.4L${x + 6.6} 77.6L${x + 9.4} 76.4L${x + 8} 73.4L${x + 8.6} 69.8L${x + 10} 67.4L${x + 8.8} 66.4L${x + 6.4} 69.6L${x + 3.4} 69.4L${x + 1.8} 66.4Z`,
      '#6F8F86',
    );
  return G([
    ...[0, 100].map((x) =>
      G([
        R(x, 0, 16, 27, stone),
        P(
          [
            [x - 1.4, 27],
            [x + 8, 33],
            [x + 17.4, 27],
          ],
          paler(stone, 0.2),
        ),
        ...[2.4, 6.4, 10.4].map(
          (dx) =>
            R(x + dx, 1, 2.6, 25, paler(stone, 0.3)) +
            lit((f) => R(x + dx + 2.6, 1, 1.4, 25, f), '#A8967A', 0.6),
        ),
      ]),
    ),
    R(16, 0, 84, 2.4, '#C6B596'),
    // The five ways through.
    ...[0, 1, 2, 3, 4].map((i) =>
      fade(
        0.9,
        lit((f) => R(23.4 + i * 14.6, 2.4, 10.8, 41, f), '#C2AF90', 1),
      ),
    ),
    ...[0, 1, 2, 3, 4, 5].map((i) => {
      const x = 17.6 + i * 14.6;
      return G([
        R(x, 2.4, 6.2, 41, paler(stone, 0.26)),
        ...[1.5, 3.1, 4.7].map((dx) =>
          fade(
            0.5,
            S(
              [
                [x + dx, 4],
                [x + dx, 42],
              ],
              '#B7A484',
              0.5,
            ),
          ),
        ),
        R(x - 0.8, 42.4, 7.8, 2, paler(stone, 0.4)),
        R(x - 0.8, 2.2, 7.8, 1.8, paler(stone, 0.4)),
        fade(0.14, R(x + 4.4, 2.4, 1.8, 41, '#1A2238')),
      ]);
    }),
    R(15, 44.4, 86, 9.6, stone),
    repeat(17, (i) => R(17.4 + i * 4.9, 46.4, 2.6, 5, i % 2 ? '#C9B797' : '#EFE3CC')),
    R(13.4, 53.6, 89.2, 2.2, paler(stone, 0.4)),
    R(cx - 24, 55.8, 48, 8, stone),
    R(cx - 25.4, 63.4, 50.8, 1.8, paler(stone, 0.4)),
    repeat(3, (i) => R(cx - 20 + i * 14, 57.2, 12, 5, '#CDBB9B')),
    // The quadriga: four horses, a chariot, the staff with its wreath.
    ...[0, 6, 12, 18].map((dx) => horse(cx - 8 + dx)),
    D(`M${cx - 15} 65.2Q${cx - 15.6} 72 ${cx - 8} 71.4V65.2Z`, '#5F7F76'),
    C(cx - 11.6, 67.4, 2.3, '#4F6F66'),
    D(`M${cx - 13.4} 71Q${cx - 14.4} 77 ${cx - 11.6} 80Q${cx - 9.4} 77 ${cx - 9.4} 71Z`, '#6F8F86'),
    D(`M${cx - 13} 77Q${cx - 18.4} 81.4 ${cx - 17.6} 74.6Z`, '#7F9F95'),
    C(cx - 11.6, 81.4, 1.5, '#6F8F86'),
    S(
      [
        [cx - 8, 70],
        [cx - 7, 86],
      ],
      '#5F7F76',
      0.9,
    ),
    `<circle cx="${cx - 7}" cy="88" r="2" fill="none" stroke="#5F7F76" stroke-width="1"/>`,
  ]);
};

/** The television tower on Alexanderplatz. */
const fernsehturm = () =>
  G([
    P(
      [
        [9, 0],
        [13.4, 96],
        [16.6, 96],
        [21, 0],
      ],
      '#D3D6D2',
    ),
    fade(
      0.14,
      P(
        [
          [15.4, 0],
          [15.4, 96],
          [16.6, 96],
          [21, 0],
        ],
        '#1A2238',
      ),
    ),
    C(15, 104, 11, '#C3CCD1'),
    fade(0.18, D('M17 93.2A11 11 0 0 1 17 114.8Q23 104 17 93.2Z', '#1A2238')),
    R(4.2, 102.6, 21.6, 3.4, '#8FA0AB'),
    repeat(7, (i) => lit((f) => R(5.4 + i * 2.8, 103.2, 1.9, 2.1, f), '#6F8494', 1)),
    ...[98, 109].map((y) =>
      fade(
        0.4,
        S(
          [
            [6.4, y],
            [23.6, y],
          ],
          '#F3F5F4',
          0.7,
        ),
      ),
    ),
    R(12.4, 114.4, 5.2, 7, '#D3D6D2'),
    ...[0, 1, 2, 3].map((i) => R(13.6, 121 + i * 7.4, 2.8, 7.4, i % 2 ? '#F3EADB' : '#C8553D')),
    S(
      [
        [15, 150],
        [15, 158],
      ],
      '#C8553D',
      1.1,
    ),
    lit((f) => C(15, 158, 1, f), '#C8553D', 1),
  ]);

// --- La Mancha ----------------------------------------------------------

/** A whitewashed tower mill; its sails are a piece of their own. */
const manchaMill = (cx, h, { door = true } = {}) => {
  const w = h * 0.5;
  return G([
    P(
      [
        [cx - w / 2, 0],
        [cx - w * 0.42, h * 0.72],
        [cx + w * 0.42, h * 0.72],
        [cx + w / 2, 0],
      ],
      '#F6F0E4',
    ),
    P(
      [
        [cx - w / 2, 0],
        [cx - w * 0.488, h * 0.1],
        [cx + w * 0.488, h * 0.1],
        [cx + w / 2, 0],
      ],
      '#7F9BB8',
    ),
    fade(
      0.14,
      P(
        [
          [cx + w * 0.16, 0],
          [cx + w * 0.14, h * 0.72],
          [cx + w * 0.42, h * 0.72],
          [cx + w / 2, 0],
        ],
        '#26365E',
      ),
    ),
    ...[0.3, 0, -0.3].map((dx) =>
      lit((f) => R(cx + dx * w - h * 0.024, h * 0.58, h * 0.048, h * 0.06, f), '#6B5E54', 0.9),
    ),
    door ? lit((f) => arch(cx - h * 0.055, 0, h * 0.11, h * 0.2, f), '#6B4B3C', 1) : '',
    door ? lit((f) => R(cx - h * 0.03, h * 0.32, h * 0.06, h * 0.07, f), '#6B5E54', 1) : '',
    P(
      [
        [cx - w * 0.5, h * 0.71],
        [cx, h],
        [cx + w * 0.5, h * 0.71],
      ],
      '#5B5148',
    ),
    ...[-0.25, 0, 0.25].map((share) =>
      fade(
        0.4,
        S(
          [
            [cx + share * w * 1.6, h * 0.715],
            [cx, h * 0.99],
          ],
          '#3F3731',
          0.6,
        ),
      ),
    ),
    fade(
      0.16,
      P(
        [
          [cx, h],
          [cx + w * 0.5, h * 0.71],
          [cx + w * 0.1, h * 0.71],
        ],
        '#1A2238',
      ),
    ),
  ]);
};

/** The castle on the crest at Consuegra. */
const crest = () => {
  const stone = '#D5B98A';
  return G([
    ridge(
      [
        [0, 0],
        [40, 16],
        [84, 36],
        [122, 44],
        [168, 34],
        [214, 44],
        [262, 30],
      ],
      '#DDC48F',
    ),
    G(
      [
        R(0, 0, 52, 14, stone),
        ...[0, 19, 41].map((x, i) =>
          G([
            R(x, 0, 11, [24, 32, 26][i], stone),
            repeat(3, (k) => R(x + 0.2 + k * 3.8, [24, 32, 26][i], 2.4, 2.4, stone)),
            lit((f) => arch(x + 4, [14, 20, 16][i], 3, 5.4, f), '#8D7450', 1),
            shadeRight(x, 0, 11, [24, 32, 26][i], 0.28, 0.13),
          ]),
        ),
        repeat(9, (k) => R(1 + k * 5.8, 14, 2.8, 2, stone)),
      ],
      'transform="translate(94 38)"',
    ),
    ridge(
      [
        [0, 0],
        [56, 8],
        [110, 22],
        [170, 18],
        [220, 24],
        [262, 18],
      ],
      '#C9B173',
    ),
    ...Array.from({ length: 7 }, (_, i) =>
      fade(
        0.4,
        S(
          `M${20 + i * 34} 2Q${30 + i * 34} ${8 + (i % 3) * 3} ${46 + i * 34} ${9 + (i % 3) * 4}`,
          '#A8925A',
          0.8,
        ),
      ),
    ),
  ]);
};

// --- Rome ---------------------------------------------------------------

/** The Colosseum: three storeys of arches, the outer wall broken off on the right. */
const colosseum = () => {
  const stone = '#D9BB8E';
  const hole = '#8D6F52';
  const cx = 66;
  const rows = [
    [0, 21, 18],
    [21, 19, 18],
    [40, 18, 18],
  ];
  return G([
    // The inner ring, lower, showing where the outer one has gone.
    D('M60 0H132V38Q128 47 118 46Q92 50 60 47Z', '#C6A478'),
    ...[2, 20].map((y) =>
      repeat(6, (i) => lit((f) => arch(90 + i * 7, y, 4.6, 12.6, f), '#7C5F46', 0.8)),
    ),
    D(`M2 0Q0 34 6 62Q30 72 ${cx} 71L80 68L84 60L92 57L95 47L103 43L105 22L112 17L113 0Z`, stone),
    ...rows.map(([y, h, count], row) =>
      G([
        repeat(count - row * 2, (i) => {
          const total = count - row * 2;
          const span = [106, 96, 82][row];
          // The arches narrow as the wall curves away.
          const share = (i + 0.5) / total;
          const curve = Math.sin(share * Math.PI * 0.86);
          const x = 5 + share * span;
          const w = 2.6 + curve * 2.4;
          return lit((f) => arch(x - w / 2, y + 2.4, w, h * 0.72, f), hole, 0.8);
        }),
        fade(
          0.8,
          S(
            `M3 ${y + h - 0.8}Q40 ${y + h + 1.4} ${[111, 103, 92][row]} ${y + h - 1.4}`,
            '#F0DBB6',
            1.6,
          ),
        ),
      ]),
    ),
    // The attic, a plain wall with small square windows.
    ...Array.from({ length: 9 }, (_, i) =>
      lit((f) => R(11 + i * 7.4, 61.4 + Math.sin((i / 8) * Math.PI) * 3, 2, 2.6, f), hole, 0.8),
    ),
    ...Array.from({ length: 40 }, () =>
      fade(0.35, R(rand(6, 86), rand(2, 60), rand(2, 4), 0.9, '#B8966A')),
    ),
    fade(0.12, D('M80 0V68L84 60L92 57L95 47L103 43L105 22L112 17L113 0Z', '#1A2238')),
  ]);
};

/** A stone pine, bare below, a flat green cloud on top. */
const stonePine = (cx, h, fill = '#6A8A5C') =>
  G([
    S(`M${cx} 0Q${cx + h * 0.03} ${h * 0.4} ${cx - h * 0.01} ${h * 0.72}`, '#8A6547', h * 0.045),
    S(
      [
        [cx, h * 0.56],
        [cx - h * 0.18, h * 0.76],
      ],
      '#8A6547',
      h * 0.026,
    ),
    S(
      [
        [cx, h * 0.6],
        [cx + h * 0.18, h * 0.77],
      ],
      '#8A6547',
      h * 0.026,
    ),
    E(cx - h * 0.18, h * 0.82, h * 0.2, h * 0.1, darker(fill, 0.12)),
    E(cx + h * 0.18, h * 0.82, h * 0.2, h * 0.1, darker(fill, 0.18)),
    E(cx, h * 0.87, h * 0.28, h * 0.12, fill),
    E(cx - h * 0.08, h * 0.91, h * 0.14, h * 0.06, paler(fill, 0.14)),
  ]);

/** What is left of a temple: three columns and a piece of the frieze. */
const ruin = (x) =>
  G([
    R(x, 0, 27, 3, '#DCCBAE'),
    ...[1.6, 11, 20.4].map((dx, i) =>
      G([
        R(x + dx, 3, 5, [27, 27, 19][i], '#F0E4CE'),
        ...[1.4, 3.2].map((d) =>
          fade(
            0.5,
            S(
              [
                [x + dx + d, 4],
                [x + dx + d, [29, 29, 21][i]],
              ],
              '#C2AF90',
              0.5,
            ),
          ),
        ),
        i < 2 ? R(x + dx - 1, 29, 7, 2, '#FBF3E2') : '',
      ]),
    ),
    P(
      [
        [x, 31],
        [x, 36],
        [x + 17, 36],
        [x + 19, 34],
        [x + 18, 31],
      ],
      '#E6D7BC',
    ),
    R(x - 0.8, 35.4, 19, 1.6, '#FBF3E2'),
  ]);

// --- Lisbon -------------------------------------------------------------

/** Belém Tower, half castle and half ship, at the river's edge. */
const belem = () => {
  const stone = '#EFE3CB';
  const trim = '#FBF4E4';
  const turret = (x, y, w = 7) =>
    G([
      R(x - w / 2, y, w, 9, stone),
      P(
        [
          [x - w / 2, y],
          [x, y - 4],
          [x + w / 2, y],
        ],
        stone,
      ),
      lit((f) => R(x - 0.8, y + 3, 1.6, 4, f), '#8D7F68', 1),
      R(x - w / 2 - 0.6, y + 8.4, w + 1.2, 1.4, trim),
      dome(x, y + 9.6, w + 0.6, 6, '#E3D3B4'),
      ...[-0.25, 0.25].map((s) =>
        fade(
          0.4,
          S(`M${x + s * w} ${y + 10}Q${x + s * w} ${y + 13} ${x} ${y + 15.4}`, '#B8A684', 0.5),
        ),
      ),
      C(x, y + 16, 1, trim),
    ]);
  const battlement = (x, y, w) =>
    repeat(Math.round(w / 5), (i) => {
      const bx = x + i * (w / Math.round(w / 5)) + 0.5;
      return D(`M${bx} ${y}V${y + 3.4}L${bx + 2} ${y + 5.4}L${bx + 4} ${y + 3.4}V${y}Z`, trim);
    });
  return G([
    // The bastion.
    P(
      [
        [0, 0],
        [3, 24],
        [51, 24],
        [51, 0],
      ],
      stone,
    ),
    courses(1, 0, 50, 24, 3, '#CDBB9B', 0.4, 0.55),
    repeat(6, (i) => lit((f) => arch(6 + i * 7.4, 5, 3.6, 5.6, f), '#8D7F68', 0.9)),
    R(1.4, 14.6, 49.6, 1.4, trim),
    battlement(3, 24, 46),
    turret(4, 24),
    turret(23, 24, 6),
    // The tower.
    R(42, 0, 30, 70, stone),
    courses(42, 0, 30, 70, 3.2, '#CDBB9B', 0.4, 0.5),
    R(40.4, 36, 33.2, 2, trim),
    repeat(6, (i) => lit((f) => arch(43.4 + i * 4.8, 38.4, 3.2, 7.4, f), '#8D7F68', 1)),
    ...[42.4, 47.2, 52, 56.8, 61.6, 66.4, 71.2].map((x) => R(x - 0.5, 38, 1, 9, trim)),
    R(40.4, 46.6, 33.2, 2, trim),
    repeat(2, (i) => lit((f) => arch(48 + i * 12, 53, 5.4, 9.6, f), '#8D7F68', 1)),
    lit((f) => arch(54.6, 22, 5, 8.6, f), '#8D7F68', 1),
    R(40.8, 68.4, 32.4, 2, trim),
    battlement(42, 70, 30),
    turret(43, 66),
    turret(71, 66),
    R(48, 70, 18, 11, stone),
    repeat(2, (i) => lit((f) => arch(51 + i * 7, 72, 4, 6.6, f), '#8D7F68', 1)),
    battlement(48, 81, 18),
    fade(0.12, R(63, 0, 9, 70, '#1A2238')),
  ]);
};

/** Tiled fronts under red roofs, stepping up the hill. */
const alfama = () => {
  const tile = (x, w, h, base, motif) =>
    G([
      R(x, 0, w, h, base),
      fade(
        0.55,
        G(
          Array.from({ length: Math.round(h / 4) }, (_, r) =>
            repeat(Math.round(w / 4), (c) =>
              P(
                [
                  [x + c * 4 + 2, r * 4 + 0.7],
                  [x + c * 4 + 3.3, r * 4 + 2],
                  [x + c * 4 + 2, r * 4 + 3.3],
                  [x + c * 4 + 0.7, r * 4 + 2],
                ],
                motif,
              ),
            ),
          ),
        ),
      ),
    ]);
  const front = (x, w, h, base, motif) =>
    G([
      tile(x, w, h, base, motif),
      ...[0, 1, 2].map((f) =>
        repeat(2, (i) => {
          const wx = x + 2.4 + i * (w / 2);
          const y = 3 + f * (h / 3.1);
          return (
            R(wx - 0.8, y - 0.6, 6.4, h * 0.22, '#FBF4E4') +
            lit((c) => R(wx, y, 4.8, h * 0.19, c), f ? '#6F8796' : '#5E7F72', 0.75)
          );
        }),
      ),
      ...[1, 2].map((f) =>
        S(
          [
            [x + 1.4, 2.4 + f * (h / 3.1)],
            [x + w - 1.4, 2.4 + f * (h / 3.1)],
          ],
          '#4A4650',
          0.7,
        ),
      ),
      P(
        [
          [x - 1, h],
          [x + 2, h + 5.4],
          [x + w - 2, h + 5.4],
          [x + w + 1, h],
        ],
        '#C9704F',
      ),
      shadeRight(x, 0, w, h, 0.14, 0.1),
    ]);
  return G([
    front(0, 20, 38, '#F3EADB', '#5B87B0'),
    front(20, 18, 46, '#EDC667', '#D9A23E'),
    front(38, 20, 40, '#E9A6A0', '#D98880'),
    front(58, 18, 48, '#F3EADB', '#5F9A8E'),
  ]);
};

/** The red bridge over the Tagus. */
const redBridge = () => {
  const red = '#CB6A55';
  const tower = (x) =>
    G([
      R(x - 3.4, 0, 2.4, 66, red),
      R(x + 1, 0, 2.4, 66, red),
      ...[14, 28, 42, 56].map((y) => R(x - 3.4, y, 6.8, 1.8, red)),
      S(
        [
          [x - 2.6, 30],
          [x + 2.4, 42],
        ],
        red,
        0.8,
      ),
      S(
        [
          [x + 2.4, 30],
          [x - 2.6, 42],
        ],
        red,
        0.8,
      ),
    ]);
  return G([
    S('M-20 26Q12 34 34 65Q82 14 130 65Q152 34 190 24', red, 1.3),
    ...Array.from({ length: 21 }, (_, i) => {
      const x = 38 + i * 4.4;
      const t = (x - 34) / 96;
      const y = 65 - 4 * 25.6 * t * (1 - t) * 1;
      return S(
        [
          [x, 22],
          [x, y],
        ],
        red,
        0.45,
      );
    }),
    R(-20, 19, 210, 3, red),
    S(
      [
        [-20, 17],
        [190, 17],
      ],
      red,
      0.7,
    ),
    tower(34),
    tower(130),
  ]);
};

// --- Zermatt ------------------------------------------------------------

/** The Matterhorn, its summit bent over like a beak. */
const matterhorn = () => {
  const rock = '#8D9CAE';
  return G([
    D(
      'M0 0L26 22L48 34L66 62L80 88L96 112L110 130L118 135L125 131L124 120L128 104L136 82L146 58L160 40L176 18L190 0Z',
      rock,
    ),
    // The face in shade.
    fade(
      0.2,
      D(
        'M118 135L125 131L124 120L128 104L136 82L146 58L160 40L176 18L190 0H108L98 38L106 74L104 104Z',
        '#26365E',
      ),
    ),
    // Snow on both faces.
    D('M118 135L110 130L96 112L86 98L94 100L92 88L99 96L98 80L104 88L106 74L104 104Z', '#FAF8F3'),
    D('M118 135L125 131L124 120L127 107L120 112L118 100L112 108L108 92L104 104Z', '#E3E8EE'),
    D('M66 62L57 48L64 54L68 44L74 54L78 42L84 56L80 72L74 68L72 74Z', '#FAF8F3'),
    D('M136 82L146 58L140 62L137 52L132 62L127 54L124 68L130 74Z', '#E3E8EE'),
    D(
      'M26 22L48 34L55 46L48 40L44 42L36 32ZM160 40L151 49L155 42L149 43L146 56L153 46L176 18L166 26Z',
      '#FAF8F3',
    ),
    ...[
      [82, 84, 74, 60],
      [118, 98, 122, 74],
      [96, 70, 92, 44],
      [116, 64, 124, 42],
    ].map(([x1, y1, x2, y2]) =>
      fade(
        0.35,
        S(
          [
            [x1, y1],
            [x2, y2],
          ],
          '#5E6E82',
          1,
        ),
      ),
    ),
  ]);
};

/** A dark timber chalet with stones on its roof and geraniums at the sill. */
export const chalet = (x, w, h, wood = '#8A5A3F') =>
  G([
    R(x + w * 0.1, 0, w * 0.8, h * 0.34, '#E9E0D0'),
    ...[0.2, 0.62].map((share) =>
      lit((f) => R(x + w * share, h * 0.1, w * 0.16, h * 0.15, f), '#6F8796', 0.9),
    ),
    lit((f) => R(x + w * 0.44, 0, w * 0.13, h * 0.25, f), '#5C4033', 0.8),
    P(
      [
        [x + w * 0.06, h * 0.33],
        [x + w * 0.06, h * 0.6],
        [x + w / 2, h * 0.94],
        [x + w * 0.94, h * 0.6],
        [x + w * 0.94, h * 0.33],
      ],
      wood,
    ),
    courses(x + w * 0.07, h * 0.33, w * 0.86, h * 0.3, h * 0.055, darker(wood, 0.3), 0.5, 0.6),
    ...[0.18, 0.42, 0.66].map(
      (share) =>
        R(x + w * share - 0.5, h * 0.41, w * 0.16 + 1, h * 0.16 + 1, '#F3EADB') +
        lit((f) => R(x + w * share, h * 0.42, w * 0.16, h * 0.16, f), '#6F8796', 0.9),
    ),
    lit((f) => R(x + w * 0.43, h * 0.67, w * 0.14, h * 0.12, f), '#6F8796', 1),
    R(x + w * 0.04, h * 0.33, w * 0.92, h * 0.055, darker(wood, 0.2)),
    ...Array.from({ length: 11 }, (_, i) =>
      C(x + w * (0.1 + i * 0.08), h * 0.4, h * 0.026, i % 3 ? '#C8424F' : '#6F9058'),
    ),
    P(
      [
        [x - w * 0.04, h * 0.56],
        [x + w / 2, h],
        [x + w * 1.04, h * 0.56],
        [x + w * 1.0, h * 0.5],
        [x + w / 2, h * 0.9],
        [x, h * 0.5],
      ],
      '#7B7A80',
    ),
    P(
      [
        [x - w * 0.04, h * 0.56],
        [x + w / 2, h],
        [x + w * 0.52, h * 0.98],
        [x + w * 0.03, h * 0.55],
      ],
      '#F7F4EE',
    ),
    shadeRight(x + w * 0.1, 0, w * 0.8, h * 0.6, 0.2, 0.1),
  ]);

export default [
  {
    id: 'london',
    sky: ['#D9E1EA', '#FAF4EA'],
    ground: '#9C9C9A',
    petal: ['leaf', '#CF9A4E'],
    pieces: [
      {
        kind: 'back',
        x: 132,
        w: 82,
        h: 92,
        spin: { size: 80, x: 1, y: 11, draw: () => wheel(80, '#C3CDD6', '#7F97A8', 18) },
        draw: () =>
          G([
            S(
              [
                [41, 51],
                [22, 0],
              ],
              '#A9B5C0',
              2,
            ),
            S(
              [
                [41, 51],
                [60, 0],
              ],
              '#A9B5C0',
              2,
            ),
            R(10, 0, 62, 4, '#C6C3BA'),
          ]),
      },
      { kind: 'hero', x: 218, w: 34, h: 161, draw: bigBen },
      { kind: 'side', x: 250, w: 112, h: 82, draw: westminster },
      {
        kind: 'front',
        x: 168,
        w: 60,
        h: 40,
        draw: () =>
          G([
            tree(14, 38, '#8FA45F', { w: 28 }),
            phoneBox(34),
            bush(12, 30, 8, '#7E9A63'),
            bush(52, 16, 7, '#6F9058'),
          ]),
      },
      {
        kind: 'ride',
        x: 88,
        w: 58,
        h: 33,
        draw: () => bus(58, 33, '#C8403F', { decks: 2, trim: '#F6EADB' }),
      },
    ],
  },
  {
    id: 'paris',
    sky: ['#FADFCF', '#FEF5EA'],
    ground: '#8FB0C4',
    petal: ['leaf', '#D98A4E'],
    pieces: [
      { kind: 'back', x: 122, w: 118, h: 78, draw: montmartre },
      { kind: 'hero', x: 212, w: 66, h: 154, draw: eiffel },
      { kind: 'side', x: 282, w: 82, h: 60, draw: haussmann },
      {
        kind: 'front',
        x: 180,
        w: 122,
        h: 34,
        draw: () =>
          G([
            tree(12, 32, '#8FA45F'),
            tree(34, 27, '#7E9A63'),
            tree(106, 31, '#D9A84E', { w: 20 }),
            bush(24, 34, 7, '#6F9058'),
          ]),
      },
      {
        kind: 'ride',
        x: 84,
        w: 82,
        h: 17,
        draw: () => ferry(82, 17, { decks: 1, funnel: null, keel: '#4B657A' }),
      },
      { kind: 'fly', x: 154, y: 84, w: 30, h: 41, draw: () => balloon(30, '#E8C27A', '#B1525F') },
    ],
  },
  {
    id: 'amsterdam',
    sky: ['#D3E5EE', '#FBF6EA'],
    ground: '#7F9FB0',
    petal: ['petal', '#E27D5E'],
    pieces: [
      { kind: 'back', x: 112, w: 252, h: 96, draw: farBank },
      {
        kind: 'hero',
        x: 182,
        w: 52,
        h: 84,
        spin: { size: 92, x: -20, y: 27, front: true, draw: () => sails(92) },
        draw: mill,
      },
      { kind: 'side', x: 252, w: 98, h: 68, draw: canalHouses },
      {
        kind: 'front',
        x: 168,
        w: 192,
        h: 30,
        draw: () =>
          G([
            flowers(0, 34, 16, ['#E27D5E', '#EDBE4C', '#D9667F'], { count: 9, head: 3.6 }),
            flowers(52, 34, 14, ['#D9667F', '#EDBE4C', '#E27D5E'], { count: 9, head: 3.4 }),
            tree(80, 28, '#8FA45F'),
            tree(186, 30, '#7E9A63'),
            bicycle(92),
          ]),
      },
      { kind: 'ride', x: 74, w: 80, h: 16, draw: canalBoat },
      {
        kind: 'fly',
        x: 140,
        y: 112,
        w: 36,
        h: 22,
        draw: () =>
          birds(
            [
              [10, 12, 7],
              [26, 15, 6],
            ],
            '#7F8F9C',
          ),
      },
    ],
  },
  {
    id: 'berlin',
    sky: ['#DCE4E6', '#FBF5E8'],
    ground: '#A4A39C',
    petal: ['leaf', '#A9B85E'],
    pieces: [
      { kind: 'back', x: 194, w: 30, h: 159, draw: fernsehturm },
      { kind: 'hero', x: 230, w: 116, h: 92, draw: brandenburgGate },
      {
        kind: 'front',
        x: 150,
        w: 214,
        h: 46,
        draw: () =>
          G([
            tree(16, 42, '#8FA45F', { w: 30 }),
            tree(44, 36, '#7E9A63', { w: 26 }),
            tree(68, 30, '#A3B163', { w: 22 }),
            bush(40, 70, 8, '#6F9058'),
            tree(204, 44, '#8FA45F', { w: 32 }),
          ]),
      },
      {
        kind: 'ride',
        x: 76,
        w: 86,
        h: 25,
        draw: () => tram(86, 25, '#EDBE4C', { cars: 2, trim: '#F6EADB', doors: '#C9983A' }),
      },
    ],
  },
  {
    id: 'la-mancha',
    sky: ['#CFE2EF', '#FDF4E2'],
    ground: '#C9A964',
    petal: ['petal', '#A77FB8'],
    pieces: [
      { kind: 'back', x: 100, w: 262, h: 76, draw: crest },
      {
        kind: 'side',
        x: 306,
        w: 34,
        h: 58,
        spin: { size: 62, x: -14, y: 9, front: true, draw: () => sails(62, '#6B5243', '#F1E6D0') },
        draw: () => manchaMill(17, 58),
      },
      {
        kind: 'hero',
        x: 222,
        w: 52,
        h: 98,
        spin: {
          size: 108,
          x: -28,
          y: 15,
          front: true,
          draw: () => sails(108, '#6B5243', '#F6EEDD'),
        },
        draw: () => manchaMill(26, 98),
      },
      {
        kind: 'front',
        x: 164,
        w: 200,
        h: 34,
        draw: () =>
          G([
            tree(16, 32, '#93A077', { trunk: '#86705C', w: 28, stem: 0.24 }),
            flowers(34, 40, 13, ['#A77FB8', '#BE9CCB', '#8F6AA3'], { count: 10, head: 3 }),
            tree(188, 34, '#93A077', { trunk: '#86705C', w: 30, stem: 0.24 }),
            flowers(116, 56, 12, ['#A77FB8', '#BE9CCB', '#8F6AA3'], { count: 13, head: 2.8 }),
          ]),
      },
      {
        kind: 'ride',
        x: 62,
        w: 116,
        h: 15,
        draw: () => train(116, 15, '#F6F3EC', { band: '#8A5A94', cars: 3, nose: 24 }),
      },
      {
        kind: 'fly',
        x: 146,
        y: 98,
        w: 40,
        h: 26,
        draw: () =>
          birds(
            [
              [10, 14, 6],
              [26, 20, 5],
              [30, 7, 5],
            ],
            '#6F7F8E',
          ),
      },
    ],
  },
  {
    id: 'rome',
    sky: ['#FBDCC0', '#FEF5E6'],
    ground: '#BBA68A',
    petal: ['petal', '#E08DA0'],
    pieces: [
      {
        kind: 'back',
        x: 112,
        w: 252,
        h: 74,
        draw: () =>
          G([
            ridge(
              [
                [0, 0],
                [44, 14],
                [92, 24],
                [140, 18],
                [196, 30],
                [252, 22],
              ],
              '#C6CBA0',
            ),
            ...[
              [34, 11, 40],
              [54, 17, 34],
              [76, 21, 30],
            ].map(([x, y, h]) => G(cypress(0, h, '#8CA07C'), `transform="translate(${x} ${y})"`)),
            G(stonePine(0, 48, '#93AA82'), 'transform="translate(222 24)"'),
          ]),
      },
      { kind: 'hero', x: 196, w: 132, h: 74, draw: colosseum },
      { kind: 'side', x: 316, w: 48, h: 88, draw: () => G([stonePine(26, 86)]) },
      {
        kind: 'front',
        x: 160,
        w: 200,
        h: 40,
        draw: () =>
          G([
            ruin(6),
            bush(38, 16, 8, '#7E9A63', '#E08DA0', 4),
            bush(168, 30, 10, '#7E9A63', '#E08DA0'),
            bush(190, 22, 8, '#6F9058', '#E08DA0', 3),
          ]),
      },
      {
        kind: 'ride',
        x: 100,
        w: 38,
        h: 20,
        draw: () =>
          G([
            car(38, '#C8553D'),
            S(
              [
                [12, 17.4],
                [24, 17.4],
              ],
              '#6B5243',
              0.7,
            ),
            R(13, 17.4, 10, 3, '#C9A36B', 0.6),
          ]),
      },
      {
        kind: 'fly',
        x: 146,
        y: 88,
        w: 44,
        h: 28,
        draw: () =>
          birds(
            [
              [12, 16, 7],
              [30, 21, 5],
              [32, 8, 6],
            ],
            '#6F6A72',
          ),
      },
    ],
  },
  {
    id: 'lisbon',
    sky: ['#CDE3EE', '#FDF5E6'],
    ground: '#A8B7B9',
    petal: ['petal', '#C8424F'],
    pieces: [
      { kind: 'back', x: 88, w: 190, h: 68, draw: redBridge },
      { kind: 'hero', x: 200, w: 76, h: 92, draw: belem },
      { kind: 'side', x: 284, w: 78, h: 54, draw: alfama },
      {
        kind: 'front',
        x: 176,
        w: 186,
        h: 34,
        draw: () =>
          G([
            tree(12, 30, '#7E9A63', { w: 22 }),
            ...[
              [8, 21],
              [14, 25],
              [17, 19],
            ].map(([x, y]) => C(x, y, 1.6, '#EE9A3A')),
            bush(100, 20, 7, '#7E9A63', '#C8424F', 4),
          ]),
      },
      {
        kind: 'ride',
        x: 98,
        w: 46,
        h: 27,
        draw: () => tram(46, 27, '#E9B44C', { trim: '#F7F1E4', doors: '#8A5A3F' }),
      },
      {
        kind: 'fly',
        x: 146,
        y: 92,
        w: 46,
        h: 30,
        draw: () =>
          birds(
            [
              [12, 18, 8],
              [32, 22, 7],
              [30, 8, 6],
            ],
            '#7F97A8',
          ),
      },
    ],
  },
  {
    id: 'zermatt',
    sky: ['#CBE0F0', '#F9F6F0'],
    ground: '#9DB886',
    petal: ['snow', '#FFFFFF'],
    pieces: [
      { kind: 'back', x: 142, w: 190, h: 137, draw: matterhorn },
      {
        kind: 'side',
        x: 286,
        w: 78,
        h: 46,
        draw: () => G([chalet(38, 38, 34, '#9A6646'), chalet(0, 46, 44)]),
      },
      {
        kind: 'front',
        x: 164,
        w: 130,
        h: 56,
        draw: () =>
          G([
            pine(12, 50),
            pine(30, 38, '#6A8B6E'),
            pine(46, 28),
            pine(112, 34, '#6A8B6E'),
            bush(24, 48, 7, '#8FAD7A', '#EDBE4C', 7),
            bush(104, 40, 7, '#8FAD7A', '#C8424F', 6),
          ]),
      },
      {
        kind: 'ride',
        x: 78,
        w: 88,
        h: 16,
        draw: () => train(88, 16, '#C8403F', { band: '#F6EADB', cars: 3, nose: 7 }),
      },
      { kind: 'fly', x: 150, y: 88, w: 24, h: 21, draw: () => cableCar(24) },
    ],
  },
];
