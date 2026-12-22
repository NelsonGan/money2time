// Reads and writes scripts/data/investment-assets.csv: the table of every asset
// the app offers, a row each, and how each provider's price of it is found.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../data/investment-assets.csv',
);
/** Columns that say what a price provider calls the asset; empty where it has no price. */
export const PROVIDERS = ['onchain'];
const COLUMNS = [
  ...['kind', 'symbol', 'name', 'currency', ...PROVIDERS, 'popular', 'id', 'aka'],
  ...['domain', 'logo', 'commons', 'image', 'search', 'earns'],
];
// `earns` is for what is paid interest by itself: what it is, then how often it is
// paid (features/investments/lib/interest.ts), such as `deposit:maturity`. The app
// starts its form from it, and the user can change either.
const PRODUCTS = ['deposit', 'savings', 'fund'];
const SCHEDULES = 'daily weekly monthly quarterly semiannually yearly maturity'.split(' ');

function parse(text) {
  const rows = [];
  // A quoted cell ("" is a quote in it) or a plain one, and what ends it.
  for (const [, quoted, plain, end] of text.matchAll(/(?:"((?:[^"]|"")*)"|([^",\n]*))(,|\n|$)/g)) {
    if (rows.length === 0 || rows.at(-1).done) rows.push({ cells: [], done: false });
    const row = rows.at(-1);
    row.cells.push(quoted === undefined ? plain : quoted.replaceAll('""', '"'));
    row.done = end !== ',';
  }
  return rows.map(({ cells }) => cells).filter((cells) => cells.some(Boolean));
}

export async function readAssets() {
  const [header, ...rows] = parse((await fs.readFile(FILE, 'utf8')).replaceAll('\r\n', '\n'));
  if (header.join() !== COLUMNS.join()) throw new Error(`Columns must be ${COLUMNS.join()}`);
  const assets = rows.map((cells) => {
    if (cells.length !== COLUMNS.length) throw new Error(`Wrong number of cells: ${cells.join()}`);
    const row = Object.fromEntries(COLUMNS.map((column, at) => [column, cells[at].trim()]));
    for (const column of ['kind', 'name', 'id']) {
      if (!row[column]) throw new Error(`No ${column}: ${cells.join()}`);
    }
    if (!row.id.startsWith(`${row.kind}/`)) throw new Error(`${row.id} is not a ${row.kind}`);
    const [product, pays] = row.earns.split(':');
    if (row.earns && !(PRODUCTS.includes(product) && SCHEDULES.includes(pays))) {
      throw new Error(`${row.id} cannot earn ${row.earns}`);
    }
    if (row.earns) Object.assign(row, { product, pays });
    return row;
  });
  const ids = assets.map(({ id }) => id);
  const twice = ids.find((id, at) => ids.indexOf(id) !== at);
  if (twice) throw new Error(`${twice} is there twice`);
  return assets;
}

export async function writeAssets(assets) {
  const cell = (value = '') => (/[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value);
  const lines = assets.map((asset) => COLUMNS.map((column) => cell(asset[column])).join());
  await fs.writeFile(FILE, `${[COLUMNS.join(), ...lines].join('\n')}\n`);
}

/** `stock/hims-and-hers` for Hims & Hers. */
export const assetId = (kind, name) =>
  `${kind}/${name
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’.]/g, '')
    .replaceAll('&', ' and ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
