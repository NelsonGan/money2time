import {
  CircleAlert,
  CircleCheck,
  CloudOff,
  type LucideIcon,
  RefreshCw,
} from 'lucide-react-native';
import type React from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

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

          <SettingsLedgeCard className="mt-8 py-3">
            <UpdateStatus status={status} />
          </SettingsLedgeCard>
        </View>
      </ScrollView>
    </SettingsPageLayout>
  );
}

const STATUS_ICON: Record<Exclude<OtaStatus['phase'], 'downloading'>, LucideIcon> = {
  unavailable: CloudOff,
  idle: RefreshCw,
  checking: RefreshCw,
  up_to_date: CircleCheck,
  ready: CircleCheck,
  failed: CircleAlert,
};

const RING = 36;
const RING_STROKE = 3.5;
const RING_RADIUS = (RING - RING_STROKE) / 2;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** One row: what the update is doing, and the one thing to do about it. */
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
  const canCheck = phase === 'idle' || phase === 'up_to_date' || phase === 'failed';
  const title = I18n.t(`settings.version_page.status_${phase}`);

  let leading: React.ReactNode;
  if (phase === 'downloading') {
    const percent = Math.round(status.progress * 100);
    leading = (
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={title}
        accessibilityValue={{ min: 0, max: 100, now: percent }}
      >
        <Svg width={RING} height={RING}>
          <Circle
            cx={RING / 2}
            cy={RING / 2}
            r={RING_RADIUS}
            stroke={withColorAlpha(tint, 0.16)}
            strokeWidth={RING_STROKE}
            fill="none"
          />
          <Circle
            cx={RING / 2}
            cy={RING / 2}
            r={RING_RADIUS}
            stroke={tint}
            strokeWidth={RING_STROKE}
            strokeLinecap="round"
            strokeDasharray={`${RING_LENGTH} ${RING_LENGTH}`}
            strokeDashoffset={RING_LENGTH * (1 - status.progress)}
            fill="none"
            transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
          />
        </Svg>
      </View>
    );
  } else {
    const Icon = STATUS_ICON[phase];
    leading = (
      <View style={[styles.statusIcon, { backgroundColor: withColorAlpha(tint, 0.14) }]}>
        <Icon size={18} color={tint} />
      </View>
    );
  }

  return (
    <View className="min-h-11 flex-row items-center gap-3">
      {leading}
      <Text
        variant="body"
        tone={phase === 'unavailable' ? 'muted' : 'default'}
        numberOfLines={1}
        className="min-w-0 flex-1 font-semibold"
      >
        {title}
      </Text>
      {phase === 'checking' ? (
        <ActivityIndicator size="small" color={themeColors.textMuted} />
      ) : null}
      {phase === 'downloading' ? (
        <Text
          variant="body"
          tone="muted"
          className="font-semibold"
          // The ring reads the same value out.
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {`${Math.round(status.progress * 100)}%`}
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
      {phase === 'ready' ? (
        <FatButton
          fit
          height={40}
          label={I18n.t('settings.version_page.restart')}
          onPress={restartToApplyOtaUpdate}
        />
      ) : null}
    </View>
  );
}
