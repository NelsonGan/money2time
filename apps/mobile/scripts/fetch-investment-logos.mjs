// Downloads the logos of the assets in scripts/data/investment-assets.csv
// (the "Add investment" picker) into assets/investment-logos/<kind>/<slug>.png,
// every one a 192x192 tile like the subscription logos.
//
//   node scripts/fetch-investment-logos.mjs [--tokens=<dir>] [--only=<id>] [--force]
//
// Companies and fund managers come from Brandfetch's Search API, which needs no
// key. Only a hit on the asset's own domain is accepted: its search also returns
// unrelated companies with a similar name.
//
// A `commons` file name takes the official mark from Wikimedia Commons instead,
// for the few that search does not know.
//
// Coins without a `domain` come from the MIT-licensed @web3icons/core package. It is not a
// dependency: `npm pack @web3icons/core`, unpack it anywhere, and pass its
// `dist/svgs/tokens/background` folder as --tokens. Toncoin is only under
// `networks/background/ton`: copy it in as TON.svg.js first.
//
// An asset with a `logo` borrows a tile the app already ships (an account logo,
// or another asset's), and one with neither a `logo` nor a `domain` has art made
// for it (the metals) or falls back to its kind's icon. Both are skipped here.
// Run scripts/generate-investment-assets.mjs afterwards.
import { existsSync, promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

import { readAssets } from './lib/investment-assets.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets/investment-logos');
const SIZE = 192;

const args = process.argv.slice(2);
const flag = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
const tokensDir = flag('tokens');
const only = flag('only');
const force = args.includes('--force');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const get = (url) => fetch(url, { signal: AbortSignal.timeout(20_000) });

async function searchBrand(query) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await get(`https://api.brandfetch.io/v2/search/${encodeURIComponent(query)}`);
    if (response.status === 429) {
      await sleep(10_000 * (attempt + 1));
      continue;
    }
    return response.ok ? response.json() : [];
  }
  throw new Error('rate limited, run again later');
}

/** The brand's icon, resized to the tile by Brandfetch's own CDN. */
async function companyLogo(asset) {
  // By its domain too: a common name can hide it among others.
  let hits = [];
  let hit;
  for (const query of [asset.search || asset.name, asset.domain]) {
    hits = await searchBrand(query);
    hit = hits.find((candidate) => candidate.domain === asset.domain);
    if (hit) break;
  }
  if (!hit?.icon) {
    throw new Error(
      `no ${asset.domain} among ${hits.map((h) => h.domain).join(', ') || 'no hits'}`,
    );
  }
  const url = hit.icon
    .replace(/\/w\/\d+\/h\/\d+/, '/w/512/h/512')
    .replace(/\/icon\.[a-z0-9]+\?/i, '/icon.png?')
    // A brand with no icon is a 404 rather than its first letter on grey.
    .replace('/fallback/lettermark/', '/fallback/404/');
  const response = await get(url);
  if (!response.ok) throw new Error(`download ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

async function commonsLogo(asset) {
  const file = encodeURIComponent(asset.commons);
  const response = await fetch(
    `https://commons.wikimedia.org/wiki/Special:FilePath/${file}?width=960`,
    { headers: { 'User-Agent': 'logo-fetch/1.0' }, signal: AbortSignal.timeout(20_000) },
  );
  if (!response.ok) throw new Error(`Commons ${response.status}`);
  const image = await sharp(Buffer.from(await response.arrayBuffer()))
    .trim()
    .toBuffer();
  // Room around it: these come cut to their edges.
  const pad = 40;
  return sharp(image)
    .resize(512 - pad * 2, 512 - pad * 2, { fit: 'contain', background: '#ffffff00' })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#ffffff00' })
    .png()
    .toBuffer();
}

async function coinLogo(asset) {
  if (!tokensDir) throw new Error('pass --tokens to fetch coins');
  // The package ships each SVG as a string in a module; read it, never run it.
  const module = await fs.readFile(path.join(tokensDir, `${asset.symbol}.svg.js`), 'utf8');
  const svg = module.match(/<svg[\s\S]*<\/svg>/)?.[0];
  if (!svg) throw new Error('no SVG in its module');
  return Buffer.from(svg.replace(/\\n/g, '\n').replace(/\\'/g, "'"));
}

const assets = await readAssets();
const failed = [];
for (const asset of assets) {
  if (asset.logo || (only && asset.id !== only)) continue;
  if (asset.kind !== 'crypto' && !asset.domain && !asset.commons) continue;
  const file = path.join(OUT, `${asset.id}.png`);
  if (!force && existsSync(file)) continue;
  try {
    const source = asset.commons
      ? await commonsLogo(asset)
      : asset.domain
        ? await companyLogo(asset)
        : await coinLogo(asset);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await sharp(source, { density: 300 })
      // On white, or a dark mark on a transparent tile vanishes in dark mode.
      .resize(SIZE, SIZE, { fit: 'contain', background: '#ffffff' })
      .flatten({ background: '#ffffff' })
      .png({ palette: true, colours: 128, effort: 10 })
      .toFile(file);
    console.log(`  ✓ ${asset.id}`);
  } catch (error) {
    failed.push(`${asset.id}: ${error.message}`);
  }
  if (asset.domain || asset.commons) await sleep(400);
}
if (failed.length) console.log(`\n${failed.length} missing:\n  ${failed.join('\n  ')}`);
