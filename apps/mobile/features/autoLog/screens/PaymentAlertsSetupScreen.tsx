import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform, ScrollView, View } from 'react-native';

import { Mascot } from '~/components/feedback/Mascot';
import { Button, SettingsHeader, SettingsPageLayout, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import {
  isCurrentTestAlertResult,
  requestPaymentAlertDrain,
  setExpectedTestAlertBody,
  subscribeTestAlertResult,
  type TestAlertResult,
} from '~/services/paymentAlertsBridge';
import {
  forceRebindNotificationListener,
  getNotificationAccessGranted,
  getNotificationListenerState,
  openNotificationAccessSettings,
  postNotificationTestAlert,
  rebindNotificationListener,
  waitForNotificationListener,
  writeListenerConfig,
} from '~/services/paymentCapture';
import type { PaymentAlertSource } from '~/types';
import { formatAmount } from '~/utils/formatters';

import { AppPickerList, type PickableApp } from '../components/AppPickerList';
import { PaysFromControl } from '../components/PaysFromControl';
import { TestAlertFailureCard } from '../components/TestAlertFailureCard';
import { isPayableAccount } from '../lib/binding';
import {
  androidCapturePackages,
  findAlertSource,
  newAlertSource,
  withAlertSource,
  withoutAlertSource,
} from '../lib/prefs';
import {
  failureMayResolveLate,
  failureNeedsReconnect,
  isColorOsManufacturer,
  missingTestFailure,
  type TestAlertFailure,
  testResultFailure,
} from '../lib/testAlert';

type Step = 'intro' | 'access' | 'apps' | 'test';

interface PaymentAlertsSetupScreenProps {
  /** `apps` reopens the flow on the app picker, for a user who already granted access. */
  initialStep?: 'apps';
  onClose: () => void;
}

/**
 * How long the test waits for its own notification to come back. A working
 * listener answers within a second or two; past this the user is better
 * served by being told what to fix than by a spinner.
 */
const TEST_TIMEOUT_MS = 20000;
/** Before failing, the queue is read once more and given this long to answer. */
const FINAL_DRAIN_WAIT_MS = 2000;
/** How long to wait for a listener asked to reconnect before posting anyway. */
const RECONNECT_WAIT_MS = 3000;

const colorOs =
  Platform.OS === 'android' &&
  isColorOsManufacturer((Platform.constants as { Manufacturer?: string }).Manufacturer);

/**
 * A failed test, with what came back when something did: whether its text was
 * the one posted, how many amounts and extra fields arrived. Never the text.
 */
function trackTestFailed(reason: TestAlertFailure, result?: TestAlertResult) {
  void trackEvent(AnalyticsEvents.AUTOLOG_ALERTS_SETUP, {
    step: 'test_failed',
    platform: 'android',
    reason,
    ...(result?.textMatches === undefined ? {} : { text_match: result.textMatches }),
    ...(result?.amountCount === undefined ? {} : { amounts: result.amountCount }),
    ...(result?.extraCount === undefined ? {} : { extra_fields: result.extraCount }),
  });
}

/**
 * Android setup for payment notifications: the prominent disclosure Google
 * Play requires before the system toggle, notification access, the apps to
 * read and which account each pays from, then a test alert.
 */
export function PaymentAlertsSetupScreen({ initialStep, onClose }: PaymentAlertsSetupScreenProps) {
  const { accounts, categories, settings } = useApp();
  const { paymentAlertPrefs: prefs, updatePaymentAlertPrefs: updatePrefs } = useApp();
  const [step, setStep] = useState<Step>(initialStep ?? 'intro');
  const [testState, setTestState] = useState<'idle' | 'waiting' | 'done' | 'failed'>('idle');
  const [testResult, setTestResult] = useState<TestAlertResult | null>(null);
  const [testFailure, setTestFailure] = useState<TestAlertFailure | null>(null);
  const testTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** When the current test was requested; results captured earlier belong to an older one. */
  const testStartedAt = useRef<number | null>(null);
  /** False once the screen closes, so a test still checking access does not post or arm a timer. */
  const mounted = useRef(true);
  const disclosureTracked = useRef(false);

  useEffect(() => {
    if (disclosureTracked.current || initialStep) return;
    disclosureTracked.current = true;
    void trackEvent(AnalyticsEvents.AUTOLOG_ALERTS_SETUP, {
      step: 'disclosure_viewed',
      platform: 'android',
    });
  }, [initialStep]);

  // Back from Android settings: move on as soon as access is on.
  useEffect(() => {
    const check = async () => {
      if (await getNotificationAccessGranted()) {
        setStep((current) => {
          if (current === 'access') {
            void trackEvent(AnalyticsEvents.AUTOLOG_ALERTS_SETUP, {
              step: 'access_granted',
              platform: 'android',
            });
            return 'apps';
          }
          return current;
        });
      }
    };
    if (step === 'access') void check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void check();
    });
    return () => subscription.remove();
  }, [step]);

  useEffect(() => {
    return subscribeTestAlertResult((result) => {
      if (!isCurrentTestAlertResult(result, testStartedAt.current)) return;
      testStartedAt.current = null;
      if (testTimer.current) clearTimeout(testTimer.current);
      const failure = testResultFailure(result);
      setTestResult(result);
      setTestFailure(failure);
      setTestState(failure ? 'failed' : 'done');
      if (failure) {
        trackTestFailed(failure, result);
        return;
      }
      void triggerHaptic('success');
      void trackEvent(AnalyticsEvents.AUTOLOG_ALERTS_SETUP, {
        step: 'test_passed',
        platform: 'android',
      });
    });
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (testTimer.current) clearTimeout(testTimer.current);
    };
  }, []);

  const androidSources = useMemo(
    () =>
      Object.values(prefs.sources).filter((source) => source.channel === 'android_notification'),
    [prefs.sources],
  );
  const selected = useMemo(
    () =>
      new Set(androidSources.filter((source) => source.enabled).map((source) => source.sourceKey)),
    [androidSources],
  );

  const openSettings = useCallback(() => {
    void triggerHaptic('medium');
    void trackEvent(AnalyticsEvents.AUTOLOG_ALERTS_SETUP, {
      step: 'settings_opened',
      platform: 'android',
    });
    setStep('access');
    void openNotificationAccessSettings();
  }, []);

  // Access survives turning the feature off in the app, so a returning user
  // who still has it goes straight to the apps instead of the system screen.
  const continueFromIntro = useCallback(async () => {
    if (await getNotificationAccessGranted()) {
      void triggerHaptic('medium');
      setStep('apps');
      return;
    }
    openSettings();
  }, [openSettings]);

  const toggleApp = useCallback(
    (app: PickableApp, on: boolean) => {
      updatePrefs((previous) => {
        if (!on) return withoutAlertSource(previous, 'android_notification', app.package);
        const existing = findAlertSource(previous, 'android_notification', app.package);
        if (existing) return withAlertSource(previous, { ...existing, enabled: true });
        return withAlertSource(
          previous,
          newAlertSource(
            {
              channel: 'android_notification',
              sourceKey: app.package,
              label: app.label,
              accountId: null,
            },
            new Date().toISOString(),
          ),
        );
      });
    },
    [updatePrefs],
  );

  const savedLabel = useCallback(
    (pkg: string) => findAlertSource(prefs, 'android_notification', pkg)?.label,
    [prefs],
  );

  const setBinding = useCallback(
    (source: PaymentAlertSource, accountId: string) => {
      updatePrefs((previous) => withAlertSource(previous, { ...source, accountId }));
    },
    [updatePrefs],
  );

  const finishApps = useCallback(() => {
    void triggerHaptic('medium');
    const next = { ...prefs, alertsEnabled: true };
    updatePrefs(next);
    // Write now rather than waiting for the sync effect, so the test alert
    // that follows is already accepted.
    writeListenerConfig({
      enabled: true,
      packages: androidCapturePackages(next),
      allowShell: __DEV__,
    });
    // A listener that unbound itself when alerts were last switched off
    // stays unbound until asked; harmless when it is already connected.
    void rebindNotificationListener();
    void trackEvent(AnalyticsEvents.AUTOLOG_ALERTS_SETUP, {
      step: 'source_added',
      platform: 'android',
      count: androidCapturePackages(next).length,
    });
    setStep('test');
  }, [prefs, updatePrefs]);

  const failTest = useCallback((failure: TestAlertFailure) => {
    // A slow phone may still deliver a missing test; keep listening so it
    // turns the failure into a pass. Any other failure is final.
    if (!failureMayResolveLate(failure)) testStartedAt.current = null;
    if (testTimer.current) clearTimeout(testTimer.current);
    setTestFailure(failure);
    setTestState('failed');
    trackTestFailed(failure);
    // Reconnect now, so the user's next try runs against a fresh binding.
    if (failureNeedsReconnect(failure)) void forceRebindNotificationListener();
  }, []);

  const sendTest = useCallback(async () => {
    if (testTimer.current) clearTimeout(testTimer.current);
    testStartedAt.current = null;
    setTestState('waiting');
    setTestResult(null);
    setTestFailure(null);
    // Check access before posting: a test with access off can only time out.
    const listener = await getNotificationListenerState();
    if (!mounted.current) return;
    if (!listener.granted) {
      failTest('access_off');
      return;
    }
    if (!listener.connected) {
      await rebindNotificationListener();
      await waitForNotificationListener(RECONNECT_WAIT_MS);
      if (!mounted.current) return;
    }
    const startedAt = Date.now();
    testStartedAt.current = startedAt;
    const amount = `${settings.currencyCode} 1.00`;
    const body = I18n.t('payment_alerts.test_alert_body', { amount });
    setExpectedTestAlertBody(body);
    const posted = await postNotificationTestAlert(
      I18n.t('payment_alerts.test_alert_title'),
      body,
      I18n.t('payment_alerts.test_channel_name'),
    );
    // A result may already have landed while posting resolved.
    if (!mounted.current || testStartedAt.current !== startedAt) return;
    if (posted !== 'posted') {
      failTest(posted === 'blocked' ? 'notifications_blocked' : 'post_failed');
      return;
    }
    testTimer.current = setTimeout(() => {
      // One last read of the queue: a capture written after the first drain,
      // whose queued event was missed, would otherwise fail as not_captured.
      requestPaymentAlertDrain();
      testTimer.current = setTimeout(() => {
        void getNotificationListenerState().then((state) => {
          if (!mounted.current || testStartedAt.current !== startedAt) return;
          failTest(missingTestFailure(startedAt, state));
        });
      }, FINAL_DRAIN_WAIT_MS);
    }, TEST_TIMEOUT_MS - FINAL_DRAIN_WAIT_MS);
    // The listener writes the capture; drain promptly in case the event is missed.
    setTimeout(() => requestPaymentAlertDrain(), 1500);
  }, [failTest, settings.currencyCode]);

  const testAccount = accounts.find((item) => item.id === testResult?.accountId);
  const testCategory = categories.find((item) => item.id === testResult?.categoryId);

  return (
    <SettingsPageLayout edges={['top', 'bottom']}>
      <View className="px-5">
        <SettingsHeader
          className="px-0 pt-5 pb-3"
          onBack={onClose}
          title={I18n.t('payment_alerts.title')}
        />
      </View>
      <ScrollView className="flex-1" contentContainerClassName="gap-5 px-5 pb-12">
        {step === 'intro' ? (
          <>
            <View className="items-center">
              <Mascot name="phone-check" size={140} />
            </View>
            <Text variant="heading" className="text-foreground">
              {I18n.t('payment_alerts.disclosure_title')}
            </Text>
            <Text variant="body" className="text-foreground">
              {I18n.t('payment_alerts.disclosure_body')}
            </Text>
            <View className="gap-3 rounded-2xl border border-border/30 bg-card p-4">
              <View className="flex-row gap-3">
                <Text variant="body" tone="primary">
                  •
                </Text>
                <Text variant="body" className="flex-1 text-foreground">
                  {I18n.t('payment_alerts.disclosure_point_selected')}
                </Text>
              </View>
            </View>
            <Text variant="caption" tone="muted">
              {I18n.t('payment_alerts.disclosure_android_warning')}
            </Text>
            <Button onPress={() => void continueFromIntro()}>
              <Text>{I18n.t('common.continue')}</Text>
            </Button>
            <Button variant="ghost" onPress={onClose}>
              <Text>{I18n.t('common.not_now')}</Text>
            </Button>
          </>
        ) : null}

        {step === 'access' ? (
          <>
            <Text variant="heading" className="text-foreground">
              {I18n.t('payment_alerts.access_title')}
            </Text>
            <Text variant="body" className="text-foreground">
              {I18n.t('payment_alerts.access_body')}
            </Text>
            <View className="gap-1">
              <Text variant="bodyStrong">{I18n.t('payment_alerts.access_greyed_title')}</Text>
              <Text variant="caption" tone="muted">
                {I18n.t('payment_alerts.access_greyed_body')}
              </Text>
            </View>
            <Button onPress={openSettings}>
              <Text>{I18n.t('payment_alerts.access_open_settings')}</Text>
            </Button>
          </>
        ) : null}

        {step === 'apps' ? (
          <>
            <Text variant="heading" className="text-foreground">
              {I18n.t('payment_alerts.apps_title')}
            </Text>
            <AppPickerList
              selected={selected}
              onToggle={toggleApp}
              savedLabel={savedLabel}
              renderSelectedDetail={(app) => {
                const source = findAlertSource(prefs, 'android_notification', app.package);
                if (!source) return null;
                return (
                  <PaysFromControl
                    accountId={source.accountId}
                    onChange={(accountId) => setBinding(source, accountId)}
                  />
                );
              }}
            />
            <Button
              disabled={
                selected.size === 0 ||
                androidSources
                  .filter((source) => source.enabled)
                  .some(
                    (source) =>
                      !accounts.some(
                        (account) => account.id === source.accountId && isPayableAccount(account),
                      ),
                  )
              }
              onPress={finishApps}
            >
              <Text>{I18n.t('common.continue')}</Text>
            </Button>
          </>
        ) : null}

        {step === 'test' ? (
          <>
            <Text variant="heading" className="text-foreground">
              {I18n.t('payment_alerts.test_title')}
            </Text>
            <Text variant="caption" tone="muted">
              {I18n.t('payment_alerts.test_body')}
            </Text>
            {testState === 'done' && testResult ? (
              <View className="gap-1 rounded-2xl border border-success/40 bg-success/10 p-4">
                <Text variant="bodyStrong" className="text-foreground">
                  {I18n.t('payment_alerts.test_success')}
                </Text>
                {testResult.wouldLog && testResult.amount !== null ? (
                  <Text variant="body" className="text-foreground">
                    {I18n.t(
                      testCategory
                        ? 'payment_alerts.test_would_log'
                        : 'payment_alerts.test_would_log_no_category',
                      {
                        amount: formatAmount(
                          testResult.amount,
                          { ...settings, displayMode: 'money' },
                          {
                            currencyCode: testResult.currency ?? settings.currencyCode,
                          },
                        ),
                        account: testAccount?.name ?? I18n.t('transactions.editor.choose_account'),
                        category: testCategory?.name ?? '',
                      },
                    )}
                  </Text>
                ) : null}
              </View>
            ) : null}
            {testState === 'failed' && testFailure ? (
              <TestAlertFailureCard
                failure={testFailure}
                colorOs={colorOs}
                onChooseApps={() => {
                  setTestState('idle');
                  setTestFailure(null);
                  setStep('apps');
                }}
              />
            ) : null}
            {/* The variant flips once the test lands: a key per variant remounts the
                button, since NativeWind cannot add the new variant's shadow styles to a
                mounted one (in development it throws trying to print a warning). */}
            <Button
              key={testState === 'done' ? 'send-again' : 'send'}
              variant={testState === 'done' ? 'secondary' : 'default'}
              disabled={testState === 'waiting'}
              onPress={() => void sendTest()}
            >
              <Text>
                {testState === 'waiting'
                  ? I18n.t('payment_alerts.test_waiting')
                  : testState === 'failed'
                    ? I18n.t('payment_alerts.test_try_again')
                    : I18n.t('payment_alerts.test_send')}
              </Text>
            </Button>
            <Button
              key={testState === 'done' ? 'done-primary' : 'done'}
              variant={testState === 'done' ? 'default' : 'ghost'}
              onPress={onClose}
            >
              <Text>{I18n.t('common.done')}</Text>
            </Button>
          </>
        ) : null}
      </ScrollView>
    </SettingsPageLayout>
  );
}
