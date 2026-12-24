import {
  curlBands,
  curlPose,
  sheetFoot,
} from '~/features/settings/components/recurringCalendar/pageCurl';

const HEIGHT = 315;
const HEADROOM = 124;
const steps = Array.from({ length: 101 }, (_, index) => index / 100);

describe('curlPose', () => {
  it('starts flat on the pad and ends behind the binding', () => {
    expect(curlPose(0, HEIGHT, HEADROOM).curl).toBeGreaterThanOrEqual(HEIGHT);
    const end = curlPose(1, HEIGHT, HEADROOM);
    expect(end.fold).toBe(0);
    expect(end.over).toBe(0);
    expect(end.curl).toBeLessThanOrEqual(0);
  });

  it('only ever travels up, so a finger can play it both ways', () => {
    const curls = steps.map((step) => curlPose(step, HEIGHT, HEADROOM).curl);
    curls.slice(1).forEach((curl, index) => expect(curl).toBeLessThanOrEqual(curls[index]!));
  });

  it('never reaches past the room above the binding', () => {
    steps.forEach((step) => {
      const { curl, roll, fold } = curlPose(step, HEIGHT, HEADROOM);
      const reach = (HEIGHT - Math.PI * roll - 2 * curl) * fold;
      expect(reach).toBeLessThanOrEqual(HEADROOM + 0.001);
    });
  });

  it('uncovers the page below from the foot up, starting from nothing', () => {
    const feet = steps.map((step) => sheetFoot(curlPose(step, HEIGHT, HEADROOM), HEIGHT));
    expect(feet[0]).toBe(HEIGHT);
    expect(feet[7]).toBeGreaterThan(HEIGHT - 3);
    expect(feet[100]).toBe(0);
    feet.slice(1).forEach((foot, index) => expect(foot).toBeLessThanOrEqual(feet[index]!));
  });

  it('moves without a jump', () => {
    steps.slice(1).forEach((step, index) => {
      const before = curlPose(steps[index]!, HEIGHT, HEADROOM);
      const after = curlPose(step, HEIGHT, HEADROOM);
      expect(Math.abs(after.curl - before.curl)).toBeLessThan(12);
      expect(Math.abs(after.roll - before.roll)).toBeLessThan(3);
      expect(Math.abs(after.fold - before.fold)).toBeLessThan(0.08);
    });
  });
});

describe('curlBands', () => {
  const WIDTH = 362;
  const BLEED = 20;
  const bandsAt = (step: number) =>
    curlBands(curlPose(step, HEIGHT, HEADROOM), WIDTH, HEIGHT, BLEED);

  it('always holds the foot of the sheet, where the page under it begins to show', () => {
    steps.forEach((step) => {
      const foot = sheetFoot(curlPose(step, HEIGHT, HEADROOM), HEIGHT);
      expect(bandsAt(step).front.top).toBeLessThan(0);
      expect(bandsAt(step).front.bottom).toBeGreaterThanOrEqual(foot);
    });
  });

  it('has no back to draw until the sheet has rolled over', () => {
    const { back } = bandsAt(0.07);
    expect(back.top).toBeGreaterThan(back.bottom);
  });

  it('holds all of the back that stands over the binding', () => {
    steps.slice(30, 95).forEach((step) => {
      const { curl, roll, fold } = curlPose(step, HEIGHT, HEADROOM);
      const freeEdge = 2 * curl + Math.PI * roll - HEIGHT;
      if (freeEdge < 0) expect(bandsAt(step).back.top).toBeLessThanOrEqual(freeEdge * fold);
    });
  });

  it('runs the shader on less than half of the canvas over a turn', () => {
    const canvas = HEADROOM + HEIGHT;
    const drawn = steps.map((step) => {
      const { front, back } = bandsAt(step);
      return [front, back].reduce(
        (sum, { top, bottom }) =>
          sum + Math.max(0, Math.min(bottom, HEIGHT) - Math.max(top, -HEADROOM)),
        0,
      );
    });
    const share = drawn.reduce((sum, height) => sum + height, 0) / (canvas * 2 * steps.length);
    expect(share).toBeLessThan(0.5);
  });
});
