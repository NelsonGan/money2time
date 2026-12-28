import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { ClayIcon } from '~/components/ui/ClayIcon';
import { springPresets } from '~/constants/motion';
import { type ScanJob, useReceiptScans } from '~/context/ReceiptScanContext';
import {
  NotificationReviewRows,
  useNotificationReviewState,
} from '~/features/autoLog/components/NotificationReviewBanner';
import { ScanStatusBanner } from '~/features/transactions/components/ScanStatusBanner';
import { groupScanJobs } from '~/features/transactions/lib/receiptScanBatch';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

// The same size as the other round buttons in Home's header (search, filter).
const BELL_SIZE = 40;
const RING_STROKE = 2.5;
// The ring sits just outside the button's edge.
const RING_SIZE = BELL_SIZE + 6;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** A finished scan, the user has something to look at (or act on). */
const isSettled = (job: ScanJob) => job.status !== 'scanning';

/**
 * Home's notification bell, at the end of the header's round buttons. It
 * stands for everything happening in the background: receipt and screenshot
 * scans and payment alerts waiting for review. While something runs, a ring
 * spins around it; a red badge counts what is ready, and the bell rings each
 * time that count goes up. Tapping it opens the Activity sheet with each
 * scan's progress or result and the review reminder (or "all caught up" when
 * there is nothing). Closing the sheet clears the results that were seen
 * there (logged scans and failures); scans still running, split scans waiting
 * to be opened and notifications to review stay.
 */
export function HomeActivity() {
  const { jobs, dismissJob } = useReceiptScans();
  const review = useNotificationReviewState();
  const [open, setOpen] = useState(false);

  const entries = groupScanJobs(jobs);
  const scanning = jobs.some((job) => job.status === 'scanning');
  const running = scanning || review.reviewing > 0;
  const settledScans = entries.filter((entry) =>
    entry.kind === 'batch' ? entry.jobs.every(isSettled) : isSettled(entry.job),
  ).length;
  // Each payment alert counts: those waiting and those AI just sorted, which
  // the review page lists together.
  const reviewCount = review.reviewing > 0 ? 0 : review.pendingCount + review.sorted.length;
  const count = settledScans + reviewCount;
  const hasActivity = jobs.length > 0 || review.visible;

  // The last row was opened or cleared while the sheet was up: close it too.
  // An empty sheet the user opened themselves stays until they close it.
  const hadActivity = useRef(hasActivity);
  useEffect(() => {
    if (open && hadActivity.current && !hasActivity) setOpen(false);
    hadActivity.current = hasActivity;
  }, [hasActivity, open]);

  // Another screen opened over Home while the sheet was up (a scan hitting the
  // quota opens the paywall): close the sheet so that screen is not left under
  // it. Nothing is cleared, since the user did not close it themselves.
  const isFocused = useIsFocused();
  useEffect(() => {
    if (!isFocused) setOpen(false);
  }, [isFocused]);

  // What was shown is seen: logged scans and failures leave. Running scans and
  // split scans that wait to be opened stay.
  const clearSeenScans = () => {
    jobs
      .filter((job) => job.status === 'created' || job.status === 'error')
      .filter((job) => !job.batchId || jobs.every((j) => j.batchId !== job.batchId || isSettled(j)))
      .forEach((job) => dismissJob(job.id));
  };
  const close = () => {
    setOpen(false);
    clearSeenScans();
    // AI's review results move to History, but only once the row showed them:
    // while a new batch runs it shows only the progress line.
    if (review.reviewing === 0) review.markResultsSeen();
  };
  // A row that opens another screen (View, Review, a batch's receipt) just
  // closes the sheet: the user is mid-task, so the other rows stay (the rest
  // of a batch to work through) and AI's results stay unseen for the review
  // page's "Sorted for you" card, which marks them seen when the user leaves.
  const closeForRow = () => setOpen(false);

  return (
    <>
      <ActivityBell
        running={running}
        count={count}
        onPress={() => {
          void triggerHaptic('selection');
          setOpen(true);
        }}
      />
      <ActivitySheet
        visible={open}
        empty={!hasActivity}
        onClose={close}
        onLeaveForRow={closeForRow}
        review={review}
      />
    </>
  );
}

