/**
 * The category balls: circles that fall, bounce, push each other apart and can
 * be thrown. Runs on the UI thread every frame, so it is a plain worklet over
 * a handful of balls rather than a physics engine.
 */
export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

const GRAVITY = 2600;
/** Speed kept when a ball hits the floor or a wall fast enough to bounce. */
const BOUNCE = 0.4;
/** Slower landings than this do not bounce, or a resting pile would tremble. */
const BOUNCE_SPEED = 260;
/** Share of the sideways speed lost each second: in the air, and touching something. */
const AIR_DRAG = 0.15;
const TOUCH_DRAG = 3.5;
const ITERATIONS = 10;
const MAX_FRAME = 1 / 30;
const MAX_SPEED = 2600;
/** A frame that moves a ball less than this (px) counts as lying still. */
const STILL = 0.12;

/**
 * Radii for `values`, by area, so twice the hours looks twice as big. They
 * share out `fill` of the box, with a floor that keeps a small one readable
 * and a ceiling that lets the biggest fit across.
 */
export function ballRadii(
  values: readonly number[],
  width: number,
  height: number,
  fill = 0.5,
): number[] {
  const total = values.reduce((sum, value) => sum + Math.max(value, 0), 0);
  if (total <= 0) return values.map(() => width * 0.12);
  const scale = Math.sqrt((width * height * fill) / (Math.PI * total));
  return values.map((value) =>
    Math.max(width * 0.115, Math.min(width * 0.31, Math.sqrt(Math.max(value, 0)) * scale)),
  );
}

/**
 * The balls stacked out of sight, `above` the box, so they drop in one after
 * another, biggest first. None starts inside another: the solver would throw
 * the two apart.
 */
export function initialBalls(radii: readonly number[], width: number, above = 0): Ball[] {
  const lanes = [0.34, 0.72, 0.2, 0.55, 0.82, 0.4];
  let bottom = -above;
  return radii.map((r, index) => {
    const y = bottom - r;
    bottom = y - r - 14;
    return {
      x: Math.max(r, Math.min(width - r, lanes[index % lanes.length] * width)),
      y,
      vx: index % 2 === 0 ? 60 : -60,
      vy: 0,
      r,
    };
  });
}

/**
 * One frame. Positions are solved first and speeds follow from how far each
 * ball really moved, which is what lets a pile lie still. `held` is the ball
 * under a finger (-1 for none): it stays where the finger put it and only
 * pushes the others. Returns whether anything is still moving.
 */
export function stepBalls(
  balls: Ball[],
  width: number,
  height: number,
  seconds: number,
  held: number,
): boolean {
  'worklet';
  const dt = Math.min(seconds, MAX_FRAME);
  if (dt <= 0) return true;
  const count = balls.length;
  const fromX: number[] = [];
  const fromY: number[] = [];
  const fallX: number[] = [];
  const fallY: number[] = [];
  const touching: boolean[] = [];
  let moving = false;

  for (let i = 0; i < count; i += 1) {
    const ball = balls[i];
    touching.push(false);
    if (i !== held) ball.vy += GRAVITY * dt;
    ball.vx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, ball.vx));
    ball.vy = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, ball.vy));
    fromX.push(ball.x);
    fromY.push(ball.y);
    fallX.push(ball.vx);
    fallY.push(ball.vy);
    if (i !== held) {
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
    }
  }

  for (let pass = 0; pass < ITERATIONS; pass += 1) {
    for (let i = 0; i < count; i += 1) {
      const a = balls[i];
      for (let j = i + 1; j < count; j += 1) {
        const b = balls[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 0.001;
        const overlap = a.r + b.r - distance;
        if (overlap <= 0) continue;
        touching[i] = true;
        touching[j] = true;
        // Bigger balls give way less, and a held one not at all.
        const giveA = i === held ? 0 : 1 / (a.r * a.r);
        const giveB = j === held ? 0 : 1 / (b.r * b.r);
        const give = giveA + giveB;
        if (give === 0) continue;
        const nx = dx / distance;
        const ny = dy / distance;
        a.x -= nx * overlap * (giveA / give);
        a.y -= ny * overlap * (giveA / give);
        b.x += nx * overlap * (giveB / give);
        b.y += ny * overlap * (giveB / give);
      }
    }
    for (let i = 0; i < count; i += 1) {
      const ball = balls[i];
      if (i === held) continue;
      if (ball.x < ball.r) ball.x = ball.r;
      else if (ball.x > width - ball.r) ball.x = width - ball.r;
      if (ball.y > height - ball.r) {
        ball.y = height - ball.r;
        touching[i] = true;
      }
    }
  }

  for (let i = 0; i < count; i += 1) {
    const ball = balls[i];
    if (i === held) {
      moving = true;
      continue;
    }
    ball.vx = (ball.x - fromX[i]) / dt;
    ball.vy = (ball.y - fromY[i]) / dt;
    const onFloor = ball.y >= height - ball.r - 0.01;
    const onWall = ball.x <= ball.r + 0.01 || ball.x >= width - ball.r - 0.01;
    if (onFloor && fallY[i] > BOUNCE_SPEED) ball.vy = -fallY[i] * BOUNCE;
    if (onWall && Math.abs(fallX[i]) > BOUNCE_SPEED) ball.vx = -fallX[i] * BOUNCE;
    ball.vx *= Math.max(0, 1 - (touching[i] ? TOUCH_DRAG : AIR_DRAG) * dt);
    if (Math.abs(ball.x - fromX[i]) > STILL || Math.abs(ball.y - fromY[i]) > STILL) moving = true;
  }
  return moving;
}

/** How far the ball on top hops by itself, in pixels, where there is room for it. */
const HOP = 110;

/** Sends the topmost ball up and towards the middle, never out of the box. */
export function hopTopBall(balls: Ball[], width: number): void {
  'worklet';
  let highest = balls[0];
  for (const ball of balls) if (ball.y < highest.y) highest = ball;
  const room = Math.min(HOP, highest.y - highest.r);
  if (room <= 0) return;
  highest.vy = -Math.sqrt(2 * GRAVITY * room);
  highest.vx = highest.x < width / 2 ? 170 : -170;
}
