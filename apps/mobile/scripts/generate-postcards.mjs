#!/usr/bin/env node
// Paints the postcards of the language and currency switchers.
//
//   node scripts/generate-postcards.mjs
//
// Every place in scripts/postcards/places is drawn by day and by night, and its
// pieces are packed into one picture for each, assets/postcards/<id>-day.webp
// and <id>-night.webp. The chick that travels along has a picture of its own,
// chick-day.webp and chick-night.webp. Where each piece lies in the picture, and where it stands
// on the card, goes to components/postcard/scenes.generated.ts. To look at a
// place while drawing it: node scripts/postcards/preview.mjs out.png both <id>.
// The banknotes are engraved from the same drawings: after changing one, also run
// scripts/generate-banknotes.mjs.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import prettier from 'prettier';
import sharp from 'sharp';

import { mix, night, reseed } from './postcards/draw.mjs';
import { drawPetal, PETAL_SIZE } from './postcards/petals.mjs';
import places from './postcards/places/index.mjs';
import { MARGIN, renderPiece } from './postcards/render.mjs';
import traveller from './postcards/traveller.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'assets/postcards');
const outFile = path.join(root, 'components/postcard/scenes.generated.ts');

/** Pixels to the point. The card is about as wide as a phone, so 2.5 is sharp on a 3x screen. */
const SCALE = 2.5;
/** The chick is small and close to the front: sharp on a tablet too. */
const CHICK_SCALE = 4;
const ORDER = ['sky', 'back', 'fly', 'hero', 'side', 'front', 'ride'];
const GAP = 1;

/** The place's pieces in drawing order; what turns is a piece of its own beside the one it is on. */
function piecesOf(place) {
  return [...place.pieces]
    .sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))
    .flatMap(({ spin, y = 0, ...piece }) => {
      const still = { ...piece, y };
      if (!spin) return [still];
      const turning = {
        kind: 'spin',
        on: piece.kind,
        x: piece.x + spin.x,
        y: y + spin.y,
        w: spin.size,
        h: spin.size,
        draw: spin.draw,
      };
      return spin.front ? [still, turning] : [turning, still];
    });
}

/** Puts boxes on shelves, tallest first. Returns where each went and the size of it all. */
function pack(boxes) {
  const wide = Math.max(...boxes.map(({ w }) => w));
  let best = null;
  for (let width = wide; width <= wide + 260; width += 10) {
    const shelves = [];
    const spots = new Map();
    for (const box of [...boxes].sort((a, b) => b.h - a.h)) {
      const shelf = shelves.find(({ used, h }) => used + box.w <= width && box.h <= h);
      if (shelf) {
        spots.set(box, [shelf.used, shelf.top]);
        shelf.used += box.w + GAP;
      } else {
        const top = shelves.reduce((sum, { h }) => sum + h + GAP, 0);
        shelves.push({ top, h: box.h, used: box.w + GAP });
        spots.set(box, [0, top]);
      }
    }
    const height = shelves.reduce((sum, { h }) => sum + h + GAP, 0);
    if (!best || width * height < best.width * best.height) best = { width, height, spots };
  }
  return best;
}

async function paint(place) {
  const pieces = piecesOf(place).map((piece) => {
    reseed(7);
    return { ...piece, content: piece.draw(), soft: piece.kind === 'sky' };
  });
  // So small a thing would be lost in the night palette: it is only a little dimmed.
  const [shape, fill] = place.petal;
  const petal = {
    w: PETAL_SIZE,
    h: PETAL_SIZE,
    content: drawPetal([shape, fill]),
    dusk: drawPetal([shape, mix(fill, '#4A5590', 0.24)]),
  };
  const boxes = [...pieces, petal].map((drawing) => ({
    drawing,
    w: Math.ceil(drawing.w) + MARGIN * 2,
    h: Math.ceil(drawing.h) + MARGIN * 2,
  }));
  const { width, height, spots } = pack(boxes);
  const bytes = {};
  for (const mode of ['day', 'night']) {
    const composites = await Promise.all(
      boxes.map(async (box) => ({
        input: await renderPiece(
          {
            ...box.drawing,
            content: (mode === 'night' && box.drawing.dusk) || box.drawing.content,
            w: box.w - MARGIN * 2,
            h: box.h - MARGIN * 2,
          },
          box.drawing.dusk ? 'day' : mode,
          SCALE,
        ),
        left: Math.round(spots.get(box)[0] * SCALE),
        top: Math.round(spots.get(box)[1] * SCALE),
      })),
    );
    const sheet = await sharp({
      create: {
        width: Math.ceil(width * SCALE),
        height: Math.ceil(height * SCALE),
        channels: 4,
        background: '#00000000',
      },
    })
      .composite(composites)
      .webp({ quality: 76, alphaQuality: 86, effort: 6, smartSubsample: true })
      .toBuffer();
    await fs.writeFile(path.join(outDir, `${place.id}-${mode}.webp`), sheet);
    bytes[mode] = sheet.length;
  }
  const spot = (box) => {
    const [ax, ay] = spots.get(box);
    return `ax: ${ax}, ay: ${ay}`;
  };
  const lines = boxes.slice(0, -1).map((box) => {
    const { kind, on, x, y } = box.drawing;
    return `{ kind: '${kind}', ${on ? `on: '${on}', ` : ''}x: ${x - MARGIN}, y: ${y - MARGIN}, w: ${box.w}, h: ${box.h}, ${spot(box)} },`;
  });
  return {
    bytes,
    source: `'${place.id}': {
      day: require('../../assets/postcards/${place.id}-day.webp'),
      night: require('../../assets/postcards/${place.id}-night.webp'),
      size: [${width}, ${height}],
      sky: ['${place.sky[0]}', '${place.sky[1]}'],
      ground: ['${place.ground}', '${night(place.ground).toUpperCase()}'],
      petal: { ${spot(boxes.at(-1))}, size: ${boxes.at(-1).w} },
      pieces: [${lines.join('\n')}],
    },`,
  };
}

