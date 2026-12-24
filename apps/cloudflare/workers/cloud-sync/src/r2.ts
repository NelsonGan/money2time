// One R2 call, tried again while R2 says to.

/**
 * R2 sometimes fails a call with "We encountered an internal error. Please try
 * again. (10001)" and succeeds when asked again. On 2026-11-06 a burst of these
 * failed image uploads and checks for several phones within seconds, each one
 * a 500 the app reported as a sync error. R2 ends every error message with its
 * code; these are the ones its docs say to retry (internal error, service
 * unavailable, too many requests). Anything else (a missing object, a bad
 * request) would fail the same way again. The last wait is about a second
 * because R2 allows about one write per second to the same object, the usual
 * cause of a too-many-requests answer.
 */
const RETRYABLE_R2_CODES = new Set(['10001', '10043', '10058']);
const R2_RETRY_DELAYS_MS = [200, 1000];

function isRetryableR2Error(error: unknown): boolean {
  const code = error instanceof Error ? /\((\d+)\)\s*$/.exec(error.message)?.[1] : undefined;
  return code !== undefined && RETRYABLE_R2_CODES.has(code);
}

/**
 * Runs one R2 call, again after a short wait while R2 says to try again. The
 * wait is jittered so the parallel calls of one request (and of other phones
 * hit by the same blip) do not all come back at the same moment.
 */
export async function withR2Retry<T>(call: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      const delay = R2_RETRY_DELAYS_MS[attempt];
      if (delay === undefined || !isRetryableR2Error(error)) throw error;
      await new Promise((resolve) => setTimeout(resolve, delay * (0.5 + Math.random())));
    }
  }
}
