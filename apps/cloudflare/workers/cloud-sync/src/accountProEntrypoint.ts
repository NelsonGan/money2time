// RPC for other Workers on this account, reached only through a service
// binding (a named entrypoint has no public route). The receipt scanner binds
// it as CLOUD_SYNC_PRO so a phone that has Pro through its Cloud Sync account,
// and not from a purchase of its own, scans as Pro (README: Pro on every
// signed-in phone). The assistant also asks it which account a session
// token belongs to, so its credits follow the account across phones.

import { WorkerEntrypoint } from 'cloudflare:workers';

import type { Env } from './env';
import { installHasAccountPro } from './revenuecat';
import { authenticateBatch } from './session';

const MAX_TOKEN_CHARS = 4096;

export class AccountPro extends WorkerEntrypoint<Env> {
  /** Whether this App User ID gets Pro through the account it is signed in to. */
  async installHasPro(appUserId: string): Promise<boolean> {
    return installHasAccountPro(this.env, appUserId);
  }

  /** The account a session token (as the app sends it) belongs to, or null when it is not a live session. */
  async accountForSession(token: string): Promise<string | null> {
    if (typeof token !== 'string' || !token || token.length > MAX_TOKEN_CHARS) return null;
    const request = new Request('https://cloud-sync.internal/session', {
      headers: { authorization: `Bearer ${token}` },
    });
    const auth = await authenticateBatch(request, this.env, this.ctx);
    return auth?.user.id ?? null;
  }
}
