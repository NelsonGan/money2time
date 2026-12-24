/**
 * The page turn of the Recurring calendar: a sheet of paper rolled round a
 * cylinder that travels from its foot up to the binding, then drops behind it.
 *
 * `curlPose` says where the roll is at a point of the turn, and the shader
 * works out what each pixel sees: the front climbing the roll, the back
 * coming over it, or the page below in their shadow. Both take a plain 0 to 1,
 * so a finger, a timed turn and a turn back all play the same motion.
 */

export interface CurlPose {
  /** Where the sheet leaves the pad, in points below the binding. */
  curl: number;
  /** Radius of the roll. */
  roll: number;
  /** How far the roll leans, in radians. */
  tilt: number;
  /** Height left of what stands above the binding: 1 facing us, 0 behind it. */
  fold: number;
  /** How much of the back is in front of the rings: 1 over them, 0 behind. */
  over: number;
}

function clamp01(value: number): number {
  'worklet';
  return Math.min(1, Math.max(0, value));
}

function mix(from: number, to: number, amount: number): number {
  'worklet';
  return from + (to - from) * amount;
}

function smoothstep(from: number, to: number, value: number): number {
  'worklet';
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/** The sheet at `progress` of its turn. `headroom` is the room above the binding. */
export function curlPose(progress: number, height: number, headroom: number): CurlPose {
  'worklet';
  const opening = mix(64, 46, smoothstep(0.1, 0.5, progress));
  const roll = mix(opening, 7, smoothstep(0.6, 0.95, progress));
  const curl = mix(height + 2, -9, Math.pow(clamp01(progress / 0.86), 0.92));
  // How far the sheet would reach over the binding, eased into the room there is.
  const reach = height - Math.PI * roll - 2 * curl;
  const room = reach > 0 ? (headroom * (1 - Math.exp(-reach / headroom))) / reach : 1;
  const standing = 1 - smoothstep(0.6, 1, progress);
  return {
    curl,
    roll,
    tilt: -0.1 * (1 - smoothstep(0.45, 0.85, progress)) * smoothstep(0, 0.1, progress),
    fold: standing * room,
    over: smoothstep(0.25, 0.6, standing),
  };
}

/** How far below the binding a sheet in this pose still covers the page under it. */
export function sheetFoot({ curl, roll }: CurlPose, height: number): number {
  'worklet';
  const turned = Math.min((height - curl) / roll, Math.PI / 2);
  return Math.min(height, Math.max(0, curl + roll * Math.sin(Math.max(turned, 0))));
}

/** A band across the canvas, in points below the binding (negative above it). */
export interface CurlBand {
  top: number;
  bottom: number;
}

/** Past these, a shadow is under half a shade of grey. */
const EDGE_SHADOW = 40;
const FOOT_SHADOW = 5;
/** How far perspective pushes the front of the roll over the binding. */
const FRONT_SPILL = 8;
/** The shader's DEPTH: what a point raised off the pad grows by. */
const DEPTH = 0.00075;

/**
 * Where each side of the sheet can draw anything in this pose, so that the
 * shader runs there and not on the whole canvas. `bleed` is the room beside
 * the page. A band with its bottom over its top is empty.
 */
export function curlBands(
  { curl, roll, tilt, fold }: CurlPose,
  width: number,
  height: number,
  bleed: number,
): { front: CurlBand; back: CurlBand } {
  'worklet';
  const slope = Math.abs(Math.sin(tilt));
  const upright = Math.cos(tilt);
  const lowest = (along: number) => (along + (width + bleed) * slope) / upright;
  const highest = (along: number) => (along - bleed * slope) / upright;
  // The shader's eye is this far down the page: what is raised grows from it.
  const eye = height * 0.35;
  const grown = (y: number) => eye + (y - eye) * (1 + 2 * roll * DEPTH);

  // Above the binding the sheet is squashed by how far it has folded over.
  const squashed = (y: number) => (y < 0 ? y * fold : y);
  const free = grown(highest(2 * curl + Math.PI * roll - height * upright)) - EDGE_SHADOW;
  const end = lowest(curl + roll);
  return {
    front: {
      top: -FRONT_SPILL,
      bottom: Math.max(grown(end), lowest(curl + roll * 0.6 + FOOT_SHADOW * (10 + roll * 0.6))),
    },
    back: {
      top: squashed(free),
      bottom: squashed(Math.max(end, grown(end))) + 1,
    },
  };
}

/**
 * Drawn twice, once for each side of the rings: `layer` 0 is the front of the
 * sheet and its shadow on the page below, 1 the back that passes over them.
 */
export const PAGE_CURL_SHADER = `
uniform shader page;
uniform float2 size;
uniform float corner;
uniform float curl;
uniform float roll;
uniform float tilt;
uniform float fold;
uniform float layer;
uniform float3 paper;
uniform float rim;

const float DEPTH = 0.00075;
const float PI = 3.14159265;

// Distance to the sheet's rounded edge, negative inside it.
float outside(float2 p) {
  float2 h = size * 0.5;
  float2 q = abs(p - h) - h + corner;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
}

// Where a point raised z off the pad sits once perspective is undone.
float2 lifted(float2 p, float z) {
  float2 eye = float2(size.x * 0.5, size.y * 0.35);
  return eye + (p - eye) / (1.0 + z * DEPTH);
}

float ink(float edge) { return clamp(0.5 - edge * 2.5, 0.0, 1.0); }

half4 backOf(float2 p, float2 dir) {
  float r = roll;
  float2 at = lifted(p, 2.0 * r);
  float x = dot(at, dir) - curl;
  float turned = PI;
  if (x > 0.0) {
    float s = min(x / r, 1.0);
    at = lifted(p, r * (1.0 + sqrt(1.0 - s * s)));
    x = dot(at, dir) - curl;
    turned = PI - asin(clamp(x / r, 0.0, 1.0));
  }
  if (x > r) return half4(0.0);
  float arc = x > 0.0 ? turned * r : PI * r - x;
  float edge = outside(at + dir * (arc - x));
  float inside = ink(edge);
  float s = clamp(x / r, 0.0, 1.0);
  float lit = 0.80 + 0.17 * sqrt(1.0 - s * s) + 0.03 * smoothstep(0.0, r * 1.5, -x);
  lit -= 0.035 * smoothstep(-22.0, 0.0, edge);
  float glow = rim * smoothstep(-1.6, -0.4, edge);
  float dark = 0.15 * exp(-max(edge, 0.0) / 9.0) * smoothstep(4.0, 30.0, r) * fold;
  dark *= smoothstep(r, r * 0.4, x) * (1.0 - inside);
  return half4(half3(paper * lit + glow), 1.0) * inside + half4(0.0, 0.0, 0.0, dark);
}

half4 frontOf(float2 p, float2 dir) {
  float r = roll;
  float along = dot(p, dir) - curl;
  float x = along;
  float2 at = p;
  float climb = 0.0;
  if (x > 0.0) {
    for (int i = 0; i < 2; i++) {
      float s = clamp(x / r, 0.0, 1.0);
      at = lifted(p, r * (1.0 - sqrt(1.0 - s * s)));
      x = dot(at, dir) - curl;
    }
    climb = asin(clamp(x / r, 0.0, 1.0));
  }
  half4 front = half4(0.0);
  if (x < r) {
    float2 paperAt = x > 0.0 ? at + dir * (climb * r - x) : p;
    half4 printed = page.eval(clamp(paperAt, float2(0.0), size));
    float lit = 1.0 - 0.26 * pow(climb / (PI * 0.5), 1.6);
    front = half4(printed.rgb * lit, printed.a) * ink(outside(paperAt));
  }
  float gap = max(along - r * 0.6, 0.0);
  float shadow = 0.26 * exp(-gap / (10.0 + r * 0.6)) * ink(outside(p)) * fold;
  return front + half4(0.0, 0.0, 0.0, shadow) * (1.0 - front.a);
}

half4 main(float2 p) {
  if (p.y < 0.0) p.y = p.y / max(fold, 0.001);
  float2 dir = float2(sin(tilt), cos(tilt));
  return layer > 0.5 ? backOf(p, dir) : frontOf(p, dir);
}
`;
