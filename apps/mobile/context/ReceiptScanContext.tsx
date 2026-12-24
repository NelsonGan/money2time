import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { PRO_LIMITS } from '~/constants/proLimits';
import { useApp } from '~/context/AppContext';
import {
  RECEIPT_BATCH_CONCURRENCY,
  receiptBatchPickLimit,
  runReceiptQueue,
} from '~/features/transactions/lib/receiptScanBatch';
import { setReceiptSplitLaunch } from '~/features/transactions/lib/receiptSplitBridge';
import { useProGate } from '~/hooks/useProGate';
import { I18n } from '~/lib/i18n';
import { requestAccountProCheck } from '~/services/accountPro';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { requestOpenPaywall } from '~/services/paywallNavigation';
import { type PickedReceiptAsset, saveReceiptAsset } from '~/services/receiptPicker';
import {
  ReceiptScanError,
  type ResolvedReceiptDetail,
  resolveScannedReceiptDetail,
  resolveScannedToDraft,
  scanReceipt,
} from '~/services/receiptScan';
import { requestOpenReceiptSplit } from '~/services/receiptSplitNavigation';
import { requestOpenScanCamera, type ScanIntent } from '~/services/scanCameraNavigation';
import { type OpenScanReviewRequest, requestOpenScanReview } from '~/services/scanReviewNavigation';
import {
  requestEditTransaction,
  requestHighlightTransaction,
  requestRevealCreatedTransaction,
} from '~/services/transactionsNavigation';
import { copyReceiptImage, deleteReceiptImage } from '~/services/userAssets';
import { isAccountArchived } from '~/utils/accountArchive';
import { formatAmount } from '~/utils/formatters';
import { newId } from '~/utils/id';

/**
 * Where a scanned image came from, for analytics: the camera, the photo
 * library, the iOS "Log Screenshot" shortcut, or the Android share sheet.
 */
type ScanSource = 'camera' | 'library' | 'shortcut' | 'share';

export type ScanJobStatus = 'scanning' | 'error' | 'ready' | 'created';
export type ScanJobError = 'empty' | 'capacity' | 'too_large' | 'pro_unconfirmed' | 'failed';

/**
 * How a background scan settled. Returned by the awaitable scan entry point so
 * the screenshot drain can clear its App Group queue only once the scan has
 * taken ownership of the image — and stop the batch on `limit` rather than
 * re-hitting the quota (and re-opening the paywall) for every queued shot.
 */
export type ScanOutcome = 'created' | 'ready' | 'empty' | 'limit' | 'failed' | 'invalid';

/**
 * A single receipt scan tracked in the background. The user snaps a receipt and
 * keeps using the app while the Worker parses it; the banner shows its progress.
 * A split scan becomes a tappable 'ready' card for review. A normal or screenshot
 * scan becomes a session-only 'created' card that opens the saved expense for
 * editing. Failures become dismissible errors.
 */
export interface ScanJob {
  id: string;
  status: ScanJobStatus;
  /**
   * Relative receipt path (e.g. `receipts/9f3c.jpg`). Unset only while a batch
   * receipt waits to be downscaled and stored.
   */
  receiptUri?: string;
  /** Shared by the receipts of one multi-select album pick (one banner card). */
  batchId?: string;
  /** Why the scan started — 'split' jobs open Split by Item when ready. */
  intent?: ScanIntent;
  error?: ScanJobError;
  /** Present on a 'ready' job — the parsed draft awaiting the review editor. */
  reviewPayload?: OpenScanReviewRequest;
  /** Present on a 'ready' job whose receipt can open Split by Item. */
  splitPayload?: ResolvedReceiptDetail;
  /** Present on a 'created' job so its completion card can open the saved expense. */
  transactionId?: string;
  /** Expenses a 'created' job logged (one image can hold several receipts). */
  createdCount?: number;
  /** A 'created' job's first expense, for its row on a batch card. */
  createdNote?: string | null;
  createdAmountLabel?: string;
}

