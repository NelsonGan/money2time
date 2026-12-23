import { CircleUserRound } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import { SettingsRow, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { FONT } from '~/utils/fonts';

import { useCloudSync, useCloudSyncEnabled } from '../CloudSyncContext';

/**
 * The account on the Settings profile card: who is signed in, or a Sign in
 * link. Both open the Account page, where the account is managed. Hidden in
 * builds without Cloud Sync and while the session loads, so it never flashes
 * the wrong state.
 */
export function ProfileAccountRow({ onOpenAccount }: { onOpenAccount: () => void }) {
  const enabled = useCloudSyncEnabled();
  const { status, user } = useCloudSync();
  const colors = useThemeColors();

  if (!enabled || status === 'unavailable' || status === 'loading') return null;
  const signedOut = status === 'signedOut';

  return (
    <View className="border-t border-border/40">
      <SettingsRow
        leading={
          <View className="w-5 items-center">
            <CircleUserRound size={17} color={colors.textMuted} />
          </View>
        }
        label={I18n.t('settings.account_title')}
        accessibilityValue={signedOut ? I18n.t('settings.account_sign_in') : user?.email}
        onPress={onOpenAccount}
      >
        {signedOut ? (
          <Text variant="body" style={{ color: colors.primary, fontFamily: FONT.semibold }}>
            {I18n.t('settings.account_sign_in')}
          </Text>
        ) : user?.email ? (
          <Text
            {...REPLAY_PRIVATE}
            variant="body"
            tone="muted"
            numberOfLines={1}
            ellipsizeMode="middle"
            className="max-w-[65%]"
          >
            {user.email}
          </Text>
        ) : null}
      </SettingsRow>
    </View>
  );
}
