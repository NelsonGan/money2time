const drainListeners = new Set<() => void>();

/** Ask the mounted drain to run now (a setup test alert). */
export function requestPaymentAlertDrain() {
  drainListeners.forEach((listener) => listener());
}

export function subscribePaymentAlertDrain(listener: () => void): () => void {
  drainListeners.add(listener);
  return () => {
    drainListeners.delete(listener);
  };
}

/** What the pipeline made of the setup screen's test alert. */
export interface TestAlertResult {
  capturedAt: string;
  amount: number | null;
  currency: string | null;
  counterparty: string | null;
  accountId: string | null;
  categoryId: string | null;
  wouldLog: boolean;
  scanFailed?: boolean;
  /**
   * Whether the text that arrived is the text the setup screen posted. False
   * when the phone hid or rewrote it on its way to the listener. Undefined when
   * the screen registered no text (a test from an older session).
   */
  textMatches?: boolean;
  /** Amount candidates in everything that arrived, extras included (diagnostics only). */
  amountCount?: number;
  /** Fields that arrived beside the body, such as a sub-text the phone added (diagnostics only). */
  extraCount?: number;
}

let expectedTestAlertBody: string | null = null;

/** The body the setup screen is about to post, so its preview can tell whether it arrived intact. */
export function setExpectedTestAlertBody(body: string | null) {
  expectedTestAlertBody = body;
}

export function getExpectedTestAlertBody(): string | null {
  return expectedTestAlertBody;
}

/** A slow or queued test must not complete a later setup attempt. */
export function isCurrentTestAlertResult(result: TestAlertResult, startedAt: number | null) {
  return startedAt !== null && Date.parse(result.capturedAt) >= startedAt;
}

const testListeners = new Set<(result: TestAlertResult) => void>();

export function emitTestAlertResult(result: TestAlertResult) {
  testListeners.forEach((listener) => listener(result));
}

export function subscribeTestAlertResult(listener: (result: TestAlertResult) => void): () => void {
  testListeners.add(listener);
  return () => {
    testListeners.delete(listener);
  };
}
