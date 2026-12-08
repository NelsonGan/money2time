import { Search, Settings2, SquarePen, Trash2, X } from 'lucide-react-native';
import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mascot } from '~/components/feedback/Mascot';
import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { HeaderIconButton, SettingsHeader, SettingsPageLayout } from '~/components/ui/settings';
import { SINGLE_LINE_TEXT_INPUT_STYLE } from '~/components/ui/textInputStyles';
import { useApp } from '~/context/AppContext';
import { monthKeyLabel } from '~/features/budget/lib/format';
import { useCloudSync } from '~/features/cloudSync/CloudSyncContext';
import { useSignedIn } from '~/features/cloudSync/components/SignInGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

import { formatDayKey } from '../components/format';
import { currentAssistantThreadId } from '../lib/savedChat';
import {
  chatGroupOf,
  deleteThread,
  listThreads,
  subscribeThreads,
  type ThreadSummary,
} from '../lib/threads';

interface AssistantChatsScreenProps {
  onBack: () => void;
  onOpenThread: (threadId: string) => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
}

function dayKey(at: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
}

/** The time for today's chats, the weekday this week, the date before that. */
function whenLabel(at: number, group: string, locale: string): string {
  const date = new Date(at);
  try {
    if (group === 'today') {
      return date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });
    }
    if (group === 'yesterday' || group === 'week') {
      return date.toLocaleDateString(locale, { weekday: 'short' });
    }
  } catch {
    // An unknown locale: fall through to the plain date.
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

/** Width of the red Delete a row shows when swiped left. */
const DELETE_ACTION_WIDTH = 84;

/**
 * The red Delete behind a chat row. Hidden until the row moves: at rest its
 * colour would show as a red hairline round the row's rounded corners.
 */
function DeleteAction({
  progress,
  onPress,
}: {
  progress: SharedValue<number>;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  const shown = useAnimatedStyle(() => ({ opacity: progress.value > 0.01 ? 1 : 0 }));
  return (
    <Animated.View style={[{ width: DELETE_ACTION_WIDTH, backgroundColor: colors.error }, shown]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={I18n.t('common.delete')}
        onPress={onPress}
        className="flex-1 items-center justify-center gap-1"
      >
        <Trash2 size={17} color="#FFFFFF" />
        <Text variant="caption" className="font-medium text-white">
          {I18n.t('common.delete')}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

/**
 * A chat's row, which swipes left to show Delete as in Mail and Messages;
 * tapping Delete deletes the chat (the swipe was the confirmation).
 */
function SwipeToDelete({
  children,
  onDelete,
}: {
  children: React.ReactNode;
  onDelete: () => void;
}) {
  const colors = useThemeColors();
  const swipeRef = useRef<SwipeableMethods>(null);
  const remove = () => {
    swipeRef.current?.close();
    void triggerHaptic('warning');
    onDelete();
  };
  return (
    <ReanimatedSwipeable
      ref={swipeRef}
      friction={1.5}
      rightThreshold={DELETE_ACTION_WIDTH / 2}
      overshootRight={false}
      containerStyle={styles.swipeContainer}
      renderRightActions={(progress) => <DeleteAction progress={progress} onPress={remove} />}
    >
      {/* Opaque, so the Delete under it shows only as the row moves. */}
      <View style={{ backgroundColor: colors.background }}>{children}</View>
    </ReanimatedSwipeable>
  );
}

/**
 * Assistant › Chats, laid out like ChatGPT's history: a search field, New
 * chat, then plain one-line rows newest first under day headings. Tap a row
 * to carry on with it; swipe it left to delete it, or long-press it to be
 * asked first. The gear opens the Assistant's settings.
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
  const [query, setQuery] = useState('');

  const groups = useMemo(() => {
    const now = new Date();
    const needle = query.trim().toLocaleLowerCase();
    const out: { group: string; items: ThreadSummary[] }[] = [];
    for (const thread of threads) {
      if (needle && !thread.title.toLocaleLowerCase().includes(needle)) continue;
      const group = chatGroupOf(thread.updatedAt, now);
      const last = out.at(-1);
      if (last?.group === group) last.items.push(thread);
      else out.push({ group, items: [thread] });
    }
    return out;
  }, [query, threads]);

  const groupTitle = (group: string): string => {
    switch (group) {
      case 'today':
        return String(I18n.t('common.today'));
      case 'yesterday':
        return String(I18n.t('common.yesterday'));
      case 'week':
        return String(I18n.t('assistant.chats_week'));
      case 'month':
        return String(I18n.t('assistant.chats_month'));
      default:
        return monthKeyLabel(group, locale);
    }
  };

  const deleteNow = (thread: ThreadSummary) => {
    deleteThread(thread.id);
    void trackEvent(AnalyticsEvents.ASSISTANT_CHATS_DELETED, { scope: 'one' });
  };
  const remove = (thread: ThreadSummary) => {
    void triggerHaptic('warning');
    Alert.alert(String(I18n.t('assistant.chats_delete_title')), thread.title, [
      { text: String(I18n.t('common.cancel')), style: 'cancel' },
      {
        text: String(I18n.t('common.delete')),
        style: 'destructive',
        onPress: () => deleteNow(thread),
      },
    ]);
  };

  const newChat = () => {
    void triggerHaptic('selection');
    onNewChat();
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
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        {threads.length > 0 ? (
          <View className="px-5 pb-1 pt-1">
            <View style={[styles.search, { backgroundColor: withColorAlpha(colors.text, 0.05) }]}>
              <Search size={17} color={colors.textMuted} />
              <TextInput
                {...REPLAY_PRIVATE}
                value={query}
                onChangeText={setQuery}
                placeholder={I18n.t('assistant.chats_search')}
                placeholderTextColor={colors.textMuted}
                returnKeyType="search"
                autoCorrect={false}
                style={[SINGLE_LINE_TEXT_INPUT_STYLE, styles.searchInput, { color: colors.text }]}
              />
              {query.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={I18n.t('common.clear')}
                  onPress={() => setQuery('')}
                  hitSlop={8}
                >
                  <X size={16} color={colors.textMuted} />
                </Pressable>
              ) : null}
            </View>
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={newChat}
          className="mx-3 mt-2 flex-row items-center gap-3 rounded-2xl px-3 py-3 active:opacity-60"
        >
          <SquarePen size={20} color={colors.primary} />
          <Text variant="bodyStrong" style={{ color: colors.primary }}>
            {I18n.t('assistant.new_chat')}
          </Text>
        </Pressable>

        {threads.length === 0 ? (
          <View className="items-center gap-2 px-8 pt-16">
            <Mascot name="presenting" size={84} />
            <Text variant="subheading" className="text-center">
              {I18n.t('assistant.chats_empty')}
            </Text>
          </View>
        ) : groups.length === 0 ? (
          <Text variant="body" tone="muted" className="px-6 pt-6">
            {I18n.t('assistant.chats_no_match')}
          </Text>
        ) : (
          groups.map(({ group, items }) => (
            <View key={group} className="mt-4">
              <Text variant="caption" tone="muted" className="px-6 pb-1 font-semibold">
                {groupTitle(group)}
              </Text>
              {items.map((thread) => {
                const current = thread.id === currentId;
                return (
                  <SwipeToDelete key={thread.id} onDelete={() => deleteNow(thread)}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityHint={I18n.t('assistant.chats_delete_hint')}
                      accessibilityActions={[
                        { name: 'delete', label: String(I18n.t('common.delete')) },
                      ]}
                      onAccessibilityAction={(event) => {
                        if (event.nativeEvent.actionName === 'delete') remove(thread);
                      }}
                      onPress={() => {
                        void triggerHaptic('selection');
                        onOpenThread(thread.id);
                      }}
                      onLongPress={() => remove(thread)}
                      delayLongPress={350}
                      className="flex-row items-center gap-3 px-3 py-3 active:opacity-60"
                      style={
                        current
                          ? { backgroundColor: withColorAlpha(colors.primary, 0.1) }
                          : undefined
                      }
                    >
                      <Text
                        variant="body"
                        numberOfLines={1}
                        className="min-w-0 flex-1"
                        {...REPLAY_PRIVATE}
                      >
                        {thread.title}
                      </Text>
                      <Text
                        variant="caption"
                        tone="muted"
                        style={{ fontFamily: FONT.regular, fontWeight: '400' }}
                      >
                        {whenLabel(thread.updatedAt, group, locale)}
                      </Text>
                    </Pressable>
                  </SwipeToDelete>
                );
              })}
            </View>
          ))
        )}
      </ScrollView>
    </SettingsPageLayout>
  );
}

const styles = StyleSheet.create({
  swipeContainer: {
    borderRadius: 16,
    marginHorizontal: 12,
    overflow: 'hidden',
  },
  search: {
    alignItems: 'center',
    borderRadius: 14,
    flexDirection: 'row',
    gap: 10,
    height: 44,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    fontFamily: FONT.regular,
  },
});
