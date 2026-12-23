import { Image } from 'expo-image';
import { AlertTriangle, CloudOff, CloudUpload, RefreshCw } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  type AppStateStatus,
  Platform,
  Pressable,
  View,
} from 'react-native';

import {
  Button,
  SettingsCheckRow,
  SettingsRow,
  SettingsRowGroup,
  SettingsRowsPage,
  SettingsSwitchRow,
  Text,
} from '~/components/ui';
import { ClayIcon } from '~/components/ui/ClayIcon';
import { BACKUP_PROVIDER_LOGOS } from '~/constants/brandLogos';
import { useApp } from '~/context/AppContext';
import { useIsFlatIcons } from '~/context/ThemeContext';
import { useBackupRestore } from '~/features/settings/hooks/useBackupRestore';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import {
  type BackupRecord,
  deleteBackup,
  ensureGoogleSession,
  getGoogleAccountEmail,
  isGoogleDriveConfigured,
  isTargetAvailable,
  listAllBackups,
  restoreFromBackup,
  runAutoBackupIfDue,
  signInWithGoogle,
  signOutFromGoogle,
  sortRecordsNewestFirst,
} from '~/services/autoBackup';
import { triggerHaptic } from '~/services/haptics';
import type { BackupTarget } from '~/types';
import { getErrorMessage } from '~/utils/errorHandling';

import { restoreResultMessage } from '../lib/restoreResultMessage';

interface AutoBackupScreenProps {
  onBack: () => void;
}

const ALL_TARGETS: BackupTarget[] = ['local', 'icloud', 'googleDrive'];

function targetLabel(target: BackupTarget): string {
  switch (target) {
    case 'local':
      return I18n.t('auto_backup.target.local');
    case 'icloud':
      return I18n.t('auto_backup.target.icloud');
    case 'googleDrive':
      return I18n.t('auto_backup.target.google_drive');
  }
}

/** A target's icon: clay art drawn larger, the flat line icon at its old size. */
const CLAY_TARGET_ICON_SIZE = 26;
const FLAT_TARGET_ICON_SIZE = 18;

function targetIcon(target: BackupTarget, isFlat: boolean, color: string) {
  const size = isFlat ? FLAT_TARGET_ICON_SIZE : CLAY_TARGET_ICON_SIZE;
  if (target === 'local') {
    return <ClayIcon name="ui/phone" size={size} flatSize={size} flatColor={color} />;
  }
  // The iCloud and Drive marks are the brands' own artwork in both styles.
  return (
    <Image
      source={BACKUP_PROVIDER_LOGOS[target]}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessible={false}
    />
  );
}

