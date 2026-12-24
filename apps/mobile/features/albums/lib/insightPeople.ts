/**
 * The people an album's Insights charts draw, and the colour each gets: the
 * user the theme's, everyone else their avatar's.
 */

import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { AVATAR_COLORS, avatarColor } from '~/features/transactions/lib/personAvatar';

/** Who a row is: the user (their photo, the theme's colour) or someone else (their colour). */
export interface InsightPerson {
  key: string;
  name: string;
  isSelf: boolean;
}

export function personColor(person: InsightPerson, primary: string): string {
  return person.isSelf ? primary : avatarColor(debtPartyKey(person.name));
}

function rgbOf(color: string): [number, number, number] | null {
  const hex = /^#([0-9a-f]{6})/i.exec(color)?.[1];
  if (!hex) return null;
  const value = parseInt(hex, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** Hue in degrees and saturation 0-1, or null when not a `#RRGGBB` colour. */
function hueOf(color: string): { hue: number; saturation: number } | null {
  const rgb = rgbOf(color);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((value) => value / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta === 0) return { hue: 0, saturation: 0 };
  const hue =
    max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return { hue: (hue * 60 + 360) % 360, saturation: delta / max };
}

/** Whether two colours would read as one line on a chart: close in hue (or both near grey). */
function looksAlike(a: string, b: string): boolean {
  const x = hueOf(a);
  const y = hueOf(b);
  if (!x || !y) return a === b;
  if (x.saturation < 0.2 || y.saturation < 0.2) return x.saturation < 0.2 && y.saturation < 0.2;
  const gap = Math.abs(x.hue - y.hue);
  return Math.min(gap, 360 - gap) < 22;
}

/**
 * A colour per person for lines drawn together: their own where it stands
 * apart, else the first avatar colour that does (two names can hash to one
 * colour, and some sit close to the theme's).
 */
export function distinctPersonColors(
  people: readonly InsightPerson[],
  primary: string,
): Map<string, string> {
  const out = new Map<string, string>();
  const used: string[] = [];
  const self = people.find((person) => person.isSelf);
  if (self) {
    out.set(self.key, primary);
    used.push(primary);
  }
  for (const person of people) {
    if (person.isSelf) continue;
    const own = personColor(person, primary);
    const color = used.some((taken) => looksAlike(taken, own))
      ? (AVATAR_COLORS.find((candidate) => !used.some((taken) => looksAlike(taken, candidate))) ??
        own)
      : own;
    out.set(person.key, color);
    used.push(color);
  }
  return out;
}
