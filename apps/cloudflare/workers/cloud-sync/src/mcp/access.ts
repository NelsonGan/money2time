import { hranaDb } from '../albumGroups';
import type { Env } from '../env';
import { isAccountPro } from '../revenuecat';
import { getSyncDatabase, type SyncDatabaseRow } from '../turso';

// Better Auth stores ISO dates. Older sessions can carry Unix milliseconds,
// which session.ts also accepts. Both lookup and check-in use the alias s.
export const activeSession = `(CASE WHEN typeof(s.expiresAt) IN ('integer','real')
  THEN s.expiresAt > unixepoch('subsec')*1000
  ELSE julianday(s.expiresAt) > julianday('now') END)`;

// Use the same linked-install record and entitlement check as the app.
// Never call getSyncDatabase without a pre-existing database: an MCP
// connection must not provision one or count as a phone.
// `retryReads` is for tool calls only: a token refresh that succeeds after its
// client stopped waiting would replace the token the client still holds.
export async function existingCloud(env: Env, user: string, options?: { retryReads: boolean }) {
  const row = await env.AUTH_DB.prepare(
    `SELECT * FROM sync_databases WHERE user_id = ?
    AND EXISTS (SELECT 1 FROM sync_linked_phones p JOIN session s ON p.session_id=s.id
      WHERE p.user_id = sync_databases.user_id AND s.userId=p.user_id AND ${activeSession})`,
  )
    .bind(user)
    .first<SyncDatabaseRow>();
  if (!row || !(await isAccountPro(env, user))) return null;
  const { url, token } = await getSyncDatabase(env, user, row);
  const db = hranaDb(url, token, options);
  const [settings] = await db.queryAll([
    {
      sql: "SELECT 1 FROM sync_rows WHERE table_name='settings' AND row_id='primary' AND json_extract(data,'$.deleted_at') IS NULL",
      args: [],
    },
  ]);
  return settings.length ? db : null;
}

export const random = () =>
  crypto.randomUUID().replaceAll('-', '') + crypto.randomUUID().replaceAll('-', '');
export async function digest(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}
