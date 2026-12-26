import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import en from '~/features/taxRelief/copy/en';

/**
 * The tax copy of every language (`features/taxRelief/copy`) says what
 * English says: the same keys, blanks and bullet lines. It sits outside the
 * app's catalogs, so `localeParity.test.ts` does not see it.
 */
type Tree = { [key: string]: string | Tree };

const COPY = join(__dirname, '../../features/taxRelief/copy');
const LOCALES = join(__dirname, '../../lib/i18n/locales');
const namesIn = (dir: string) =>
  readdirSync(dir)
    .filter((file) => file !== 'index.ts')
    .map((file) => file.replace(/\.ts$/, ''))
    .sort();
const languages = namesIn(COPY);

function flatten(tree: Tree, prefix = ''): Record<string, string> {
  return Object.fromEntries(
    Object.entries(tree).flatMap(([key, value]): [string, string][] =>
      typeof value === 'string'
        ? [[prefix + key, value]]
        : Object.entries(flatten(value, `${prefix}${key}.`)),
    ),
  );
}

const blanks = (text: string) => (text.match(/\{\{\w+\}\}/g) ?? []).sort().join(' ');
const rows = (text: string) => text.split('\n').length;
const english = flatten(en as unknown as Tree);

it('comes in every language the app has, and each is loaded', () => {
  expect(languages).toEqual(namesIn(LOCALES));
  const loader = readFileSync(join(COPY, 'index.ts'), 'utf8');
  for (const language of languages) expect(loader).toContain(`require('./${language}')`);
});

describe.each(languages)('%s', (language) => {
   
  const copy = flatten((require(`${COPY}/${language}`) as { default: Tree }).default);

  it('has the same keys, and nothing empty', () => {
    expect(Object.keys(copy).sort()).toEqual(Object.keys(english).sort());
    expect(Object.keys(copy).filter((key) => !copy[key]?.trim())).toEqual([]);
  });

  it('keeps the blanks and the bullet lines', () => {
    const different = Object.keys(english).filter(
      (key) =>
        blanks(copy[key] ?? '') !== blanks(english[key] ?? '') ||
        rows(copy[key] ?? '') !== rows(english[key] ?? ''),
    );
    expect(different).toEqual([]);
  });

  it('has no long dashes, but for the grammatical ones of Russian and Ukrainian', () => {
    const dash = ['ru', 'uk'].includes(language) ? /–/ : /[—–]/;
    expect(Object.keys(copy).filter((key) => dash.test(copy[key] ?? ''))).toEqual([]);
  });
});
