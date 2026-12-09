// The assistant-suggestions Worker's GET /suggestions: the pages' suggested
// questions from its own D1 database, written there from
// apps/cloudflare/d1/assistant-suggestions/ by seed.mjs, the way CI writes them
// on a deploy.
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { catalogQuestions, parseCatalog } from '~/features/assistant/lib/suggestionCatalog';

const worker = require('../../../cloudflare/workers/assistant-suggestions/src/index').default;

const D1_DIR = join(__dirname, '../../../cloudflare/d1/assistant-suggestions');
const SCHEMA = join(D1_DIR, 'schema.sql');
const SEED = join(D1_DIR, 'seed.mjs');
const MALAY = JSON.parse(readFileSync(join(D1_DIR, 'texts/ms.json'), 'utf8')) as Record<
  string,
  string
>;

function d1(db: DatabaseSync) {
  const statement = (sql: string, args: (string | number | null)[]) => ({
    all: async () => ({
      results: db
        .prepare(sql.replace(/\?(\d+)/g, ':p$1'))
        .all(Object.fromEntries(args.map((value, i) => [`p${i + 1}`, value]))),
    }),
  });
  return {
    prepare: (sql: string) => ({
      ...statement(sql, []),
      bind: (...args: (string | number | null)[]) => statement(sql, args),
    }),
  };
}

const seedSql = (root?: string) =>
  execFileSync(process.execPath, root ? ['--input-type=module', '-e', seedFrom(root)] : [SEED], {
    encoding: 'utf8',
  });
// Runs seed.mjs on another folder of files, for the checks it makes.
const seedFrom = (root: string) =>
  `import { readSeed, seedSql } from ${JSON.stringify(SEED)}; process.stdout.write(seedSql(readSeed(${JSON.stringify(root)})));`;

let db: DatabaseSync;
let env: Record<string, unknown>;
const ctx = { waitUntil: () => {} };

beforeEach(() => {
  db = new DatabaseSync(':memory:');
  db.exec(readFileSync(SCHEMA, 'utf8'));
  db.exec(seedSql());
  env = { MONEY2TIME_D1_ASSISTANT_SUGGESTIONS: d1(db) };
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  db.close();
  jest.restoreAllMocks();
});

function get(
  query: string,
  headers: Record<string, string> = {},
  path = '/suggestions',
): Promise<Response> {
  return worker.fetch(
    new Request(`https://suggestions.test${path}${query}`, { headers }),
    env,
    ctx,
  );
}

it('serves every page in the language asked for, unsigned', async () => {
  const response = await get('?locale=ms');
  expect(response.status).toBe(200);
  expect(response.headers.get('Cache-Control')).toContain('max-age=');
  const catalog = parseCatalog(await response.json());
  expect(catalog?.locale).toBe('ms');
  expect(catalog?.questions.month_total).toBe(MALAY.month_total);
  expect(Object.keys(catalog?.pages ?? {})).toEqual(
    expect.arrayContaining(['start', 'calendar', 'insights', 'insights/budget', 'account/credit']),
  );
  // In the seed's order, with its conditions.
  expect(catalog?.pages.start[1]).toEqual({
    q: 'where_last_month',
    icon: 'insights/pie-chart',
    when: { hasLastMonth: true },
  });
  expect(
    catalogQuestions(catalog, 'calendar', { otherMonth: true, period: 'Mei 2026' })[0],
  ).toEqual({
    icon: 'ui/ask',
    question: MALAY.what_changed.replace('{{period}}', 'Mei 2026'),
  });
});

it('fills a missing language from its base language, then English', async () => {
  db.exec("DELETE FROM assistant_suggestion_texts WHERE locale = 'ms' AND question_id = 'compare'");
  const ms = parseCatalog(await (await get('?locale=ms')).json());
  expect(ms?.questions.compare).toBe('How does this month compare to last month?');
  const zhHant = parseCatalog(await (await get('?locale=zh-Hant')).json());
  expect(zhHant?.questions.month_total).toMatch(/[一-鿿]/);
  const unknown = parseCatalog(await (await get('?locale=xx')).json());
  expect(unknown?.questions.month_total).toBe('How much have I spent this month?');
  // Anything that is not a language tag reads as English.
  const junk = parseCatalog(await (await get("?locale=en';DROP")).json());
  expect(junk?.locale).toBe('en');
});

it('answers 304 to an app that already has the current version', async () => {
  const first = await get('?locale=en');
  const etag = first.headers.get('ETag')!;
  const { version } = (await first.json()) as { version: string };
  expect(etag).toBe(`"${version}"`);
  const again = await get('?locale=en', { 'If-None-Match': etag });
  expect(again.status).toBe(304);
  // An edit in D1 is a new version.
  db.exec(
    "UPDATE assistant_suggestion_texts SET text = 'Spent so far?' WHERE locale = 'en' AND question_id = 'month_total'",
  );
  const changed = await get('?locale=en', { 'If-None-Match': etag });
  expect(changed.status).toBe(200);
  expect(
    ((await changed.json()) as { questions: Record<string, string> }).questions.month_total,
  ).toBe('Spent so far?');
});

