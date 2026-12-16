import * as Clipboard from 'expo-clipboard';
import { Check, ChevronRight, Copy, ExternalLink } from 'lucide-react-native';
import { type ReactNode, useEffect, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, View } from 'react-native';

import {
  SettingsHeader,
  SettingsPageLayout,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { ClayIcon } from '~/components/ui/ClayIcon';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

const origin = 'https://mcp.money2time.com';
const endpoint = origin + '/mcp';

function Step({ number, text, children }: { number: number; text: string; children?: ReactNode }) {
  return (
    <View className="flex-row items-start gap-3">
      <View className="size-7 items-center justify-center rounded-full bg-primary/10">
        <Text variant="bodyStrong" tone="primary">
          {number}
        </Text>
      </View>
      <View className="flex-1 gap-2 pt-0.5">
        <Text variant="body">{text}</Text>
        {children}
      </View>
    </View>
  );
}

function failed() {
  Alert.alert(I18n.t('errors.generic_operation_failed'));
}

export function McpScreen({
  onBack,
  onOpenCloudSync,
}: {
  onBack: () => void;
  onOpenCloudSync: () => void;
}) {
  const bottomNavInset = useSettingsBottomNavInset();
  const colors = useThemeColors();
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
      void triggerHaptic('success');
    } catch {
      failed();
    }
  }

  return (
    <SettingsPageLayout>
      <SettingsHeader title="MCP" onBack={onBack} />
      <ScrollView className="flex-1" contentContainerStyle={bottomNavInset}>
        <View className="gap-5 px-5 pt-4 pb-8">
          <View className="flex-row items-center gap-3">
            <ClayIcon name="settings/mcp" size={44} flatSize={26} />
            <Text variant="heading" className="flex-1">
              {I18n.t('mcp.title')}
            </Text>
          </View>
          <View className="gap-5 rounded-3xl border border-border/50 bg-card p-4">
            <Step number={1} text={I18n.t('mcp.sync')}>
              <Pressable
                accessibilityRole="button"
                onPress={onOpenCloudSync}
                className="min-h-10 flex-row items-center gap-1"
              >
                <Text variant="bodyStrong" tone="primary">
                  {I18n.t('cloud_sync.title')}
                </Text>
                <ChevronRight size={16} color={colors.primary} />
              </Pressable>
            </Step>
            <Step number={2} text={I18n.t('mcp.add')}>
              <View className="rounded-2xl bg-background p-3">
                <Text selectable variant="mono" className="text-sm">
                  {endpoint}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={copy}
                  className="mt-2 min-h-11 flex-row items-center justify-center gap-2 rounded-xl bg-primary"
                >
                  {copied ? <Check size={16} color="white" /> : <Copy size={16} color="white" />}
                  <Text
                    variant="bodyStrong"
                    className="text-primary-foreground"
                    accessibilityLiveRegion="polite"
                  >
                    {I18n.t(copied ? 'common.copied' : 'common.copy')}
                  </Text>
                </Pressable>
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
