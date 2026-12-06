import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * A FlashList cell's onLayout that arrives after the list's data shrank.
 *
 * Each cell reports its measured size through `onSizeChanged`, which is
 * FlashList's `validateItemSize(index, size)`, with the `index` the cell had
 * when it rendered. When the data shrinks (a day row goes away on the calendar,
 * or the trailing spacer is dropped) and a native layout event for a cell past
 * the new end is still in flight, the callback reads a layout row the table no
 * longer has. `getLayout()` throws "index out of bounds, not enough layouts"
 * from a native event handler and the app crashes (PostHog 01a240ed, Android
 * 1.9.3, calendar).
 *
 * patches/@shopify__flash-list@2.3.2.patch makes `validateItemSize` read the
 * row with `tryGetLayout()` and ignore an index that no longer exists, the fix
 * proposed upstream (Shopify/flash-list#2291, PR #2460, not released yet).
 * These tests run the installed `validateItemSize`, which Metro bundles, so an
 * upgrade or reinstall that drops the patch fails here.
 */

const FLASH_LIST = path.resolve(__dirname, '../../node_modules/@shopify/flash-list');
const RECYCLER_VIEW = path.join(FLASH_LIST, 'dist/recyclerview/RecyclerView.js');
const RECYCLER_VIEW_MANAGER = path.join(FLASH_LIST, 'dist/recyclerview/RecyclerViewManager.js');

type Size = { width: number; height: number };
type Layout = Size & { x: number; y: number };

/** The installed `validateItemSize` callback, as it is written in the bundle. */
function installedValidateItemSize(): string {
  const source = readFileSync(RECYCLER_VIEW, 'utf8');
  const start = source.indexOf('const validateItemSize = useCallback(');
  expect(start).toBeGreaterThan(-1);
  const fnStart = source.indexOf('(index, size) =>', start);
  expect(fnStart).toBeGreaterThan(start);
  // The callback ends where its dependency list starts.
  const end = source.indexOf('}, [', fnStart);
  expect(end).toBeGreaterThan(fnStart);
  return source.slice(fnStart, end + 1);
}

/**
 * The layout reads of FlashList's RecyclerViewManager over a layout table:
 * `getLayout` throws past the end like LayoutManager.getLayout, and
 * `tryGetLayout` returns undefined there.
 */
function managerWith(layouts: Layout[]) {
  return {
    getLayout(index: number) {
      if (index >= layouts.length) throw new Error('index out of bounds, not enough layouts');
      return layouts[index];
    },
    tryGetLayout(index: number) {
      return index >= 0 && index < layouts.length ? layouts[index] : undefined;
    },
  };
}

function validateItemSizeOver(layouts: Layout[]) {
  const relayout = jest.fn();
  const build = new Function(
    'recyclerViewManager',
    'recyclerViewContext',
    'areDimensionsNotEqual',
    `return ${installedValidateItemSize()};`,
  ) as (
    manager: ReturnType<typeof managerWith>,
    context: { layout: () => void },
    notEqual: (a: number, b: number) => boolean,
  ) => (index: number, size: Size) => void;
  const validate = build(managerWith(layouts), { layout: relayout }, (a, b) => Math.abs(a - b) > 1);
  return { validate, relayout };
}

const row = (y: number, height: number): Layout => ({ x: 0, y, width: 400, height });

describe('FlashList onLayout for an index the list no longer has', () => {
  it('ignores a stale cell size instead of throwing', () => {
    // The list had 5 rows; it now has 3, and the cell that was index 4 reports late.
    const { validate, relayout } = validateItemSizeOver([row(0, 80), row(80, 120), row(200, 60)]);

    expect(() => validate(4, { width: 400, height: 300 })).not.toThrow();
    expect(relayout).not.toHaveBeenCalled();
  });

  it('still asks for a new layout when a current cell changes size', () => {
    const { validate, relayout } = validateItemSizeOver([row(0, 80), row(80, 120), row(200, 60)]);

    validate(1, { width: 400, height: 120 });
    expect(relayout).not.toHaveBeenCalled();

    validate(2, { width: 400, height: 90 });
    expect(relayout).toHaveBeenCalledTimes(1);
  });

  it('relies on a tryGetLayout that returns nothing outside the layout table', () => {
    // The stand-in above mirrors this; check the installed one still does.
    const source = readFileSync(RECYCLER_VIEW_MANAGER, 'utf8');
    const start = source.indexOf('tryGetLayout(index) {');
    expect(start).toBeGreaterThan(-1);
    const body = source.slice(start, source.indexOf('\n    }\n', start));
    expect(body).toMatch(/index >= 0/);
    expect(body).toMatch(/index < this\.layoutManager\.getLayoutCount\(\)/);
    expect(body).toMatch(/return undefined;/);
  });

  it('is still the version the patch was written for', () => {
    const { version } = JSON.parse(readFileSync(path.join(FLASH_LIST, 'package.json'), 'utf8')) as {
      version: string;
    };

    // When an upgrade ships the guard upstream, drop the patch and this check.
    expect(version).toBe('2.3.2');
  });
});
