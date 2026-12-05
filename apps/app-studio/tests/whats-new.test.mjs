import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

import ts from 'typescript';

const source = readFileSync(new URL('../src/data/appDescriptions.ts', import.meta.url), 'utf8');
const module = { exports: {} };
runInNewContext(
  ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText,
  { module, exports: module.exports },
);
const { APP_DESCRIPTIONS } = module.exports;

// The store "What's New" note (written with the update-whats-new skill). These
// were the skill's manual checks; a note that breaks one ships broken.
const notes = Object.entries(APP_DESCRIPTIONS).map(([locale, copy]) => [locale, copy.whatsNew ?? '']);
const bullets = (note) => note.split('\n').filter((line) => line.startsWith('- ')).length;

test('every locale has a note', () => {
  for (const [locale, note] of notes) assert.ok(note.trim(), `${locale} has no whatsNew`);
});

test('every note fits Play\'s 500 characters (the upload truncates silently)', () => {
  for (const [locale, note] of notes) assert.ok(note.length <= 500, `${locale}: ${note.length}/500`);
});

test('every locale has as many bullets as English (a locale left behind ships last release\'s note)', () => {
  const english = bullets(APP_DESCRIPTIONS.en.whatsNew);
  for (const [locale, note] of notes) assert.equal(bullets(note), english, locale);
});

test('no long dashes (the app\'s copy rule)', () => {
  for (const [locale, note] of notes) assert.ok(!/[–—]/.test(note), `${locale} has a long dash`);
});

test('the English quote is new: the last entry of whatsNewQuotes.json, used nowhere before', () => {
  const quotes = JSON.parse(readFileSync(new URL('../src/data/whatsNewQuotes.json', import.meta.url), 'utf8'));
  assert.equal(new Set(quotes).size, quotes.length, 'a quote repeats in whatsNewQuotes.json');
  assert.equal(APP_DESCRIPTIONS.en.whatsNew.split('\n').at(-1), quotes.at(-1));
});