/** Per-batch state the scans of one album pick share. */
interface BatchRun {
  size: number;
  /** Set by the first scan that hits the quota, so the paywall opens once. */
  limitHit: boolean;
  /**
   * Each created job's first expense and its day, by job id. Kept here rather
   * than read back from the job list, whose update may not have landed when
   * the batch finishes.
   */
  createdIds: Map<string, { id: string; date: string }>;
}

interface ReceiptScanContextValue {
  jobs: ScanJob[];
  /**
   * Entry point for the scan flow: gate the free-tier limit, then open the
   * inline receipt-scan camera sheet (which lets the user snap a photo or pick
   * one from their album). The camera then calls `scanReceiptImage`.
   */
  startScan: (intent?: ScanIntent) => Promise<void>;
  /**
   * The free-tier + configuration gate `startScan` runs, on its own. For a
   * surface that hosts its own viewfinder: check this first, and only swap to
   * the camera when it returns true (a false has already shown the paywall or
   * the error alert).
   */
  canStartScan: (intent?: ScanIntent) => boolean;
  /**
   * Scan an already-saved receipt image in the background (non-blocking).
   * Called by the camera screen once the user has captured or picked a photo;
   * `rel` is the stored receipt path (e.g. `receipts/9f3c.jpg`).
   */
  scanReceiptImage: (rel: string, source: ScanSource, intent?: ScanIntent) => void;
  /**
   * Scan several album picks as one batch (Add-tab scans only). Each picked
   * image is downscaled, stored and scanned in the background, a few at a
   * time, and logs its own expense; the banner shows the batch as one card.
   */
  scanReceiptBatch: (assets: PickedReceiptAsset[]) => void;
  /**
   * How many receipts the album may pick for a scan with this intent: 1 for
   * split scans, otherwise up to the batch cap (less for a free user near the
   * receipt-image limit).
   */
  receiptPickLimit: (intent?: ScanIntent) => number;
  /**
   * Like `scanReceiptImage` but awaitable — resolves with the scan's outcome
   * once the transaction is created (or the scan errors). Used by the auto-log
   * screenshot drain to clear its queue only after a scan settles.
   */
  scanReceiptImageAsync: (
    rel: string,
    source: ScanSource,
    intent?: ScanIntent,
    /** A Back Tap screenshot: when the shortcut ran, for its location tag. */
    occurredAt?: string,
    /** The account set on the Log Screenshot action, used over the one read off the screen. */
    presetAccountId?: string,
  ) => Promise<ScanOutcome>;
  /** Open a 'ready' job in the review editor and remove its banner card. */
  openReadyJob: (id: string) => void;
  /** Open a 'ready' job in the Split-by-Item editor and remove its banner card. */
  openReadyJobAsSplit: (id: string) => void;
  /** Open a completed scan's saved expense and remove its banner card. */
  openCreatedJob: (id: string) => void;
  /** Remove a job; unused receipt images are cleaned up for non-created jobs. */
  dismissJob: (id: string) => void;
}

const ReceiptScanContext = createContext<ReceiptScanContextValue | null>(null);

/**
 * Bring a scanned expense into view: Home's list scrolls to its day (when Home
 * is open, without switching tabs) and the row flashes once it lands there.
 */
function revealCreated(transactionId: string, date: string) {
  requestRevealCreatedTransaction(date);
  requestHighlightTransaction(transactionId);
}

export function useReceiptScans(): ReceiptScanContextValue {
  const ctx = useContext(ReceiptScanContext);
  if (!ctx) {
    throw new Error('useReceiptScans must be used within a ReceiptScanProvider');
  }
  return ctx;
}

