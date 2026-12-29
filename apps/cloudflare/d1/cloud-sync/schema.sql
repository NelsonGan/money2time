-- D1 schema for the cloud-sync Worker (database money2time-cloud-sync-auth).
-- Idempotent: re-running it changes nothing.
--
--   pnpm exec wrangler d1 execute money2time-cloud-sync-auth --remote --file ../../d1/cloud-sync/schema.sql
--
-- The first five tables are Better Auth's (1.7), in its column naming. The
-- rest belong to this Worker.

CREATE TABLE IF NOT EXISTS "user" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "emailVerified" INTEGER NOT NULL,
  "image" TEXT,
  "createdAt" DATE NOT NULL,
  "updatedAt" DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS "session" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "expiresAt" DATE NOT NULL,
  "token" TEXT NOT NULL UNIQUE,
  "createdAt" DATE NOT NULL,
  "updatedAt" DATE NOT NULL,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "userId" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "session_userId_idx" ON "session" ("userId");

CREATE TABLE IF NOT EXISTS "account" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "accountId" TEXT NOT NULL,
  "providerId" TEXT NOT NULL,
  "userId" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  "accessToken" TEXT,
  "refreshToken" TEXT,
  "idToken" TEXT,
  "accessTokenExpiresAt" DATE,
  "refreshTokenExpiresAt" DATE,
  "scope" TEXT,
  "password" TEXT,
  "createdAt" DATE NOT NULL,
  "updatedAt" DATE NOT NULL
);
CREATE INDEX IF NOT EXISTS "account_userId_idx" ON "account" ("userId");
-- Every Apple or Google sign-in looks the account up by provider and its id
-- there. Not unique: an existing duplicate would stop this file applying.
CREATE INDEX IF NOT EXISTS "account_providerId_accountId_idx" ON "account" ("providerId", "accountId");

CREATE TABLE IF NOT EXISTS "verification" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "identifier" TEXT NOT NULL,
  "value" TEXT NOT NULL,
  "expiresAt" DATE NOT NULL,
  "createdAt" DATE NOT NULL,
  "updatedAt" DATE NOT NULL
);
CREATE INDEX IF NOT EXISTS "verification_identifier_idx" ON "verification" ("identifier");

CREATE TABLE IF NOT EXISTS "rateLimit" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "key" TEXT NOT NULL UNIQUE,
  "count" INTEGER NOT NULL,
  "lastRequest" BIGINT NOT NULL
);

-- How often something happened in a day that began at started_at (ms), for the
-- Worker's own daily limits (src/dailyLimit.ts): sign-in codes per address
-- (hashed) and albums shared per account. Not in "rateLimit", whose old rows
-- Better Auth deletes by its own, much shorter windows. The daily cron clears it.
CREATE TABLE IF NOT EXISTS daily_counts (
  key TEXT NOT NULL PRIMARY KEY,
  count INTEGER NOT NULL,
  started_at INTEGER NOT NULL
);

-- One Turso database per user, made the first time they turn on sync.
-- The newest token is kept (sealed, see src/secretBox.ts) so phones share it
-- until a day before it expires.
CREATE TABLE IF NOT EXISTS sync_databases (
  user_id TEXT NOT NULL PRIMARY KEY REFERENCES "user" ("id") ON DELETE CASCADE,
  db_name TEXT NOT NULL UNIQUE,
  db_url TEXT NOT NULL,
  token TEXT,
  token_expires_at INTEGER
);

-- Pro RevenueCat App User IDs (one per install) that signed in as this user.
-- The account is Pro while any of them has the entitlement, so a new phone
-- reaches the cloud copy before its own purchase is restored.
CREATE TABLE IF NOT EXISTS pro_links (
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  app_user_id TEXT NOT NULL,
  is_pro INTEGER NOT NULL DEFAULT 0,
  checked_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, app_user_id)
);
-- An App User ID belongs to the first account that claims it.
CREATE UNIQUE INDEX IF NOT EXISTS pro_links_app_user_id_idx ON pro_links (app_user_id);

