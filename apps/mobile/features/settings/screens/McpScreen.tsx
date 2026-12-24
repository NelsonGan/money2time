import * as Clipboard from 'expo-clipboard';
import { BookOpen, Check, ChevronRight, Copy, ExternalLink } from 'lucide-react-native';
import { type ReactNode, useEffect, useState } from 'react';
import { AccessibilityInfo, Alert, Linking, Pressable, ScrollView, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import {
  SettingsHeader,
  SettingsPageLayout,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { ClayIcon } from '~/components/ui/ClayIcon';
import {
  CloudSyncStateIcon,
  useCloudSyncState,
} from '~/features/cloudSync/components/CloudSyncStateIcon';
import { AI_LINKS, openAssistant } from '~/features/settings/lib/assistantLinks';
import { TUTORIALS } from '~/features/tutorials/content/tutorials';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';

const assistantGuides = TUTORIALS.filter((tutorial) => tutorial.assistant);

const origin = 'https://mcp.money2time.com';
const endpoint = origin + '/mcp';

function Step({
  number,
  text,
  done = false,
  children,
}: {
  number: number;
  text: string;
  /** Swaps the number for a green check. */
  done?: boolean;
  children?: ReactNode;
}) {
  const colors = useThemeColors();
  return (
    <View className="flex-row items-start gap-3">
      <View
        className="size-7 items-center justify-center rounded-full"
        style={{ backgroundColor: withColorAlpha(done ? colors.success : colors.primary, 0.12) }}
      >
        {done ? (
          <Check size={16} color={colors.success} strokeWidth={3} />
        ) : (
          <Text variant="bodyStrong" tone="primary">
            {number}
          </Text>
        )}
      </View>
      <View className="flex-1 gap-2 pt-0.5">
        <Text variant="body">{text}</Text>
        {children}
      </View>
    </View>
  );
}

/** Step 1's link to Cloud Sync, with its live status so the user sees whether it's on. */
function CloudSyncStatusRow({ onPress }: { onPress: () => void }) {
  const state = useCloudSyncState();
  const colors = useThemeColors();
  const title = I18n.t('cloud_sync.tile_label');
  const statusText = state?.statusText;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        statusText ? I18n.t('cloud_sync.profile_a11y_label', { status: statusText }) : title
      }
      accessibilityHint={I18n.t('cloud_sync.profile_a11y_hint')}
      accessibilityState={{ busy: state?.tone === 'busy' }}
      testID="mcp-cloud-sync"
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      className="min-h-14 flex-row items-center gap-3 rounded-2xl border border-border/50 bg-background pl-3 pr-2 active:opacity-70"
    >
      {state ? (
        <View
          className="size-8 items-center justify-center rounded-full"
          style={{ backgroundColor: withColorAlpha(state.tint, 0.12) }}
        >
          <CloudSyncStateIcon tone={state.tone} tint={state.tint} />
        </View>
      ) : null}
      <Text variant="bodyStrong" numberOfLines={1} className="flex-1">
        {title}
      </Text>
      {state && statusText ? (
        <Text variant="body" numberOfLines={1} className="shrink" style={{ color: state.tint }}>
          {statusText}
        </Text>
      ) : null}
      <ChevronRight size={18} color={colors.textMuted} />
    </Pressable>
  );
}

function failed() {
  Alert.alert(I18n.t('errors.generic_operation_failed'));
}