export function ReceiptScanProvider({ children }: { children: React.ReactNode }) {
  const {
    settings,
    categories,
    accounts,
    fxCurrencies,
    quickEntryPrefs,
    createTransaction,
    getReceiptCount,
    getUnpaidSplitBillCount,
  } = useApp();
  const { checkLimit, isPro } = useProGate();
  const [jobs, setJobs] = useState<ScanJob[]>([]);
  // Mirror the list in a ref so dismissJob can read the latest job synchronously
  // (it runs outside React's render-driven state).
  const jobsRef = useRef<ScanJob[]>([]);
  // Render-synced ref over everything the scan flow reads, so the callbacks
  // below stay identity-stable and the context value only changes with `jobs`
  // — otherwise every account/category/settings write would re-render all
  // useReceiptScans consumers (the same discipline AppContext documents for
  // its transaction-reading functions).
  const env = {
    settings,
    categories,
    accounts,
    fxCurrencies,
    quickEntryPrefs,
    createTransaction,
    getReceiptCount,
    getUnpaidSplitBillCount,
    checkLimit,
    isPro,
  };
  const envRef = useRef(env);
  envRef.current = env;

  const setJobsBoth = useCallback((updater: (prev: ScanJob[]) => ScanJob[]) => {
    setJobs((prev) => {
      const next = updater(prev);
      jobsRef.current = next;
      return next;
    });
  }, []);

  const dismissJob = useCallback(
    (id: string) => {
      const job = jobsRef.current.find((j) => j.id === id);
      // Once a scan has created an expense, that transaction owns its receipt
      // image. Dismissing the ephemeral completion card must never delete it.
      // A scanning job is still working on its file; it cleans up after itself.
      if (job && job.status !== 'created' && job.status !== 'scanning' && job.receiptUri) {
        deleteReceiptImage(job.receiptUri);
      }
      setJobsBoth((prev) => prev.filter((j) => j.id !== id));
    },
    [setJobsBoth],
  );

  // Turn a finished scan into an error card. A job dismissed while it scanned
  // left its receipt file to the scan, so when no card is left to carry the
  // file, free it here instead.
  const markJobError = useCallback(
    (id: string, rel: string, error: ScanJobError) => {
      if (!jobsRef.current.some((j) => j.id === id)) {
        deleteReceiptImage(rel);
        return;
      }
      setJobsBoth((prev) => prev.map((j) => (j.id === id ? { ...j, status: 'error', error } : j)));
    },
    [setJobsBoth],
  );

  // Catch handler for the scan flow: quota exhaustion drops the job and either
  // alerts (Pro monthly cap) or opens the paywall (free); anything else,
  // including a refusal for a phone the app counts as Pro, leaves a
  // dismissible error card carrying the receipt.
  const applyScanFailure = useCallback(
    (err: unknown, jobId: string, rel: string, batch?: BatchRun) => {
      void trackEvent(AnalyticsEvents.RECEIPT_SCAN_FAILED, {
        code: err instanceof ReceiptScanError ? err.code : 'unknown',
      });
      if (
        err instanceof ReceiptScanError &&
        err.code === 'limit_reached' &&
        !err.isPro &&
        envRef.current.isPro
      ) {
        // The app counts this phone as Pro but the Worker did not: an answer
        // it cached just before a purchase, or the account's Pro it could not
        // confirm (or the app's answer is out of date). Not a paywall, which
        // would only say "You're on Pro": an error card like a busy model's,
        // and a fresh account check, so a phone that really lost Pro gets the
        // paywall on its next scan.
        requestAccountProCheck();
        markJobError(jobId, rel, 'pro_unconfirmed');
        return;
      }
      if (err instanceof ReceiptScanError && err.code === 'limit_reached') {
        deleteReceiptImage(rel);
        setJobsBoth((prev) => prev.filter((j) => j.id !== jobId));
        // Scans of one batch that were already in flight hit the same limit;
        // the first one has said so.
        if (batch?.limitHit) return;
        if (batch) batch.limitHit = true;
        if (err.isPro) {
          // Pro users are already paying — no paywall. Show the limit and point
          // them at support (the Worker owns the real cap; prefer its number).
          Alert.alert(
            I18n.t('receiptScan.limit_title'),
            I18n.t('receiptScan.limit_body', {
              count: err.limit ?? PRO_LIMITS.PRO_MAX_RECEIPT_SCANS,
            }),
          );
        } else {
          requestOpenPaywall(
            'receipt_scan',
            // The Worker owns the quota, so prefer the limit it reported over
            // the app's compiled-in copy of the number.
            I18n.t('pro.limit_receipt_scans', {
              count: err.limit ?? PRO_LIMITS.FREE_MAX_RECEIPT_SCANS,
            }),
          );
        }
        return;
      }
      const error: ScanJobError =
        err instanceof ReceiptScanError && (err.code === 'capacity' || err.code === 'too_large')
          ? err.code
          : 'failed';
      markJobError(jobId, rel, error);
    },
    [markJobError, setJobsBoth],
  );

  const canStartScan = useCallback((intent: ScanIntent = 'quick') => {
    const {
      checkLimit: gate,
      getReceiptCount: receiptCount,
      getUnpaidSplitBillCount: unpaidSplitCount,
    } = envRef.current;
    // A scan can carry its receipt image (when "Save scanned receipts" is on),
    // so it counts against the same free-tier receipts limit as a manual attach
    // — gate up front (before showing the viewfinder), like the editor's camera
    // button. Kept even when the image won't be stored: the underlying scan is
    // still the metered resource.
    if (!gate('receipts', receiptCount())) return false;

    // A split-intent scan will create a new split bill, so it also counts
    // against the free-tier unsettled-split-bills cap — gate it up front, the
    // same check the transaction editor runs before a fresh manual split.
    if (intent === 'split' && !gate('split_bills', unpaidSplitCount())) return false;

    const appUserId = envRef.current.settings.appUserId?.trim();
    if (!appUserId) {
      Alert.alert(I18n.t('receiptScan.error_title'), I18n.t('receiptScan.error_body'));
      return false;
    }
    return true;
  }, []);

  const startScan = useCallback(
    async (intent: ScanIntent = 'quick') => {
      if (!canStartScan(intent)) return;
      // Raise the standalone camera sheet. Only for entry points with nowhere to
      // put a viewfinder of their own — a surface that already has room (the +
      // sheet, the transaction editor) renders InlineReceiptCamera in place
      // instead, so the user never watches one sheet swap for another.
      requestOpenScanCamera(intent);
    },
    [canStartScan],
  );

  const runScan = useCallback(
    async (
      id: string,
      rel: string,
      intent: ScanIntent = 'quick',
      batch?: BatchRun,
      occurredAt?: string,
      presetAccountId?: string,
    ): Promise<ScanOutcome> => {
      const appUserId = envRef.current.settings.appUserId?.trim();
      if (!appUserId) {
        deleteReceiptImage(rel);
        setJobsBoth((prev) => prev.filter((job) => job.id !== id));
        // A screenshot automation fails silently — the user re-runs the
        // shortcut. Hand scans surface the error so the user knows to retry.
        if (intent !== 'screenshot') {
          Alert.alert(I18n.t('receiptScan.error_title'), I18n.t('receiptScan.error_body'));
        }
        return 'invalid';
      }
      try {
        const scanEnv = envRef.current;
        const expenseCategoryNames = scanEnv.categories
          .filter((c) => c.type === 'expense')
          .map((c) => c.name);

        // Split-intent scans use the itemized Worker mode so the response also
        // carries the line-item breakdown (receiptDetail). Screenshot-intent
        // scans (auto-log) use the screenshot mode, which reads arbitrary
        // payment screens and matches the on-screen payment source against the
        // user's account names.
        const mode =
          intent === 'split'
            ? ('itemized' as const)
            : intent === 'screenshot'
              ? ('screenshot' as const)
              : ('quick' as const);
        const accountNames =
          mode === 'screenshot'
            ? scanEnv.accounts.filter((a) => !isAccountArchived(a)).map((a) => a.name)
            : undefined;
        const response = await scanReceipt({
          receiptRelPath: rel,
          appUserId,
          currency: scanEnv.settings.currencyCode,
          categories: expenseCategoryNames,
          mode,
          accounts: accountNames,
        });

        const resolveContext = {
          categories: scanEnv.categories,
          accounts: scanEnv.accounts,
          reportingCurrency: scanEnv.settings.currencyCode,
          defaultCurrency: scanEnv.quickEntryPrefs.defaultCurrency,
          fxCurrencies: scanEnv.fxCurrencies,
          defaultExpenseCategoryId: scanEnv.quickEntryPrefs.defaultExpenseCategoryId,
          defaultIncomeCategoryId: scanEnv.quickEntryPrefs.defaultIncomeCategoryId,
          categoryMap: scanEnv.quickEntryPrefs.categoryMap,
          defaultAccountId: scanEnv.quickEntryPrefs.defaultAccountId,
          presetAccountId,
        };
        // Every scan posts as an expense — receipts and screenshots alike — so
        // force the type and let an income line never slip in. The screenshot
        // path keeps the model's `account` field (for account detection); only
        // the direction is pinned.
        const drafts = response.transactions.map((t) =>
          resolveScannedToDraft({ ...t, type: 'expense' }, resolveContext),
        );

        void trackEvent(AnalyticsEvents.RECEIPT_SCAN_COMPLETED, {
          count: drafts.length,
          mode,
          itemCount: response.receiptDetail?.items.length ?? 0,
          batchSize: batch?.size ?? 1,
        });

        // Whether to keep the scanned image as the receipt. Off by default: the
        // scan still reads the amount/merchant, but the photo is discarded. The
        // screenshot automation has its own opt-in, separate from hand scans.
        const keepImage =
          intent === 'screenshot'
            ? scanEnv.quickEntryPrefs.autoLogSaveScreenshot
            : scanEnv.quickEntryPrefs.saveScannedReceipts;

        if (drafts.length === 0) {
          // A screenshot automation is ephemeral: a shot that didn't parse just
          // drops silently (no error banner to dismiss), the user re-runs the
          // shortcut. Hand scans keep the banner — the user is watching and
          // wants to know the capture failed.
          if (intent === 'screenshot') {
            deleteReceiptImage(rel);
            setJobsBoth((prev) => prev.filter((j) => j.id !== id));
            return 'empty';
          }
          markJobError(id, rel, 'empty');
          return 'empty';
        }

        // A split-intent scan opens the Split by Item editor for review instead
        // of creating a transaction: surface a tappable "ready" card whose primary
        // action is Split by Item. Quick scans skip this and auto-create below.
        if (intent === 'split' && drafts.length === 1) {
          const d = drafts[0]!;
          // When the image isn't kept, the split still carries the parsed data
          // but no photo; free the file now since nothing downstream owns it.
          const splitReceiptUri = keepImage ? rel : null;
          if (!keepImage) deleteReceiptImage(rel);
          const reviewPayload: OpenScanReviewRequest = {
            initialValues: {
              type: 'expense',
              amount: d.amount != null ? String(d.amount) : undefined,
              currency: d.currency,
              date: d.date,
              accountId: d.accountId,
              categoryId: d.categoryId,
              note: d.note ?? undefined,
              sentiment: d.sentiment,
              receiptUri: splitReceiptUri,
            },
          };
          const resolvedDetail = response.receiptDetail
            ? resolveScannedReceiptDetail(
                response.receiptDetail,
                response.transactions[0] ?? null,
                resolveContext,
                splitReceiptUri,
              )
            : null;
          // Prefer the parsed line items; a split-intent scan whose items couldn't
          // be read still opens Split by Item, seeded with just the total, so the
          // user lands in manual item entry.
          const splitPayload: ResolvedReceiptDetail =
            resolvedDetail && resolvedDetail.items.length >= 2
              ? resolvedDetail
              : {
                  items: [],
                  merchant: d.note,
                  currency: d.currency,
                  date: d.date,
                  receiptUri: splitReceiptUri,
                  categoryId: d.categoryId,
                  accountId: d.accountId,
                  lowConfidence: true,
                };
          setJobsBoth((prev) =>
            prev.map((j) =>
              j.id === id ? { ...j, status: 'ready', intent, reviewPayload, splitPayload } : j,
            ),
          );
          void triggerHaptic('success');
          return 'ready';
        }

        // Quick scans (and the rare multi-receipt image): create the parsed
        // transaction(s) immediately in the background so the user doesn't have to
        // tap-to-review — the scan runs entirely off the main flow, so this fires
        // even while the user is on another screen. Every transaction past the
        // first gets its own copy of the image, because receipt files are owned
        // exclusively — the editor deletes the file when its receipt is replaced
        // or removed.
        let firstId: string | null = null;
        const first = drafts[0]!;
        drafts.forEach((d, index) => {
          // Keep the image only when opted in; otherwise no copies are made and
          // the original is freed once all drafts are created (below).
          const receiptUri = keepImage ? (index === 0 ? rel : copyReceiptImage(rel)) : null;
          const txnId = envRef.current.createTransaction(
            {
              type: 'expense',
              amount: d.amount,
              currency: d.currency,
              date: d.date,
              accountId: d.accountId,
              categoryId: d.categoryId,
              note: d.note,
              sentiment: d.sentiment,
              receiptUri: receiptUri ?? undefined,
            },
            {
              source: 'receipt',
              // Only a screenshot automation: a scan the user takes by hand
              // is not tagged.
              automationOccurredAt: intent === 'screenshot' ? occurredAt : undefined,
            },
          );
          if (!firstId) firstId = txnId;
        });
        if (!keepImage) deleteReceiptImage(rel);
        if (batch && firstId) batch.createdIds.set(id, { id: firstId, date: first.date });
        // Keep a completion card in this provider's in-memory job list. It is
        // deliberately not persisted, so a native app restart clears it.
        setJobsBoth((prev) =>
          prev.map((job) =>
            job.id === id
              ? {
                  ...job,
                  status: 'created',
                  transactionId: firstId ?? undefined,
                  createdCount: drafts.length,
                  createdNote: first.note,
                  createdAmountLabel:
                    first.amount != null
                      ? formatAmount(first.amount, envRef.current.settings, {
                          currencyCode: first.currency,
                        })
                      : undefined,
                }
              : job,
          ),
        );
        void trackEvent(AnalyticsEvents.RECEIPT_SCAN_SAVED, { count: drafts.length });
        // A batch scrolls to and flashes a row and buzzes once, when the whole
        // batch is done.
        if (!batch) {
          if (firstId) revealCreated(firstId, first.date);
          void triggerHaptic('success');
        }
        return 'created';
      } catch (err) {
        const isLimit = err instanceof ReceiptScanError && err.code === 'limit_reached';
        // Ephemeral automation: a non-limit failure on a screenshot scan drops
        // silently (no error banner) — the user re-runs the shortcut. A limit
        // still routes through applyScanFailure so it opens the paywall once.
        // Hand scans always surface the error banner.
        if (intent === 'screenshot' && !isLimit) {
          void trackEvent(AnalyticsEvents.RECEIPT_SCAN_FAILED, {
            code: err instanceof ReceiptScanError ? err.code : 'unknown',
          });
          deleteReceiptImage(rel);
          setJobsBoth((prev) => prev.filter((j) => j.id !== id));
          return 'failed';
        }
        applyScanFailure(err, id, rel, batch);
        // 'limit' is distinct so a batch drain can stop instead of re-hitting
        // the quota (and re-opening the paywall) for every remaining shot.
        return isLimit ? 'limit' : 'failed';
      }
    },
    [applyScanFailure, markJobError, setJobsBoth],
  );

  // Enqueue the scanning job, fire the start haptic, and kick off the parse,
  // returning the settle promise so an awaiting caller (the screenshot drain)
  // can act on the outcome. `scanReceiptImage` below is the fire-and-forget
  // wrapper the camera screen uses.
  const startScanJob = useCallback(
    (
      rel: string,
      source: ScanSource,
      intent: ScanIntent = 'quick',
      occurredAt?: string,
      presetAccountId?: string,
    ): Promise<ScanOutcome> => {
      const id = newId();
      setJobsBoth((prev) => [...prev, { id, status: 'scanning', receiptUri: rel, intent }]);
      void triggerHaptic('selection');
      void trackEvent(AnalyticsEvents.RECEIPT_SCAN_STARTED, { source, intent, batchSize: 1 });
      return runScan(id, rel, intent, undefined, occurredAt, presetAccountId);
    },
    [runScan, setJobsBoth],
  );

  // Scan an already-captured/picked receipt image in the background
  // (non-blocking). Invoked by the camera screen once it has saved the photo to
  // the receipt store.
  const scanReceiptImage = useCallback(
    (rel: string, source: ScanSource, intent: ScanIntent = 'quick') => {
      void startScanJob(rel, source, intent);
    },
    [startScanJob],
  );

  // Awaitable variant: resolves with how the scan settled once the transaction
  // is created (or the scan errors). The screenshot drain awaits this so it
  // clears its App Group entry only after the scan has taken ownership.
  const scanReceiptImageAsync = useCallback(
    (
      rel: string,
      source: ScanSource,
      intent: ScanIntent = 'quick',
      occurredAt?: string,
      presetAccountId?: string,
    ) => startScanJob(rel, source, intent, occurredAt, presetAccountId),
    [startScanJob],
  );

  const scanReceiptBatch = useCallback(
    (assets: PickedReceiptAsset[]) => {
      if (assets.length === 0) return;
      if (!envRef.current.settings.appUserId?.trim()) {
        Alert.alert(I18n.t('receiptScan.error_title'), I18n.t('receiptScan.error_body'));
        return;
      }
      const batchId = newId();
      const batch: BatchRun = { size: assets.length, limitHit: false, createdIds: new Map() };
      const queue = assets.map((asset) => ({ asset, id: newId() }));
      setJobsBoth((prev) => [
        ...prev,
        ...queue.map(({ id }): ScanJob => ({ id, status: 'scanning', intent: 'quick', batchId })),
      ]);
      void triggerHaptic('selection');

      const scanOne = async ({
        asset,
        id,
      }: (typeof queue)[number]): Promise<'continue' | 'stop'> => {
        // Sent as each receipt starts, so one skipped after the quota ran out
        // never opens a started→completed pair it cannot close.
        void trackEvent(AnalyticsEvents.RECEIPT_SCAN_STARTED, {
          source: 'library',
          intent: 'quick',
          batchSize: batch.size,
        });
        let rel: string;
        try {
          // The same storage treatment as a single pick, done here so the
          // camera sheet never waits on ten resizes.
          rel = await saveReceiptAsset(asset);
        } catch {
          void trackEvent(AnalyticsEvents.RECEIPT_SCAN_FAILED, { code: 'unreadable' });
          setJobsBoth((prev) =>
            prev.map((j) => (j.id === id ? { ...j, status: 'error', error: 'failed' } : j)),
          );
          return 'continue';
        }
        setJobsBoth((prev) => prev.map((j) => (j.id === id ? { ...j, receiptUri: rel } : j)));
        const outcome = await runScan(id, rel, 'quick', batch);
        return outcome === 'limit' || outcome === 'invalid' ? 'stop' : 'continue';
      };

      void runReceiptQueue(queue, RECEIPT_BATCH_CONCURRENCY, scanOne, ({ id }) => {
        // Never started (the quota ran out): nothing was stored, so just drop it.
        setJobsBoth((prev) => prev.filter((j) => j.id !== id));
      }).then(() => {
        // The first receipt in pick order that made an expense.
        const created = queue
          .map(({ id }) => batch.createdIds.get(id))
          .find((entry) => entry != null);
        if (!created) return;
        revealCreated(created.id, created.date);
        void triggerHaptic('success');
      });
    },
    [runScan, setJobsBoth],
  );

  const receiptPickLimit = useCallback((intent: ScanIntent = 'quick') => {
    if (intent !== 'quick') return 1;
    const scanEnv = envRef.current;
    // Hand scans still in flight will attach their image too, so they count
    // against the allowance before their expenses exist.
    const pending = jobsRef.current.filter(
      (j) => j.status === 'scanning' && j.intent !== 'screenshot',
    ).length;
    return receiptBatchPickLimit({
      isPro: scanEnv.isPro,
      keepImage: scanEnv.quickEntryPrefs.saveScannedReceipts,
      receiptCount: scanEnv.getReceiptCount() + pending,
      freeReceiptLimit: PRO_LIMITS.FREE_MAX_RECEIPTS,
    });
  }, []);

  const openReadyJob = useCallback(
    (id: string) => {
      const job = jobsRef.current.find((j) => j.id === id);
      if (!job || job.status !== 'ready' || !job.reviewPayload) return;
      void triggerHaptic('selection');
      requestOpenScanReview(job.reviewPayload);
      // The editor now owns the receipt; drop the banner card without deleting
      // the receipt image (it's attached on save, cleaned up on cancel).
      setJobsBoth((prev) => prev.filter((j) => j.id !== id));
    },
    [setJobsBoth],
  );

  const openReadyJobAsSplit = useCallback(
    (id: string) => {
      const job = jobsRef.current.find((j) => j.id === id);
      if (!job || job.status !== 'ready' || !job.splitPayload) return;
      void triggerHaptic('selection');
      setReceiptSplitLaunch({
        mode: 'create',
        source: 'scan',
        entryPoint: job.intent === 'split' ? 'settleup' : 'banner',
        seed: job.splitPayload,
      });
      requestOpenReceiptSplit();
      // The split editor now owns the receipt image (attaches on save, deletes
      // on discard); drop the banner card without deleting it.
      setJobsBoth((prev) => prev.filter((j) => j.id !== id));
    },
    [setJobsBoth],
  );

  const openCreatedJob = useCallback(
    (id: string) => {
      const job = jobsRef.current.find((candidate) => candidate.id === id);
      if (!job || job.status !== 'created' || !job.transactionId) return;
      void triggerHaptic('selection');
      requestEditTransaction(job.transactionId);
      // Consume the notice as soon as the editor opens. Returning from the
      // editor therefore lands on a clean home screen.
      setJobsBoth((prev) => prev.filter((candidate) => candidate.id !== id));
    },
    [setJobsBoth],
  );

  const value = useMemo<ReceiptScanContextValue>(
    () => ({
      jobs,
      startScan,
      canStartScan,
      scanReceiptImage,
      scanReceiptImageAsync,
      scanReceiptBatch,
      receiptPickLimit,
      openReadyJob,
      openReadyJobAsSplit,
      openCreatedJob,
      dismissJob,
    }),
    [
      jobs,
      startScan,
      canStartScan,
      scanReceiptImage,
      scanReceiptImageAsync,
      scanReceiptBatch,
      receiptPickLimit,
      openReadyJob,
      openReadyJobAsSplit,
      openCreatedJob,
      dismissJob,
    ],
  );
  return <ReceiptScanContext.Provider value={value}>{children}</ReceiptScanContext.Provider>;
}
