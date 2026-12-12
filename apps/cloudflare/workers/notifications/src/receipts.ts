// The cron's work: Expo's receipts for the pushes it took 15 minutes ago or
// more, and tidying. A receipt saying the device is gone drops its token;
// Expo keeps receipts a day, so a ticket with none by then is dropped too.

import { DEVICE_TTL_MS, dropTokens } from './devices';
import type { Env } from './env';
import { isGoneToken, receiptsFromExpo } from './expo';

const RECEIPT_DELAY_MS = 15 * 60 * 1000;
const TICKET_TTL_MS = 24 * 60 * 60 * 1000;
/** Tickets read per run: Expo takes 1000 ids a request. */
const MAX_TICKETS = 3000;

export async function checkReceipts(env: Env, now = Date.now()): Promise<{ gone: number }> {
  const db = env.NOTIFICATIONS_DB;
  const { results } = await db
    .prepare(
      `SELECT id, token FROM push_tickets WHERE created_at <= ?1
       ORDER BY created_at LIMIT ${MAX_TICKETS}`,
    )
    .bind(now - RECEIPT_DELAY_MS)
    .all<{ id: string; token: string }>();
  let gone = 0;
  // Expo down: the tickets wait for the next run, and the tidying below still runs.
  const receipts = results.length
    ? await receiptsFromExpo(
        env,
        results.map((ticket) => ticket.id),
      ).catch((error: unknown) => {
        console.error('[notifications] receipts failed', error instanceof Error ? error.message : '');
        return null;
      })
    : null;
  if (receipts) {
    const goneTokens: string[] = [];
    const answered: string[] = [];
    for (const ticket of results) {
      const receipt = receipts[ticket.id];
      if (!receipt) continue;
      answered.push(ticket.id);
      if (isGoneToken(receipt)) goneTokens.push(ticket.token);
      else if (receipt.status === 'error') {
        console.warn('[notifications] receipt error', receipt.details?.error ?? receipt.message);
      }
    }
    gone = new Set(goneTokens).size;
    if (goneTokens.length) await dropTokens(env, goneTokens);
    for (let start = 0; start < answered.length; start += 50) {
      const part = answered.slice(start, start + 50);
      await db
        .prepare(
          `DELETE FROM push_tickets WHERE id IN (${part.map((_, index) => `?${index + 1}`).join(', ')})`,
        )
        .bind(...part)
        .run();
    }
  }
  await db.batch([
    db.prepare('DELETE FROM push_tickets WHERE created_at < ?1').bind(now - TICKET_TTL_MS),
    db.prepare('DELETE FROM push_devices WHERE updated_at < ?1').bind(now - DEVICE_TTL_MS),
  ]);
  return { gone };
}
