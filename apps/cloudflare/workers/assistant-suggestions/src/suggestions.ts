// GET /suggestions?locale=ms: the suggested questions every page of the app
// offers, in one language, from D1 (assistant_suggestion_slots and
// assistant_suggestion_texts, written from d1/assistant-suggestions/ by
// seed.mjs). Changing them needs no app release.
//
// The app picks a page's questions itself: each slot may carry a condition
// (`when`) on facts the page knows ("hasGoals", "otherMonth") and blanks to
// fill ("{{period}}"), and those facts stay on the phone. A page id is a path:
// an inner page ("insights/savings_rate", "account/credit") offers its parent's
// questions while none of its own apply.
//
// Not signed: the texts are the same for everyone, and nothing here costs a
// model call. Answers are cached at the edge for a few minutes, so a change in
// D1 reaches phones within that, and an app that has the current version gets
// a 304 (ETag). Reading D1 is rate-limited per address, so made-up languages
// (each its own cache entry) cannot read every row again and again.

export interface Env {
  MONEY2TIME_D1_ASSISTANT_SUGGESTIONS: D1Database;
  /** Cache misses per client IP; optional so local runs and tests work without it. */
  SUGGESTIONS_LIMITER?: RateLimit;
}

export function json(data: unknown, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
  });
}

function logError(event: string, data: Record<string, unknown>): void {
  console.error(JSON.stringify({ event, ...data }));
}

const LOCALE = /^[a-z]{2,3}(-[A-Za-z]{2,8})?$/;
const CACHE_SECONDS = 300;

export interface SuggestionSlot {
  /** The question's id, a key of `questions`. */
  q: string;
  /** A clay icon name for the start list; the app ignores one it lacks. */
  icon?: string;
  /** When the question applies, as the app reads it (lib/suggestionCatalog.ts). Absent = always. */
  when?: Record<string, unknown>;
}

export interface SuggestionCatalog {
  /** Changes whenever anything below does: the ETag. */
  version: string;
  locale: string;
  /** Question id → its text in `locale`, else in English. */
  questions: Record<string, string>;
  /** Page id → its questions, in order. */
  pages: Record<string, SuggestionSlot[]>;
}

/** The languages to read, best first: the one asked for, its base language, English. */
export function suggestionLocales(raw: string | null): string[] {
  const locale = raw && LOCALE.test(raw) ? raw : 'en';
  return [...new Set([locale, locale.split('-')[0], 'en'])];
}

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

interface SlotRow {
  page: string;
  question_id: string;
  icon: string | null;
  when_json: string | null;
}

interface TextRow {
  question_id: string;
  locale: string;
  text: string;
}

export async function readSuggestionCatalog(db: D1Database, locales: string[]): Promise<SuggestionCatalog> {
  const inList = locales.map((_, index) => `?${index + 1}`).join(', ');
  const [slots, texts] = await Promise.all([
    db
      .prepare('SELECT page, question_id, icon, when_json FROM assistant_suggestion_slots ORDER BY page, position, question_id')
      .all<SlotRow>(),
    db
      .prepare(`SELECT question_id, locale, text FROM assistant_suggestion_texts WHERE locale IN (${inList})`)
      .bind(...locales)
      .all<TextRow>(),
  ]);
  const rank = new Map(locales.map((locale, index) => [locale, index]));
  const best = new Map<string, { rank: number; text: string }>();
  for (const row of texts.results) {
    const rowRank = rank.get(row.locale) ?? locales.length;
    const current = best.get(row.question_id);
    if (!current || rowRank < current.rank) best.set(row.question_id, { rank: rowRank, text: row.text });
  }

  // No prototype: a page or question id added by hand ("__proto__") is a key
  // like any other, not Object.prototype.
  const questions: Record<string, string> = Object.create(null);
  const pages: Record<string, SuggestionSlot[]> = Object.create(null);
  for (const row of slots.results) {
    const text = best.get(row.question_id)?.text;
    if (!text) continue;
    let when: Record<string, unknown> | undefined;
    if (row.when_json) {
      // A condition that does not read hides its question rather than showing it everywhere.
      try {
        const parsed: unknown = JSON.parse(row.when_json);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) continue;
        when = parsed as Record<string, unknown>;
      } catch {
        continue;
      }
    }
    questions[row.question_id] = text;
    (pages[row.page] ??= []).push({
      q: row.question_id,
      ...(row.icon ? { icon: row.icon } : {}),
      ...(when ? { when } : {}),
    });
  }
  const body = { locale: locales[0], questions, pages };
  return { version: (await sha256(JSON.stringify(body))).slice(0, 16), ...body };
}

export async function handleSuggestions(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  const locales = suggestionLocales(url.searchParams.get('locale'));
  // One cache entry per language, whatever else the URL carries.
  const cacheKey = new Request(`${url.origin}/suggestions?locale=${encodeURIComponent(locales[0])}`);
  const cache = typeof caches === 'undefined' ? null : caches.default;
  let response = (await cache?.match(cacheKey).catch(() => undefined)) ?? null;
  if (!response) {
    if (env.SUGGESTIONS_LIMITER) {
      const key = request.headers.get('cf-connecting-ip') ?? 'unknown';
      if (!(await env.SUGGESTIONS_LIMITER.limit({ key })).success) return json({ error: 'rate_limited' }, 429);
    }
    let catalog: SuggestionCatalog;
    try {
      catalog = await readSuggestionCatalog(env.MONEY2TIME_D1_ASSISTANT_SUGGESTIONS, locales);
    } catch (error) {
      logError('assistant_suggestions_error', { locale: locales[0], error: String(error).slice(0, 300) });
      return json({ error: 'failed' }, 503);
    }
    response = new Response(JSON.stringify(catalog), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': `public, max-age=${CACHE_SECONDS}`,
        ETag: `"${catalog.version}"`,
        'Access-Control-Allow-Origin': '*',
      },
    });
    if (cache) ctx.waitUntil(cache.put(cacheKey, response.clone()).catch(() => undefined));
  }
  const etag = response.headers.get('ETag');
  if (etag && request.headers.get('If-None-Match') === etag) {
    return new Response(null, {
      status: 304,
      headers: { ETag: etag, 'Cache-Control': `public, max-age=${CACHE_SECONDS}` },
    });
  }
  return response;
}
