import { useFonts } from 'expo-font';

import { DISPLAY_FONT, setWithoutDisplayFont } from '../lib/posterText';

/**
 * Loads the poster lettering, which only Wrapped uses, when Wrapped is about to
 * show. True once it can be drawn, or once it has failed: the phone's own font
 * then stands in rather than keeping the year shut.
 */
export function useWrappedFont(): boolean {
  const [loaded, error] = useFonts({
    [DISPLAY_FONT]: require('~/assets/fonts/SofiaSansXC-Black.ttf'),
  });
  // Before anything is laid out: the phone's font is far wider than the lettering.
  if (error !== null) setWithoutDisplayFont();
  return loaded || error !== null;
}