-- Every phone signed in to the account: when it joined and when it last
-- checked in (a status or credentials call, written at most daily). The
-- account's Pro reaches the first 5 to join besides phones with their own
-- purchase; a place frees on sign-out or after 30 days unused
-- (src/revenuecat.ts). A table of its own rather than columns on pro_links:
-- this file is re-applied on every deploy, and CREATE TABLE IF NOT EXISTS is
-- safe to repeat where ALTER TABLE is not.
CREATE TABLE IF NOT EXISTS account_phones (
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  app_user_id TEXT NOT NULL,
  first_seen_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, app_user_id)
);
-- The receipt scanner asks which account an install belongs to by its App
-- User ID alone (installHasAccountPro), on every scan of a phone without its
-- own purchase.
CREATE INDEX IF NOT EXISTS account_phones_app_user_id_idx ON account_phones (app_user_id);

-- Images stored per user, for the upload quota.
CREATE TABLE IF NOT EXISTS media_usage (
  user_id TEXT NOT NULL PRIMARY KEY REFERENCES "user" ("id") ON DELETE CASCADE,
  objects INTEGER NOT NULL DEFAULT 0
);

-- The Apple refresh token of a user who signed in with Apple, sealed, so it
-- can be revoked when they delete their account.
CREATE TABLE IF NOT EXISTS apple_tokens (
  user_id TEXT NOT NULL PRIMARY KEY REFERENCES "user" ("id") ON DELETE CASCADE,
  refresh_token TEXT NOT NULL
);

-- Shared ledgers (src/ledgers.ts). `id` is the Worker's own; `ledger_id` is
-- the app's id of the ledger on the owner's phones. Each has its own Turso
-- database, with the newest token kept sealed as in sync_databases.
CREATE TABLE IF NOT EXISTS shared_ledgers (
  id TEXT NOT NULL PRIMARY KEY,
  ledger_id TEXT NOT NULL,
  owner_user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  name TEXT NOT NULL,
  emoji TEXT,
  db_name TEXT NOT NULL UNIQUE,
  db_url TEXT NOT NULL,
  token TEXT,
  token_expires_at INTEGER,
  created_at INTEGER NOT NULL,
  UNIQUE (owner_user_id, ledger_id)
);

-- Shares that carry an album's group (its members, bills and settlements)
-- instead of a ledger: `shared_ledgers.ledger_id` is then the album's id. A
-- table of its own, so adding it is safe to repeat where ALTER TABLE is not.
CREATE TABLE IF NOT EXISTS shared_albums (
  ledger_id TEXT NOT NULL PRIMARY KEY REFERENCES shared_ledgers ("id") ON DELETE CASCADE
);

-- When each shared album last changed: bumped with every notice its phones
-- get (src/live.ts), so the album website, which has no socket, asks whether
-- anything changed instead of reading the whole group again. A table of its
-- own for the same reason as shared_albums.
CREATE TABLE IF NOT EXISTS ledger_changes (
  ledger_id TEXT NOT NULL PRIMARY KEY REFERENCES shared_ledgers ("id") ON DELETE CASCADE,
  changed_at INTEGER NOT NULL
);

-- People who joined a shared ledger with an invite. The owner is not listed.
CREATE TABLE IF NOT EXISTS ledger_members (
  ledger_id TEXT NOT NULL REFERENCES shared_ledgers ("id") ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  joined_at INTEGER NOT NULL,
  PRIMARY KEY (ledger_id, user_id)
);
CREATE INDEX IF NOT EXISTS ledger_members_user_idx ON ledger_members (user_id);

