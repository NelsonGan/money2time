import { Platform } from 'react-native';

type GlassNavView = typeof import('expo-glass-effect').GlassView;

let cachedGlassView: GlassNavView | null | undefined;

/** Use the native effect only when both the compiled app and iOS support it. */
export function getLiquidGlassNavView(): GlassNavView | null {
  if (cachedGlassView !== undefined) return cachedGlassView;
  cachedGlassView = null;
  if (Platform.OS !== 'ios') return null;

  try {
    // Defer loading the native view so older binaries without this module can
    // render the blurred fallback after an over-the-air update.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const glass = require('expo-glass-effect') as typeof import('expo-glass-effect');
    if (glass.isLiquidGlassAvailable() && glass.isGlassEffectAPIAvailable()) {
      cachedGlassView = glass.GlassView;
    }
  } catch {
    // The native module is not present in this build.
  }

  return cachedGlassView;
}

type BlurNavView = typeof import('expo-blur').BlurView;
let cachedBlurNavView: BlurNavView | null | undefined;

/** The blurred fallback behind glass surfaces where Liquid Glass is missing (iOS only). */
export function getBlurNavView(): BlurNavView | null {
  if (cachedBlurNavView !== undefined) return cachedBlurNavView;
  cachedBlurNavView = null;
  // expo-blur 58 only blurs on Android inside an explicit BlurTargetView and
  // otherwise draws just its tint, so Android uses the solid fallback surface.
  // (expo-blur 15 blurred the whole window instead, which crashed release
  // builds when R8 renamed the class it scoped to; see the keep-rules test.)
  if (Platform.OS === 'android') return cachedBlurNavView;
  try {
    // Older binaries may have Liquid Glass but not the newer blur module.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    cachedBlurNavView = (require('expo-blur') as typeof import('expo-blur')).BlurView;
  } catch {
    // Keep the translucent surface available until a native rebuild arrives.
  }
  return cachedBlurNavView;
}
