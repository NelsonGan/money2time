import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '~/components/ui';
import {
  FormSwitchRow,
  SettingsHeader,
  SettingsPageLayout,
  SettingsSection,
  useSettingsBottomNavInset,
} from '~/components/ui/settings';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';

import {
  type AssistantPrefs,
  type AssistantSwitch,
  setAssistantPref,
  useAssistantPrefs,
} from '../lib/prefs';
import { forgetAssistantChat } from '../lib/savedChat';
import { deleteAllThreads } from '../lib/threads';

/** A card of switch rows, with hairlines between them. */
function SwitchCard({
  rows,
  prefs,
}: {
  rows: { key: AssistantSwitch; label: string; info: string; disabled?: boolean }[];
  prefs: AssistantPrefs;
}) {
  const colors = useThemeColors();
  return (
    <View className="rounded-2xl border border-border/30 bg-card px-4">
      {rows.map((row, index) => (
        <View
          key={row.key}
          className="py-3.5"
          style={
            index > 0
              ? {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: withColorAlpha(colors.border, 0.8),
                }
              : undefined
          }
        >
          <FormSwitchRow
            label={row.label}
            info={row.info}
            // A switch that does nothing now shows off, as the app treats it.
            value={prefs[row.key] && !row.disabled}
            disabled={row.disabled}
            onValueChange={(value) => {
              setAssistantPref(row.key, value);
              void trackEvent(AnalyticsEvents.ASSISTANT_SETTING_CHANGED, {
                setting: row.key,
                enabled: value,
              });
            }}
          />
        </View>
      ))}
    </View>
  );
}

/** Assistant › Settings: how the Assistant shows up and what it keeps. */
export function AssistantSettingsScreen({ onBack }: { onBack: () => void }) {
  const colors = useThemeColors();
  const prefs = useAssistantPrefs();
  const bottomNavInset = useSettingsBottomNavInset();
  const t = (key: string) => String(I18n.t(`assistant.settings.${key}`));

  const deleteAll = () => {
    void triggerHaptic('warning');
    Alert.alert(t('delete_all_title'), t('delete_all_message'), [
      { text: String(I18n.t('common.cancel')), style: 'cancel' },
      {
        text: String(I18n.t('common.delete')),
        style: 'destructive',
        onPress: () => {
          forgetAssistantChat();
          deleteAllThreads();
          void trackEvent(AnalyticsEvents.ASSISTANT_CHATS_DELETED, { scope: 'all' });
        },
      },
    ]);
  };

  return (
    <SettingsPageLayout>
      <SettingsHeader title={t('title')} onBack={onBack} />
      <ScrollView
        className="flex-1"
        contentContainerStyle={[{ paddingBottom: 48 }, bottomNavInset]}
      >
        <View className="px-5">
          <SettingsSection className="mt-3 gap-2" title={t('section_pages')} showAccent={false}>
            <SwitchCard
              prefs={prefs}
              rows={[
                { key: 'floatingButton', label: t('floating'), info: t('floating_info') },
                {
                  key: 'pageQuestionsNewChat',
                  label: t('new_chat'),
                  info: t('new_chat_info'),
                  // Without kept chats the chat before would be lost: page questions carry on in it.
                  disabled: !prefs.keepHistory,
                },
              ]}
            />
          </SettingsSection>
          <SettingsSection className="mt-6 gap-2" title={t('section_chat')} showAccent={false}>
            <SwitchCard
              prefs={prefs}
              rows={[{ key: 'keepHistory', label: t('history'), info: t('history_info') }]}
            />
          </SettingsSection>
          <Pressable
            accessibilityRole="button"
            onPress={deleteAll}
            className="mt-6 rounded-2xl border border-border/30 bg-card px-4 py-3.5 active:opacity-70"
          >
            <Text variant="body" style={{ color: colors.error }}>
              {t('delete_all')}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SettingsPageLayout>
  );
}
