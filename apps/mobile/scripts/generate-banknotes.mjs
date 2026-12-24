#!/usr/bin/env node
// Engraves the banknotes of the Multi currency page.
//
//   node scripts/generate-banknotes.mjs
//
// Every place of the postcards (scripts/postcards/places) becomes the picture on
// the notes of its currency, and all of them share one plate: the frame and the
// woven lines behind the figures. Each is only a mask, assets/banknotes/*.webp,
// which the app prints in the note's own ink, and has a small one beside it for
// the notes on the scales of the Hourly value page. Run it again when a postcard
// changes. Where the files are goes to engravings.generated.ts.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import prettier from 'prettier';
import sharp from 'sharp';

import { engrave, VIEW } from './banknotes/engrave.mjs';
import { NOTE, plateSvg } from './banknotes/plate.mjs';
import places from './postcards/places/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'assets/banknotes');
const outFile = path.join(
  root,
  'features/settings/components/moneyChanger/engravings.generated.ts',
);

/** Pixels to the point. */
const SCALE = 3;
/**
 * A small print, against a large one, and the widest note it is for, in points.
 * Android shrinks a picture by leaving pixels out, which breaks lines this fine.
 */
const SMALL = { scale: 0.3, width: 160 };
/** The picture on the note, in points: its foot stands on the frame's. */
const PICTURE = { h: 128, right: 16, bottom: 16 };

/** Black, as see-through as `ink` says. */
async function mask(file, { data, info }) {
  const { width, height, channels } = info;
  const pixels = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i += 1) pixels[i * 4 + 3] = data[i * channels];
  const { size } = await sharp(pixels, { raw: { width, height, channels: 4 } })
    .webp({ quality: 20, alphaQuality: 45, effort: 6 })
    .toFile(path.join(outDir, `${file}.webp`));
  return size;
}

/** The large and the small print of one engraving. */
async function print(id, engraving) {
  const { data, info } = engraving;
  const { width, height, channels } = info;
  const small = await sharp(data, { raw: { width, height, channels } })
    .resize({ width: Math.round(width * SMALL.scale) })
    .raw()
    .toBuffer({ resolveWithObject: true });
  return Promise.all([mask(id, engraving), mask(`${id}-small`, small)]);
}

await fs.mkdir(outDir, { recursive: true });
const plate = await sharp(plateSvg(SCALE)).extractChannel('alpha').raw().toBuffer({
  resolveWithObject: true,
});
const sizes = await print('plate', plate);
for (let i = 0; i < places.length; i += 6) {
  sizes.push(
    ...(
      await Promise.all(
        places
          .slice(i, i + 6)
          .map(async (place) => print(place.id, await engrave(place, PICTURE.h * SCALE))),
      )
    ).flat(),
  );
}
const wanted = new Set(
  ['plate', ...places.map(({ id }) => id)].flatMap((id) => [`${id}.webp`, `${id}-small.webp`]),
);
for (const file of await fs.readdir(outDir)) {
  if (!wanted.has(file)) await fs.rm(path.join(outDir, file));
}

const source = `// Made by scripts/generate-banknotes.mjs. Do not edit.
import type { PlaceId } from '~/components/postcard/scenes.generated';

/** The note everything is drawn for, in points. */
export const NOTE_WIDTH = ${NOTE.w};
export const NOTE_HEIGHT = ${NOTE.h};

/** The picture's place on it. */
export const PICTURE = {
  width: ${Math.round((PICTURE.h * VIEW.w * 100) / VIEW.h) / 100},
  height: ${PICTURE.h},
  right: ${PICTURE.right},
  bottom: ${PICTURE.bottom},
};

/** The frame and the woven lines, the same on every note. */
export const PLATE: number = require('~/assets/banknotes/plate.webp');

export const ENGRAVINGS: Record<PlaceId, number> = {
${places.map(({ id }) => `'${id}': require('~/assets/banknotes/${id}.webp'),`).join('\n')}
};

/** The same in small, for a note up to \`SMALL_WIDTH\` points wide. */
export const SMALL_WIDTH = ${SMALL.width};
export const SMALL_PLATE: number = require('~/assets/banknotes/plate-small.webp');

export const SMALL_ENGRAVINGS: Record<PlaceId, number> = {
${places.map(({ id }) => `'${id}': require('~/assets/banknotes/${id}-small.webp'),`).join('\n')}
};
`;
await fs.mkdir(path.dirname(outFile), { recursive: true });
const config = await prettier.resolveConfig(outFile);
await fs.writeFile(outFile, await prettier.format(source, { ...config, filepath: outFile }));
const total = sizes.reduce((sum, size) => sum + size, 0);
console.log(
  `${places.length} places and the plate, ${(total / 1e6).toFixed(2)} MB in all, largest ${Math.round(Math.max(...sizes) / 1024)} KB, plate ${Math.round(sizes[0] / 1024)} KB`,
);
