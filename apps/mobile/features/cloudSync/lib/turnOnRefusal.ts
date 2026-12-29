import type { PurchaseAccount } from '../services/cloudSyncApi';

/** What a refused Pro means for a phone that is turning Cloud Sync on. */
export type TurnOnRefusal =
  /** Its purchase is linked to another account: say so. */
  | 'elsewhere'
  /** The account's Pro is on its 5 phones already. */
  | 'limited'
  /** Get Pro is what is missing. */
  | 'needsPro'
  /** Nothing the user can act on but trying again. */
  | 'error';

/**
 * Reads the Worker's refusal. Get Pro (which the paused view offers, too) is
 * never the answer to a phone with its own purchase, or one whose store has not
 * answered yet: it would only say the phone is on Pro.
 */
export function turnOnRefusal(refusal: {
  purchaseAccounts?: readonly PurchaseAccount[];
  phoneLimited: boolean;
  storePro: boolean;
  storeKnown: boolean;
}): TurnOnRefusal {
  if (refusal.purchaseAccounts?.length) return 'elsewhere';
  if (refusal.storePro || !refusal.storeKnown) return 'error';
  return refusal.phoneLimited ? 'limited' : 'needsPro';
}
