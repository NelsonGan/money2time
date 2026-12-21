import * as Application from 'expo-application';
import { useMemo } from 'react';

import { getRunningOtaRelease } from '~/services/otaUpdates';
import { formatAppVersion } from '~/utils/appVersionLabel';

/**
 * `1.11.1 (412) · v12`, as Settings and the Version page show it. Fixed for
 * the whole launch: a downloaded OTA runs only after a restart.
 */
export function useAppVersionLabel(): string | null {
  return useMemo(
    () =>
      formatAppVersion({
        version: Application.nativeApplicationVersion,
        build: Application.nativeBuildVersion,
        otaRelease: getRunningOtaRelease(),
      }),
    [],
  );
}
