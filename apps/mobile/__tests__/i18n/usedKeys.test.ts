import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import en from '~/lib/i18n/locales/en';

// A key the code asks for that English lacks shows on screen as
// `[missing "en.…" translation]`. The usual slip is a plural: English has
// `entries_one` / `entries_other`, and i18n-js does not pick between them for a
// bare `entries`, so the call has to name the form itself.

type Tree = { [key: string]: string | Tree };

const app = join(__dirname, '../..');
const SKIP = new Set(['node_modules', '__tests__', 'locales', 'ios', 'android', '.expo']);

function sourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || SKIP.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...sourceFiles(path));
    else if (/\.tsx?$/.test(entry.name) && !entry.name.endsWith('.d.ts')) files.push(path);
  }
  return files;
}

function lookup(tree: Tree, key: string): string | Tree | undefined {
  let node: string | Tree | undefined = tree;
  for (const part of key.split('.')) {
    if (node === undefined || typeof node === 'string') return undefined;
    node = Object.prototype.hasOwnProperty.call(node, part) ? node[part] : undefined;
  }
  return node;
}

/** The text of a call's first argument: from after `(` to its first top-level `,` or `)`. */
function firstArgument(source: string, start: number): string {
  let depth = 0;
  let quote: string | null = null;
  for (let i = start; i < source.length; i++) {
    const char = source[i];
    if (quote) {
      if (char === '\\') i++;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "'" || char === '"' || char === '`') quote = char;
    else if (char === '(' || char === '[' || char === '{') depth++;
    else if (char === ')' || char === ']' || char === '}') {
      if (depth === 0) return source.slice(start, i);
      depth--;
    } else if (char === ',' && depth === 0) return source.slice(start, i);
  }
  return source.slice(start);
}

describe('translation keys the app uses', () => {
  it('exist in English as strings', () => {
    const missing: string[] = [];
    for (const file of sourceFiles(app)) {
      const source = readFileSync(file, 'utf8');
      for (const call of source.matchAll(/\bI18n\.t\(/g)) {
        const argument = firstArgument(source, call.index + call[0].length);
        // Whole keys only: a quoted prefix joined to a variable is checked where
        // its keys are listed, not here.
        for (const literal of argument.matchAll(
          /(countKey\(\s*)?(['"])([\w-]+(?:\.[\w-]+)+)\2(?!\s*\+)/g,
        )) {
          const key = literal[3];
          // `countKey(base, n)` asks for `base_one` or `base_other`.
          const keys = literal[1] ? [`${key}_one`, `${key}_other`] : [key];
          for (const wanted of keys) {
            if (typeof lookup(en as unknown as Tree, wanted) !== 'string') {
              const line = source.slice(0, call.index).split('\n').length;
              missing.push(`${relative(app, file)}:${line}  ${wanted}`);
            }
          }
        }
      }
    }
    expect(missing).toEqual([]);
  });
});
