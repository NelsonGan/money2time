import { formatPlanDay } from '~/features/instalments/lib/format';
import {
  buildInstalmentProgress,
  type InstalmentPaymentRow,
} from '~/features/instalments/lib/instalmentPlan';
import {
  cardStocks,
  type HeldPile,
  holdPile,
  inkGaps,
  isFullyPaid,
  lastPaidDate,
  lastPaymentDate,
  newlyStamped,
  pileLayout,
  planRun,
  spaceCenter,
  spaceDay,
  spaceLayout,
  stamperPose,
  stampTilt,
  stockIndexes,
  strikesLength,
  strikeTimes,
  STRIP_HEIGHT,
} from '~/features/instalments/lib/paymentCard';
import type { RecurringTransactionRule } from '~/types';

const CARD_WIDTH = 330;

function planOf(id: string, count: number, payments: InstalmentPaymentRow[], extra = {}) {
  return buildInstalmentProgress(
    {
      id,
      amount: 100,
      instalmentCount: count,
      instalmentTotal: count * 100,
      instalmentStartDate: '2026-10-28',
      nextRunDate: '2026-12-28',
      recurrencePattern: 'monthly',
      recurrenceInterval: 1,
      isActive: true,
      currency: 'MYR',
      createdAt: '2026-10-01T00:00:00.000Z',
      ...extra,
    } as RecurringTransactionRule & { instalmentCount: number },
    payments,
  );
}

const payment = (number: number, date: string): InstalmentPaymentRow => ({
  id: `p${number}`,
  amount: 100,
  date,
  instalmentNumber: number,
  deletedAt: null,
});

/** WCAG contrast of two hex colours. */
function contrast(a: string, b: string): number {
  const light = (hex: string) =>
    [1, 3, 5]
      .map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255)
      .map((part) => (part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4))
      .reduce((sum, part, index) => sum + part * [0.2126, 0.7152, 0.0722][index]!, 0);
  const [high, low] = [light(a), light(b)].sort((x, y) => y - x) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

