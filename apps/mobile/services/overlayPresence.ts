/**
 * Which overlays are on screen right now: every React Native `Modal` (each
 * `ThemeModal`, the date pickers, tooltips, celebrations), the full-screen
 * voice capture, and the system sheets the app presents (photo and document
 * pickers, the share sheet; `withReportedOverlay`). `Alert.alert` is left out on
 * purpose: React Native shows it in its own window, so a route presented under
 * it cannot clash with it. An app-level prompt that pushes a route by itself, at a moment
 * the user did not choose (the periodic paywall, the auto-log limit paywall),
 * checks this first, so it never covers a sheet the user is working in. Over a
 * `Modal` that would also present a native modal route on top of a native
 * modal, which iOS cannot do.
 *
 * Like `globalPromptCoordinator`, it only reports: nothing here hides or blocks
 * an overlay.
 */

/**
 * How long a closed overlay still counts as open: a `Modal` keeps animating out
 * after `visible` turns false, and a route presented during that dismiss is
 * what leaves iOS with an invisible modal. Matches `ROOT_SCREEN_SETTLE_MS`.
 */
export const OVERLAY_CLOSE_SETTLE_MS = 800;

const openOverlays = new Set<symbol>();
const closing = new Map<symbol, ReturnType<typeof setTimeout>>();
const closeListeners = new Set<() => void>();

export function reportOverlayOpen(token: symbol): void {
  const timer = closing.get(token);
  if (timer) {
    clearTimeout(timer);
    closing.delete(token);
  }
  openOverlays.add(token);
}

/** Stops counting the overlay once its dismiss has had time to finish. */
export function reportOverlayClosed(token: symbol): void {
  if (!openOverlays.has(token) || closing.has(token)) return;
  closing.set(
    token,
    setTimeout(() => {
      closing.delete(token);
      openOverlays.delete(token);
      closeListeners.forEach((listener) => listener());
    }, OVERLAY_CLOSE_SETTLE_MS),
  );
}

/** Called each time an overlay stops counting as open, for a prompt that waits its turn. */
export function subscribeOverlayClosed(listener: () => void): () => void {
  closeListeners.add(listener);
  return () => {
    closeListeners.delete(listener);
  };
}

export function isAnyOverlayOpen(): boolean {
  return openOverlays.size > 0;
}

/**
 * Reports a system sheet (an image or document picker, the share sheet) for as
 * long as `present` runs: these resolve once the sheet is dismissed.
 */
export async function withReportedOverlay<T>(present: () => Promise<T>): Promise<T> {
  const token = Symbol('system-sheet');
  reportOverlayOpen(token);
  try {
    return await present();
  } finally {
    reportOverlayClosed(token);
  }
}

/** Test-only: clear all tracked state between cases. */
export function resetOverlayPresence(): void {
  closing.forEach((timer) => clearTimeout(timer));
  closing.clear();
  openOverlays.clear();
  closeListeners.clear();
}
