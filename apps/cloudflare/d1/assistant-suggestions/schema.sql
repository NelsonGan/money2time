-- D1 schema for the assistant-suggestions Worker (apps/cloudflare/workers/assistant-suggestions).
--
-- The Assistant's suggested questions: the questions each page of the app
-- offers, so they change without an app release. The source is pages.json and
-- texts/ next to this file; CI writes them here with seed.mjs (see there). The
-- app picks among a page's questions on the phone, from facts about what the
-- page shows, which never leave it. Nothing here is about any user.
--
-- CI re-applies this file on every production deploy (see
-- .github/workflows/cloudflare.yml), so it MUST stay idempotent - additive
-- changes only, guarded by IF NOT EXISTS.

-- A question's text in one language ({{period}}-style blanks the app fills).
-- A language without a row gets its base language's ('zh-Hant' → 'zh'), else English.
CREATE TABLE IF NOT EXISTS assistant_suggestion_texts (
  question_id TEXT NOT NULL,
  locale      TEXT NOT NULL,
  text        TEXT NOT NULL,
  seed        TEXT,             -- the seed that wrote it; NULL = added by hand
  PRIMARY KEY (question_id, locale)
);

-- Where a question shows: its page ('calendar', or an inner page such as
-- 'insights/savings_rate', which offers its parent's questions while it has
-- none that apply), its place in the page's list, and when it applies
-- (`when_json`, NULL = always). `icon` names a clay icon for the start list.
CREATE TABLE IF NOT EXISTS assistant_suggestion_slots (
  page        TEXT    NOT NULL,
  question_id TEXT    NOT NULL,
  position    INTEGER NOT NULL,
  icon        TEXT,
  when_json   TEXT,
  seed        TEXT,
  PRIMARY KEY (page, question_id)
);
