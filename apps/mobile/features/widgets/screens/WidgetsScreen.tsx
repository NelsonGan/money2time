import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';

import { ClayIcon, SettingsRow, SettingsRowGroup, SettingsRowsPage } from '~/components/ui';
import { I18n } from '~/lib/i18n';
import { getCurrentLiveActivity, isLiveActivityAvailable } from '~/services/liveActivity';

interface WidgetsScreenProps {
  onBack: () => void;
  onOpenLiveEarnings: () => void;
}

/**
 * The hub for everything widget-shaped. Deliberately a list rather than the
 * live-earnings screen itself: there is one Lock Screen widget today and more
 * to come, and a page that grows a second entry should not have to be taken
 * apart to make room for it.
 */
export function WidgetsScreen({ onBack, onOpenLiveEarnings }: WidgetsScreenProps) {
  const [liveRunning, setLiveRunning] = useState(false);

  // Read-only: the detail screen owns the activity, so the hub only asks
  // ActivityKit whether one is on rather than mounting a second controller
  // that would push its own updates. Re-read on focus so coming back from
  // starting or stopping one lands on the truth.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      void getCurrentLiveActivity().then((session) => {
        if (active) setLiveRunning(session !== null);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <SettingsRowsPage title={I18n.t('widgets.settings_title')} onBack={onBack}>
      {/* Android has no Live Activities. Settings already hides the tile that
          leads here, so this is belt and braces rather than the only guard, but
          it keeps the page honest if it is ever reached another way. */}
      {isLiveActivityAvailable ? (
        <SettingsRowGroup>
          <SettingsRow
            leading={<ClayIcon name="money-time/alarm-clock-coin" size={28} flatSize={20} />}
            label={I18n.t('widgets.live.title')}
            info={I18n.t('widgets.live.subtitle')}
            value={liveRunning ? I18n.t('widgets.live.badge_on') : undefined}
            onPress={onOpenLiveEarnings}
          />
        </SettingsRowGroup>
      ) : null}
    </SettingsRowsPage>
  );
}
