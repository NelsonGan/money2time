// RPC for other Workers on this account, reached only through a service
// binding (a named entrypoint has no public route). The receipt scanner binds
// it as CLOUD_SYNC_PRO so a phone that has Pro through its Cloud Sync account,
// and not from a purchase of its own, scans as Pro (README: Pro on every
// signed-in phone). The assistant asks it whose a session token is and whether
// that account has Pro: its credits belong to the account, so the Pro
// allowance follows the account's purchases, not the phone asking.

import { WorkerEntrypoint } from 'cloudflare:workers';

import type { Env } from './env';
import { installHasAccountPro, isAccountPro } from './revenuecat';
import { authenticateBatch } from './session';

const MAX_TOKEN_CHARS = 4096;

export class AccountPro extends WorkerEntrypoint<Env> {
  /** Whether this App User ID gets Pro through the account it is signed in to. */
  async installHasPro(appUserId: string): Promise<boolean> {
    return installHasAccountPro(this.env, appUserId);
  }

  /**
   * The account a session token (as the app sends it) belongs to and whether
   * it has Pro, or null when the token is not a live session.
   */
  async sessionAccount(token: string): Promise<{ accountId: string; isPro: boolean } | null> {
    if (typeof token !== 'string' || !token || token.length > MAX_TOKEN_CHARS) return null;
    const request = new Request('https://cloud-sync.internal/session', {
      headers: { authorization: `Bearer ${token}` },
    });
    const auth = await authenticateBatch(request, this.env, this.ctx);
    if (!auth) return null;
    return { accountId: auth.user.id, isPro: await isAccountPro(this.env, auth.user.id) };
  }
}
