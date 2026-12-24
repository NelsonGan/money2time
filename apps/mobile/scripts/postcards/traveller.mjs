// The chick that travels along: the app's mascot (assets/mascots/waving.png), a
// little rounder, cut from the same paper as the places and painted in their colours.
import { C, D, darker, E, fade, G, lit, mix, paler, S } from './draw.mjs';

const FEATHER = '#F3BF48';
const BEAK = '#DF7B35';
const LEATHER = '#9A603F';
const COIN = '#FBDD84';
const INK = '#2B2B38';
const WHITE = '#FCF8EE';
const SHADE = '#1A2238';

// Unlike the places it is traced over the mascot's picture: y goes DOWN, in its pixels.
const BODY =
  'M122 214C122 142 176 108 272 108C370 108 426 144 426 216C426 262 442 292 444 344C446 416 398 452 274 452C150 452 102 416 104 344C106 292 122 262 122 214Z';

const eye = (x, look) =>
  G([E(x, 236, 50, 49, WHITE), E(x + look, 238, 23, 28, INK), C(x + look - 11, 226, 10, WHITE)]);

const foot = (x, fill) =>
  D(
    `M${x - 42} 470C${x - 48} 440 ${x - 24} 420 ${x} 420C${x + 26} 420 ${x + 48} 442 ${x + 42} 468C${x + 38} 484 ${x - 36} 484 ${x - 42} 470Z`,
    fill,
  );

const coin = (x, y, r = 17) =>
  lit((fill) => G([C(x, y, r + 4, '#C98A2E'), C(x, y, r, fill)]), COIN, 1);

const chick = () =>
  G([
    D('M284 112C280 88 296 72 311 76C328 82 322 104 304 114Z', darker(FEATHER, 0.07)),
    D('M244 118C226 78 224 28 257 27C290 28 294 76 280 118Z', FEATHER),
    foot(184, BEAK),
    foot(356, darker(BEAK, 0.08)),
    // The wing it waves with, and the one at its side.
    D(
      'M148 254C118 234 104 208 84 205C54 202 48 236 64 268C80 300 104 324 132 336Z',
      darker(FEATHER, 0.05),
    ),
    D('M418 262C444 292 470 330 468 358C464 386 430 384 410 366Z', darker(FEATHER, 0.12)),
    D(BODY, FEATHER),
    // Lit from the top left, like everything on the card.
    `<clipPath id="chick"><path d="${BODY}"/></clipPath>`,
    G(
      fade(
        0.09,
        D(
          'M352 90H470V470H274C356 436 396 400 396 336C396 280 384 254 384 210C384 170 374 138 352 90Z',
          SHADE,
        ),
      ),
      'clip-path="url(#chick)"',
    ),
    fade(0.34, D('M140 198C144 154 178 128 232 122C190 138 162 160 154 200Z', '#FFFFFF')),
    ...[
      [232, 352],
      [276, 356],
    ].map(([x, y]) =>
      fade(0.5, D(`M${x} ${y}H${x + 32}Q${x + 16} ${y + 24} ${x} ${y}Z`, '#E09A35')),
    ),
    eye(217, 6),
    eye(343, -6),
    D(
      'M250 262C256 242 304 242 310 262C312 268 304 272 302 282C298 312 262 312 258 282C256 272 248 268 250 262Z',
      BEAK,
    ),
    D('M262 270Q280 262 298 270Q296 298 280 298Q264 298 262 270Z', '#93402F'),
    E(280, 290, 11, 7, '#E2685A'),
    // The belt, its buckle, and the purse with the coins.
    S('M108 346Q178 394 318 400', LEATHER, 24, 'butt'),
    S('M240 384L276 389L274 411L238 406Z', COIN, 7),
    coin(338, 374),
    coin(382, 372),
    coin(360, 362, 19),
    D(
      'M306 376C298 400 298 426 312 442C330 460 390 460 406 442C420 426 420 400 412 376C388 392 330 392 306 376Z',
      LEATHER,
    ),
    fade(
      0.18,
      D('M412 376C420 400 420 426 406 442C396 454 372 457 352 456C388 446 398 420 392 386Z', SHADE),
    ),
    S('M306 378C330 394 388 394 412 378', paler(LEATHER, 0.18), 10),
    C(360, 414, 10, COIN),
  ]);

const SCALE = 0.112;

export default {
  /** On the ground strip, nearer than the place, whose pieces stand at y = 0. */
  x: 11,
  y: -6,
  w: 48,
  h: 51,
  /** The coins in its purse light it up: in the places' night it would be a grey bird. */
  dim: (hex) => mix(hex, '#2C3566', 0.32),
  draw: () => G(chick(), `transform="translate(-5.2 54) scale(${SCALE} ${-SCALE})"`),
};
