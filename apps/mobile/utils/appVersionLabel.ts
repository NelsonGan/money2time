/**
 * The version line under the User ID in Settings → Display: the store version,
 * its build number, and the over-the-air release running on top of it, so a
 * support reply can tell exactly which code a person has.
 *
 *   1.10.4 (245)        the store build as installed
 *   1.10.4 (245) · v12  with OTA release 12 applied
 */
export function formatAppVersion({
  version,
  build,
  otaRelease,
}: {
  version: string | null;
  build: string | null;
  otaRelease: number | null;
}): string | null {
  if (!version) return null;
  let label = build && build !== version ? `${version} (${build})` : version;
  if (otaRelease !== null) label += ` · v${otaRelease}`;
  return label;
}
