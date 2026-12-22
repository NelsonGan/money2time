/** The angle between one seed and the next in a real sunflower head, in radians. */
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export interface Seed {
  x: number;
  y: number;
  r: number;
}

/**
 * One seed per day in the golden-angle spiral, 1 January in the middle and 31
 * December on the rim, inside a circle of `radius` around the origin. Seeds
 * grow outwards, as they do on the flower.
 */
export function sunflowerSeeds(count: number, radius: number): Seed[] {
  // The spacing of the spiral, less room for the outermost seeds' own size.
  const spacing = radius / Math.sqrt(count + 36);
  return Array.from({ length: count }, (_, index) => {
    const distance = spacing * Math.sqrt(index + 0.6);
    const angle = index * GOLDEN_ANGLE;
    return {
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      r: spacing * (0.62 + 0.26 * (index / count)),
    };
  });
}
