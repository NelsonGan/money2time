import { File, Paths } from 'expo-file-system/next';
import * as Sharing from 'expo-sharing';
import type { RefObject } from 'react';
import type { ViewInstance } from 'react-native';

import { withReportedOverlay } from '~/services/overlayPresence';

/**
 * Opens the share sheet with a picture of the view, as on screen. False when
 * the device cannot share a file. The file is deleted once the sheet closes.
 */
export async function shareViewImage(
  view: RefObject<ViewInstance | null>,
  name: string,
  dialogTitle: string,
): Promise<boolean> {
  if (!(await Sharing.isAvailableAsync())) return false;
  const { makeImageFromView } = await import('@shopify/react-native-skia');
  // Skia still types the ref as a legacy class component; it only passes
  // `current` to findNodeHandle, which accepts the host instance.
  const image = await makeImageFromView(view as unknown as Parameters<typeof makeImageFromView>[0]);
  const base64 = image?.encodeToBase64();
  if (!base64) throw new Error('The Wrapped card could not be captured');
  // A name of its own each time: iOS resends the last file it saw at a path.
  const file = new File(Paths.cache, `${name}-${Date.now()}.png`);
  try {
    file.create({ overwrite: true });
    await file.write(base64, { encoding: 'base64' });
    await withReportedOverlay(() =>
      Sharing.shareAsync(file.uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle }),
    );
    return true;
  } finally {
    try {
      file.delete();
    } catch {
      // Left in the cache, which the system empties.
    }
  }
}
