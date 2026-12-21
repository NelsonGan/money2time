import {
  CircleAlert,
  CircleCheck,
  CloudOff,
  type LucideIcon,
  RefreshCw,
} from 'lucide-react-native';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { FatButton, Text } from '~/components/ui';
import {
  SettingsHeader,
  SettingsLedgeCard,
  SettingsPageLayout,
  useSettingsBottomNavInset,
} from '~/components/ui/settings';
import { APP_ICON_RADIUS, appIconById } from '~/constants/appIcons';
import { useApp } from '~/context/AppContext';
import { useResolvedTheme } from '~/context/ThemeContext';
import { useAppVersionLabel } from '~/hooks/useAppVersionLabel';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { type OtaStatus, useOtaStatus } from '~/services/otaStatus';
import { checkForOtaUpdate, restartToApplyOtaUpdate } from '~/services/otaUpdates';
import { withColorAlpha } from '~/utils/color';

const ICON_SIZE = 84;

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 48,
  },
  appIcon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: ICON_SIZE * APP_ICON_RADIUS,
  },
  statusIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
});

interface VersionScreenProps {
  onBack: () => void;
}

/**
 * What the app runs and where its next over-the-air update stands, opened
 * from the version pill at the bottom of Settings. Updates still download by
 * themselves (services/otaUpdates.native.ts); this page only shows them, and
 * lets the user restart into one that is ready instead of waiting for the next
 * launch.
 */
export function VersionScreen({ onBack }: VersionScreenProps) {
  const { settings } = useApp();
  const resolvedTheme = useResolvedTheme();
  const bottomNavInset = useSettingsBottomNavInset();
  const appVersion = useAppVersionLabel();
  const status = useOtaStatus();
  const icon = appIconById(settings.appIcon);

  return (
    <SettingsPageLayout>
      <ScrollView className="flex-1" contentContainerStyle={[styles.scrollContent, bottomNavInset]}>
        <View className="px-5">
          <SettingsHeader
            className="px-0 pt-5 pb-3"
            onBack={onBack}
            title={I18n.t('settings.version_page.title')}
          />

          <View className="mt-4 items-center">
            <Image
              source={resolvedTheme === 'dark' ? icon.previewDark : icon.previewLight}
              style={styles.appIcon}
              accessibilityIgnoresInvertColors
            />
            <Text variant="heading" className="mt-4 text-foreground">
              Money2Time
            </Text>
            {appVersion ? (
              <Text variant="body" tone="muted" className="mt-1" selectable>
                {appVersion}
              </Text>
            ) : null}
          </View>

          <SettingsLedgeCard className="mt-8 py-4">
            <UpdateStatus status={status} />
          </SettingsLedgeCard>
        </View>
      </ScrollView>
    </SettingsPageLayout>
  );
}

const STATUS_ICON: Record<OtaStatus['phase'], LucideIcon> = {
  unavailable: CloudOff,
  idle: RefreshCw,
  checking: RefreshCw,
  up_to_date: CircleCheck,
  downloading: RefreshCw,
  ready: CircleCheck,
  failed: CircleAlert,
};

function UpdateStatus({ status }: { status: OtaStatus }) {
  const themeColors = useThemeColors();
  const { phase } = status;
  const tint =
    phase === 'ready' || phase === 'up_to_date'
      ? themeColors.success
      : phase === 'failed'
        ? themeColors.coral
        : phase === 'unavailable'
          ? themeColors.textMuted
          : themeColors.primary;
  const Icon = STATUS_ICON[phase];
  const canCheck = phase === 'idle' || phase === 'up_to_date' || phase === 'failed';
  const percent = phase === 'downloading' ? Math.round(status.progress * 100) : null;

  const title = I18n.t(`settings.version_page.status_${phase}`);
  // Downloaded or not, an update runs only after a restart.
  const hint =
    phase === 'ready' && status.release !== null
      ? I18n.t('settings.version_page.ready_hint_release', { release: `v${status.release}` })
      : phase === 'downloading' || phase === 'ready'
        ? I18n.t('settings.version_page.ready_hint')
        : null;

  return (
    <View>
      <View className="flex-row items-center gap-3">
        <View style={[styles.statusIcon, { backgroundColor: withColorAlpha(tint, 0.14) }]}>
          <Icon size={18} color={tint} />
        </View>
        <Text
          variant="body"
          tone={phase === 'unavailable' ? 'muted' : 'default'}
          className="min-w-0 flex-1 font-semibold"
        >
          {title}
        </Text>
        {phase === 'checking' ? (
          <ActivityIndicator size="small" color={themeColors.textMuted} />
        ) : null}
        {percent !== null ? (
          <Text
            variant="body"
            tone="muted"
            className="font-semibold"
            // The progress bar below reads the same value out.
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {`${percent}%`}
          </Text>
        ) : null}
        {canCheck ? (
          <Pressable
            onPress={() => {
              void triggerHaptic('selection');
              void checkForOtaUpdate({ manual: true });
            }}
            accessibilityRole="button"
            hitSlop={12}
            className="active:opacity-60"
          >
            <Text variant="body" tone="primary" className="font-semibold">
              {I18n.t(
                phase === 'failed'
                  ? 'settings.version_page.try_again'
                  : 'settings.version_page.check_now',
              )}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {percent !== null ? (
        <View
          className="mt-4"
          style={[styles.track, { backgroundColor: withColorAlpha(themeColors.primary, 0.14) }]}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={title}
          accessibilityValue={{ min: 0, max: 100, now: percent }}
        >
          <View
            style={{
              width: `${percent}%`,
              height: '100%',
              borderRadius: 999,
              backgroundColor: themeColors.primary,
            }}
          />
        </View>
      ) : null}

      {hint ? (
        <Text variant="caption" tone="muted" className="mt-3">
          {hint}
        </Text>
      ) : null}

      {phase === 'ready' ? (
        <FatButton
          className="mt-4"
          label={I18n.t('settings.version_page.restart')}
          onPress={restartToApplyOtaUpdate}
        />
      ) : null}
    </View>
  );
}
