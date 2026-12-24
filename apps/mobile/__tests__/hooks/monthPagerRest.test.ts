// A minimal React stand-in, as in pagerTabSync.test.ts: hook state lives in
// slots across renders, and effects run after each render.
jest.mock('react', () => {
  const slots: unknown[] = [];
  let cursor = 0;
  let effects: (() => void)[] = [];
  return {
    ...jest.requireActual('react'),
    __pagerTest: {
      reset() {
        slots.length = 0;
        cursor = 0;
        effects = [];
      },
      render<T>(renderHook: () => T): T {
        cursor = 0;
        effects = [];
        const result = renderHook();
        effects.forEach((effect) => effect());
        return result;
      },
    },
    useRef(initial: unknown) {
      const slot = cursor++;
      if (!slots[slot]) slots[slot] = { current: initial };
      return slots[slot];
    },
    useState(initial: unknown) {
      const slot = cursor++;
      if (!slots[slot]) slots[slot] = { value: initial };
      const state = slots[slot] as { value: unknown };
      return [state.value, (value: unknown) => (state.value = value)];
    },
    useMemo(factory: () => unknown) {
      cursor++;
      return factory();
    },
    useCallback(callback: unknown) {
      cursor++;
      return callback;
    },
    useEffect(effect: () => void) {
      cursor++;
      effects.push(effect);
    },
    useLayoutEffect(effect: () => void) {
      cursor++;
      effects.push(effect);
    },
  };
});

import React from 'react';
import type { FlatList } from 'react-native';

import { useMonthPager } from '~/hooks/useMonthPager';

const pagerTest = (
  React as typeof React & {
    __pagerTest: { reset: () => void; render: <T>(hook: () => T) => T };
  }
).__pagerTest;

const PAGE = 400;
const CENTER = 1200;

function scrollTo(offsetX: number, measuredWidth = PAGE) {
  return {
    nativeEvent: {
      contentOffset: { x: offsetX, y: 0 },
      layoutMeasurement: { width: measuredWidth },
    },
  } as Parameters<ReturnType<typeof useMonthPager>['handleScroll']>[0];
}

describe('month pager follows the page the list rests on', () => {
  const list = { scrollToIndex: jest.fn(), scrollToOffset: jest.fn() };
  const listRef = { current: list as unknown as FlatList<number> };
  const render = () =>
    pagerTest.render(() =>
      useMonthPager({ listRef, pageWidth: PAGE, totalSlots: 2400, initialIndex: CENTER }),
    );

  beforeEach(() => {
    jest.useFakeTimers();
    pagerTest.reset();
    list.scrollToIndex.mockClear();
    list.scrollToOffset.mockClear();
    (globalThis as { requestAnimationFrame?: unknown }).requestAnimationFrame = () => 0;
    (globalThis as { cancelAnimationFrame?: unknown }).cancelAnimationFrame = () => undefined;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('takes the page a list reached without a scroll end event', () => {
    // The screenshot's case: the list shows the next period, and no end
    // event told the header.
    const pager = render();
    pager.handleScroll(scrollTo((CENTER + 1) * PAGE));
    expect(pager.activeIndexRef.current).toBe(CENTER);
    jest.advanceTimersByTime(200);
    expect(pager.activeIndexRef.current).toBe(CENTER + 1);
  });

  it('accepts a resting offset a pixel off the page boundary', () => {
    const pager = render();
    pager.handleScroll(scrollTo((CENTER - 2) * PAGE + 0.4));
    jest.advanceTimersByTime(200);
    expect(pager.activeIndexRef.current).toBe(CENTER - 2);
  });

  it('does not flash back to the old page while an arrow tap animates', () => {
    const pager = render();
    pager.scrollToRelative(-1);
    expect(pager.activeIndexRef.current).toBe(CENTER - 1);
    // The animation's first frames are still on the old page.
    const frames = [CENTER * PAGE, CENTER * PAGE - 0.5, CENTER * PAGE - 30, (CENTER - 1) * PAGE];
    for (const offset of frames) {
      pager.handleScroll(scrollTo(offset));
      jest.advanceTimersByTime(16);
      expect(pager.activeIndexRef.current).toBe(CENTER - 1);
    }
    jest.advanceTimersByTime(200);
    expect(pager.activeIndexRef.current).toBe(CENTER - 1);
  });

  it('keeps the page picked right after a scroll, before the new scroll starts', () => {
    // The old offset is still waiting to be checked when the user taps.
    const actions = [
      (pager: ReturnType<typeof render>) => pager.scrollToRelative(1),
      (pager: ReturnType<typeof render>) => pager.jumpToIndex(CENTER + 1),
      (pager: ReturnType<typeof render>) => pager.setActiveIndex(CENTER + 1),
    ];
    for (const pick of actions) {
      pagerTest.reset();
      const pager = render();
      pager.handleScroll(scrollTo(CENTER * PAGE));
      jest.advanceTimersByTime(100);
      pick(pager);
      jest.advanceTimersByTime(200);
      expect(pager.activeIndexRef.current).toBe(CENTER + 1);
    }
  });

  it('leaves the page alone while the list rests between pages', () => {
    const pager = render();
    pager.handleScroll(scrollTo(CENTER * PAGE + PAGE / 3));
    jest.advanceTimersByTime(200);
    expect(pager.activeIndexRef.current).toBe(CENTER);
  });

  it('ignores the start of the content before the first jump', () => {
    const pager = render();
    pager.handleScroll(scrollTo(0));
    jest.advanceTimersByTime(200);
    expect(pager.activeIndexRef.current).toBe(CENTER);
  });

  it('ignores a frame measured mid-resize', () => {
    const pager = render();
    pager.handleScroll(scrollTo((CENTER + 3) * 206, 206));
    jest.advanceTimersByTime(200);
    expect(pager.activeIndexRef.current).toBe(CENTER);
  });
});
