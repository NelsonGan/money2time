import * as Clipboard from 'expo-clipboard';
import { Check, Copy, UserRound } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Pressable } from 'react-native';

import { SettingsRow, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

/**
 * The app user ID, for support. The complete one stays private: what is copied
 * is deliberately the same suffix that is on screen.
 */
export function UserIdRow() {
  const { settings } = useApp();
  const themeColors = useThemeColors();
  const [copied, setCopied] = useState(false);
  const suffix = settings.appUserId?.trim().slice(-8) || null;

  useEffect(() => {
    if (!copied) return undefined;
    const timeout = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timeout);
  }, [copied]);

  return (
    <SettingsRow icon={UserRound} label={I18n.t('settings.user_id')}>
      <Text variant="body" tone="muted" className="shrink" selectable numberOfLines={1}>
        {suffix ? `••••${suffix}` : I18n.t('settings.user_id_unavailable')}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${I18n.t(copied ? 'common.copied' : 'common.copy')}, ${I18n.t('settings.user_id')}`}
        disabled={!suffix}
        hitSlop={14}
        onPress={() => {
          if (!suffix) return;
          void Clipboard.setStringAsync(suffix);
          setCopied(true);
          void triggerHaptic('selection');
        }}
      >
        {copied ? (
          <Check size={16} color={themeColors.success} strokeWidth={2.25} />
        ) : (
          <Copy size={16} color={themeColors.textMuted} strokeWidth={2.1} />
        )}
      </Pressable>
    </SettingsRow>
  );
}
