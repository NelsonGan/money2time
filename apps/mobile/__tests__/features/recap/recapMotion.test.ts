import { ballRadii, hopTopBall, initialBalls, stepBalls } from '~/features/recap/lib/ballPhysics';
import { sunflowerSeeds } from '~/features/recap/lib/sunflower';

const WIDTH = 370;
const HEIGHT = 480;
const FRAME = 1 / 60;

function settle(values: number[], seconds = 9) {
  const balls = initialBalls(ballRadii(values, WIDTH, HEIGHT), WIDTH, 220);
  let moving = true;
  for (let frame = 0; frame < seconds / FRAME; frame += 1) {
    moving = stepBalls(balls, WIDTH, HEIGHT, FRAME, -1);
  }
  return { balls, moving };
}

describe('the category balls', () => {
  it('sizes balls by area, within what can be read and what fits', () => {
    const radii = ballRadii([400, 100, 1], WIDTH, HEIGHT, 0.3);
    expect(radii[0] / radii[1]).toBeCloseTo(2, 0);
    expect(radii[0]).toBeLessThanOrEqual(WIDTH * 0.31);
    expect(radii[2]).toBeGreaterThanOrEqual(WIDTH * 0.115);
  });

  it.each([
    ['a usual year', [764, 545, 243, 168, 149, 76]],
    ['one huge category', [5000, 60, 40, 30, 20, 10]],
    ['even categories', [100, 100, 100, 100, 100, 100]],
    ['two categories', [300, 200]],
  ])('comes to rest inside the box without overlapping: %s', (_, values) => {
    const { balls, moving } = settle(values);
    expect(moving).toBe(false);
    for (const [index, ball] of balls.entries()) {
      expect(ball.x).toBeGreaterThanOrEqual(ball.r - 1);
      expect(ball.x).toBeLessThanOrEqual(WIDTH - ball.r + 1);
      expect(ball.y).toBeLessThanOrEqual(HEIGHT - ball.r + 1);
      expect(ball.y - ball.r).toBeGreaterThan(-1);
      for (const other of balls.slice(index + 1)) {
        const distance = Math.hypot(ball.x - other.x, ball.y - other.y);
        expect(distance).toBeGreaterThan(ball.r + other.r - 3);
      }
    }
  });

  it('starts out of sight with no ball inside another, and never throws one back out', () => {
    const balls = initialBalls(ballRadii([764, 545, 243, 168, 149, 76], WIDTH, HEIGHT), WIDTH, 220);
    for (const [index, ball] of balls.entries()) {
      expect(ball.y + ball.r).toBeLessThanOrEqual(-220);
      for (const other of balls.slice(index + 1)) {
        expect(Math.hypot(ball.x - other.x, ball.y - other.y)).toBeGreaterThan(ball.r + other.r);
      }
    }
    const landed = balls.map(() => false);
    for (let frame = 0; frame < 4 / FRAME; frame += 1) {
      stepBalls(balls, WIDTH, HEIGHT, FRAME, -1);
      balls.forEach((ball, index) => {
        if (ball.y > 0) landed[index] = true;
        if (landed[index]) expect(ball.y).toBeGreaterThan(-20);
      });
    }
    expect(landed).toEqual(balls.map(() => true));
  });

  it('hops the top ball inside the box, and lets the pile settle again', () => {
    const { balls } = settle([764, 545, 243, 168, 149, 76]);
    const top = balls.reduce((a, b) => (b.y < a.y ? b : a));
    const from = top.y;
    hopTopBall(balls, WIDTH);
    let peak = from;
    let moving = true;
    for (let frame = 0; frame < 5 / FRAME; frame += 1) {
      moving = stepBalls(balls, WIDTH, HEIGHT, FRAME, -1);
      peak = Math.min(peak, top.y);
    }
    expect(from - peak).toBeGreaterThan(40);
    expect(peak - top.r).toBeGreaterThanOrEqual(-1);
    expect(moving).toBe(false);
  });

  it('moves the others out of the way of a held ball, which stays put', () => {
    const still = { vx: 0, vy: 0 };
    const resting = { ...still, x: WIDTH / 2, y: HEIGHT - 50, r: 50 };
    const held = { ...still, x: WIDTH / 2 + 50, y: HEIGHT - 50, r: 40 };
    const balls = [resting, held];
    const finger = { x: held.x, y: held.y };
    for (let frame = 0; frame < 60; frame += 1) stepBalls(balls, WIDTH, HEIGHT, FRAME, 1);
    expect(held).toMatchObject(finger);
    expect(resting.x).toBeLessThan(WIDTH / 2 - 20);
    expect(Math.hypot(resting.x - held.x, resting.y - held.y)).toBeGreaterThan(
      resting.r + held.r - 2,
    );
  });
});

describe('the sunflower', () => {
  it('fits every day of the year inside the disc without seeds colliding', () => {
    for (const days of [365, 366]) {
      const seeds = sunflowerSeeds(days, 100);
      expect(seeds).toHaveLength(days);
      for (const seed of seeds) {
        expect(Math.hypot(seed.x, seed.y) + seed.r).toBeLessThanOrEqual(100);
      }
      let worst = Infinity;
      for (let a = 0; a < seeds.length; a += 1) {
        for (let b = a + 1; b < seeds.length; b += 1) {
          const gap =
            Math.hypot(seeds[a].x - seeds[b].x, seeds[a].y - seeds[b].y) - seeds[a].r - seeds[b].r;
          worst = Math.min(worst, gap);
        }
      }
      expect(worst).toBeGreaterThan(-1.2);
    }
  });
});
