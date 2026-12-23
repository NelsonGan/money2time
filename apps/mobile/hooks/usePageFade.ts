import { useMemo } from 'react';

import { getThemeCssVars } from '~/constants/designSystem';
import { useResolvedTheme, useThemeColor } from '~/context/ThemeContext';

/**
 * The page's background, solid and clear, for what has to blend into it: a
 * fade, or a hole punched in a card. The variable `bg-background` reads
 * ("40 35% 97%"), which `colors.background` is not, so no edge shows.
 */
export function usePageFade(): { solid: string; clear: string } {
  const theme = useResolvedTheme();
  const themeColor = useThemeColor();
  return useMemo(() => {
    const hsl = getThemeCssVars(themeColor, theme)['--background']!.split(' ').join(', ');
    return { solid: `hsl(${hsl})`, clear: `hsla(${hsl}, 0)` };
  }, [theme, themeColor]);
}
