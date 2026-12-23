import * as DocumentPicker from 'expo-document-picker';
import { Image } from 'expo-image';
import { Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { ImportingOverlay } from '~/components/feedback/ImportingOverlay';
import { SettingsRow, SettingsRowGroup, SettingsRowsPage } from '~/components/ui';
import { ClayIcon } from '~/components/ui/ClayIcon';
import { EXCEL_LOGO, MONEY_MANAGER_LOGO, MONEY2TIME_LOGO } from '~/constants/brandLogos';
import { useApp } from '~/context/AppContext';
import { useCloudSync } from '~/features/cloudSync/CloudSyncContext';
import { useBackupRestore } from '~/features/settings/hooks/useBackupRestore';
import { useSharedLedgers } from '~/features/sharedLedgers/hooks/useSharedLedgers';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { restoreImportedBackup } from '~/services/autoBackup';
import { exportDatabase, pickAndImportDatabase } from '~/services/dataManagementService';
import { exportExcel } from '~/services/excelExportService';
import { withReportedOverlay } from '~/services/overlayPresence';

import { restoreResultMessage } from '../lib/restoreResultMessage';

interface DataManagementScreenProps {
  onBack: () => void;
  onOpenAutoBackup?: () => void;
}

type ImportSource = 'money2time' | 'money_manager';
type ExportKind = 'json' | 'excel';

export function DataManagementScreen({ onBack, onOpenAutoBackup }: DataManagementScreenProps) {
  const { activeLedger, importMoneyManagerBackup, refreshAll, resetAllData, settings } = useApp();
  // Synced changes reach linked phones. Shared recovery requires an explicit
  // owner selection; Money Manager import changes the open ledger for everyone.
  const cloudSync = useCloudSync();
  const cloudSyncOn = cloudSync.linked;
  const { chooseAndRestore, restoreSheet } = useBackupRestore();
  const sharedLedgers = useSharedLedgers();
  const hasShared = sharedLedgers.length > 0;
  const openLedgerShared = sharedLedgers.some((ledger) => ledger.ledgerId === activeLedger.id);
  /** A confirmation message followed by the notes that apply (`false` for none). */
  const withNotes = (message: string, ...notes: (string | false)[]) =>
    [message, ...notes.filter((note) => note !== false).map((note) => I18n.t(note))].join('\n\n');
  const themeColors = useThemeColors();
  const [exportingKind, setExportingKind] = useState<ExportKind | null>(null);
  // `activeFlow` covers the whole picker + import lifecycle and drives button
  // disable state, so rapid taps can't fire two DocumentPicker calls in
  // parallel (iOS rejects the second with "different document pick in
  // progress"). `importingSource` drives only the overlay, and is set after
  // the picker dismisses so it never contends with the picker on iOS.
  const [activeFlow, setActiveFlow] = useState<ImportSource | null>(null);
  const [importingSource, setImportingSource] = useState<ImportSource | null>(null);

  const isBusy = exportingKind !== null || activeFlow !== null;

  const handleExport = async () => {
    setExportingKind('json');
    try {
      await exportDatabase();
    } catch (e) {
      Alert.alert(
        I18n.t('data_management.export_error_title'),
        e instanceof Error ? e.message : I18n.t('data_management.export_error_message'),
      );
    } finally {
      setExportingKind(null);
    }
  };

  const handleExportExcel = async () => {
    setExportingKind('excel');
    try {
      await exportExcel();
    } catch (e) {
      Alert.alert(
        I18n.t('data_management.export_excel_error_title'),
        e instanceof Error ? e.message : I18n.t('data_management.export_excel_error_message'),
      );
    } finally {
      setExportingKind(null);
    }
  };

  const performImport = async () => {
    if (activeFlow) return;
    setActiveFlow('money2time');
    try {
      const result = await pickAndImportDatabase({
        onFilePicked: () => setImportingSource('money2time'),
        restore: (backup) => restoreImportedBackup(backup, chooseAndRestore),
      });
      if (result.canceled) return;

      if (result.success) {
        refreshAll();
        Alert.alert(
          I18n.t('data_management.import_success_title'),
          restoreResultMessage(result, 'data_management.import_success_message'),
        );
      } else {
        Alert.alert(
          I18n.t('data_management.import_error_title'),
          result.error ?? I18n.t('data_management.import_error_message'),
        );
      }
    } catch (e) {
      Alert.alert(
        I18n.t('data_management.import_error_title'),
        e instanceof Error ? e.message : I18n.t('data_management.import_error_message'),
      );
    } finally {
      setImportingSource(null);
      setActiveFlow(null);
    }
  };

  const handleMoneyManagerImport = () => {
    Alert.alert(
      I18n.t('data_management.import_money_manager_confirm_title'),
      withNotes(
        I18n.t('data_management.import_money_manager_confirm_message'),
        openLedgerShared && 'shared_ledgers.changes_for_everyone',
      ),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('data_management.import_money_manager_confirm_action'),
          style: 'destructive',
          onPress: () => void performMoneyManagerImport(),
        },
      ],
    );
  };

  const performMoneyManagerImport = async () => {
    if (activeFlow) return;
    setActiveFlow('money_manager');
    try {
      const result = await withReportedOverlay(() =>
        DocumentPicker.getDocumentAsync({
          type: '*/*',
          copyToCacheDirectory: true,
          multiple: false,
        }),
      );
      if (result.canceled || result.assets.length === 0) return;

      const picked = result.assets[0];
      const name = picked.name?.toLowerCase() ?? '';
      const uri = picked.uri?.toLowerCase() ?? '';
      const hasMmbakExt = name.endsWith('.mmbak') || uri.endsWith('.mmbak');

      if (!hasMmbakExt) {
        Alert.alert(
          I18n.t('data_management.import_money_manager_invalid_file_title'),
          I18n.t('data_management.import_money_manager_invalid_file_message'),
        );
        return;
      }

      // Only show the blocking overlay after the picker has dismissed with a
      // valid file — on iOS the picker can't present on top of another modal.
      setImportingSource('money_manager');
      const summary = await importMoneyManagerBackup(picked.uri, picked.name);
      Alert.alert(
        I18n.t('data_management.import_money_manager_success_title'),
        I18n.t('data_management.import_money_manager_success_message', {
          accounts: summary.accounts,
          categories: summary.categories,
          transactions: summary.transactions,
        }),
      );
    } catch (e) {
      Alert.alert(
        I18n.t('data_management.import_error_title'),
        e instanceof Error ? e.message : I18n.t('errors.import_failed_generic'),
      );
    } finally {
      setImportingSource(null);
      setActiveFlow(null);
    }
  };

  const handleResetAllData = () => {
    Alert.alert(
      I18n.t('settings.reset_data_title'),
      withNotes(
        I18n.t('settings.reset_data_message'),
        cloudSyncOn && 'cloud_sync.reset_warning',
        hasShared && 'shared_ledgers.reset_keeps_shared',
      ),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('common.reset'),
          style: 'destructive',
          onPress: () => resetAllData(),
        },
      ],
    );
  };

  return (
    <SettingsRowsPage
      title={I18n.t('data_management.title')}
      onBack={onBack}
      overlay={
        <>
          {restoreSheet}
          <ImportingOverlay
            visible={importingSource === 'money_manager'}
            title={
              importingSource === 'money_manager'
                ? I18n.t('data_management.import_money_manager_importing')
                : I18n.t('data_management.importing')
            }
          />
        </>
      }
    >
      {/* Automatic backups sits above the sections rather than inside one: it
          both writes and restores backups, so it belongs to neither, and it is
          a settings screen rather than a one-shot file action. */}
      {onOpenAutoBackup ? (
        <SettingsRowGroup>
          <SettingsRow
            leading={
              <View style={styles.logo}>
                <ClayIcon
                  name="status/cloud-upload"
                  size={30}
                  flatSize={18}
                  flatColor={themeColors.primary}
                />
              </View>
            }
            label={I18n.t('auto_backup.entry_title')}
            detail={I18n.t(
              settings.autoBackupEnabled
                ? 'auto_backup.entry_enabled'
                : 'auto_backup.entry_disabled',
            )}
            onPress={onOpenAutoBackup}
          />
        </SettingsRowGroup>
      ) : null}

      <SettingsRowGroup title={I18n.t('data_management.section_export')}>
        <SettingsRow
          leading={<Image source={MONEY2TIME_LOGO} style={styles.logo} accessible={false} />}
          label={I18n.t('data_management.export_title')}
          info={I18n.t('backup_restore.export_description')}
          disabled={isBusy}
          busy={exportingKind === 'json'}
          onPress={() => void handleExport()}
        />
        <SettingsRow
          leading={
            <View style={styles.logo}>
              <Image source={EXCEL_LOGO} style={styles.glyph} accessible={false} />
            </View>
          }
          label={I18n.t('data_management.export_excel_title')}
          info={I18n.t('data_management.export_excel_description')}
          disabled={isBusy}
          busy={exportingKind === 'excel'}
          onPress={() => void handleExportExcel()}
        />
      </SettingsRowGroup>

      <SettingsRowGroup title={I18n.t('data_management.section_import')}>
        <SettingsRow
          leading={<Image source={MONEY2TIME_LOGO} style={styles.logo} accessible={false} />}
          label={I18n.t('data_management.import_title')}
          info={I18n.t('backup_restore.import_description')}
          disabled={isBusy}
          busy={importingSource === 'money2time'}
          onPress={() => void performImport()}
        />
        <SettingsRow
          leading={<Image source={MONEY_MANAGER_LOGO} style={styles.logo} accessible={false} />}
          label={I18n.t('data_management.import_money_manager_title')}
          info={I18n.t('data_management.import_money_manager_description')}
          disabled={isBusy}
          busy={importingSource === 'money_manager'}
          onPress={handleMoneyManagerImport}
        />
      </SettingsRowGroup>

      {/* On its own and in red, with what it does in view before it is pressed. */}
      <SettingsRowGroup title={I18n.t('data_management.section_others')}>
        <SettingsRow
          leading={
            <View style={styles.logo}>
              <Trash2 size={18} color={themeColors.error} />
            </View>
          }
          danger
          label={I18n.t('settings.reset_data_title')}
          note={I18n.t('data_management.reset_data_description')}
          disabled={isBusy}
          onPress={handleResetAllData}
        />
      </SettingsRowGroup>
    </SettingsRowsPage>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  glyph: { width: 22, height: 22 },
});
