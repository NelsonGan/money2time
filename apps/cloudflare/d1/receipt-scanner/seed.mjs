// Prints the SQL that writes the Assistant's suggested questions
// (assistant-suggestions/) into the receipt-scanner D1 database:
//
//   node seed.mjs > seed.sql
//   wrangler d1 execute money2time-d1-receipt-scanner --remote --file=seed.sql
//
// CI runs it after schema.sql on a production deploy whenever this folder
// changed (.github/workflows/cloudflare.yml). The files here are the source:
// rows are upserted, then every row this seed did not write is deleted, so an
// edit made by hand in D1 lasts until the next change here is deployed.
// It stops with an error, writing nothing, when the files disagree (a question
// without English text, a placeholder one language lacks, an unknown condition).

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), 'assistant-suggestions');
const PAGE_ID = /^[A-Za-z][A-Za-z0-9_-]*(\/[A-Za-z0-9_-]+)*$/;
const QUESTION_ID = /^[a-z][a-z0-9_]*$/;
const LOCALE = /^[a-z]{2,3}(-[A-Za-z]{2,8})?$/;
const FACT = /^[A-Za-z][A-Za-z0-9_]*$/;
const MAX_TEXT = 200;
// D1 refuses a statement over 100 KB; Thai and Hindi take 3 bytes a letter.
const ROWS_PER_INSERT = 60;

function fail(message) {
  throw new Error(`assistant-suggestions: ${message}`);
}

function placeholders(text) {
  return [...text.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]).sort().join(',');
}

function checkCondition(when, where) {
  if (!when || typeof when !== 'object' || Array.isArray(when)) fail(`${where}: "when" must be an object`);
  for (const [key, value] of Object.entries(when)) {
    if (key === 'any') {
      if (!Array.isArray(value) || !value.length) fail(`${where}: "any" must be a list of conditions`);
      value.forEach((item, index) => checkCondition(item, `${where}.any[${index}]`));
      continue;
    }
    if (!FACT.test(key)) fail(`${where}: bad fact name "${key}"`);
    const scalar = (item) => ['string', 'number', 'boolean'].includes(typeof item);
    if (scalar(value)) continue;
    if (Array.isArray(value) && value.length && value.every((item) => typeof item === 'string' || typeof item === 'number')) {
      continue;
    }
    fail(`${where}: "${key}" must be true/false, a value or a list of values`);
  }
}

/** The seed as rows, checked. */
export function readSeed(root = ROOT) {
  const pages = JSON.parse(readFileSync(join(root, 'pages.json'), 'utf8'));
  const texts = {};
  for (const file of readdirSync(join(root, 'texts')).sort()) {
    if (!file.endsWith('.json')) continue;
    const locale = file.slice(0, -'.json'.length);
    if (!LOCALE.test(locale)) fail(`texts/${file}: not a locale name`);
    texts[locale] = JSON.parse(readFileSync(join(root, 'texts', file), 'utf8'));
  }
  const english = texts.en;
  if (!english) fail('texts/en.json is missing: English is every question’s fallback');

  const slots = [];
  const used = new Set();
  for (const [page, list] of Object.entries(pages)) {
    if (!PAGE_ID.test(page)) fail(`page "${page}": use letters, digits, _ and -, with / before an inner page`);
    if (!Array.isArray(list)) fail(`page "${page}" must be a list`);
    const seen = new Set();
    list.forEach((slot, position) => {
      const where = `${page}[${position}]`;
      if (!slot || typeof slot.q !== 'string') fail(`${where}: needs "q", a question id`);
      if (seen.has(slot.q)) fail(`${where}: "${slot.q}" is on this page twice (use "any" in one "when")`);
      seen.add(slot.q);
      if (!Object.hasOwn(english, slot.q)) fail(`${where}: "${slot.q}" has no text in texts/en.json`);
      if (slot.icon !== undefined && (typeof slot.icon !== 'string' || !/^[a-z0-9/-]+$/.test(slot.icon))) {
        fail(`${where}: bad icon`);
      }
      if (slot.when !== undefined) checkCondition(slot.when, where);
      const extra = Object.keys(slot).filter((key) => !['q', 'icon', 'when'].includes(key));
      if (extra.length) fail(`${where}: unknown field ${extra.join(', ')}`);
      used.add(slot.q);
      slots.push({
        page,
        question: slot.q,
        position,
        icon: slot.icon ?? null,
        when: slot.when === undefined ? null : JSON.stringify(slot.when),
      });
    });
  }

  const rows = [];
  for (const [locale, table] of Object.entries(texts)) {
    for (const [question, text] of Object.entries(table)) {
      const where = `texts/${locale}.json "${question}"`;
      if (!QUESTION_ID.test(question)) fail(`${where}: question ids are lower_snake_case`);
      if (!Object.hasOwn(english, question)) fail(`${where}: not in texts/en.json`);
      if (!used.has(question)) fail(`${where}: no page asks it (remove it, or add it to pages.json)`);
      if (typeof text !== 'string' || !text.trim() || text.length > MAX_TEXT) fail(`${where}: empty or too long`);
      if (placeholders(text) !== placeholders(english[question])) {
        fail(`${where}: placeholders {{${placeholders(text)}}} differ from English {{${placeholders(english[question])}}}`);
      }
      rows.push({ question, locale, text });
    }
  }
  return { slots, texts: rows };
}

