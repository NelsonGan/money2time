import { useCallback, useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';

import { useApp } from '~/context/AppContext';
import { useIsPro, usePro } from '~/context/ProContext';
import { paymentAlertCapturesRepository } from '~/lib/repositories/paymentAlertCapturesRepository';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { reportError } from '~/services/errorReporting';
import {
  settleNotificationsOfCardTaps,
  storedTransactionEditor,
} from '~/services/notificationReview';
import { getNotificationScanHistoryGeneration } from '~/services/notificationScanHistory';
import {
  emitTestAlertResult,
  getExpectedTestAlertBody,
  subscribePaymentAlertDrain,
} from '~/services/paymentAlertsBridge';
import {
  clearQueuedCaptures,
  getNotificationListenerState,
  isNotificationCaptureSupported,
  isPaymentAlertCaptureSupported,
  readQueuedCaptures,
  rebindNotificationListener,
  subscribeCaptureQueued,
  writeListenerConfig,
} from '~/services/paymentCapture';
import { runAfterInteractions } from '~/utils/interactions';

import type { CaptureInput } from '../lib/captureQueue';
import { listenerConfigFor } from '../lib/prefs';
import { testAlertDiagnostics, testAlertSource } from '../lib/testAlert';
import { runNotificationAiReview } from '../notificationAiReview';
import {
  type AlertProcessingDeps,
  analyzeNotificationCapture,
  buildPipelineContext,
  processAlertCaptures,
} from '../processAlerts';

/**
 * iOS: how often the open app looks for alerts the Log Notification action
 * queued. Shortcuts runs it in the background with nothing telling the app, so
 * without this an alert waits for the next foreground. Reading the App Group
 * queue is cheap, and nothing else runs while it is empty.
 */
const IOS_QUEUE_POLL_MS = 5000;

/**
 * Queues notifications for explicit review with local amount candidates. Mounted once,
 * outside the tabs so capture runs regardless of the visible screen, next to
 * AutoLogSync. Runs on mount, on every foreground, whenever Android's listener
 * writes a capture while the app is open, when the iOS queue fills while the
 * app is open, and on an explicit request (a setup screen's test alert).
 *
 * It also keeps the Android listener's config in step with the watched apps,
 * and asks Android to rebind the listener when it was dropped.
 */
export function PaymentAlertSync() {
  const {
    accounts,
    categories,
    settings,
    quickEntryPrefs,
    createTransaction,
    updateTransactionsBulk,
  } = useApp();
  const { paymentAlertPrefs: prefs } = useApp();
  const isPro = useIsPro();
  const { isStatusKnown } = usePro();

  const stateRef = useRef({
    accounts,
    categories,
    settings,
    quickEntryPrefs,
    prefs,
    isPro,
    createTransaction,
    updateTransactionsBulk,
  });
  stateRef.current = {
    accounts,
    categories,
    settings,
    quickEntryPrefs,
    prefs,
    isPro,
    createTransaction,
    updateTransactionsBulk,
  };

  // AI auto-review of whatever is pending and unseen by AI. Safe to call often:
  // it does nothing when off, and concurrent calls coalesce.
  const reviewWithAi = useCallback(() => {
    const appUserId = stateRef.current.settings.appUserId;
    void runNotificationAiReview({
      appUserId,
      getCurrent: () => {
        const current = stateRef.current;
        return {
          appUserId: current.settings.appUserId,
          accounts: current.accounts,
          categories: current.categories,
          quickEntryPrefs: current.quickEntryPrefs,
          prefs: current.prefs,
          isPro: current.isPro,
          createTransaction: current.createTransaction,
          saveTransactionEdit: storedTransactionEditor(current.updateTransactionsBulk),
        };
      },
    });
  }, []);
  const drainingRef = useRef(false);
  const rerunRef = useRef(false);

  // The listener reads this file; the packages are the only alert content filter.
  useEffect(() => {
    if (!isNotificationCaptureSupported()) return;
    writeListenerConfig(listenerConfigFor(prefs, __DEV__));
  }, [prefs]);

  const drain = useCallback(async () => {
    if (!isPaymentAlertCaptureSupported()) return;
    if (drainingRef.current) {
      rerunRef.current = true;
      return;
    }
    drainingRef.current = true;
    try {
      do {
        rerunRef.current = false;
        const appUserId = stateRef.current.settings.appUserId;
        const scanGeneration = getNotificationScanHistoryGeneration(appUserId);
        const isCurrent = () =>
          stateRef.current.settings.appUserId === appUserId &&
          getNotificationScanHistoryGeneration(appUserId) === scanGeneration;
        const queued = await readQueuedCaptures();
        if (!isCurrent()) break;
        if (queued.length === 0) break;
        const current = stateRef.current;
        const tests = queued.filter((capture) => capture.isTest);
        if (tests.length > 0) {
          await previewTestAlerts(tests, {
            ...current,
            scanGeneration,
            reportingCurrency: current.settings.currencyCode,
            appUserId,
            getCurrent: () => ({
              ...stateRef.current,
              reportingCurrency: stateRef.current.settings.currencyCode,
              appUserId: stateRef.current.settings.appUserId,
            }),
          });
          if (!isCurrent()) break;
          await clearQueuedCaptures(tests);
        }
        if (!isCurrent()) break;
        const captures = queued.filter((capture) => !capture.isTest);
        if (captures.length === 0) continue;
        const summary = await processAlertCaptures(captures, {
          ...current,
          scanGeneration,
          reportingCurrency: current.settings.currencyCode,
          appUserId,
          getCurrent: () => ({
            ...stateRef.current,
            reportingCurrency: stateRef.current.settings.currencyCode,
            appUserId: stateRef.current.settings.appUserId,
          }),
        });
        // Only remove alerts durably handled by the pipeline.
        await clearQueuedCaptures(
          captures.filter((capture) => summary.captureIds.includes(capture.id)),
        );
        if (summary.captured > 0) {
          void trackEvent(AnalyticsEvents.AUTOLOG_ALERTS_DRAINED, {
            captured: summary.captured,
            logged: summary.logged,
            pending: summary.pending,
            ignored: summary.ignored,
            duplicates: summary.duplicates,
            account_certain: summary.accountCertain,
            channel: captures[0]?.channel ?? 'unknown',
          });
        }
      } while (rerunRef.current);
      paymentAlertCapturesRepository.sweep();
    } catch (error) {
      // Whatever was not cleared stays queued for the next foreground.
      reportError(error, { scope: 'payment_alerts_drain' });
    } finally {
      drainingRef.current = false;
    }
    // Before auto-review, so a payment a card tap logged costs no AI check.
    const appUserId = stateRef.current.settings.appUserId;
    await settleNotificationsOfCardTaps({
      appUserId,
      generation: getNotificationScanHistoryGeneration(appUserId),
      getCurrent: () => ({
        appUserId: stateRef.current.settings.appUserId,
        paymentAlertPrefs: stateRef.current.prefs,
      }),
    }).catch((error) => reportError(error, { scope: 'card_tap_notifications' }));
    reviewWithAi();
  }, [reviewWithAi]);
  // Turning auto-review on (or widening it) reviews what is already waiting.
  // So does Pro status settling or changing: an upgrade resumes a paused review.
  const aiReview = prefs.aiReview;
  useEffect(() => {
    if (aiReview.enabled && isStatusKnown) reviewWithAi();
  }, [aiReview, isPro, isStatusKnown, reviewWithAi]);
  // Source/account changes can make previously queued captures processable.
  useEffect(() => {
    void drain();
  }, [drain, prefs]);

  const drainRef = useRef(drain);
  drainRef.current = drain;
  const alertsEnabledRef = useRef(prefs.alertsEnabled);
  alertsEnabledRef.current = prefs.alertsEnabled;

  useEffect(() => {
    if (!isPaymentAlertCaptureSupported()) return undefined;
    // Off the startup path: the first screen needs the JS thread more.
    // A cold start is when a killed listener most needs reconnecting, not only a return to the foreground.
    const handle = runAfterInteractions(() => {
      void drainRef.current();
      void repairListener(alertsEnabledRef.current);
    });
    // Android tells the open app about each capture; iOS cannot, so look.
    let poll: ReturnType<typeof setInterval> | null = null;
    const stopPolling = () => {
      if (poll) clearInterval(poll);
      poll = null;
    };
    // Only a changed queue drains: one alert that keeps failing to save must not
    // retry (and report) every few seconds; the next foreground retries it.
    let lastQueue = '';
    const startPolling = () => {
      if (Platform.OS !== 'ios' || poll) return;
      poll = setInterval(() => {
        void readQueuedCaptures()
          .then((queued) => {
            const ids = queued.map((capture) => capture.id).join(',');
            if (ids && ids !== lastQueue) void drainRef.current();
            lastQueue = ids;
          })
          .catch(() => undefined);
      }, IOS_QUEUE_POLL_MS);
    };
    if (AppState.currentState === 'active') startPolling();
    const appState = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        stopPolling();
        return;
      }
      startPolling();
      void drainRef.current();
      void repairListener(alertsEnabledRef.current);
    });
    const unsubscribeQueued = subscribeCaptureQueued(() => void drainRef.current());
    const unsubscribeRequests = subscribePaymentAlertDrain(() => void drainRef.current());
    return () => {
      handle.cancel();
      stopPolling();
      appState.remove();
      unsubscribeQueued();
      unsubscribeRequests();
    };
  }, []);

  return null;
}

