import { useLayoutEffect, useRef } from 'react';

import { reportOverlayClosed, reportOverlayOpen } from '~/services/overlayPresence';

/**
 * Reports an overlay to `services/overlayPresence` while `visible` is true
 * (and for a moment after, while it animates out). Every React Native `Modal`
 * calls it; `ThemeModal` does so for the modals built on it.
 *
 * A layout effect, so the report lands in the same commit that shows the
 * overlay: a prompt that re-checks the screen after an `await` must not see a
 * sheet that is already presenting as closed. The token is kept for the
 * component's life, so an overlay reopened while it was still closing counts
 * as one overlay that never closed.
 */
export function useReportOverlay(visible: boolean): void {
  const tokenRef = useRef<symbol | null>(null);
  tokenRef.current ??= Symbol('overlay');

  useLayoutEffect(() => {
    if (!visible) return undefined;
    const token = tokenRef.current as symbol;
    reportOverlayOpen(token);
    return () => reportOverlayClosed(token);
  }, [visible]);
}
