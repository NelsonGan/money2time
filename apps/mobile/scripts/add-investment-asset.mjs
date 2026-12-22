// Adds assets to the table the app and the market-data Worker are made from
// (scripts/data/investment-assets.csv), looking each up at the price API by ticker
// so its price is followed. One already there without a price is given one.
// ONCHAIN_API_URL and ONCHAIN_API_KEY are the market-data Worker's (README:
// Market-data Worker).
//
//   node scripts/add-investment-asset.mjs stock:PLTR etf:SOXL crypto:PEPE
//   node scripts/add-investment-asset.mjs stock:1155 --name=Maybank --currency=MYR
//
// Check the name and price it prints: a ticker can belong to more than one thing,
// and a token hardly traded can be far off. Something the API does not have needs --name, and is priced by hand in the
// app. Then add its `domain` for a logo and run the commands it lists.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { assetId, readAssets, writeAssets } from './lib/investment-assets.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
const wanted = args.filter((arg) => !arg.startsWith('--')).map((arg) => arg.split(':'));
const API_URL = process.env.ONCHAIN_API_URL;
const API_KEY = process.env.ONCHAIN_API_KEY;
const RWA_TYPES = { stock: 'stock', etf: 'etf', metal: 'commodity' };
if (wanted.length === 0 || wanted.some(([kind, symbol]) => !symbol || !/^[a-z]+$/.test(kind))) {
  console.error('Name them as kind:TICKER, such as stock:PLTR');
  process.exit(1);
}

if (!API_URL || !API_KEY) {
  console.error('Set ONCHAIN_API_URL and ONCHAIN_API_KEY, as the market-data Worker has them');
  process.exit(1);
}

async function ask(path, query) {
  const response = await fetch(`${API_URL}${path}?${new URLSearchParams(query)}`, {
    headers: { 'User-Agent': 'asset-list/1.0', 'X-CMC_PRO_API_KEY': API_KEY },
    signal: AbortSignal.timeout(20_000),
  });
  // A ticker it does not know is a bad request to it.
  if (response.status === 400) return null;
  if (!response.ok) throw new Error(`The price API answered ${response.status}`);
  return (await response.json()).data;
}

async function lookUpCoin(symbol) {
  const hits = ((await ask('/v3/cryptocurrency/quotes/latest', { symbol })) ?? [])
    .filter(({ cmc_rank: rank }) => rank)
    .sort((a, b) => a.cmc_rank - b.cmc_rank);
  const [hit] = hits;
  if (!hit) return null;
  const [{ price, last_updated: at }] = [hit.quote].flat();
  return {
    name: hit.name,
    ref: `coin:${hit.id}`,
    price: `$${price}, ${at}`,
    others: hits.slice(1, 6).map(({ name }) => name),
  };
}

async function lookUp(kind, symbol) {
  if (kind === 'crypto') return lookUpCoin(symbol);
  if (!RWA_TYPES[kind]) return null;
  const data = await ask('/v5/real-world-assets/quotes/latest', { symbol });
  const hit = data?.rwa_assets.find((asset) => asset.asset_type === RWA_TYPES[kind]);
  // By the token most of the trade is in; the Worker weighs them all (`worthOf`).
  const [token] = (hit?.tokens ?? [])
    .filter(({ price, volume_24h: volume }) => price && volume)
    .sort((a, b) => b.volume_24h - a.volume_24h);
  if (!token) return null;
  return {
    name: hit.name,
    ref: `rwa:${hit.rwa_id}`,
    price: `$${token.price}, $${Math.round(token.volume_24h)} traded in a day`,
    others: [],
  };
}

const assets = await readAssets();
for (const [kind, ticker] of wanted) {
  const symbol = ticker.toUpperCase();
  const currency = flag('currency') ?? 'USD';
  const found = currency === 'USD' ? await lookUp(kind, symbol) : null;
  const name = flag('name') ?? found?.name;
  const there = assets.find(
    (asset) => asset.kind === kind && asset.symbol === symbol && asset.currency === currency,
  );
  if (!found && (there || !name)) {
    console.log(`${kind}:${symbol} is not in the price API${there ? '' : '; add it with --name'}`);
    continue;
  }
  if (there?.onchain) {
    console.log(`${there.id} is there already, priced as ${there.onchain}`);
    continue;
  }
  if (there) there.onchain = found.ref;
  else assets.push({ kind, symbol, name, currency, onchain: found?.ref, id: assetId(kind, name) });
  console.log(
    `${there ? 'Priced' : 'Added'} ${name} (${symbol})${found ? `: ${found.price}` : ''}`,
  );
  if (found?.others.length) console.log(`  also called ${symbol}: ${found.others.join(', ')}`);
}
await writeAssets(assets);
await readAssets();
spawnSync('node', [path.join(HERE, 'generate-investment-assets.mjs')], { stdio: 'inherit' });
console.log(`
For a logo: fill in its domain in scripts/data/investment-assets.csv, then
  node scripts/fetch-investment-logos.mjs && node scripts/generate-investment-assets.mjs
  (cd ../web && node scripts/sync-dashboard-assets.mjs)`);
