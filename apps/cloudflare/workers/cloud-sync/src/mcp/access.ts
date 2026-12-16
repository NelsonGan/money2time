import { hranaDb } from '../albumGroups';
import type { Env } from '../env';
import { isAccountPro } from '../revenuecat';
import { getSyncDatabase, type SyncDatabaseRow } from '../turso';

// Use the same linked-install record and entitlement check as the app.
// Never call getSyncDatabase without a pre-existing database: an MCP
// connection must not provision one or count as a phone.
export async function existingCloud(env: Env, user: string) {
  const row = await env.AUTH_DB.prepare(
    `SELECT * FROM sync_databases WHERE user_id = ?
    AND EXISTS (SELECT 1 FROM sync_linked_phones p JOIN session s ON p.session_id=s.id
      WHERE p.user_id = sync_databases.user_id AND julianday(s.expiresAt)>julianday('now'))`,
  )
    .bind(user)
    .first<SyncDatabaseRow>();
  if (!row || !(await isAccountPro(env, user))) return null;
  const { url, token } = await getSyncDatabase(env, user, row);
  const db = hranaDb(url, token);
  const [settings] = await db.queryAll([
    { sql: "SELECT 1 FROM sync_rows WHERE table_name='settings' AND row_id='primary'", args: [] },
  ]);
  return settings.length ? db : null;
}

export const reviewSite = (env: Env) => env.ALBUM_INVITE_URL ?? 'https://group.money2time.com';
export const random = () =>
  crypto.randomUUID().replaceAll('-', '') + crypto.randomUUID().replaceAll('-', '');
export async function digest(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}