function formatRelative(iso: string): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso;
  const diff = Date.now() - t;
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return I18n.t('auto_backup.just_now');
  if (minutes < 60) return I18n.t('auto_backup.minutes_ago', { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return I18n.t('auto_backup.hours_ago', { count: hours });
  const days = Math.floor(hours / 24);
  if (days < 30) return I18n.t('auto_backup.days_ago', { count: days });
  return new Date(t).toLocaleDateString();
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function AutoBackupScreen({ onBack }: AutoBackupScreenProps) {
  const { settings, updateSettings, refreshAll, refreshSettings } = useApp();
  const { chooseAndRestore, restoreSheet } = useBackupRestore();
  const themeColors = useThemeColors();
  const isFlatIcons = useIsFlatIcons();

  const [records, setRecords] = useState<BackupRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [restoringKey, setRestoringKey] = useState<string | null>(null);
  const restoring = restoringKey !== null;
  const [iCloudAvailable, setICloudAvailable] = useState(false);
  const [googleUser, setGoogleUser] = useState<string | null>(null);
  // Distinguishes "no Google account" from "haven't looked yet", so the
  // disconnected notice never flashes while the session restore is in flight.
  const [googleChecked, setGoogleChecked] = useState(false);
  const [pickingTarget, setPickingTarget] = useState<BackupTarget | null>(null);
  const [reconnecting, setReconnecting] = useState(false);
  // Composite key (target:id) of the record currently being deleted. The row
  // greys out and shows a spinner until the network call returns and the
  // reconciling reload removes it from the list.
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  // Guard against double-tap during a backup. The service has its own re-entry
  // guard, but blocking at the UI keeps the button visibly disabled instantly.
  const inFlightRef = useRef(false);

  const reloadAvailability = useCallback(async () => {
    if (Platform.OS === 'ios') {
      setICloudAvailable(await isTargetAvailable('icloud'));
    } else {
      setICloudAvailable(false);
    }
    // Reads through a silent session restore: after an app restart the account
    // is still remembered but the native session is empty, so a synchronous
    // getter alone would report "not connected".
    setGoogleUser(await getGoogleAccountEmail());
    setGoogleChecked(true);
  }, []);

  const reloadRecords = useCallback(async () => {
    setRefreshing(true);
    try {
      const list = await listAllBackups();
      setRecords(list);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void reloadAvailability();
    void reloadRecords();
  }, [reloadAvailability, reloadRecords]);

  // Re-check availability when the user returns from iOS Settings (e.g. after
  // enabling iCloud Drive) or any other app. Without this, iCloudAvailable
  // stays stale at its initial value and the destination row stays "disabled".
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state !== 'active') return;
      void reloadAvailability();
    });
    return () => sub.remove();
  }, [reloadAvailability]);

  const handleToggle = (value: boolean) => {
    updateSettings({ autoBackupEnabled: value });
    void trackEvent(AnalyticsEvents.AUTO_BACKUP_SETTING_TOGGLED, { enabled: value });
  };

  const handlePickTarget = async (target: BackupTarget) => {
    if (target === settings.autoBackupTarget) return;
    if (pickingTarget) return;
    void triggerHaptic('selection');
    setPickingTarget(target);
    // Yield so the spinner paints before we call into the native iCloud / OAuth
    // bridges, which can take 500ms+ to resolve.
    await new Promise<void>((resolve) => setTimeout(resolve, 16));

    try {
      if (target === 'icloud') {
        if (Platform.OS !== 'ios') {
          Alert.alert(I18n.t('auto_backup.icloud_unavailable_title'));
          return;
        }
        const ok = await isTargetAvailable('icloud');
        if (!ok) {
          Alert.alert(
            I18n.t('auto_backup.icloud_unavailable_title'),
            I18n.t('auto_backup.icloud_unavailable_message'),
          );
          return;
        }
      }

      if (target === 'googleDrive') {
        if (!isGoogleDriveConfigured()) {
          Alert.alert(
            I18n.t('auto_backup.google_drive_unconfigured_title'),
            I18n.t('auto_backup.google_drive_unconfigured_message'),
          );
          return;
        }
        // A remembered account whose session can no longer be restored (access
        // revoked, expired credential) needs the interactive flow again.
        if (await ensureGoogleSession()) {
          setGoogleUser(await getGoogleAccountEmail());
        } else {
          const result = await signInWithGoogle();
          if (!result.ok) {
            if (result.reason !== 'cancelled') {
              Alert.alert(
                I18n.t('auto_backup.google_drive_sign_in_failed_title'),
                result.message ?? '',
              );
            }
            return;
          }
          setGoogleUser(result.email);
        }
        setGoogleChecked(true);
      }

      updateSettings({ autoBackupTarget: target });
      void trackEvent(AnalyticsEvents.AUTO_BACKUP_TARGET_CHANGED, { target });
      // Fire-and-forget the list reload — switching destination shouldn't
      // block the UI on a network round-trip.
      void reloadRecords();
    } finally {
      setPickingTarget(null);
    }
  };

  const handleSignOutGoogle = () => {
    void triggerHaptic('selection');
    Alert.alert(
      I18n.t('auto_backup.google_drive_sign_out_title'),
      I18n.t('auto_backup.google_drive_sign_out_message'),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('auto_backup.google_drive_sign_out_action'),
          style: 'destructive',
          onPress: async () => {
            await signOutFromGoogle();
            setGoogleUser(null);
            if (settings.autoBackupTarget === 'googleDrive') {
              updateSettings({ autoBackupTarget: 'local' });
            }
            await reloadRecords();
          },
        },
      ],
    );
  };

  // Re-runs the connection step for a destination we could not reach. Reached
  // from the "saved on this device" alert and from the persistent notice on the
  // destination list. Resolves true when the destination is usable again.
  const handleReconnectTarget = async (target: BackupTarget): Promise<boolean> => {
    if (reconnecting) return false;
    setReconnecting(true);
    void triggerHaptic('selection');
    try {
      if (target === 'googleDrive') {
        const result = await signInWithGoogle();
        if (!result.ok) {
          if (result.reason !== 'cancelled') {
            Alert.alert(
              I18n.t('auto_backup.google_drive_sign_in_failed_title'),
              result.message ?? '',
            );
          }
          return false;
        }
        setGoogleUser(result.email);
        void reloadRecords();
        return true;
      }
      if (target === 'icloud') {
        if (await isTargetAvailable('icloud')) {
          setICloudAvailable(true);
          void reloadRecords();
          return true;
        }
        Alert.alert(
          I18n.t('auto_backup.icloud_unavailable_title'),
          I18n.t('auto_backup.icloud_unavailable_message'),
        );
      }
      return false;
    } finally {
      setReconnecting(false);
    }
  };

  const handleBackupNow = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setBackingUp(true);
    // Yield one frame so React paints the "Backing up..." state before the
    // sync SQLite reads + JSON.stringify block the thread. Without this, the
    // button doesn't update visually until everything is finished.
    await new Promise<void>((resolve) => setTimeout(resolve, 16));
    try {
      const result = await runAutoBackupIfDue({ force: true });
      const fallbackTarget = result.fellBackToLocalFrom;
      // Only claim the device copy exists if the local write actually landed;
      // when it failed too, the generic error alert below is the honest one.
      if (fallbackTarget && result.written.length > 0) {
        // The backup was saved on the device because the cloud target was
        // unreachable. Say so explicitly and offer to reconnect, rather than
        // letting a local row masquerade as a cloud backup.
        Alert.alert(
          I18n.t('auto_backup.fallback_local_title'),
          I18n.t('auto_backup.fallback_local_message', { target: targetLabel(fallbackTarget) }),
          [
            { text: I18n.t('common.not_now'), style: 'cancel' },
            {
              text: I18n.t('auto_backup.fallback_local_reconnect'),
              onPress: () => {
                // They asked for a backup and got a local one, so finish the
                // job: reconnect, then write the cloud copy they wanted.
                void handleReconnectTarget(fallbackTarget).then((reconnected) => {
                  if (reconnected) void handleBackupNow();
                });
              },
            },
          ],
        );
      } else if (result.savedOnDeviceAfterFailure) {
        // Drive answered but refused the upload (full, no access): the copy is
        // on the phone, and the error says what to fix on Drive's side.
        Alert.alert(I18n.t('auto_backup.fallback_local_title'), result.errors.join('\n'));
      } else if (result.errors.length > 0) {
        Alert.alert(I18n.t('auto_backup.backup_partial_title'), result.errors.join('\n'));
      } else if (!result.skipped && result.written.length > 0) {
        void triggerHaptic('success');
      }
      // Optimistically prepend the just-written records so the list updates
      // immediately. The full reconciliation runs in the background (cloud
      // providers can be slow over the network and we don't want to block).
      if (result.written.length > 0) {
        setRecords((prev) => {
          const existingIds = new Set(prev.map((r) => `${r.target}:${r.id}`));
          const fresh = result.written.filter((r) => !existingIds.has(`${r.target}:${r.id}`));
          return sortRecordsNewestFirst([...fresh, ...prev]);
        });
      }
      // Lightweight settings reload (just lastAutoBackupAt) instead of the
      // full refreshAll which re-reads every table.
      refreshSettings();
      // Fire-and-forget reconciliation against cloud/local listings.
      void reloadRecords();
    } finally {
      inFlightRef.current = false;
      setBackingUp(false);
    }
  };

  const handleRowPress = (record: BackupRecord) => {
    if (restoring || backingUp || deletingKey !== null) return;
    Alert.alert(
      formatRelative(record.createdAt),
      `${targetLabel(record.target)} · ${formatSize(record.sizeBytes)}`,
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('auto_backup.delete_action'),
          style: 'destructive',
          onPress: () => confirmDelete(record),
        },
        {
          text: I18n.t('auto_backup.restore_action'),
          style: 'default',
          onPress: () => performRestore(record),
        },
      ],
    );
  };

  const confirmDelete = (record: BackupRecord) => {
    Alert.alert(
      I18n.t('auto_backup.delete_confirm_title'),
      I18n.t('auto_backup.delete_confirm_message'),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('auto_backup.delete_action'),
          style: 'destructive',
          onPress: () => void performDelete(record),
        },
      ],
    );
  };

  const performDelete = async (record: BackupRecord) => {
    const key = `${record.target}:${record.id}`;
    setDeletingKey(key);
    try {
      await deleteBackup(record);
      // Remove from the local list immediately; the reconciling reload runs
      // afterward to catch any provider-side drift.
      setRecords((prev) => prev.filter((r) => `${r.target}:${r.id}` !== key));
      void reloadRecords();
    } catch (e) {
      Alert.alert(
        I18n.t('auto_backup.delete_failed_title'),
        getErrorMessage(e, I18n.t('errors.generic_operation_failed')),
      );
    } finally {
      setDeletingKey((current) => (current === key ? null : current));
    }
  };

  const performRestore = async (record: BackupRecord) => {
    setRestoringKey(`${record.target}:${record.id}`);
    try {
      const result = await restoreFromBackup(record, chooseAndRestore);
      if (result.canceled) return;
      if (result.success) {
        refreshAll();
        void reloadRecords();
        void triggerHaptic('success');
        Alert.alert(
          I18n.t('auto_backup.restore_success_title'),
          restoreResultMessage(result, 'auto_backup.restore_success_message'),
        );
      } else {
        Alert.alert(
          I18n.t('auto_backup.restore_failed_title'),
          result.error ?? I18n.t('errors.import_failed_generic'),
        );
      }
    } finally {
      setRestoringKey(null);
    }
  };

  // Configured in this build, checked already, and no usable account.
  const driveDisconnected = isGoogleDriveConfigured() && googleChecked && !googleUser;

  const lastBackupText = settings.lastAutoBackupAt
    ? I18n.t('auto_backup.last_backup', { relative: formatRelative(settings.lastAutoBackupAt) })
    : I18n.t('auto_backup.last_backup_never');

  const targetDetail = (target: BackupTarget): string | undefined => {
    if (target === 'icloud') {
      return iCloudAvailable ? undefined : I18n.t('auto_backup.icloud_unavailable_short');
    }
    if (target !== 'googleDrive') return undefined;
    if (!isGoogleDriveConfigured()) return I18n.t('auto_backup.google_drive_unconfigured_short');
    if (googleUser) return googleUser;
    return driveDisconnected ? I18n.t('auto_backup.google_drive_not_connected_short') : undefined;
  };

  return (
    <SettingsRowsPage
      title={I18n.t('auto_backup.title')}
      info={I18n.t('auto_backup.subtitle')}
      onBack={onBack}
      overlay={restoreSheet}
    >
      <View className="gap-2">
        <SettingsRowGroup>
          <SettingsSwitchRow
            icon={CloudUpload}
            label={I18n.t('auto_backup.entry_title')}
            detail={lastBackupText}
            value={settings.autoBackupEnabled}
            onValueChange={handleToggle}
          />
        </SettingsRowGroup>
        {settings.lastAutoBackupError ? (
          <Notice color={themeColors.coral}>{settings.lastAutoBackupError}</Notice>
        ) : null}
      </View>

      <View className="gap-2">
        <SettingsRowGroup title={I18n.t('auto_backup.destination_label')}>
          {ALL_TARGETS.map((target) => {
            if (target === 'icloud' && Platform.OS !== 'ios') return null;
            const selected = settings.autoBackupTarget === target;
            const unusable =
              (target === 'icloud' && !iCloudAvailable) ||
              (target === 'googleDrive' && !isGoogleDriveConfigured());
            return (
              <SettingsCheckRow
                key={target}
                leading={
                  <View className="w-7 items-center">
                    {targetIcon(
                      target,
                      isFlatIcons,
                      selected ? themeColors.primary : themeColors.muted,
                    )}
                  </View>
                }
                label={targetLabel(target)}
                detail={targetDetail(target)}
                selected={selected}
                disabled={(unusable && !selected) || pickingTarget !== null}
                busy={pickingTarget === target}
                onPress={() => void handlePickTarget(target)}
                trailing={
                  target === 'googleDrive' && googleUser && pickingTarget === null ? (
                    <Pressable
                      onPress={handleSignOutGoogle}
                      hitSlop={10}
                      accessibilityRole="button"
                      accessibilityLabel={I18n.t('auto_backup.google_drive_sign_out_link')}
                      className="h-8 w-8 items-center justify-center rounded-full bg-secondary/60"
                    >
                      <CloudOff size={14} color={themeColors.muted} />
                    </Pressable>
                  ) : null
                }
              />
            );
          })}
        </SettingsRowGroup>
        {/* Google Drive is the chosen destination but has no usable session, so
            every backup lands on the device. Tapping the row is a no-op once it
            is already selected, so this is the only way back to a connected
            state without switching away first. */}
        {settings.autoBackupTarget === 'googleDrive' && driveDisconnected ? (
          <Notice
            color={themeColors.coral}
            action={
              <Pressable
                onPress={() => void handleReconnectTarget('googleDrive')}
                disabled={reconnecting}
                hitSlop={8}
                accessibilityRole="button"
                className="rounded-full bg-primary/10 px-3 py-1.5 active:opacity-60"
              >
                {reconnecting ? (
                  <ActivityIndicator size="small" color={themeColors.primary} />
                ) : (
                  <Text variant="caption" tone="primary">
                    {I18n.t('auto_backup.fallback_local_reconnect')}
                  </Text>
                )}
              </Pressable>
            }
          >
            {I18n.t('auto_backup.google_drive_disconnected_notice')}
          </Notice>
        ) : null}
      </View>

      <Button
        variant="outline"
        onPress={() => void handleBackupNow()}
        disabled={backingUp || restoring || reconnecting || pickingTarget !== null}
      >
        <View className="flex-row items-center justify-center gap-2">
          {backingUp ? <ActivityIndicator size="small" color={themeColors.primary} /> : null}
          <Text>{I18n.t(backingUp ? 'auto_backup.backing_up' : 'auto_backup.back_up_now')}</Text>
        </View>
      </Button>

      <SettingsRowGroup
        title={I18n.t('auto_backup.list_title')}
        action={
          <Pressable
            onPress={() => {
              void triggerHaptic('selection');
              void reloadRecords();
            }}
            disabled={refreshing}
            hitSlop={14}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('auto_backup.refresh')}
            className={refreshing ? 'opacity-40' : 'active:opacity-60'}
          >
            <RefreshCw size={14} color={themeColors.muted} />
          </Pressable>
        }
      >
        {records.length === 0 ? (
          <Text variant="caption" tone="muted" className="py-5 text-center">
            {I18n.t('auto_backup.empty_state')}
          </Text>
        ) : (
          // A tap asks whether to restore or delete it.
          records.map((record) => {
            const key = `${record.target}:${record.id}`;
            const isDeleting = deletingKey === key;
            return (
              <SettingsRow
                key={key}
                leading={
                  <View className="w-7 items-center">
                    {targetIcon(record.target, isFlatIcons, themeColors.primary)}
                  </View>
                }
                label={formatRelative(record.createdAt)}
                detail={`${targetLabel(record.target)} · ${formatSize(record.sizeBytes)}`}
                busy={isDeleting || restoringKey === key}
                disabled={isDeleting || restoring || backingUp}
                onPress={() => handleRowPress(record)}
              />
            );
          })
        )}
      </SettingsRowGroup>
    </SettingsRowsPage>
  );
}

/** Something wrong, always in view, with what puts it right. */
function Notice({
  color,
  action,
  children,
}: {
  color: string;
  action?: React.ReactNode;
  children: string;
}) {
  return (
    <View className="flex-row items-center gap-2 px-1">
      <AlertTriangle size={14} color={color} />
      <Text variant="caption" className="flex-1" style={{ color }}>
        {children}
      </Text>
      {action}
    </View>
  );
}
