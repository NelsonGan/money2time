// Sets up, or refreshes, the account Claude, ChatGPT and Gemini reviewers use
// to test the MCP connector: sample@money2time.com, signed in with a password
// (the only account that can, see REVIEW_ACCOUNTS in wrangler.toml), with Pro,
// Cloud Sync and the sample data in sample-data.ts, dated up to today.
//
//   cd apps/cloudflare/workers/cloud-sync
//   REVIEW_PASSWORD='…' node --import ./test/resolve-ts.mjs scripts/review-account/seed.ts
//
// It goes through the production API as a phone would: the account and its
// password are written to D1 with wrangler (logged in to the Cloudflare
// account), then it signs in, asks for Cloud Sync credentials as the fake
// install below, checks that install in as a linked phone and replaces every
// synced row with fresh sample data. Run it again before each directory
// review, or whenever a reviewer's edits should be undone. Pro comes from a
// lifetime promotional `pro` entitlement granted in RevenueCat to INSTALL,
// once, by hand.
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { hashPassword } from 'better-auth/crypto';
import { hranaDb } from '../../src/albumGroups.ts';
import { sampleData } from './sample-data.ts';

const EMAIL = 'sample@money2time.com';
const NAME = 'Sample';
/** The account's only "phone": a fixed install id, so its RevenueCat entitlement lasts. */
export const INSTALL = 'm2t_47bd4cd6-f4e3-4304-be44-814025b7ffa5';
const API = process.env.CLOUD_SYNC_URL ?? 'https://workers-cloud-sync.money2time.com';
const D1 = 'money2time-cloud-sync-auth';

const password = process.env.REVIEW_PASSWORD ?? '';
if (password.length < 16) {
  console.error('Set REVIEW_PASSWORD to the reviewers’ password (16 characters or more).');
  process.exit(1);
}

function d1(sql: string) {
  const out = execFileSync('npx', ['wrangler', 'd1', 'execute', D1, '--remote', '--json', '--command', sql], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  return (JSON.parse(out) as { results: Record<string, unknown>[] }[])[0]?.results ?? [];
}
const quote = (value: string) => `'${value.replaceAll("'", "''")}'`;

// 1. The account and its password (no sign-up exists, so it is written here).
const now = new Date().toISOString();
const [existing] = d1(`SELECT id FROM "user" WHERE email = ${quote(EMAIL)}`);
const userId = existing ? String(existing.id) : randomUUID();
if (!existing)
  d1(
    `INSERT INTO "user" (id, name, email, emailVerified, createdAt, updatedAt) VALUES (${quote(userId)}, ${quote(NAME)}, ${quote(EMAIL)}, 1, ${quote(now)}, ${quote(now)})`,
  );
const hash = await hashPassword(password);
d1(
  `DELETE FROM account WHERE userId = ${quote(userId)} AND providerId = 'credential';
   INSERT INTO account (id, accountId, providerId, userId, password, createdAt, updatedAt) VALUES (${quote(randomUUID())}, ${quote(userId)}, 'credential', ${quote(userId)}, ${quote(hash)}, ${quote(now)}, ${quote(now)})`,
);
console.log(`Account ${EMAIL} (${userId}) has the password.`);

async function api<T>(path: string, body: unknown, token?: string): Promise<T> {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${path} answered ${res.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text) as T;
}

// 2. Sign in with the password, as a reviewer would.
const { token } = await api<{ token: string }>('/api/auth/sign-in/email', { email: EMAIL, password });

// 3. Cloud Sync for the install (needs its RevenueCat entitlement), then the
//    check-in that records it as a linked phone for this session.
const sync = await api<{ url: string; authToken: string }>('/v1/sync/credentials', { appUserId: INSTALL }, token);
const status = await api<{ isPro: boolean }>('/v1/account/status', { appUserId: INSTALL }, token);
if (!status.isPro) throw new Error('The install is not Pro: grant it the `pro` entitlement in RevenueCat.');

// 4. Replace every synced row with fresh sample data, in one transaction.
const rows = Object.entries(sampleData()).flatMap(([table, list]) => list.map((row) => ({ table, row })));
const rev = Date.now().toString(36) + '.sample';
const written = await hranaDb(sync.url, sync.authToken).transaction([
  { sql: 'DELETE FROM sync_rows', args: [] },
  ...rows.map(({ table, row }) => ({
    sql: "INSERT INTO sync_rows (table_name, row_id, data, rev, origin, updated_at) VALUES (?, ?, ?, ?, 'sample', ?)",
    args: [table, String(row.id), JSON.stringify(row), rev, Date.now()],
  })),
]);
if (!written) throw new Error('Writing the sample data failed and was rolled back.');
console.log(`Wrote ${rows.length} sample rows, dated up to ${new Date().toISOString().slice(0, 10)}.`);