export function McpScreen({
  onBack,
  onOpenCloudSync,
  onOpenTutorial,
}: {
  onBack: () => void;
  onOpenCloudSync: () => void;
  onOpenTutorial: (id: string) => void;
}) {
  const bottomNavInset = useSettingsBottomNavInset();
  const colors = useThemeColors();
  const syncState = useCloudSyncState();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      if (!(await Clipboard.setStringAsync(endpoint))) return failed();
      setCopied(true);
      AccessibilityInfo.announceForAccessibility(I18n.t('common.copied'));
      void triggerHaptic('success');
    } catch {
      failed();
    }
  }

  return (
    <SettingsPageLayout>
      <SettingsHeader title="MCP" onBack={onBack} />
      <ScrollView className="flex-1" contentContainerStyle={bottomNavInset}>
        <View className="gap-4 px-5 pt-4 pb-8">
          <View className="flex-row items-center gap-3">
            <ClayIcon name="settings/mcp" size={44} flatSize={26} />
            <Text variant="heading" className="flex-1">
              {I18n.t('mcp.title')}
            </Text>
          </View>
          <View className="flex-row gap-2">
            {AI_LINKS.map((link) => (
              <Pressable
                key={link.label}
                accessibilityRole="link"
                accessibilityLabel={link.label}
                onPress={() => void openAssistant(link).catch(failed)}
                className="min-h-14 flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-border/60 bg-card px-1 active:opacity-70"
              >
                <SvgXml xml={link.svg} width={24} height={24} color={link.color ?? colors.text} />
                <Text
                  variant="bodyStrong"
                  className="shrink"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {link.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <View className="gap-4 rounded-3xl border border-border/50 bg-card p-4">
            <Step number={1} text={I18n.t('mcp.sync')} done={syncState?.tone === 'on'}>
              <CloudSyncStatusRow onPress={onOpenCloudSync} />
            </Step>
            <Step number={2} text={I18n.t('mcp.add')}>
              <View className="min-h-14 flex-row items-center rounded-2xl border border-border/50 bg-background pl-3 pr-1">
                <Text
                  selectable
                  variant="mono"
                  className="flex-1 text-sm"
                  accessibilityLabel={I18n.t('mcp.server_url') + ', ' + endpoint}
                >
                  {endpoint}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    I18n.t(copied ? 'common.copied' : 'common.copy') +
                    ', ' +
                    I18n.t('mcp.server_url')
                  }
                  onPress={copy}
                  className="size-[44px] items-center justify-center active:opacity-70"
                >
                  <View className="size-9 items-center justify-center rounded-xl border border-border/60 bg-card">
                    {copied ? (
                      <Check size={19} color={colors.success} />
                    ) : (
                      <Copy size={18} color={colors.primary} />
                    )}
                  </View>
                </Pressable>
              </View>
              <View className="flex-row items-center gap-2 pt-2">
                <BookOpen size={16} color={colors.primary} />
                <Text variant="bodyStrong">{I18n.t('tutorials.title')}</Text>
              </View>
              <View className="overflow-hidden rounded-2xl border border-border/50 bg-background">
                {assistantGuides.map(({ id, assistant, steps }, index) => {
                  const count = I18n.t('tutorials.step_count', { count: steps.length });
                  return (
                    <Pressable
                      key={id}
                      accessibilityRole="link"
                      accessibilityLabel={[I18n.t('tutorials.title'), assistant, count].join(', ')}
                      onPress={() => onOpenTutorial(id)}
                      className={`min-h-12 flex-row items-center gap-2 px-3 py-2 active:opacity-70 ${index ? 'border-t border-border/50' : ''}`}
                    >
                      <Text variant="bodyStrong" className="flex-1">
                        {assistant}
                      </Text>
                      <Text variant="caption" tone="muted" className="shrink">
                        {count}
                      </Text>
                      <ChevronRight size={18} color={colors.textMuted} />
                    </Pressable>
                  );
                })}
              </View>
            </Step>
            <Step number={3} text={I18n.t('mcp.login')} />
            <Step number={4} text={I18n.t('mcp.access')} />
          </View>
          <Pressable
            accessibilityRole="link"
            onPress={() => void Linking.openURL(origin + '/').catch(failed)}
            className="min-h-11 flex-row items-center justify-center gap-2"
          >
            <Text variant="bodyStrong" tone="primary">
              {I18n.t('mcp.manage')}
            </Text>
            <ExternalLink size={16} color={colors.primary} />
          </Pressable>
        </View>
      </ScrollView>
    </SettingsPageLayout>
  );
}