-- Each shared ledger's invite link: one at a time, reused until it expires a
-- day after it was made. The code is kept sealed (src/secretBox.ts) so the
-- owner's phones get the same link back, and hashed for the lookup on join.
CREATE TABLE IF NOT EXISTS ledger_links (
  ledger_id TEXT NOT NULL PRIMARY KEY REFERENCES shared_ledgers ("id") ON DELETE CASCADE,
  code_hash TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
-- Replaced by ledger_links (single-use invites, before Cloud Sync shipped).
DROP TABLE IF EXISTS ledger_invites;

-- Images stored per shared ledger, for its upload quota.
CREATE TABLE IF NOT EXISTS ledger_media_usage (
  ledger_id TEXT NOT NULL PRIMARY KEY REFERENCES shared_ledgers ("id") ON DELETE CASCADE,
  objects INTEGER NOT NULL DEFAULT 0
);

-- What each space stores in R2, for the caps in src/mediaUsage.ts: a user's own
-- (`u/<user>/`) or a shared ledger's or album's (`l/<id>/`), charged to its
-- owner. No row: not measured yet. A table of its own rather than columns on
-- the two above, since ALTER TABLE is not safe to repeat.
CREATE TABLE IF NOT EXISTS media_bytes (
  prefix TEXT NOT NULL PRIMARY KEY,
  owner_user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  ledger_id TEXT REFERENCES shared_ledgers ("id") ON DELETE CASCADE,
  bytes INTEGER NOT NULL,
  measured_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS media_bytes_owner_idx ON media_bytes (owner_user_id);
CREATE INDEX IF NOT EXISTS media_bytes_ledger_idx ON media_bytes (ledger_id);

-- A shared album's log entries already pushed to the people they concern
-- (src/albumPush.ts): claimed before the send, so a retry or the writer's
-- other phone naming the same entry sends nothing twice. The daily cron
-- drops claims a week old, long after their entries stop being news.
CREATE TABLE IF NOT EXISTS album_push_events (
  ledger_id TEXT NOT NULL REFERENCES shared_ledgers ("id") ON DELETE CASCADE,
  activity_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (ledger_id, activity_id)
);
CREATE INDEX IF NOT EXISTS album_push_events_created_idx ON album_push_events (created_at);

-- MCP clients register exact callback URLs. A pending authorization
-- becomes a single-use code, then a revocable grant with rotating tokens.
CREATE TABLE IF NOT EXISTS mcp_clients (
  id TEXT PRIMARY KEY NOT NULL,
  redirects TEXT NOT NULL,
  method TEXT NOT NULL,
  secret_hash TEXT,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS mcp_grants (
  id TEXT PRIMARY KEY NOT NULL,
  client_id TEXT NOT NULL REFERENCES mcp_clients(id) ON DELETE CASCADE,
  redirect TEXT NOT NULL,
  challenge TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('read', 'confirm', 'full')),
  state TEXT,
  user_id TEXT REFERENCES "user"(id) ON DELETE CASCADE,
  code TEXT UNIQUE,
  access TEXT UNIQUE,
  refresh TEXT UNIQUE,
  access_until INTEGER,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS mcp_grants_user ON mcp_grants(user_id);
CREATE TABLE IF NOT EXISTS mcp_reviews (
  id TEXT PRIMARY KEY NOT NULL,
  grant_id TEXT NOT NULL REFERENCES mcp_grants(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('form', 'chat', 'full')),
  args_hash TEXT,
  payload TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS mcp_reviews_grant ON mcp_reviews(grant_id);
CREATE INDEX IF NOT EXISTS mcp_reviews_expiry ON mcp_reviews(expires_at);
CREATE INDEX IF NOT EXISTS mcp_grants_expiry ON mcp_grants(expires_at);
CREATE INDEX IF NOT EXISTS mcp_clients_expiry ON mcp_clients(expires_at);
-- Receipt files an MCP client reserved (upload_receipts): the hashed link
-- secret, the media path the file goes to, when it arrived and when a write
-- first named it (after which it can no longer be replaced). A row outlives
-- its grant so the daily sweep can still delete a file nothing attached.
CREATE TABLE IF NOT EXISTS mcp_uploads (
  link TEXT NOT NULL,
  path TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  grant_id TEXT REFERENCES mcp_grants(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  uploaded_at INTEGER,
  proposed_at INTEGER,
  expires_at INTEGER NOT NULL,
  PRIMARY KEY (link, path)
);
CREATE INDEX IF NOT EXISTS mcp_uploads_grant ON mcp_uploads(grant_id);
CREATE INDEX IF NOT EXISTS mcp_uploads_user_path ON mcp_uploads(user_id, path);
CREATE INDEX IF NOT EXISTS mcp_uploads_expiry ON mcp_uploads(expires_at);
-- The transaction a link's files are attached to as they arrive (Full allow
-- only, src/mcp/attach.ts). A table of its own, so adding it is safe to repeat.
CREATE TABLE IF NOT EXISTS mcp_upload_targets (
  link TEXT NOT NULL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  transaction_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS mcp_upload_targets_expiry ON mcp_upload_targets(expires_at);

-- Credentials can be requested before the user chooses which copy to keep.
-- The app sends its install id on /account/status only once linked.
CREATE TABLE IF NOT EXISTS sync_linked_phones (
  user_id TEXT NOT NULL,
  app_user_id TEXT NOT NULL,
  session_id TEXT NOT NULL REFERENCES "session"(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, app_user_id, session_id),
  FOREIGN KEY (user_id, app_user_id) REFERENCES account_phones(user_id, app_user_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS sync_linked_session ON sync_linked_phones(session_id);
