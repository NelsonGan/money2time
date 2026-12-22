import type { RecapSlideId } from './recapSlides';

/**
 * The year is told as one day: the sky goes from midnight through dawn, noon
 * and dusk back to midnight as the slides go by.
 */
interface RecapSky {
  /** Top, middle and bottom of the gradient. */
  stops: [string, string, string];
  /** Strength of the light rays behind the hero, 0..1. */
  rays: number;
  stars: number;
  /** Where the rays meet and the hand turns, down the screen: behind the hero. */
  focus: number;
  /** Text on this sky: cream on the dark ones, plum on the bright ones. */
  ink: 'light' | 'dark';
}

export const RECAP_SKIES: Record<RecapSlideId, RecapSky> = {
  cover: {
    focus: 0.47,
    stops: ['#1E1250', '#3F1A66', '#8A2467'],
    rays: 0.55,
    stars: 1,
    ink: 'light',
  },
  total: {
    focus: 0.45,
    stops: ['#2A0F5C', '#A01F78', '#FF5A55'],
    rays: 0.6,
    stars: 0.35,
    ink: 'light',
  },
  clock: {
    focus: 0.575,
    stops: ['#FFC98C', '#FF9163', '#FF5358'],
    rays: 0.18,
    stars: 0,
    ink: 'dark',
  },
  guess: { focus: 0.5, stops: ['#4FB4E0', '#9ADCE4', '#FFE9BD'], rays: 0.3, stars: 0, ink: 'dark' },
  balls: {
    focus: 0.55,
    stops: ['#FFDF45', '#FFC425', '#FF9F1F'],
    rays: 0.28,
    stars: 0,
    ink: 'dark',
  },
  days: {
    focus: 0.48,
    stops: ['#04635A', '#2C9A5C', '#A2D43A'],
    rays: 0.22,
    stars: 0,
    ink: 'light',
  },
  happy: {
    focus: 0.33,
    stops: ['#FF8FA0', '#FFB38A', '#FFE3A6'],
    rays: 0.5,
    stars: 0,
    ink: 'dark',
  },
  keep: {
    focus: 0.33,
    stops: ['#4A2280', '#BE3377', '#FF9D50'],
    rays: 0.4,
    stars: 0.15,
    ink: 'light',
  },
  bird: {
    focus: 0.5,
    stops: ['#1E1250', '#5B2180', '#D63B72'],
    rays: 0.75,
    stars: 0.8,
    ink: 'light',
  },
  share: {
    focus: 0.42,
    stops: ['#150C3C', '#2D1A5C', '#6A2168'],
    rays: 0.4,
    stars: 1,
    ink: 'light',
  },
};

export function skyInk(slide: RecapSlideId): string {
  return RECAP_SKIES[slide].ink === 'light' ? '#FFF6E3' : '#4B1430';
}

/** `#RRGGBB` as three 0..1 floats, the way the sky shader takes colours. */
export function shaderColor(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}
