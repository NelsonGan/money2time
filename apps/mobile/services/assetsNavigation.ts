import { requestOpenTab } from '~/services/tabNavigation';

// Holds the request until the Accounts page reads it: opening that tab resets
// the page to its first sub-tab, which is where it looks for one.
let investmentsRequested = false;

/** Opens the Accounts page on its Investments tab. */
export function requestOpenInvestments(): void {
  investmentsRequested = true;
  requestOpenTab('accounts');
}

/** Reads and clears a request to open on Investments. */
export function consumeInvestmentsRequest(): boolean {
  const requested = investmentsRequested;
  investmentsRequested = false;
  return requested;
}
