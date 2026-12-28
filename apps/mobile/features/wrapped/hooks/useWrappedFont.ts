import { useFonts } from 'expo-font';

import { DISPLAY_FONT } from '../lib/posterText';

/**
 * Loads the poster lettering, which only Wrapped uses, when Wrapped is about to
 * show. True once it can be drawn, or once it has failed: the phone's own font
 * then stands in rather than keeping the year shut.
 */
export function useWrappedFont(): boolean {
  const [loaded, error] = useFonts({
    [DISPLAY_FONT]: require('~/assets/fonts/SofiaSansXC-Black.ttf'),
  });
  return loaded || error !== null;
}
