// RPC for other Workers on this account, reached only through a service
// binding (a named entrypoint has no public route). The receipt scanner binds
// it as CLOUD_SYNC_PRO so a phone that has Pro through its Cloud Sync account,
// and not from a purchase of its own, scans as Pro (README: Pro on every
// signed-in phone).

import { WorkerEntrypoint } from 'cloudflare:workers';

import type { Env } from './env';
import { installHasAccountPro } from './revenuecat';

export class AccountPro extends WorkerEntrypoint<Env> {
  /** Whether this App User ID gets Pro through the account it is signed in to. */
  async installHasPro(appUserId: string): Promise<boolean> {
    return installHasAccountPro(this.env, appUserId);
  }
}
