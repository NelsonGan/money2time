// Asks the app to open a ledger from outside React (a deep link): AppContext
// switches to it, as the ledger switcher does.

type Listener = (ledgerId: string) => void;

const listeners = new Set<Listener>();

export function requestOpenLedger(ledgerId: string): void {
  listeners.forEach((listener) => listener(ledgerId));
}

export function subscribeLedgerRequests(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