function ActivityBell({
  running,
  count,
  onPress,
}: {
  running: boolean;
  count: number;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  const reduceMotion = useReducedMotion();

  // The ring: an arc that spins while something runs, then closes into a full
  // circle and fades once it is done.
  const spin = useSharedValue(0);
  const ringOpacity = useSharedValue(running ? 1 : 0);
  const wasRunning = useRef(running);
  useEffect(() => {
    if (running) {
      ringOpacity.value = withTiming(1, { duration: 160 });
      spin.value = 0;
      if (!reduceMotion) {
        spin.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.linear }), -1);
      }
    } else {
      cancelAnimation(spin);
      ringOpacity.value = wasRunning.current
        ? withSequence(withTiming(1, { duration: 280 }), withTiming(0, { duration: 420 }))
        : 0;
    }
    wasRunning.current = running;
  }, [reduceMotion, ringOpacity, running, spin]);

  // The bell rings (swings from its top) whenever there is more to see,
  // including the first time something shows up after launch.
  const swing = useSharedValue(0);
  const lastCount = useRef(0);
  useEffect(() => {
    if (count > lastCount.current && !reduceMotion) {
      swing.value = withSequence(
        withTiming(-18, { duration: 90 }),
        withTiming(16, { duration: 120 }),
        withTiming(-12, { duration: 110 }),
        withTiming(8, { duration: 100 }),
        withTiming(-4, { duration: 90 }),
        withSpring(0, springPresets.wobble),
      );
    }
    lastCount.current = count;
  }, [count, reduceMotion, swing]);

  const spinStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
    transform: [{ rotate: `${spin.value * 360}deg` }],
  }));
  const swingStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${swing.value}deg` }],
  }));
  // Svg props are not animated here: the arc length steps through React state
  // only twice (running and done), the rotation does the motion.
  const [arcShare, setArcShare] = useState(running ? 0.28 : 1);
  useEffect(() => {
    setArcShare(running ? 0.28 : 1);
  }, [running]);

  const label = count > 0 ? `${I18n.t('common.activity')}, ${count}` : I18n.t('common.activity');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: running }}
      testID="home-activity-bell"
      onPress={onPress}
      className="h-10 w-10 items-center justify-center rounded-full border border-border/30 bg-card active:scale-95"
    >
      <Animated.View style={[{ transformOrigin: 'top' }, swingStyle]}>
        <ClayIcon
          name="settings/notifications"
          size={26}
          flatSize={16}
          flatColor={colors.textMuted}
        />
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            left: (BELL_SIZE - RING_SIZE) / 2 - 1,
            top: (BELL_SIZE - RING_SIZE) / 2 - 1,
            width: RING_SIZE,
            height: RING_SIZE,
          },
          spinStyle,
        ]}
      >
        <Svg width={RING_SIZE} height={RING_SIZE}>
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RING_RADIUS}
            stroke={colors.primary}
            strokeWidth={RING_STROKE}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${RING_LENGTH * arcShare} ${RING_LENGTH}`}
          />
        </Svg>
      </Animated.View>
      {count > 0 ? (
        <Animated.View
          key={count}
          entering={
            reduceMotion ? undefined : ZoomIn.duration(220).easing(Easing.out(Easing.back(2)))
          }
          pointerEvents="none"
          className="absolute -right-1.5 -top-1.5 h-[20px] min-w-[20px] items-center justify-center rounded-full border-2 border-background bg-destructive px-1"
        >
          <Text variant="label" className="text-[10px] text-white">
            {count > 99 ? '99+' : count}
          </Text>
        </Animated.View>
      ) : null}
    </Pressable>
  );
}

function ActivitySheet({
  visible,
  empty,
  onClose,
  onLeaveForRow,
  review,
}: {
  visible: boolean;
  /** Nothing running or waiting: says so instead of showing rows. */
  empty: boolean;
  onClose: () => void;
  /** Closes the sheet as a row opens another screen, clearing nothing. */
  onLeaveForRow: () => void;
  review: ReturnType<typeof useNotificationReviewState>;
}) {
  const insets = useSafeAreaInsets();
  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      maxHeight="75%"
      style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
    >
      <View className="items-center pt-2.5">
        <View className="h-1 w-10 rounded-full bg-border/60" />
      </View>
      <View className="flex-row items-center justify-between gap-3 px-5 pb-3 pt-4">
        <Text variant="headingSm" className="text-foreground" accessibilityRole="header">
          {I18n.t('common.activity')}
        </Text>
        {review.reviewing === 0 && review.pendingCount > 0 ? (
          <Pressable
            accessibilityRole="button"
            testID="activity-ignore-all"
            hitSlop={12}
            onPress={() => {
              void triggerHaptic('selection');
              review.ignoreAll();
            }}
            className="shrink active:opacity-60"
          >
            <Text variant="caption" tone="primary" numberOfLines={1}>
              {I18n.t('payment_alerts.review_ignore_all')}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {empty ? (
        <View className="items-center gap-2 px-5 pb-4 pt-2">
          <ClayIcon name="status/success" size={44} flatSize={28} />
          <Text variant="body" className="text-center text-muted-foreground">
            {I18n.t('common.activity_empty')}
          </Text>
        </View>
      ) : (
        <View className="gap-2 px-4">
          <ScanStatusBanner onNavigate={onLeaveForRow} />
          <NotificationReviewRows review={review} onOpen={onLeaveForRow} />
        </View>
      )}
    </BottomSheetModal>
  );
}
