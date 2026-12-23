import { useMemo } from 'react';

/** Longer than the list's rows and the headline take to settle after a change. */
const STILL_MS = 900;
const LOOK_AGAIN_MS = 60;

/** Knows when nothing on a page has moved or been touched for a moment. */
export interface Stillness {
  /** Something moved: starts the wait again. */
  stir: () => void;
  /** Runs `task` once the page is still. Returns how to call it off. */
  whenStill: (task: () => void) => () => void;
  /** For the scroll view the page is in. */
  scrollProps: {
    onTouchStart: () => void;
    onTouchEnd: () => void;
    onTouchCancel: () => void;
    onMomentumScrollBegin: () => void;
    onMomentumScrollEnd: () => void;
  };
}

export function createStillness(now: () => number = Date.now): Stillness {
  let since = now();
  let isTouched = false;
  let isGliding = false;
  const stir = () => {
    since = now();
  };
  return {
    stir,
    whenStill: (task) => {
      let timer: ReturnType<typeof setTimeout>;
      const look = () => {
        const left = isTouched || isGliding ? STILL_MS : since + STILL_MS - now();
        if (left <= 0) task();
        else timer = setTimeout(look, Math.max(left, LOOK_AGAIN_MS));
      };
      timer = setTimeout(look, LOOK_AGAIN_MS);
      return () => clearTimeout(timer);
    },
    scrollProps: {
      onTouchStart: () => {
        isTouched = true;
        // A touch stops a glide, which then may never report its end.
        isGliding = false;
        stir();
      },
      onTouchEnd: () => {
        isTouched = false;
        stir();
      },
      onTouchCancel: () => {
        isTouched = false;
        stir();
      },
      onMomentumScrollBegin: () => {
        isGliding = true;
      },
      onMomentumScrollEnd: () => {
        isGliding = false;
        stir();
      },
    },
  };
}

export function useStillness(): Stillness {
  return useMemo(() => createStillness(), []);
}
