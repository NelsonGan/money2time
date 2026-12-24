// Turns a postcard's place into the engraving on a banknote: one ink, in lines
// that swell where the picture is dark, the way a burin cuts them.
import sharp from 'sharp';

import { reseed } from '../postcards/draw.mjs';
import { MARGIN, renderPiece } from '../postcards/render.mjs';

const ORDER = ['back', 'fly', 'hero', 'side', 'front', 'ride'];
/** The postcard's stage. Its landmarks stand to the right of `FROM`. */
const STAGE = { w: 360, h: 190, ground: 10 };
const FROM = 92;
/** What is engraved, in the postcard's points. */
export const VIEW = { w: STAGE.w - FROM, h: STAGE.h - STAGE.ground };

/** The place without its sky, ground and chick, as RGBA pixels. */
async function standAlone(place, scale) {
  const layers = [];
  const pad = 60 * scale;
  const add = async (drawing, x, y) => {
    reseed(7);
    layers.push({
      input: await renderPiece({ ...drawing, content: drawing.draw() }, 'day', scale),
      left: Math.round((x - MARGIN) * scale) + pad,
      top: Math.round((VIEW.h - y - drawing.h - MARGIN) * scale) + pad,
    });
  };
  const pieces = place.pieces
    .filter(({ kind }) => ORDER.includes(kind))
    .sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  for (const piece of pieces) {
    const { spin, y = 0 } = piece;
    const turning = spin && { w: spin.size, h: spin.size, draw: spin.draw };
    if (turning && !spin.front) await add(turning, piece.x + spin.x, y + spin.y);
    await add(piece, piece.x, y);
    if (turning && spin.front) await add(turning, piece.x + spin.x, y + spin.y);
  }
  // sharp cannot place an image past the edges, so it is made larger, then cut out.
  const canvas = await sharp({
    create: {
      width: STAGE.w * scale + pad * 2,
      height: STAGE.h * scale + pad * 2,
      channels: 4,
      background: '#00000000',
    },
  })
    .composite(layers)
    .png()
    .toBuffer();
  return sharp(canvas)
    .extract({
      left: pad + FROM * scale,
      top: pad,
      width: VIEW.w * scale,
      height: VIEW.h * scale,
    })
    .raw()
    .toBuffer({ resolveWithObject: true });
}

/** 0 up to `from`, 1 past `to`, eased between; either may be the larger. */
const ease = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** How far `at` is from the middle of the nearest of lines `pitch` apart. */
const offLine = (at, pitch) => Math.abs((((at % pitch) + pitch) % pitch) - pitch / 2);

/** The engraving `height` pixels tall: how much ink each pixel takes, 0 to 255. */
export async function engrave(place, height) {
  const scale = 5;
  const { data, info } = await standAlone(place, scale);
  const { width: w, height: h } = info;
  const tone = new Float32Array(w * h);
  const cover = new Float32Array(w * h);
  for (let i = 0, p = 0; i < w * h; i += 1, p += 4) {
    cover[i] = data[p + 3] / 255;
    tone[i] = cover[i] * (1 - (0.3 * data[p] + 0.59 * data[p + 1] + 0.11 * data[p + 2]) / 255);
  }
  const at = (map, x, y) =>
    map[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
  const reach = Math.round(scale * 0.34);
  const soft = scale * 0.09;
  const pitch = 1.7 * scale;
  const ink = Buffer.alloc(w * h);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const dark = at(tone, x, y);
      // Nothing near: most of the sky.
      if (dark === 0 && at(cover, x + reach, y) + at(cover, x - reach, y) === 0) {
        if (at(cover, x, y + reach) + at(cover, x, y - reach) === 0) continue;
      }
      const across =
        at(tone, x + reach, y) -
        at(tone, x - reach, y) +
        (at(cover, x + reach, y) - at(cover, x - reach, y)) / 2;
      const down =
        at(tone, x, y + reach) -
        at(tone, x, y - reach) +
        (at(cover, x, y + reach) - at(cover, x, y - reach)) / 2;
      let cut = ease(0.1, 0.32, Math.hypot(across, down));
      if (dark > 0.09 && at(cover, x, y) > 0.4) {
        // The lines sway a little, so a flat wall still looks cut by hand.
        const sway = Math.sin(x / (scale * 17)) * scale * 1.1;
        const width = ease(0.06, 0.86, dark) * pitch * 0.47;
        cut = Math.max(cut, ease(width + soft, width - soft, offLine(y + sway, pitch)));
      }
      if (dark > 0.56) {
        // The darkest parts are cut a second time, across.
        const width = ease(0.56, 0.95, dark) * pitch * 0.34;
        const line = offLine(x * 0.86 + y * 0.5, pitch);
        cut = Math.max(cut, ease(width + soft, width - soft, line));
      }
      // It thins out to the left, where the figures are.
      ink[y * w + x] = Math.round(255 * cut * ease(0, 26 * scale, x));
    }
  }
  return sharp(ink, { raw: { width: w, height: h, channels: 1 } })
    .resize({ height, kernel: 'lanczos3' })
    .toColourspace('b-w')
    .raw()
    .toBuffer({ resolveWithObject: true });
}