const quote = (value) => (value === null ? 'NULL' : `'${String(value).replace(/'/g, "''")}'`);

function inserts(table, columns, conflict, rows, values) {
  const statements = [];
  for (let start = 0; start < rows.length; start += ROWS_PER_INSERT) {
    const chunk = rows.slice(start, start + ROWS_PER_INSERT).map((row) => `  (${values(row).join(', ')})`);
    const updates = columns.filter((column) => !conflict.includes(column)).map((column) => `${column} = excluded.${column}`);
    statements.push(
      `INSERT INTO ${table} (${columns.join(', ')}) VALUES\n${chunk.join(',\n')}\n` +
        `ON CONFLICT (${conflict.join(', ')}) DO UPDATE SET ${updates.join(', ')};`,
    );
  }
  return statements;
}

/** The SQL for the seed: upserts tagged with its hash, then the rows it did not write deleted. */
export function seedSql(seed) {
  const seedId = createHash('sha256').update(JSON.stringify(seed)).digest('hex').slice(0, 16);
  return [
    `-- Generated by apps/cloudflare/d1/receipt-scanner/seed.mjs from assistant-suggestions/ (seed ${seedId}).`,
    ...inserts(
      'assistant_suggestion_texts',
      ['question_id', 'locale', 'text', 'seed'],
      ['question_id', 'locale'],
      seed.texts,
      (row) => [quote(row.question), quote(row.locale), quote(row.text), quote(seedId)],
    ),
    ...inserts(
      'assistant_suggestion_slots',
      ['page', 'question_id', 'position', 'icon', 'when_json', 'seed'],
      ['page', 'question_id'],
      seed.slots,
      (row) => [quote(row.page), quote(row.question), String(row.position), quote(row.icon), quote(row.when), quote(seedId)],
    ),
    `DELETE FROM assistant_suggestion_slots WHERE seed IS NOT ${quote(seedId)};`,
    `DELETE FROM assistant_suggestion_texts WHERE seed IS NOT ${quote(seedId)};`,
    '',
  ].join('\n');
}

// Run as a script, not imported. Both paths through realpath: Node names this
// module by its real path but leaves argv[1] as typed, so through a symlink
// (macOS's /tmp) a plain comparison would print nothing.
function isMain() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(resolve(process.argv[1]));
  } catch {
    return false;
  }
}

if (isMain()) {
  process.stdout.write(seedSql(readSeed()));
}
