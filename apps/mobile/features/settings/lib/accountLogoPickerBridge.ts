// The account logo picker hands its result back through an `onSelect` callback
// and receives the currently-selected id. The callback is non-serializable, so
// passing it as a navigation param would trip React Navigation's
// non-serializable-state warning and churn the navigation state (causing
// re-renders/flashes). The hand-off rides this module-level bridge instead and
// the route carries no params (mirroring categoryAllocationBridge).
export interface AccountLogoPickerSession {
  selectedLogoId: string | null;
  onSelect: (logoId: string | null) => void;
  /** For an investment: open on brokers and exchanges rather than the country's banks. */
  investing?: boolean;
}

let pending: AccountLogoPickerSession | null = null;

/** Stash the hand-off right before navigating to the logo picker. */
export function setPendingAccountLogoPicker(session: AccountLogoPickerSession) {
  pending = session;
}

/** Reads and clears the pending hand-off (null after a cold state restore). */
export function consumePendingAccountLogoPicker(): AccountLogoPickerSession | null {
  const session = pending;
  pending = null;
  return session;
}
