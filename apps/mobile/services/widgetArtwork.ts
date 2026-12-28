/** Web and test stand-in for widgetArtwork.native.ts: there are no widgets to draw for. */
import type { WidgetArtwork } from './widgets/artwork';

export async function writeWidgetArtwork(
  _artwork: readonly WidgetArtwork[],
  _options?: { isAll?: boolean },
): Promise<boolean> {
  return false;
}
