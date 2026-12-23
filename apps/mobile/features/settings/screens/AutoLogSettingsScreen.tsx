import {
  Bell,
  BookOpen,
  History,
  Landmark,
  ListTree,
  Nfc,
  PlusCircle,
  ReceiptText,
  Shapes,
  Sparkles,
  Tags,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Platform } from 'react-native';

import { AddActionSheet } from '~/components/navigation/AddActionSheet';
import {
  SettingsRow,
  SettingsRowGroup,
  SettingsRowsPage,
  SettingsSwitchRow,
} from '~/components/ui';
import {
  LOG_CARD_PAYMENT_INTENT_NAME,
  NEW_TRANSACTION_INTENT_NAME,
  SCAN_SCREENSHOT_INTENT_NAME,
} from '~/constants/autoLogIntents';
import { useApp } from '~/context/AppContext';
import { countKey } from '~/features/autoLog/lib/presentation';
import {
  findFallbackCategory,
  pickDefaultAccountId,
} from '~/features/transactions/lib/entryDefaults';
import { I18n } from '~/lib/i18n';
import type { AutoLogTutorialTopic } from '~/navigation/settingsStack';
import { enqueueTestAutoLogTap } from '~/services/autoLog';
import { isSpeechRecognitionAvailable } from '~/services/speechRecognition';
import type { AddButtonAction } from '~/types';
import { getErrorMessage } from '~/utils/errorHandling';
import { isIosAtLeast } from '~/utils/iosVersion';

/** Shortcuts gained the Notification automation trigger in iOS 27. */
const IOS_NOTIFICATION_TRIGGER_MIN = 27;

interface AutoLogSettingsScreenProps {
  onBack: () => void;
  onOpenTutorial: (topic: AutoLogTutorialTopic) => void;
  onOpenQuickEntry: () => void;
  onOpenPaymentAlerts: () => void;
  onOpenNotificationHistory: () => void;
}