describe('card colours', () => {
  it.each([false, true])('can be read (dark: %s)', (isDark) => {
    for (const { paper, ink, soft, blank } of cardStocks(isDark)) {
      expect(contrast(ink, paper)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(soft, paper)).toBeGreaterThanOrEqual(4);
      expect(contrast(ink, blank)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('follow the order plans were made in, not the order they are due', () => {
    const first = planOf('b', 3, [], { createdAt: '2026-01-01T00:00:00.000Z' });
    const second = planOf('a', 3, [], { createdAt: '2026-02-01T00:00:00.000Z' });
    expect(stockIndexes([second, first])).toEqual(stockIndexes([first, second]));
    expect(stockIndexes([second, first]).get('b')).toBe(0);
  });
});

describe('spaces', () => {
  it('fit the card for every number of payments, with a space for each', () => {
    for (let count = 2; count <= 120; count += 1) {
      const { columns, rows, cell, size } = spaceLayout(count, CARD_WIDTH);
      expect(columns * cell).toBeLessThanOrEqual(CARD_WIDTH);
      expect(columns * rows).toBeGreaterThanOrEqual(count);
      expect(columns * (rows - 1)).toBeLessThan(count);
      expect(size).toBeLessThan(cell);
      expect(rows * cell).toBeLessThanOrEqual(190);
    }
  });

  it('say the date only where it can be read', () => {
    expect(spaceLayout(12, CARD_WIDTH).label).toBe('date');
    expect(spaceLayout(24, CARD_WIDTH).label).toBe('short');
    expect(spaceLayout(120, CARD_WIDTH).label).toBe('none');
  });

  it('run left to right, then down', () => {
    const layout = { columns: 6, cell: 50 };
    expect(spaceCenter(layout, 0)).toEqual({ x: 25, y: 25 });
    expect(spaceCenter(layout, 7)).toEqual({ x: 75, y: 75 });
  });

  it('show the day a payment was made, else the day it is due', () => {
    const plan = planOf('p', 3, [payment(1, '2026-10-20')]);
    expect(plan.entries.map(spaceDay)).toEqual(['2026-10-20', '2026-11-28', '2026-12-28']);
  });
});

describe('lastPaymentDate', () => {
  it('is the last one still to come, over every plan', () => {
    expect(lastPaymentDate([planOf('p', 3, []), planOf('q', 6, [])])).toBe('2027-03-28');
    expect(lastPaymentDate([])).toBeNull();
  });
});

describe('lastPaidDate', () => {
  it('is the latest day anything was paid, however early that was', () => {
    const plan = planOf('p', 3, [payment(1, '2026-10-28'), payment(2, '2026-11-02')]);
    expect(lastPaidDate(plan)).toBe('2026-11-02');
    expect(lastPaidDate(planOf('q', 3, []))).toBeNull();
  });
});

describe('stamping', () => {
  it('picks out only the payments made since', () => {
    const plan = planOf('p', 4, [payment(1, '2026-10-28'), payment(2, '2026-11-28')]);
    expect(newlyStamped(new Set([1]), plan.entries)).toEqual([2]);
    expect(newlyStamped(new Set([1, 2]), plan.entries)).toEqual([]);
  });

  it('lands every stamp within the limit, however many there are', () => {
    expect(strikeTimes(1, 190, 1500)).toEqual([0]);
    expect(strikeTimes(3, 190, 1500)).toEqual([0, 190, 380]);
    expect(Math.max(...strikeTimes(119, 190, 1500))).toBe(1500);
  });

  it('comes down on each space when its time comes, then goes away', () => {
    const strikes = [
      { x: 20, y: 30, at: 300 },
      { x: 70, y: 30, at: 500 },
    ];
    expect(stamperPose(strikes, 0)).toMatchObject({ opacity: 0 });
    expect(stamperPose(strikes, 300)).toMatchObject({ x: 20, y: 30, opacity: 1, press: 1 });
    expect(stamperPose(strikes, 400).y).toBeLessThan(30);
    expect(stamperPose(strikes, 500)).toMatchObject({ x: 70, y: 30, press: 1 });
    expect(stamperPose(strikes, strikesLength(strikes)).opacity).toBe(0);
    expect(stamperPose([], 10).opacity).toBe(0);
  });

  it('leaves the same mark every time', () => {
    expect(stampTilt(5)).toBe(stampTilt(5));
    expect(inkGaps(3, 4, 100, 100)).toBe(inkGaps(3, 4, 100, 100));
    const tilts = Array.from({ length: 12 }, (_, index) => stampTilt(index + 1));
    expect(new Set(tilts).size).toBeGreaterThan(6);
    expect(Math.max(...tilts.map(Math.abs))).toBeLessThanOrEqual(13);
  });
});

describe('pileLayout', () => {
  it('tucks closed cards under one another and makes room for the open one', () => {
    const closed = pileLayout([200, 180, 160], -1);
    expect(closed.tops[1]! - closed.tops[0]!).toBeLessThan(STRIP_HEIGHT);
    expect(closed.height).toBe(closed.tops[2]! + STRIP_HEIGHT);

    const open = pileLayout([200, 180, 160], 0);
    expect(open.tops[1]).toBeGreaterThan(STRIP_HEIGHT + 200);
    expect(open.tops[2]! - open.tops[1]!).toBe(closed.tops[1]);
    expect(pileLayout([200], 0).height).toBe(STRIP_HEIGHT + 200);
    expect(pileLayout([], -1)).toEqual({ tops: [], height: 0 });
  });
});

describe('holdPile', () => {
  const held: HeldPile = { ids: ['phone', 'sofa'], isShown: true };

  it('keeps a card where it is while the user watches it being paid', () => {
    expect(holdPile(held, ['sofa', 'phone'], true)).toBe(held);
    expect(holdPile(held, ['sofa'], true)).toBe(held);
  });

  it('puts the pile back in order the next time the page is shown', () => {
    const away = holdPile(held, ['sofa', 'phone'], false);
    expect(away.ids).toEqual(['phone', 'sofa']);
    expect(holdPile(away, ['sofa', 'phone'], true).ids).toEqual(['sofa', 'phone']);
    expect(holdPile(away, ['sofa'], true).ids).toEqual(['sofa']);
  });

  it('makes room for a new plan at once', () => {
    expect(holdPile(held, ['desk', 'phone', 'sofa'], true).ids).toEqual(['desk', 'phone', 'sofa']);
  });
});

describe('planRun', () => {
  const layout = spaceLayout(4, CARD_WIDTH);
  const numbered = (...numbers: number[]) =>
    numbers.map((number) => payment(number, `2026-1${number}-01`));

  it('strikes the paid space and leaves PAID out while there is more to pay', () => {
    const run = planRun(planOf('p', 4, numbered(1, 2)), [2], layout, 1);
    expect(run.strikes).toHaveLength(1);
    expect(run.strikes[0]).toMatchObject(spaceCenter(layout, 1));
    expect(run.landings.get(2)).toBe(run.strikes[0]!.at);
    expect(run.paidAt).toBeNull();
  });

  it('lands PAID after the last space of a plan paid in full', () => {
    const paid = planOf('p', 2, numbered(1, 2));
    expect(isFullyPaid(paid)).toBe(true);
    const run = planRun(paid, [2], layout, 1);
    expect(run.paidAt).toBeGreaterThan(run.strikes[0]!.at);
  });

  it('lands no PAID on a plan that ended with a payment skipped', () => {
    // Payment 1 was deleted, and the last one has just been made.
    const ended = planOf('p', 3, numbered(2, 3), { isActive: false });
    expect(ended.complete).toBe(true);
    expect(isFullyPaid(ended)).toBe(false);
    expect(planRun(ended, [3], layout, 1).paidAt).toBeNull();
  });

  it('gives every payment of a long payoff its seal, with fewer hops of the stamp', () => {
    const fresh = Array.from({ length: 110 }, (_, index) => index + 11);
    const run = planRun(planOf('p', 120, []), fresh, spaceLayout(120, CARD_WIDTH), 1);
    expect(run.landings.size).toBe(110);
    expect(run.strikes.length).toBeLessThanOrEqual(13);
    expect(run.strikes.at(-1)!.at).toBe(run.landings.get(120));
  });
});

describe('formatPlanDay', () => {
  const today = new Date(2026, 11, 23);

  it('leaves the year out of a day close by, even across New Year', () => {
    expect(formatPlanDay('2026-12-28', today)).toBe('Dec 28');
    expect(formatPlanDay('2027-01-28', today)).toBe('Jan 28');
  });

  it('never leaves both ends of a plan of over a year without one', () => {
    // An 18 payment plan bought in March must not read as five months.
    expect(formatPlanDay('2026-03-14', today)).toBe('Mar 14, 2026');
    expect(formatPlanDay('2027-08-14', today)).toBe('Aug 14, 2027');
  });
});