it('serves rows added by hand, and hides one whose condition does not read', async () => {
  db.exec(`
    INSERT INTO assistant_suggestion_texts (question_id, locale, text) VALUES ('fees', 'en', 'What did I pay in bank fees?');
    INSERT INTO assistant_suggestion_slots (page, question_id, position, when_json) VALUES ('account/bank', 'fees', 0, NULL);
    UPDATE assistant_suggestion_slots SET when_json = '{broken' WHERE page = 'settings' AND question_id = 'compare';
  `);
  const catalog = parseCatalog(await (await get('?locale=en')).json());
  expect(catalogQuestions(catalog, 'account/bank', { account: 'Maybank' })).toEqual([
    { icon: 'ui/ask', question: 'What did I pay in bank fees?' },
  ]);
  expect(catalog?.pages.settings.map((slot) => slot.q)).toEqual(['month_review', 'save_more']);
});

it('serves a hand-added "__proto__" page instead of failing every language', async () => {
  db.exec(`
    INSERT INTO assistant_suggestion_slots (page, question_id, position) VALUES ('__proto__', 'month_total', 0);
  `);
  const response = await get('?locale=en');
  expect(response.status).toBe(200);
  const catalog = parseCatalog(JSON.parse(await response.text()));
  expect(catalogQuestions(catalog, '__proto__')[0]?.question).toBe(
    'How much have I spent this month?',
  );
});

it('reads as empty, not as an error, before the seed is written', async () => {
  db.exec('DELETE FROM assistant_suggestion_slots; DELETE FROM assistant_suggestion_texts;');
  const response = await get('');
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ locale: 'en', questions: {}, pages: {} });
});

it('answers 503 when D1 fails', async () => {
  env.MONEY2TIME_D1_ASSISTANT_SUGGESTIONS = {
    prepare: () => {
      throw new Error('D1 down');
    },
  };
  const response = await get('?locale=en');
  expect(response.status).toBe(503);
});

it('limits reads of D1 per address', async () => {
  const limit = jest.fn(async () => ({ success: true }));
  env.SUGGESTIONS_LIMITER = { limit };
  expect((await get('?locale=en', { 'cf-connecting-ip': '203.0.113.9' })).status).toBe(200);
  expect(limit).toHaveBeenCalledWith({ key: '203.0.113.9' });
  limit.mockResolvedValueOnce({ success: false });
  expect((await get('?locale=xx-made', { 'cf-connecting-ip': '203.0.113.9' })).status).toBe(429);
});

it('serves nothing else', async () => {
  expect((await get('?locale=en', {}, '/assistant/suggestions')).status).toBe(404);
  expect((await get('', {}, '/')).status).toBe(404);
});

describe('seed.mjs', () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'suggestions-'));
    cpSync(join(D1_DIR, 'pages.json'), join(dir, 'pages.json'));
    cpSync(join(D1_DIR, 'texts'), join(dir, 'texts'), { recursive: true });
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  const write = (file: string, edit: (value: Record<string, unknown>) => void) => {
    const path = join(dir, file);
    const value = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
    edit(value);
    writeFileSync(path, JSON.stringify(value));
  };
  const fails = (pattern: RegExp) => {
    const run = spawnSync(process.execPath, ['--input-type=module', '-e', seedFrom(dir)], {
      encoding: 'utf8',
    });
    expect(run.status).not.toBe(0);
    expect(run.stderr).toMatch(pattern);
  };

  it('replaces what an older seed wrote and deletes what it no longer has', () => {
    db.exec(
      "INSERT INTO assistant_suggestion_slots (page, question_id, position) VALUES ('settings', 'by_hand', 9)",
    );
    write('pages.json', (pages) => {
      pages.settings = [{ q: 'save_more' }, { q: 'month_review' }];
    });
    db.exec(seedSql(dir));
    const settings = db
      .prepare(
        "SELECT question_id FROM assistant_suggestion_slots WHERE page = 'settings' ORDER BY position",
      )
      .all();
    expect(settings).toEqual([{ question_id: 'save_more' }, { question_id: 'month_review' }]);
    const texts = db
      .prepare('SELECT COUNT(*) AS n FROM assistant_suggestion_texts WHERE seed IS NULL')
      .get();
    expect(texts).toEqual({ n: 0 });
  });

  it('refuses a placeholder a language lacks', () => {
    write('texts/ms.json', (texts) => {
      texts.what_changed = 'Apa yang berubah?';
    });
    fails(/placeholders/);
  });

  it('refuses a question without English text, and text no page asks', () => {
    write('pages.json', (pages) => {
      (pages.settings as unknown[]).push({ q: 'brand_new' });
    });
    fails(/brand_new.*no text in texts\/en.json/);
  });

  it('refuses a condition it cannot write', () => {
    write('pages.json', (pages) => {
      pages.settings = [{ q: 'save_more', when: { count: { gt: 2 } } }];
    });
    fails(/must be true\/false/);
  });
});
