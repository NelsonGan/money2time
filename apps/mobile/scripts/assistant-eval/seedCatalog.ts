// The suggested questions as the Worker serves them, read straight from their
// source in the repository (apps/cloudflare/d1/receipt-scanner/assistant-suggestions/),
// for the eval and the unit tests. Node only: it reads files.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  parseCatalog,
  type SuggestionCatalog,
} from '../../features/assistant/lib/suggestionCatalog';

export const SUGGESTIONS_DIR = join(
  __dirname,
  '../../../cloudflare/d1/receipt-scanner/assistant-suggestions',
);

function readJson(path: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(SUGGESTIONS_DIR, path), 'utf8')) as Record<string, unknown>;
}

/** The catalog in `locale`, English where it has no text, as GET /assistant/suggestions gives it. */
export function seedCatalog(locale = 'en'): SuggestionCatalog {
  const english = readJson('texts/en.json');
  const own = locale === 'en' ? {} : readJson(`texts/${locale}.json`);
  const catalog = parseCatalog({
    version: 'seed',
    locale,
    questions: { ...english, ...own },
    pages: readJson('pages.json'),
  });
  if (!catalog) throw new Error('assistant-suggestions does not read as a catalog');
  return catalog;
}
