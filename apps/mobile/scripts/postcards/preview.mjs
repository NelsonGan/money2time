// Puts whole postcards together as the app does, for looking at while drawing:
//   node scripts/postcards/preview.mjs <out.png> [day|night|both] [place id]...
import sharp from 'sharp';

import { night, reseed } from './draw.mjs';
import { MARGIN, renderPiece } from './render.mjs';
import traveller from './traveller.mjs';

export const STAGE = { w: 360, h: 190, ground: 10 };
const NIGHT_SKY = ['#1B2550', '#36446F'];
const ORDER = ['sky', 'back', 'fly', 'hero', 'side', 'front', 'ride'];

export async function composeCard(place, mode, scale = 2) {
  const { w, h, ground } = STAGE;
  const sky = mode === 'day' ? place.sky : NIGHT_SKY;
  const soil = mode === 'day' ? place.ground : night(place.ground);
  const stars =
    mode === 'night'
      ? Array.from(
          { length: 26 },
          (_, i) =>
            `<circle cx="${(i * 97) % 360}" cy="${(i * 53) % 96}" r="${0.5 + (i % 3) * 0.25}" fill="#FFF" opacity="${0.3 + (i % 4) * 0.15}"/>`,
        ).join('')
      : '';
  const backdrop =
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}">
    <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#s)"/>${stars}</svg>`);
  let layers = [];
  const pieces = [...place.pieces].sort(
    (a, b) => (a.z ?? ORDER.indexOf(a.kind)) - (b.z ?? ORDER.indexOf(b.kind)),
  );
  const add = async (drawing, x, y) => {
    reseed(7);
    const content = drawing.draw();
    layers.push({
      input: await renderPiece({ ...drawing, content, soft: drawing.kind === 'sky' }, mode, scale),
      left: Math.round((x - MARGIN) * scale),
      top: Math.round((h - ground - y - drawing.h - MARGIN) * scale),
    });
  };
  for (const piece of pieces) {
    const { spin, y = 0 } = piece;
    const turning = spin && { w: spin.size, h: spin.size, draw: spin.draw };
    if (turning && !spin.front) await add(turning, piece.x + spin.x, y + spin.y);
    await add(piece, piece.x, y);
    if (turning && spin.front) await add(turning, piece.x + spin.x, y + spin.y);
  }
  const scene = layers;
  layers = [];
  await add(traveller, traveller.x, traveller.y);
  const strip = await sharp({
    create: { width: w * scale, height: ground * scale, channels: 4, background: soil },
  })
    .png()
    .toBuffer();
  // sharp cannot place an image past the edges, so the card is made larger, then cut out.
  const pad = 60 * scale;
  const padded = (layer) => ({ ...layer, left: layer.left + pad, top: layer.top + pad });
  const canvas = sharp({
    create: {
      width: w * scale + pad * 2,
      height: h * scale + pad * 2,
      channels: 4,
      background: '#00000000',
    },
  }).composite([
    { input: backdrop, left: pad, top: pad },
    ...scene.map(padded),
    { input: strip, left: pad, top: pad + (h - ground) * scale },
    ...layers.map(padded),
  ]);
  return sharp(await canvas.png().toBuffer())
    .extract({ left: pad, top: pad, width: w * scale, height: h * scale })
    .png()
    .toBuffer();
}

if (process.argv[1]?.endsWith('preview.mjs')) {
  const [out, mode = 'both', ...ids] = process.argv.slice(2);
  const { default: places } = await import(process.env.POSTCARD_PLACES ?? './places/index.mjs');
  const chosen = ids.length > 0 ? places.filter(({ id }) => ids.includes(id)) : places;
  const modes = mode === 'both' ? ['day', 'night'] : [mode];
  const scale = chosen.length > 6 ? 1.5 : 2;
  const cards = await Promise.all(
    chosen.flatMap((place) => modes.map((m) => composeCard(place, m, scale))),
  );
  const gap = 12;
  const cols = modes.length === 2 ? 2 : Math.min(3, chosen.length);
  const cw = STAGE.w * scale;
  const ch = STAGE.h * scale;
  await sharp({
    create: {
      width: cols * (cw + gap) + gap,
      height: Math.ceil(cards.length / cols) * (ch + gap) + gap,
      channels: 4,
      background: '#FAF7F0',
    },
  })
    .composite(
      cards.map((input, i) => ({
        input,
        left: gap + (i % cols) * (cw + gap),
        top: gap + Math.floor(i / cols) * (ch + gap),
      })),
    )
    .png()
    .toFile(out);
}
