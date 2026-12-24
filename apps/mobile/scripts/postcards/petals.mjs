// What drifts down over a postcard: a flower or leaf of the place, or its snow.
import { C, darker, D, E, fade, G, P, paler, S } from './draw.mjs';

/** Each is drawn in a 10 by 10 box. */
export const PETAL_SIZE = 10;

const shapes = {
  // A cherry petal has a notch at its tip. On any other it would make a heart.
  sakura: (fill) =>
    G([
      D('M5 0.8Q9.4 3.6 8.6 7.2Q7.2 9.4 5 8Q2.8 9.4 1.4 7.2Q0.6 3.6 5 0.8Z', fill),
      fade(0.5, D('M5 0.8Q7 3.6 6.4 7.6L5 8Q3.4 4.4 5 0.8Z', paler(fill, 0.4))),
    ]),
  petal: (fill) =>
    G([
      D('M2.2 0.9Q0.4 5 3 8.2Q6 10 8.6 7.4Q9.4 3.4 5.6 1.4Q3.8 0.4 2.2 0.9Z', fill),
      fade(0.45, D('M2.2 0.9Q2.6 5.4 7 8.6Q9.2 6.8 8.4 4.4Q5.4 4.4 2.2 0.9Z', paler(fill, 0.42))),
    ]),
  flower: (fill) =>
    G([
      ...[0, 72, 144, 216, 288].map((deg) =>
        G(E(5, 7.6, 1.7, 2.2, fill), `transform="rotate(${deg} 5 5)"`),
      ),
      C(5, 5, 1.3, '#E9B84F'),
    ]),
  leaf: (fill) =>
    G([
      D('M1.4 1.4Q0.6 6.6 4.4 8.8Q7 9.8 9.2 9.2Q9.6 6.4 8.2 4Q5.6 0.6 1.4 1.4Z', fill),
      S('M1 1L7.6 7.6', darker(fill, 0.24), 0.6),
    ]),
  maple: (fill) =>
    G([
      P(
        [
          [5, 9.8],
          [6.1, 7.4],
          [7.6, 8],
          [7.2, 5.9],
          [9.6, 5.9],
          [8.2, 4.4],
          [8.6, 3.2],
          [5.4, 3],
          [5.2, 0.2],
          [4.8, 0.2],
          [4.6, 3],
          [1.4, 3.2],
          [1.8, 4.4],
          [0.4, 5.9],
          [2.8, 5.9],
          [2.4, 8],
          [3.9, 7.4],
        ],
        fill,
      ),
      S(
        [
          [5, 3],
          [5, 8],
        ],
        darker(fill, 0.2),
        0.45,
      ),
    ]),
  ginkgo: (fill) =>
    G([
      S('M5 0.4Q5.4 2 5 3.4', darker(fill, 0.2), 0.7),
      D('M5 3Q2.4 4.6 0.6 7Q2.4 9.4 4.7 9L5 7.2L5.3 9Q7.6 9.4 9.4 7Q7.6 4.6 5 3Z', fill),
      fade(0.5, S('M5 3.4L2.6 8.2M5 3.4L7.4 8.2', darker(fill, 0.24), 0.4)),
    ]),
  snow: (fill) => G([C(5, 5, 2.7, fill), fade(0.5, C(4.3, 5.8, 1.1, '#FFFFFF'))]),
  pom: (fill) =>
    G([
      ...Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return C(
          5 + Math.cos(a) * 2.5,
          5 + Math.sin(a) * 2.5,
          1.1,
          i % 2 ? fill : paler(fill, 0.3),
        );
      }),
      C(5, 5, 2.5, fill),
    ]),
};

export const drawPetal = ([shape, fill]) => shapes[shape](fill);
