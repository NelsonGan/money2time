/**
 * Runs the App Lock's biometric prompt one request at a time, and recovers
 * from a request that never reached the screen.
 *
 * On Android, androidx BiometricPrompt silently drops a request made while the
 * app is leaving the foreground (the screen went off, Home was pressed). Its
 * promise never settles, and expo-local-authentication refuses every later
 * request until the pending one is cancelled, so the lock screen used to stay
 * up until the app was force-closed.
 */

// How long a request must have been pending before an Unlock tap treats it as
// one that never reached the screen (rather than a quick double tap).
export const STALE_PROMPT_MS = 1500;
// Lets the old prompt's fragment detach, or Android won't show the new one.
export const RETRY_SETTLE_MS = 300;

export interface UnlockPrompterDeps {
  /** Shows the OS prompt; resolves true on success. May never settle. */
  authenticate: () => Promise<boolean>;
  /**
   * Drops the pending native request; resolves true when it did, so a new
   * one can start. False (e.g. iOS, which has no native cancel) keeps the
   * pending request rather than run two at once.
   */
  cancel: () => Promise<boolean>;
  wait?: (ms: number) => Promise<void>;
  now?: () => number;
}

export interface UnlockPrompter {
  /** Whether a request is still waiting for an answer. */
  readonly isAuthenticating: boolean;
  /**
   * Requests the prompt and resolves true when this request unlocked. Does
   * nothing while a request is pending, unless `fromButton`: a prompt on
   * screen covers the Unlock button, so a tap on it while a request has been
   * pending for a while means that request never showed, and it is replaced.
   */
  run: (fromButton?: boolean) => Promise<boolean>;
}

const defaultWait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function createUnlockPrompter({
  authenticate,
  cancel,
  wait = defaultWait,
  now = Date.now,
}: UnlockPrompterDeps): UnlockPrompter {
  let pending = false;
  let startedAt = 0;
  let attempt = 0;
  let replacing = false;

  return {
    get isAuthenticating() {
      return pending;
    },
    async run(fromButton = false) {
      if (replacing) return false;
      if (pending) {
        if (!fromButton || now() - startedAt < STALE_PROMPT_MS) return false;
        replacing = true;
        try {
          if (!(await cancel())) return false;
          await wait(RETRY_SETTLE_MS);
        } catch {
          return false;
        } finally {
          replacing = false;
        }
      }
      const current = ++attempt;
      pending = true;
      startedAt = now();
      try {
        return await authenticate();
      } catch {
        return false;
      } finally {
        // A dropped request settles after its replacement started; leave the
        // replacement's state alone.
        if (current === attempt) pending = false;
      }
    },
  };
}
