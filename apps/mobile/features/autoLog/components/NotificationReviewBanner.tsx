import { ChevronRight } from 'lucide-react-native';
import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Alert, AppState, Pressable, View } from 'react-native';

import { ClayIcon, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { ScanProgress } from '~/features/transactions/components/ScanStatusBanner';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { resolveNotificationReviews } from '~/services/notificationReview';
import {
  getNotificationScanHistoryGeneration,
  isUnseenAiResult,
  markNotificationAiResultsSeen,
  type NotificationScanHistoryEntry,
  readNotificationScanHistory,
  subscribeNotificationScanHistory,
} from '~/services/notificationScanHistory';
import { requestOpenPaymentAlerts } from '~/services/paymentAlertsNavigation';

import { countKey, sortedSummary } from '../lib/presentation';
import { getNotificationAiStatus, subscribeNotificationAiStatus } from '../notificationAiReview';

export interface NotificationReviewState {
  /** Whether there is anything to show: notifications to review, or AI's results. */
  visible: boolean;
  /** Notifications AI auto-review is working through right now. */
  reviewing: number;
  /** How many are waiting for the user. */
  pendingCount: number;
  /** What AI sorted that the user has not seen yet. */
  sorted: readonly NotificationScanHistoryEntry[];
  /** Mark AI's results seen, which moves them to History. */
  markResultsSeen: () => void;
  /** Ignore everything waiting for the user, as Ignore All on the review page does. */
  ignoreAll: () => void;
}

/**
 * Payment alerts waiting for review, for Home's notification bell and its sheet.
 * Reads the review history on launch, on every return to the foreground and on
 * every live capture. With AI auto-review on it reports the batch in progress,
 * then what AI did, so the results are in front of the user right after launch.
 */
export function useNotificationReviewState(): NotificationReviewState {
  const app = useApp();
  const { settings } = app;
  const live = useRef(app);
  live.current = app;
  const [pendingIds, setPendingIds] = useState<readonly string[]>([]);
  // History generation the ids were read under, so Ignore All never pairs them
  // with a history reset since.
  const generation = useRef(getNotificationScanHistoryGeneration(settings.appUserId));
  // Being ignored: gone at once, rather than one by one as each is written.
  const [ignoredIds, setIgnoredIds] = useState<ReadonlySet<string>>(new Set());
  const [unseen, setUnseen] = useState<readonly NotificationScanHistoryEntry[]>([]);
  // Marked seen here, and gone at once rather than after the write.
  const [seenIds, setSeenIds] = useState<ReadonlySet<string>>(new Set());
  const aiStatus = useSyncExternalStore(subscribeNotificationAiStatus, getNotificationAiStatus);
  useEffect(() => {
    let active = true;
    setPendingIds([]);
    setIgnoredIds(new Set());
    setUnseen([]);
    setSeenIds(new Set());
    const load = () => {
      const readGeneration = getNotificationScanHistoryGeneration(settings.appUserId);
      void readNotificationScanHistory(settings.appUserId)
        .then((rows) => {
          if (!active) return;
          generation.current = readGeneration;
          setPendingIds(rows.filter((row) => row.result === 'pending').map((row) => row.id));
          setUnseen(rows.filter((row) => isUnseenAiResult(row)));
        })
        .catch(() => undefined);
    };
    const stop = subscribeNotificationScanHistory(settings.appUserId, load);
    const state = AppState.addEventListener('change', (next) => {
      if (next !== 'active') return;
      setSeenIds(new Set());
      load();
    });
    load();
    return () => {
      active = false;
      stop();
      state.remove();
    };
  }, [settings.appUserId]);

  const reviewing = aiStatus?.reviewing ?? 0;
  const waiting = pendingIds.filter((id) => !ignoredIds.has(id));
  const pendingCount = waiting.length;
  const sorted = unseen.filter(({ id }) => !seenIds.has(id));
  const markResultsSeen = () => {
    if (sorted.length === 0) return;
    // Seen, AI's results move to History (where Undo stays).
    const ids = sorted.map(({ id }) => id);
    setSeenIds((previous) => new Set([...previous, ...ids]));
    void markNotificationAiResultsSeen(settings.appUserId, ids).catch(() => undefined);
  };
  const ignoreAll = () => {
    if (waiting.length === 0) return;
    const appUserId = settings.appUserId;
    setIgnoredIds(new Set(waiting));
    resolveNotificationReviews(waiting, 'none', {
      appUserId,
      generation: generation.current,
      getCurrent: () => ({ ...live.current, appUserId: live.current.settings.appUserId }),
    })
      .catch(() => {
        // A storage failure stops the ignore: say so.
        Alert.alert(
          I18n.t('payment_alerts.history_title'),
          I18n.t('payment_alerts.review_save_error'),
        );
      })
      // Hidden until the history is read again, so none flashes back; what
      // could not be ignored then shows.
      .then(() => readNotificationScanHistory(appUserId))
      .then((rows) => {
        if (live.current.settings.appUserId !== appUserId) return;
        setPendingIds(rows.filter((row) => row.result === 'pending').map((row) => row.id));
      })
      .catch(() => undefined)
      .finally(() => setIgnoredIds(new Set()));
  };

  return {
    visible: reviewing > 0 || pendingCount > 0 || sorted.length > 0,
    reviewing,
    pendingCount,
    sorted,
    markResultsSeen,
    ignoreAll,
  };
}

const ROW_CLASS =
  'min-h-[64px] flex-row items-center gap-3 rounded-2xl border border-border/50 bg-card px-3 py-2.5 shadow-soft';

/**
 * The payment-alert rows in Home's activity sheet, styled like the receipt-scan
 * rows beside them: what waits for the user, then what AI sorted. Each row is
 * one button that opens the review page, where each can be decided. While
 * AI auto-review runs there is only its progress line.
 */
export function NotificationReviewRows({
  review,
  onOpen,
}: {
  review: NotificationReviewState;
  /** Runs before the review page opens, e.g. to close the sheet. */
  onOpen?: () => void;
}) {
  if (!review.visible) return null;
  const open = () => {
    void triggerHaptic('selection');
    onOpen?.();
    requestOpenPaymentAlerts({ screen: 'NotificationHistory' });
  };
  if (review.reviewing > 0) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={open}
        style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
        className={ROW_CLASS}
      >
        <View className="h-11 w-11 items-center justify-center">
          <ClayIcon name="settings/notifications" size={32} flatSize={22} />
        </View>
        <ScanProgress
          label={I18n.t(countKey('payment_alerts.ai_banner_reviewing', review.reviewing), {
            count: review.reviewing,
          })}
        />
      </Pressable>
    );
  }
  return (
    <>
      {review.pendingCount > 0 ? (
        <ReviewRow
          icon="settings/notifications"
          title={I18n.t(
            review.pendingCount === 1
              ? 'payment_alerts.review_banner_single'
              : 'payment_alerts.review_banner',
            { count: review.pendingCount },
          )}
          testID="notification-review-pending"
          onPress={open}
        />
      ) : null}
      {review.sorted.length > 0 ? (
        <ReviewRow
          icon="status/sorted"
          title={I18n.t('payment_alerts.ai_done_title')}
          detail={sortedSummary(review.sorted)}
          testID="notification-review-sorted"
          onPress={open}
        />
      ) : null}
    </>
  );
}

function ReviewRow({
  icon,
  title,
  detail,
  testID,
  onPress,
}: {
  icon: React.ComponentProps<typeof ClayIcon>['name'];
  title: string;
  detail?: string;
  testID: string;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, detail].filter(Boolean).join(', ')}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
      className={ROW_CLASS}
    >
      <View className="h-11 w-11 items-center justify-center">
        <ClayIcon name={icon} size={32} flatSize={22} />
      </View>
      <View className="min-w-0 flex-1">
        <Text variant="body" className="font-semibold text-foreground" numberOfLines={2}>
          {title}
        </Text>
        {detail ? (
          <Text variant="caption" tone="muted" className="mt-0.5" numberOfLines={1}>
            {detail}
          </Text>
        ) : null}
      </View>
      <View className="h-7 w-7 items-center justify-center rounded-full bg-primary/15">
        <ChevronRight size={16} color={colors.primary} />
      </View>
    </Pressable>
  );
}
