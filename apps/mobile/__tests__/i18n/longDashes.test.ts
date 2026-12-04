import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// User-facing copy uses commas, periods, parentheses or a colon, never a long
// dash (em — or en –). Two exceptions: a range between two placeholders
// (`{{start}} – {{end}}`), and Russian and Ukrainian, whose grammar puts a dash
// between subject and predicate ("Тест — это …").
const dir = join(__dirname, '../../lib/i18n/locales');
const GRAMMATICAL_DASH = new Set(['ru.ts', 'uk.ts']);

describe.each(readdirSync(dir).filter((file) => /^[\w-]+\.ts$/.test(file) && file !== 'index.ts'))(
  '%s',
  (file) => {
    it('has no long dashes in its copy', () => {
      const offending = readFileSync(join(dir, file), 'utf8')
        .split('\n')
        .map((line, index) => ({ line: line.replace(/\}\} – \{\{/g, ''), number: index + 1 }))
        .filter(({ line }) => (GRAMMATICAL_DASH.has(file) ? /–/ : /[—–]/).test(line))
        .map(({ line, number }) => `${file}:${number}: ${line.trim()}`);
      expect(offending).toEqual([]);
    });
  },
);
