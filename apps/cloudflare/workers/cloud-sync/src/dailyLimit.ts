// How often something may happen in a day, counted in D1 (`daily_counts`).
//
// Not in Better Auth's "rateLimit" table: Better Auth deletes every row there
// older than its own longest window, a minute, whoever wrote it.

import type { Env } from './env';

export const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Counts one more use of `key` today, or says that `max` are used. The day
 * begins with the first use. One statement, so requests at once cannot share
 * the last use, and one that is refused is not counted.
 */
export async function underDailyLimit(env: Env, key: string, max: number): Promise<boolean> {
  const now = Date.now();
  const row = await env.AUTH_DB.prepare(
    `INSERT INTO daily_counts (key, count, started_at) VALUES (?1, 1, ?2)
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN started_at <= ?3 THEN 1 ELSE count + 1 END,
       started_at = CASE WHEN started_at <= ?3 THEN ?2 ELSE started_at END
       WHERE started_at <= ?3 OR count < ?4
     RETURNING count`,
  )
    .bind(key, now, now - DAY_MS, max)
    .first<{ count: number }>();
  return row !== null;
}

/** Takes back one use `underDailyLimit` counted, for one that turned out not to count. */
export async function giveBackDailyUse(env: Env, key: string): Promise<void> {
  await env.AUTH_DB.prepare('UPDATE daily_counts SET count = count - 1 WHERE key = ?1 AND count > 0')
    .bind(key)
    .run();
}

/** Daily: days that are over go. A day still running is never older than this. */
export function endedDaysStatement(env: Env): D1PreparedStatement {
  return env.AUTH_DB.prepare('DELETE FROM daily_counts WHERE started_at <= ?1').bind(
    Date.now() - DAY_MS,
  );
}

/** The key for something counted per email address, which is not itself stored. */
export async function emailKey(env: Env, what: string, email: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`${env.BETTER_AUTH_SECRET}:${what}:${email}`),
  );
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${what}:${hex.slice(0, 32)}`;
}
