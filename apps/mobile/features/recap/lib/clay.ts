import type { BoxShadowValue } from 'react-native';

/**
 * Clay for shapes the app draws itself (balls, bars, tiles): a soft light from
 * the top left, shade gathering at the lower right, and a shadow underneath,
 * matching the light on the recap's rendered parts. `size` is the shape's
 * short side.
 */
export function clayShadow(size: number, lift = 1): BoxShadowValue[] {
  return [
    {
      offsetX: 0,
      offsetY: size * 0.05 * lift,
      blurRadius: size * 0.11 * lift,
      color: 'rgba(58, 12, 44, 0.30)',
    },
    {
      inset: true,
      offsetX: -size * 0.05,
      offsetY: -size * 0.08,
      blurRadius: size * 0.17,
      color: 'rgba(74, 14, 48, 0.30)',
    },
    {
      inset: true,
      offsetX: size * 0.045,
      offsetY: size * 0.055,
      blurRadius: size * 0.13,
      color: 'rgba(255, 255, 255, 0.42)',
    },
  ];
}
