import { requireOptionalNativeModule } from 'expo';

/**
 * Where this iOS install came from. iOS only: Android cannot tell a Play
 * testing track from a production install, so it has no such module and
 * reads as not TestFlight. Null on Android and web, in tests, and in builds
 * made before the module existed.
 */
export type InstallSourceNativeModule = {
  /** True in a TestFlight install, false from the App Store or a simulator. */
  isTestFlight(): boolean;
};

export function getInstallSourceModule(): InstallSourceNativeModule | null {
  return requireOptionalNativeModule<InstallSourceNativeModule>('InstallSource');
}
