import type { Env } from '../env';
import { json, readJson } from '../http';
import { notifyUsers } from '../live';
import { open, seal } from '../secretBox';
import { digest, existingCloud, random, reviewSite } from './access';
import { apply, check, preview, type Change } from './data';
import { connect } from './oauth';

const lifetime = 10 * 60 * 1000;
export async function propose(env: Env, grant: string, changes: Change[]) {
  const payload = JSON.stringify(changes);
  check(
    new TextEncoder().encode(payload).length <= 40000,
    'Batch too large. Propose fewer changes.',
  );
  const id = random();
  const expires = Date.now() + lifetime;
  await env.AUTH_DB.prepare(
    'INSERT INTO mcp_reviews(id,grant_id,payload,expires_at) VALUES (?,?,?,?)',
  )
    .bind(id, grant, await seal(env, 'mcp-review', payload), expires)
    .run();
  return {
    status: 'pending',
    id,
    reviewUrl: reviewSite(env) + '/mcp/review/' + id,
    expiresAt: new Date(expires).toISOString(),
    instructions:
      'Nothing was written. Show the review URL to the user. Only the user can approve. Then check change_status.',
  };
}

export async function status(env: Env, grant: string, id: unknown) {
  check(typeof id === 'string');
  const row = await env.AUTH_DB.prepare(
    'SELECT status FROM mcp_reviews WHERE grant_id=? AND id=? AND expires_at>?',
  )
    .bind(grant, id, Date.now())
    .first<{ status: string }>();
  return { status: row?.status ?? 'expired_or_unknown' };
}

// This route uses a Cloud Sync session. The agent's bearer never works here.
// Only accept the decision and opaque id, never replacement values.
export async function decide(env: Env, user: string, request: Request) {
  const body = await readJson<{
    kind: string;
    id: string;
    action: string;
    account: string;
    readOnly: boolean;
  }>(request);
  if (!body || body.account !== user) return json({ error: 'wrong_account' }, 403);
  const { action, id, kind } = body;
  if (!action || !['view', 'approve', 'decline'].includes(action) || typeof id !== 'string')
    return json({ error: 'bad_request' }, 400);
  if (kind === 'connect') return connect(env, user, id, action, body.readOnly === true);
  const db = env.AUTH_DB;
  const now = Date.now();
  if (kind === 'connections') {
    if (action === 'decline') {
      await db.prepare('DELETE FROM mcp_grants WHERE id=? AND user_id=?').bind(id, user).run();
    }
    const grants = await db
      .prepare(
        'SELECT id,redirect,can_propose FROM mcp_grants WHERE user_id=? AND expires_at>? AND access IS NOT NULL',
      )
      .bind(user, now)
      .all<{ id: string; redirect: string; can_propose: number }>();
    return json({
      connections: grants.results.map((g) => ({
        id: g.id,
        canPropose: !!g.can_propose,
        destination: new URL(g.redirect).origin,
      })),
    });
  }
  if (kind !== 'review') return json({ error: 'bad_request' }, 400);
  const review = await db
    .prepare(
      `SELECT r.payload,g.redirect FROM mcp_reviews r JOIN mcp_grants g ON g.id=r.grant_id
    WHERE r.id=? AND g.can_propose=1 AND g.user_id=? AND g.expires_at>? AND r.expires_at>? AND r.status='pending'`,
    )
    .bind(id, user, now, now)
    .first<{ payload: string; redirect: string }>();
  const payload = review && (await open(env, 'mcp-review', review.payload));
  if (!payload || !review) return json({ error: 'expired' }, 404);
  const changes = JSON.parse(payload) as Change[];
  const cloud = action === 'decline' ? null : await existingCloud(env, user);
  if (action !== 'decline' && !cloud) return json({ error: 'sync_required' }, 403);
  if (action === 'view')
    return json({ destination: new URL(review.redirect).origin, changes: preview(changes) });
  const claimed = await db
    .prepare(
      `UPDATE mcp_reviews SET status=?,payload=NULL WHERE id=? AND status='pending' AND expires_at>?
    AND grant_id IN (SELECT id FROM mcp_grants WHERE can_propose=1 AND user_id=? AND expires_at>?)`,
    )
    .bind(cloud ? 'applying' : 'declined', id, Date.now(), user, Date.now())
    .run();
  if (!claimed.meta.changes) return json({ error: 'expired' }, 409);
  if (!cloud) return json({ status: 'declined' });
  // A lost response after COMMIT is ambiguous. Never retry an approval.
  const result = await apply(cloud, changes).then(
    (ok) => (ok ? 'applied' : 'conflict'),
    () => 'unknown',
  );
  if (result === 'applied') await notifyUsers(env, [user], 'personal', null).catch(() => undefined);
  await db.prepare('UPDATE mcp_reviews SET status=? WHERE id=?').bind(result, id).run();
  return json({ status: result });
}

// A capable client opens the user review page via URL elicitation. Resuming
// this tool only checks status. An agent returning "accept" has no authority
// to write a row. Protect the review id, grant and arguments across retries.
export async function requestReview(
  env: Env,
  grant: string,
  proposal: Awaited<ReturnType<typeof propose>>,
  args: unknown,
) {
  const state = {
    grant,
    id: proposal.id,
    expires: proposal.expiresAt,
    hash: await digest(JSON.stringify(args)),
  };
  return {
    resultType: 'input_required',
    inputRequests: {
      review: {
        method: 'elicitation/create',
        params: {
          mode: 'url',
          url: proposal.reviewUrl,
          message:
            'Review the proposed changes on Money2Time. Only approval on that page saves them.',
        },
      },
    },
    requestState: await seal(env, 'mcp-resume', JSON.stringify(state)),
  };
}

export async function resume(env: Env, grant: string, opaque: unknown, args: unknown) {
  const plain =
    typeof opaque === 'string' && opaque.length < 2048 && (await open(env, 'mcp-resume', opaque));
  check(plain, 'Invalid review state');
  const state = JSON.parse(plain);
  check(
    state.grant === grant &&
      Date.parse(state.expires) > Date.now() &&
      state.hash === (await digest(JSON.stringify(args))),
    'Review expired or changed',
  );
  const result = await status(env, grant, state.id);
  return {
    id: state.id,
    ...result,
    ...(result.status === 'pending'
      ? { reviewUrl: reviewSite(env) + '/mcp/review/' + state.id, expiresAt: state.expires }
      : {}),
  };
}
