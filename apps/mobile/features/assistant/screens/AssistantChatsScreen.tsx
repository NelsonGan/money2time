import { Settings2, SquarePen, Trash2 } from 'lucide-react-native';
import { useMemo, useSyncExternalStore } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mascot } from '~/components/feedback/Mascot';
import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { HeaderIconButton, SettingsHeader, SettingsPageLayout } from '~/components/ui/settings';
import { useApp } from '~/context/AppContext';
import { useCloudSync } from '~/features/cloudSync/CloudSyncContext';
import { useSignedIn } from '~/features/cloudSync/components/SignInGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';

import { formatDayKey } from '../components/format';
import { currentAssistantThreadId } from '../lib/savedChat';
import { deleteThread, listThreads, subscribeThreads, type ThreadSummary } from '../lib/threads';

interface AssistantChatsScreenProps {
  onBack: () => void;
  onOpenThread: (threadId: string) => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
}

type DayGroup = 'today' | 'yesterday' | 'earlier';

function dayKey(at: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
}

function groupOf(at: number, now: Date): DayGroup {
  const day = dayKey(new Date(at));
  if (day === dayKey(now)) return 'today';
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  return day === dayKey(yesterday) ? 'yesterday' : 'earlier';
}

/** The time for today's and yesterday's chats, the date for older ones. */
function whenLabel(at: number, group: DayGroup, locale: string): string {
  const date = new Date(at);
  if (group !== 'earlier') {
    try {
      return date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });
    } catch {
      return date.toLocaleTimeString();
    }
  }
  return formatDayKey(dayKey(date));
}

/** The chats of the signed-in account's open ledger, kept on this phone. */
function useThreads(): ThreadSummary[] {
  const { settings } = useApp();
  const sync = useCloudSync();
  const signedIn = useSignedIn();
  const key = `${signedIn ? (sync.user?.id ?? '') : ''}:${settings.activeLedgerId ?? ''}`;
  // The list changes only through the store, which tells its listeners.
  const version = useSyncExternalStore(subscribeThreads, listVersion, listVersion);
  return useMemo(() => listThreads(key), [key, version]); // eslint-disable-line react-hooks/exhaustive-deps
}

let version = 0;
subscribeThreads(() => {
  version += 1;
});
function listVersion() {
  return version;
}

/**
 * Assistant › Chats: the chats kept on this phone, newest first and grouped
 * by day, to open again or delete. The gear opens the Assistant's settings.
 */
export function AssistantChatsScreen({
  onBack,
  onOpenThread,
  onNewChat,
  onOpenSettings,
}: AssistantChatsScreenProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { settings } = useApp();
  const threads = useThreads();
  const currentId = currentAssistantThreadId();
  const locale = settings.locale ?? I18n.locale ?? 'en';

  const groups = useMemo(() => {
    const now = new Date();
    const out: { group: DayGroup; items: ThreadSummary[] }[] = [];
    for (const thread of threads) {
      const group = groupOf(thread.updatedAt, now);
      const last = out.at(-1);
      if (last?.group === group) last.items.push(thread);
      else out.push({ group, items: [thread] });
    }
    return out;
  }, [threads]);

  const remove = (thread: ThreadSummary) => {
    void triggerHaptic('warning');
    Alert.alert(String(I18n.t('assistant.chats_delete_title')), thread.title, [
      { text: String(I18n.t('common.cancel')), style: 'cancel' },
      {
        text: String(I18n.t('common.delete')),
        style: 'destructive',
        onPress: () => {
          deleteThread(thread.id);
          void trackEvent(AnalyticsEvents.ASSISTANT_CHATS_DELETED, { scope: 'one' });
        },
      },
    ]);
  };

  const groupTitle: Record<DayGroup, string> = {
    today: String(I18n.t('common.today')),
    yesterday: String(I18n.t('common.yesterday')),
    earlier: String(I18n.t('assistant.chats_earlier')),
  };

  return (
    <SettingsPageLayout>
      <SettingsHeader
        title={I18n.t('assistant.chats')}
        onBack={onBack}
        rightAccessory={
          <HeaderIconButton
            onPress={onOpenSettings}
            icon={<Settings2 size={18} color={colors.textMuted} />}
            label={I18n.t('assistant.settings.title')}
          />
        }
      />
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 24 }}>
        {threads.length === 0 ? (
          <View className="items-center gap-2 px-8 pt-16">
            <Mascot name="presenting" size={84} />
            <Text variant="subheading" className="text-center">
              {I18n.t('assistant.chats_empty')}
            </Text>
          </View>
        ) : (
          <View className="gap-5 px-5 pt-2">
            {groups.map(({ group, items }) => (
              <View key={group} className="gap-2">
                <Text variant="label" tone="muted" className="px-1">
                  {groupTitle[group]}
                </Text>
                <View className="overflow-hidden rounded-2xl border border-border/45 bg-card">
                  {items.map((thread, index) => (
                    <View
                      key={thread.id}
                      className="flex-row items-center"
                      style={
                        index > 0
                          ? {
                              borderTopWidth: StyleSheet.hairlineWidth,
                              borderTopColor: withColorAlpha(colors.border, 0.8),
                            }
                          : undefined
                      }
                    >
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => {
                          void triggerHaptic('selection');
                          onOpenThread(thread.id);
                        }}
                        className="min-w-0 flex-1 flex-row items-center gap-2.5 py-3 pl-3.5 active:opacity-70"
                      >
                        {/* The open chat's dot; every row keeps its slot so titles line up. */}
                        <View
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor:
                              thread.id === currentId ? colors.primary : 'transparent',
                          }}
                        />
                        <View className="min-w-0 flex-1 gap-0.5">
                          <Text variant="body" numberOfLines={2} {...REPLAY_PRIVATE}>
                            {thread.title}
                          </Text>
                          <Text variant="caption" tone="muted">
                            {`${I18n.t(
                              thread.questions === 1
                                ? 'assistant.chats_questions_one'
                                : 'assistant.chats_questions_other',
                              { count: thread.questions },
                            )} · ${whenLabel(thread.updatedAt, group, locale)}`}
                          </Text>
                        </View>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={I18n.t('assistant.chats_delete_title')}
                        onPress={() => remove(thread)}
                        hitSlop={6}
                        className="h-11 w-11 items-center justify-center active:opacity-60"
                      >
                        <Trash2 size={17} color={colors.textMuted} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      <View className="px-5 pt-2" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            void triggerHaptic('selection');
            onNewChat();
          }}
          className="h-12 flex-row items-center justify-center gap-2 rounded-2xl active:opacity-70"
          style={{ backgroundColor: withColorAlpha(colors.primary, 0.1) }}
        >
          <SquarePen size={17} color={colors.primary} />
          <Text variant="bodyStrong" style={{ color: colors.primary }}>
            {I18n.t('assistant.new_chat')}
          </Text>
        </Pressable>
      </View>
    </SettingsPageLayout>
  );
}