async function paintTraveller() {
  const bytes = {};
  for (const mode of ['day', 'night']) {
    reseed(7);
    const picture = await renderPiece(
      { ...traveller, content: traveller.draw() },
      mode,
      CHICK_SCALE,
    );
    const { size } = await sharp(picture)
      .webp({ quality: 82, alphaQuality: 90, effort: 6, smartSubsample: true })
      .toFile(path.join(outDir, `chick-${mode}.webp`));
    bytes[mode] = size;
  }
  return bytes;
}

await fs.mkdir(outDir, { recursive: true });
const chick = await paintTraveller();
await fs.mkdir(path.dirname(outFile), { recursive: true });
const painted = [];
for (let i = 0; i < places.length; i += 6) {
  painted.push(...(await Promise.all(places.slice(i, i + 6).map(paint))));
}
const source = `// Made by scripts/generate-postcards.mjs. Do not edit.
//
// Lengths are points on a card 360 wide, y up from the ground. Each box has ${MARGIN}
// points of room round what is drawn, for its rough edge and its glow.

export type PostcardPieceKind = 'sky' | 'back' | 'fly' | 'hero' | 'side' | 'front' | 'ride';

export interface PostcardPiece {
  /** \`spin\` turns round its middle, and stands up with the piece it is \`on\`. */
  kind: PostcardPieceKind | 'spin';
  on?: PostcardPieceKind;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Its top left corner in the picture. */
  ax: number;
  ay: number;
}

export interface PostcardScene {
  day: number;
  night: number;
  /** The whole picture. */
  size: readonly [number, number];
  /** Top and bottom, by day. */
  sky: readonly [string, string];
  /** By day and by night. */
  ground: readonly [string, string];
  petal: { ax: number; ay: number; size: number };
  pieces: readonly PostcardPiece[];
}

export type PlaceId = ${places.map(({ id }) => `'${id}'`).join(' | ')};

/** The chick that travels along, with the same room round it. */
export const POSTCARD_CHICK = {
  day: require('../../assets/postcards/chick-day.webp') as number,
  night: require('../../assets/postcards/chick-night.webp') as number,
  x: ${traveller.x - MARGIN},
  y: ${traveller.y - MARGIN},
  w: ${traveller.w + MARGIN * 2},
  h: ${traveller.h + MARGIN * 2},
};

export const POSTCARD_SCENES: Record<PlaceId, PostcardScene> = {
${painted.map((place) => place.source).join('\n')}
};
`;
// Written over in place, so that an app open on them never finds one missing; what
// is left of a place that is gone goes last.
const wanted = new Set(
  ['chick', ...places.map(({ id }) => id)].flatMap((id) => [`${id}-day.webp`, `${id}-night.webp`]),
);
for (const file of await fs.readdir(outDir)) {
  if (!wanted.has(file)) await fs.rm(path.join(outDir, file));
}
const config = await prettier.resolveConfig(outFile);
await fs.writeFile(outFile, await prettier.format(source, { ...config, filepath: outFile }));
const sizes = [chick, ...painted.map(({ bytes }) => bytes)].flatMap(({ day, night: dark }) => [
  day,
  dark,
]);
const total = sizes.reduce((sum, size) => sum + size, 0);
const largest = Math.max(...sizes);
console.log(
  `${places.length} places, ${(total / 1e6).toFixed(2)} MB in all, largest ${Math.round(largest / 1024)} KB`,
);
