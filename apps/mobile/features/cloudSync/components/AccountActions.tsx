import { ChevronRight, LogOut, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { LoadingDots } from '~/components/feedback/LoadingDots';
import { Card, Text } from '~/components/ui';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';

import { useSharedLedgers } from '../../sharedLedgers/hooks/useSharedLedgers';
import { useCloudSync } from '../CloudSyncContext';
import { errorMessage } from '../lib/messages';
import { runAskingIfUnsent } from '../lib/unsentPrompt';

/**
 * Signs out, asking first while a ledger shared with the user holds unsent
 * entries. Resolves false when the user stays signed in.
 */
export function signOutAskingFirst(
  signOut: ReturnType<typeof useCloudSync>['signOut'],
): Promise<boolean> {
  return runAskingIfUnsent(signOut, {
    title: I18n.t('cloud_sync.sign_out_confirm_title'),
    message: I18n.t('shared_ledgers.sign_out_unsent'),
    anyway: I18n.t('shared_ledgers.sign_out_anyway'),
  });
}

/**
 * Sign out behind its confirmation, for every place that offers it (the Cloud
 * Sync screen, the Settings profile card). `busy` is true while it runs.
 */
export function useConfirmSignOut(): {
  confirm: () => void;
  /** The same confirmation, saying why signing out is what to do next. */
  confirmBecause: (title: string, body: string) => void;
  busy: boolean;
} {
  const sync = useCloudSync();
  const sharedLedgers = useSharedLedgers();
  const joinedShared = sharedLedgers.some((ledger) => ledger.role === 'member');
  const [busy, setBusy] = useState(false);

  const confirmBecause = (title: string, body: string) =>
    Alert.alert(
      title,
      joinedShared ? `${body}\n\n${I18n.t('shared_ledgers.sign_out_joined_note')}` : body,
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('cloud_sync.sign_out'),
          onPress: () => {
            setBusy(true);
            signOutAskingFirst(sync.signOut)
              .catch((e: unknown) => Alert.alert(I18n.t('cloud_sync.title'), errorMessage(e)))
              .finally(() => setBusy(false));
          },
        },
      ],
    );

  const confirm = () =>
    confirmBecause(
      I18n.t('cloud_sync.sign_out_confirm_title'),
      I18n.t('cloud_sync.sign_out_confirm_body'),
    );

  return { confirm, confirmBecause, busy };
}

/** Sign out and Delete account, each behind a confirmation. Shown whenever signed in. */
export function AccountActions() {
  const sync = useCloudSync();
  const colors = useThemeColors();
  const sharedLedgers = useSharedLedgers();
  const ownsShared = sharedLedgers.some((ledger) => ledger.role === 'owner');
  const signOut = useConfirmSignOut();
  const [deleting, setDeleting] = useState(false);
  const busy = signOut.busy ? 'sign_out' : deleting ? 'delete' : null;

  const confirmDelete = () =>
    Alert.alert(
      I18n.t('cloud_sync.delete_confirm_title'),
      ownsShared
        ? `${I18n.t('cloud_sync.delete_confirm_body')}\n\n${I18n.t('shared_ledgers.delete_account_note')}`
        : I18n.t('cloud_sync.delete_confirm_body'),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('cloud_sync.delete_confirm_cta'),
          style: 'destructive',
          onPress: () => {
            setDeleting(true);
            sync
              .deleteAccount()
              .catch((e: unknown) => Alert.alert(I18n.t('cloud_sync.title'), errorMessage(e)))
              .finally(() => setDeleting(false));
          },
        },
      ],
    );

  return (
    <Card className="px-4 py-0">
      <ActionRow
        icon={
          busy === 'sign_out' ? (
            <LoadingDots size="tiny" color={colors.textSoft} />
          ) : (
            <LogOut size={20} color={colors.textSoft} />
          )
        }
        label={I18n.t('cloud_sync.sign_out')}
        disabled={busy !== null}
        onPress={signOut.confirm}
      />
      <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />
      <ActionRow
        icon={
          busy === 'delete' ? (
            <LoadingDots size="tiny" color={colors.error} />
          ) : (
            <Trash2 size={20} color={colors.error} />
          )
        }
        label={I18n.t('cloud_sync.delete_account')}
        color={colors.error}
        disabled={busy !== null}
        onPress={confirmDelete}
      />
    </Card>
  );
}

function ActionRow({
  icon,
  label,
  color,
  disabled,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  color?: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.row, disabled && styles.dimmed]}
    >
      {icon}
      <Text variant="body" className="flex-1" style={color ? { color } : undefined}>
        {label}
      </Text>
      <ChevronRight size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
  },
  dimmed: { opacity: 0.6 },
});