export function AutoLogSettingsScreen({
  onBack,
  onOpenTutorial,
  onOpenQuickEntry,
  onOpenPaymentAlerts,
  onOpenNotificationHistory,
}: AutoLogSettingsScreenProps) {
  const {
    accounts,
    categories,
    quickEntryPrefs,
    updateQuickEntryPrefs,
    paymentAlertPrefs: prefs,
  } = useApp();
  const [actionPickerVisible, setActionPickerVisible] = useState(false);
  const isAndroid = Platform.OS === 'android';

  // Availability is async, so hide the voice tile until it answers rather than
  // offering an action this device cannot run.
  const [voiceSupported, setVoiceSupported] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const ok = await isSpeechRecognitionAvailable();
      if (!cancelled) setVoiceSupported(ok);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Mirror what the drain resolves, so the screen never advertises an account
  // or category the intent would not actually use.
  const defaultAccountName = useMemo(() => {
    const id = pickDefaultAccountId(accounts, quickEntryPrefs.defaultAccountId);
    return accounts.find((account) => account.id === id)?.name ?? null;
  }, [accounts, quickEntryPrefs.defaultAccountId]);

  const defaultCategoryName = useMemo(() => {
    const explicit = categories.find(
      (category) =>
        category.id === quickEntryPrefs.defaultExpenseCategoryId && category.type === 'expense',
    );
    return (explicit ?? findFallbackCategory(categories, 'expense'))?.name ?? null;
  }, [categories, quickEntryPrefs.defaultExpenseCategoryId]);

  // `backTapAction` is a legacy pref name — it drives the New Transaction intent
  // whatever runs it, not just Back Tap. Kept as-is because it is persisted in
  // the `quickEntryPrefsJson` blob and mirrored in the Swift catalog decodable,
  // so renaming it costs a migration for no user-visible gain.
  const handlePickOpensAction = useCallback(
    (action: AddButtonAction | 'none') => {
      setActionPickerVisible(false);
      if (action === 'none') return;
      updateQuickEntryPrefs({ backTapAction: action });
    },
    [updateQuickEntryPrefs],
  );

  const handleSimulateTap = useCallback(async () => {
    try {
      const ok = await enqueueTestAutoLogTap('$12.34', 'Test Merchant', 'Test Card');
      Alert.alert(
        'Automation',
        ok
          ? 'Queued a test tap. It drains into a transaction just like the real automation.'
          : 'Native automation module unavailable. Run `pnpm exec expo prebuild -p ios`, then rebuild.',
      );
    } catch (error) {
      // The bridge rejects when the App Group is unreachable.
      Alert.alert('Automation', getErrorMessage(error));
    }
  }, []);

  const alertSources = Object.values(prefs.sources).filter(
    (source) => source.channel === 'android_notification' && source.enabled,
  ).length;
  const alertsStatus =
    prefs.alertsEnabled && alertSources > 0
      ? I18n.t(countKey('settings.auto_log.payment_alerts_status_apps', alertSources), {
          count: alertSources,
        })
      : I18n.t('settings.auto_log.payment_alerts_status_off');

  // Nothing below works before it is set up, so that leads every section.
  const tutorialRow = (topic: AutoLogTutorialTopic) => (
    <SettingsRow
      icon={BookOpen}
      label={I18n.t('settings.auto_log.tutorial_button')}
      onPress={() => onOpenTutorial(topic)}
    />
  );
  const historyRow = (
    <SettingsRow
      icon={History}
      label={I18n.t('payment_alerts.history')}
      onPress={onOpenNotificationHistory}
    />
  );
  const iosNotificationsReady = isIosAtLeast(
    Platform.OS,
    Platform.Version,
    IOS_NOTIFICATION_TRIGGER_MIN,
  );
  const saveScreenshotRow = (
    <SettingsSwitchRow
      icon={ReceiptText}
      label={I18n.t('settings.auto_log.save_screenshot_label')}
      info={I18n.t('settings.auto_log.save_screenshot_hint')}
      value={quickEntryPrefs.autoLogSaveScreenshot}
      onValueChange={(value) => updateQuickEntryPrefs({ autoLogSaveScreenshot: value })}
    />
  );

  return (
    <SettingsRowsPage
      title={I18n.t('settings.auto_log.title')}
      onBack={onBack}
      overlay={
        <AddActionSheet
          visible={actionPickerVisible}
          onClose={() => setActionPickerVisible(false)}
          mode="pick"
          voiceAvailable={voiceSupported}
          title={NEW_TRANSACTION_INTENT_NAME}
          pickSelected={quickEntryPrefs.backTapAction}
          onPickAction={handlePickOpensAction}
        />
      }
    >
      {isAndroid ? (
        // Android configures notification capture in-app and also supports
        // screenshot sharing through the system share sheet.
        <>
          <SettingsRowGroup
            title={I18n.t('settings.auto_log.payment_alerts_title')}
            info={I18n.t('payment_alerts.card_intro')}
          >
            <SettingsRow
              icon={Bell}
              label={I18n.t('settings.auto_log.payment_alerts_open')}
              detail={alertsStatus}
              onPress={onOpenPaymentAlerts}
            />
            {tutorialRow('paymentAlertsAndroid')}
            {historyRow}
          </SettingsRowGroup>
          <SettingsRowGroup
            title={I18n.t('settings.auto_log.share_screenshot_title')}
            info={I18n.t('settings.auto_log.share_screenshot_hint')}
          >
            {tutorialRow('shareScreenshot')}
            {saveScreenshotRow}
          </SettingsRowGroup>
        </>
      ) : (
        // One section per Shortcuts action, headed by the action's own name.
        // Grouping by trigger instead ("Back Tap opens") read as a lie: Back
        // Tap is only one of the things that can run New Transaction, and the
        // rows under it configure the action, not the gesture. The names are
        // hardcoded English on purpose — see constants/autoLogIntents.ts.
        <>
          <SettingsRowGroup
            title={LOG_CARD_PAYMENT_INTENT_NAME}
            titleAsWritten
            info={I18n.t('settings.auto_log.log_payment_hint')}
          >
            {tutorialRow('logPayment')}
            <SettingsSwitchRow
              icon={Sparkles}
              label={I18n.t('settings.auto_log.auto_categorize_label')}
              info={I18n.t('settings.auto_log.auto_categorize_hint')}
              value={quickEntryPrefs.autoLogAutoCategorize}
              onValueChange={(value) => updateQuickEntryPrefs({ autoLogAutoCategorize: value })}
            />
            {/* The mapping the auto-categorizer reads lives in Quick Entry, so
                link there rather than duplicating it. Only useful while on. */}
            {quickEntryPrefs.autoLogAutoCategorize ? (
              <SettingsRow
                icon={Tags}
                label={I18n.t('settings.auto_log.auto_categorize_mapping_link')}
                onPress={onOpenQuickEntry}
              />
            ) : null}
            <SettingsSwitchRow
              icon={ListTree}
              label={I18n.t('settings.auto_log.subcategories_label')}
              info={I18n.t('settings.auto_log.subcategories_hint')}
              value={quickEntryPrefs.autoLogIncludeSubcategories}
              onValueChange={(value) =>
                updateQuickEntryPrefs({ autoLogIncludeSubcategories: value })
              }
            />
          </SettingsRowGroup>

          {/* Bank and e-wallet app notifications: the payment automation for
              everything Apple Pay does not cover, so it sits next to it. */}
          <SettingsRowGroup
            title={I18n.t('payment_alerts.ios_notifications_title')}
            info={
              iosNotificationsReady
                ? `${I18n.t('payment_alerts.card_intro')} ${I18n.t('payment_alerts.ios_notifications_hint')}`
                : I18n.t('payment_alerts.card_intro')
            }
            footer={iosNotificationsReady ? undefined : I18n.t('payment_alerts.ios_needs_27')}
          >
            {tutorialRow('paymentAlertsIos')}
            {historyRow}
          </SettingsRowGroup>

          {/* Log Screenshot sits above New Transaction: both install a ready-made
              shortcut, and screenshot logging is the more discoverable habit. */}
          <SettingsRowGroup
            title={SCAN_SCREENSHOT_INTENT_NAME}
            titleAsWritten
            info={I18n.t('settings.auto_log.log_screenshot_hint')}
          >
            {tutorialRow('logScreenshot')}
            {saveScreenshotRow}
          </SettingsRowGroup>

          <SettingsRowGroup
            title={NEW_TRANSACTION_INTENT_NAME}
            titleAsWritten
            info={I18n.t('settings.auto_log.new_transaction_hint')}
          >
            {tutorialRow('newTransaction')}
            {/* Same sheet Quick Entry uses to map the + button's tap/hold. */}
            <SettingsRow
              icon={PlusCircle}
              label={I18n.t('settings.auto_log.opens_label')}
              value={I18n.t(
                `settings.quick_entry.add_button.action_${quickEntryPrefs.backTapAction}`,
              )}
              onPress={() => setActionPickerVisible(true)}
            />
          </SettingsRowGroup>
        </>
      )}

      {/* Every automation resolves these, so they sit on their own rather than
          under any one. Account and category are Quick Entry's defaults, not a
          second copy — editing them there is what the drain reads. */}
      <SettingsRowGroup
        title={I18n.t('settings.auto_log.defaults_title')}
        info={I18n.t('settings.auto_log.defaults_hint')}
      >
        <SettingsRow
          icon={Landmark}
          label={I18n.t('settings.auto_log.default_account')}
          value={defaultAccountName ?? I18n.t('settings.auto_log.default_none')}
          onPress={onOpenQuickEntry}
        />
        <SettingsRow
          icon={Shapes}
          label={I18n.t('settings.auto_log.default_category')}
          value={defaultCategoryName ?? I18n.t('settings.auto_log.default_none')}
          onPress={onOpenQuickEntry}
        />
      </SettingsRowGroup>

      {/* Dev-only, so the copy stays hardcoded English like the Developer
          section on the settings home. A simulator has no NFC and no Shortcuts
          app, so this is the only way to exercise the real path. iOS only:
          Android has no Apple Pay automation to simulate. */}
      {__DEV__ && !isAndroid ? (
        <SettingsRowGroup title="Developer">
          <SettingsRow
            icon={Nfc}
            label="Simulate Apple Pay tap"
            note="Queues $12.34 at Test Merchant, then drains it"
            onPress={() => void handleSimulateTap()}
          />
        </SettingsRowGroup>
      ) : null}
    </SettingsRowsPage>
  );
}
