import type { RecurringCalendarDesign } from '~/constants/recurringCalendarDesigns';

/** The days of the month a preview puts its services on: spread out, none sharing one. */
export const SAMPLE_DAYS = [2, 6, 9, 14, 17, 22, 27] as const;

/**
 * The services each design's preview shows, by logo id. Popular ones, a set of
 * its own for every design, picked to read well at the size of a sticker.
 */
export const SAMPLE_LOGOS: Record<RecurringCalendarDesign, readonly string[]> = {
  spiral: [
    'global/duolingo',
    'global/youtube-premium',
    'global/icloud',
    'global/spotify',
    'global/canva',
    'global/netflix',
    'global/strava',
  ],
  // What a Malaysian home pays for.
  kuda: [
    'malaysia/astro',
    'global/youtube-premium',
    'malaysia/grab-my',
    'global/netflix',
    'malaysia/touch-n-go',
    'global/spotify',
    'malaysia/maxis',
  ],
  journal: [
    'global/notion',
    'global/duolingo',
    'global/evernote',
    'global/audible',
    'global/strava',
    'global/calm',
    'global/grammarly',
  ],
  poster: [
    'global/soundcloud',
    'global/crunchyroll',
    'global/playstation-plus',
    'global/duolingo',
    'global/nintendo-switch-online',
    'global/canva',
    'global/spotify',
  ],
  graph: [
    'global/github',
    'global/slack',
    'global/claude',
    'global/figma',
    'global/microsoft-365',
    'global/chatgpt',
    'global/zoom',
  ],
  midnight: [
    'global/netflix',
    'global/steam',
    'global/discord-nitro',
    'global/crunchyroll',
    'global/apple-tv-plus',
    'global/youtube-music',
    'global/disney-plus',
  ],
};
