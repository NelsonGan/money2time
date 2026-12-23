import type { SkImage } from '@shopify/react-native-skia';
import { createContext } from 'react';
import type { SharedValue } from 'react-native-reanimated';

/**
 * The calendar's page turn, on the UI thread. Pages are numbered by month
 * offset from today's. One of them is the sheet being turned, another lies
 * under it, and the sheet's `progress` runs from 0 (flat on the pad) to 1 (gone
 * over the binding). Turning on takes the current page as the sheet; turning
 * back brings the earlier page down again from 1. At rest the current page is
 * the sheet, flat.
 */
export interface PageTurn {
  sheet: SharedValue<number>;
  under: SharedValue<number>;
  progress: SharedValue<number>;
  /** Turning to a later month: the page below is being uncovered. */
  forward: SharedValue<boolean>;
  /** The page `image` is a picture of; null while nothing turns. */
  imageOf: SharedValue<number | null>;
  image: SharedValue<SkImage>;
  pageHeight: number;
  headroom: number;
}

/**
 * What the stickers of one page follow. A value of its own for every page, as
 * each change here restyles every sticker that reads it: on the pages a turn
 * does not uncover, `uncovered` stays the same and they are left alone.
 */
export interface PageMotion {
  /** 0 to 1 once, when the calendar first appears. */
  arrival: SharedValue<number>;
  /** How far up the page a turning sheet has uncovered it, in points from its top. */
  uncovered: SharedValue<number>;
  /** The rule whose row is under a finger: its stickers rise. */
  touched: SharedValue<string | null>;
}

/** Null on a calendar that does not turn. */
export const PageMotionContext = createContext<PageMotion | null>(null);
