import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FlatList, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import { usePagerWidthResnap } from '~/hooks/usePagerWidthResnap';
import { pageIndexFromOffset, restingPageIndex } from '~/utils/pagerOffset';

interface UseMonthPagerParams {
  listRef: React.RefObject<FlatList<number> | null>;
  /**
   * Width of one page. The list must be exactly this wide, as paging needs:
   * a settle measured at any other width is taken for a resize in flight and
   * ignored (`pageIndexFromOffset`).
   */
  pageWidth: number;
  totalSlots: number;
  initialIndex: number;
}

interface UseMonthPagerResult {
  activeIndex: number;
  activeIndexRef: React.MutableRefObject<number>;
  slots: number[];
  clampIndex: (index: number) => number;
  setActiveIndex: (index: number) => void;
  handleMomentumEnd: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  handleScrollEndDrag: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  /**
   * The list's `onScroll`. Once the list has stopped on a page, makes that
   * page the active one, however it got there.
   */
  handleScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  handleScrollToIndexFailed: (info: { index: number }) => void;
  getItemLayout: (
    data: ArrayLike<number> | null | undefined,
    index: number,
  ) => { length: number; offset: number; index: number };
  keyExtractor: (item: number) => string;
  scrollToRelative: (direction: 1 | -1) => void;
  /** Land on `index` without animating through every page in between. */
  jumpToIndex: (index: number) => void;
}

const monthPagerSlotsCache = new Map<number, number[]>();

/**
 * How long a pager must go without a scroll event to count as stopped. Long
 * enough to outlast the gaps between frames of a slow animation, short enough
 * that a page the end events missed is corrected before the user reads it.
 */
const PAGER_REST_MS = 120;

function getMonthPagerSlots(totalSlots: number): number[] {
  const cached = monthPagerSlotsCache.get(totalSlots);
  if (cached) return cached;

  const generated = Array.from({ length: totalSlots }, (_, index) => index);
  monthPagerSlotsCache.set(totalSlots, generated);
  return generated;
}

export function useMonthPager({
  listRef,
  pageWidth,
  totalSlots,
  initialIndex,
}: UseMonthPagerParams): UseMonthPagerResult {
  const [activeIndex, setActiveIndexState] = useState(initialIndex);
  const activeIndexRef = useRef(initialIndex);

  const slots = useMemo<number[]>(() => getMonthPagerSlots(totalSlots), [totalSlots]);

  const clampIndex = useCallback(
    (index: number) => Math.max(0, Math.min(index, totalSlots - 1)),
    [totalSlots],
  );

  // The pending check of which page the list rests on (`handleScroll`). Every
  // way of choosing a page cancels it: it holds the offset from before, and
  // would put the old page back if the new scroll's first event came late.
  const restTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelRestCheck = useCallback(() => {
    if (restTimerRef.current) clearTimeout(restTimerRef.current);
    restTimerRef.current = null;
  }, []);
  useEffect(() => cancelRestCheck, [cancelRestCheck]);

  const setActiveIndex = useCallback(
    (nextIndex: number) => {
      cancelRestCheck();
      const clampedIndex = clampIndex(nextIndex);
      if (clampedIndex === activeIndexRef.current) return;
      activeIndexRef.current = clampedIndex;
      setActiveIndexState(clampedIndex);
    },
    [cancelRestCheck, clampIndex],
  );

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      listRef.current?.scrollToIndex({
        index: activeIndexRef.current,
        animated: false,
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [listRef, pageWidth]);
  usePagerWidthResnap(listRef, pageWidth, activeIndexRef);

  // Programmatic settles (mount, re-snaps after a resize) also end in a
  // momentum event; one measured mid-resize is not a page turn.
  const commitOffsetToIndex = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, layoutMeasurement } = event.nativeEvent;
      const index = pageIndexFromOffset(contentOffset.x, layoutMeasurement?.width, pageWidth);
      if (index !== null) setActiveIndex(index);
    },
    [pageWidth, setActiveIndex],
  );

  const handleMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      commitOffsetToIndex(event);
    },
    [commitOffsetToIndex],
  );

  const handleScrollEndDrag = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const velocityX = event.nativeEvent.velocity?.x ?? 0;
      if (Math.abs(velocityX) <= 0.05) {
        commitOffsetToIndex(event);
      }
    },
    [commitOffsetToIndex],
  );

  // The scroll end events above miss some of the ways the list moves. Android
  // sends neither for a scroll made without animation (such as the list's own
  // jump to `initialScrollIndex`) nor for a touch the system cancels mid-drag
  // (it only handles ACTION_UP). The list then shows one month and the header
  // (period, totals) another. So once the list has been still for a moment,
  // the page it rests on is the active one. Waiting for it to stop keeps an
  // arrow tap's animation, which starts from the old page, from briefly
  // committing that page.
  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, layoutMeasurement } = event.nativeEvent;
      const offsetX = contentOffset.x;
      const measuredWidth = layoutMeasurement?.width;
      cancelRestCheck();
      restTimerRef.current = setTimeout(() => {
        restTimerRef.current = null;
        // A list that has not made its first jump yet reports the start of
        // its content: slot 0, a century back, never a page to settle on.
        if (offsetX <= 0 && initialIndex > 0) return;
        const index = restingPageIndex(offsetX, measuredWidth, pageWidth);
        if (index !== null) setActiveIndex(index);
      }, PAGER_REST_MS);
    },
    [cancelRestCheck, initialIndex, pageWidth, setActiveIndex],
  );

  const handleScrollToIndexFailed = useCallback(
    (info: { index: number }) => {
      const clampedIndex = clampIndex(info.index);
      setActiveIndex(clampedIndex);
      listRef.current?.scrollToOffset({
        offset: clampedIndex * pageWidth,
        animated: false,
      });
    },
    [clampIndex, listRef, pageWidth, setActiveIndex],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<number> | null | undefined, index: number) => ({
      length: pageWidth,
      offset: pageWidth * index,
      index,
    }),
    [pageWidth],
  );

  const keyExtractor = useCallback((item: number) => String(item), []);

  const scrollToRelative = useCallback(
    (direction: 1 | -1) => {
      const nextIndex = clampIndex(activeIndexRef.current + direction);
      if (nextIndex === activeIndexRef.current) return;
      setActiveIndex(nextIndex);
      listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    },
    [clampIndex, listRef, setActiveIndex],
  );

  const jumpToIndex = useCallback(
    (index: number) => {
      const nextIndex = clampIndex(index);
      setActiveIndex(nextIndex);
      listRef.current?.scrollToIndex({ index: nextIndex, animated: false });
    },
    [clampIndex, listRef, setActiveIndex],
  );

  return {
    activeIndex,
    activeIndexRef,
    slots,
    clampIndex,
    setActiveIndex,
    handleMomentumEnd,
    handleScrollEndDrag,
    handleScroll,
    handleScrollToIndexFailed,
    getItemLayout,
    keyExtractor,
    scrollToRelative,
    jumpToIndex,
  };
}