/**
 * OEM battery managers and app updates sometimes leave a granted listener
 * unbound. Asking Android to rebind is cheap and harmless when it is fine.
 */
async function repairListener(alertsEnabled: boolean) {
  if (!alertsEnabled || !isNotificationCaptureSupported()) return;
  const state = await getNotificationListenerState();
  if (state.granted && !state.connected) await rebindNotificationListener();
}

/**
 * Run the setup screen's test alert through the pipeline without storing it.
 * Only its body is read: it is Money2Time's own text, so whatever else the
 * phone attached (a sub-text, a summary) cannot add a second amount. The
 * extras are only counted, for the failure diagnostics.
 */
async function previewTestAlerts(tests: readonly CaptureInput[], deps: AlertProcessingDeps) {
  for (const capture of tests) {
    const current = deps.getCurrent?.() ?? deps;
    const ctx = buildPipelineContext(current);
    const testSource = testAlertSource(ctx.prefs, ctx.accounts);
    // Diagnostics only: a throw here must not keep the test queued, which would
    // abort every later drain before it reaches real captures.
    let diagnostics: ReturnType<typeof testAlertDiagnostics> | undefined;
    try {
      diagnostics = testAlertDiagnostics(
        capture,
        getExpectedTestAlertBody(),
        current.reportingCurrency,
      );
    } catch (error) {
      reportError(error, { scope: 'payment_alerts_test_diagnostics' });
    }
    try {
      const analysis = await analyzeNotificationCapture(
        { ...capture, extra: [], sourceKey: testSource?.sourceKey ?? capture.sourceKey },
        deps,
      );
      emitTestAlertResult({
        ...diagnostics,
        capturedAt: capture.capturedAt,
        amount: analysis.parse.amount,
        currency: analysis.parse.currency,
        counterparty: analysis.parse.counterparty,
        accountId: analysis.binding.accountId,
        categoryId: null,
        wouldLog: analysis.parse.amount !== null && analysis.binding.accountId !== null,
      });
    } catch (error) {
      reportError(error, { scope: 'payment_alerts_test_amount' });
      emitTestAlertResult({
        ...diagnostics,
        capturedAt: capture.capturedAt,
        amount: null,
        currency: null,
        counterparty: null,
        accountId: null,
        categoryId: null,
        wouldLog: false,
        scanFailed: true,
      });
    }
  }
}
