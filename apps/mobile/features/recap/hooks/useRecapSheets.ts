import { type SkImage, useImage } from '@shopify/react-native-skia';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { RECAP_ART } from '../lib/recapArt';

interface RecapSheets {
  digits: SkImage | null;
  party: SkImage | null;
  /** Both can be drawn, or it is no use waiting for them any longer. */
  ready: boolean;
}

/** Far longer than a phone needs to read them: a failure must not keep the recap shut. */
const GIVE_UP_MS = 1500;

export const RecapSheetsContext = createContext<RecapSheets>({
  digits: null,
  party: null,
  ready: false,
});

/** Decodes the two tintable sheets, once for every canvas under their provider. */
export function useRecapSheetsLoader(): RecapSheets {
  const digits = useImage(RECAP_ART.digits);
  const party = useImage(RECAP_ART.party);
  const [gaveUp, setGaveUp] = useState(false);
  const loaded = digits !== null && party !== null;
  useEffect(() => {
    if (loaded) return undefined;
    const timer = setTimeout(() => setGaveUp(true), GIVE_UP_MS);
    return () => clearTimeout(timer);
  }, [loaded]);
  const ready = loaded || gaveUp;
  return useMemo(() => ({ digits, party, ready }), [digits, party, ready]);
}

export function useRecapSheets(): RecapSheets {
  return useContext(RecapSheetsContext);
}
