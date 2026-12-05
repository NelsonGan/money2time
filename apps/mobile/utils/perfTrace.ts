/**
 * Timing probes for measuring cold start and transaction entry on a device.
 *
 * Off in every normal build. `EXPO_PUBLIC_PERF_TRACE` is inlined when the
 * bundle is built, so unless that build sets it to "1" every probe below
 * returns straight away and nothing is recorded or logged. A trace build
 * writes one `[m2t-perf] {json}` line per event to the native log (os_log on
 * iOS, the ReactNativeJS logcat tag on Android), which
 * `scripts/perf/measure-startup.mjs` collects from a simulator or emulator.
 *
 * Two kinds of event:
 * - `startup`: wall-clock (`Date.now()`) marks from bundle start to the splash
 *   lifting, logged once, followed by a `post_launch` frame report covering the
 *   seconds after the first paint, when the other tabs mount, and a
 *   `post_launch_marks` line saying what ran during them.
 * - `interaction`: a frame report for the couple of seconds after a tap (the +
 *   button, a save). A gap between two animation frames is time the JS thread
 *   could not run anything, so the longest gap and the summed overrun are how
 *   janky the interaction felt.
 */

const PERF_TRACE_ENABLED = process.env.EXPO_PUBLIC_PERF_TRACE === '1';

const FRAME_BUDGET_MS = 1000 / 60;
const LONG_FRAME_MS = 50;
const POST_LAUNCH_WINDOW_MS = 5000;
const INTERACTION_WINDOW_MS = 2500;

const marks: Record<string, number> = {};
// Total ms and call count per span name since the last report.
let spans: Record<string, [number, number]> = {};
let startupReported = false;

declare const __BUNDLE_START_TIME__: number | undefined;

function log(payload: Record<string, unknown>) {
  console.warn(`[m2t-perf] ${JSON.stringify(payload)}`);
}

/** Record the first time `name` is reached; later calls keep the first time. */
export function perfMark(name: string) {
  if (!PERF_TRACE_ENABLED || name in marks) return;
  marks[name] = Date.now();
}

/**
 * Time a synchronous piece of work under `name`. The totals since the last
 * report go out as a `spans` line: one with the `startup` line (everything up
 * to the splash lifting), one with the `post_launch` report, and one with each
 * `interaction` report, so a slow launch or a janky save says where its time
 * went. A normal build just runs `work`.
 */
export function perfSpan<T>(name: string, work: () => T): T {
  if (!PERF_TRACE_ENABLED) return work();
  const startedAt = performance.now();
  try {
    return work();
  } finally {
    const span = (spans[name] ??= [0, 0]);
    span[0] += performance.now() - startedAt;
    span[1] += 1;
  }
}

// A line of its own: iOS truncates a long log message.
function logSpans(phase: string) {
  const entries = Object.entries(spans);
  spans = {};
  if (entries.length === 0) return;
  const rounded: Record<string, [number, number]> = {};
  for (const [name, [ms, count]] of entries) rounded[name] = [Math.round(ms * 10) / 10, count];
  log({ kind: 'spans', phase, spans: rounded });
}

interface FrameReport {
  firstFrameMs: number;
  maxGapMs: number;
  jankMs: number;
  longFrames: number;
  frames: number;
  settledAtMs: number;
  /** The longest gaps, as [ms into the window when the gap began, gap ms]. */
  gaps: [number, number][];
}

const MAX_REPORTED_GAPS = 12;

function monitorFrames(windowMs: number, onDone: (report: FrameReport) => void) {
  const start = performance.now();
  let last = start;
  const gaps: [number, number][] = [];
  let firstFrameMs = -1;
  let maxGapMs = 0;
  let jankMs = 0;
  let longFrames = 0;
  let frames = 0;
  let settledAtMs = 0;
  const tick = () => {
    const now = performance.now();
    const gap = now - last;
    last = now;
    frames += 1;
    if (firstFrameMs < 0) firstFrameMs = now - start;
    if (gap > maxGapMs) maxGapMs = gap;
    if (gap > FRAME_BUDGET_MS) jankMs += gap - FRAME_BUDGET_MS;
    if (gap > LONG_FRAME_MS) {
      longFrames += 1;
      settledAtMs = now - start;
      gaps.push([Math.round(now - gap - start), Math.round(gap)]);
    }
    if (now - start < windowMs) {
      requestAnimationFrame(tick);
      return;
    }
    const round = (value: number) => Math.round(value * 10) / 10;
    onDone({
      firstFrameMs: round(firstFrameMs),
      maxGapMs: round(maxGapMs),
      jankMs: round(jankMs),
      longFrames,
      frames,
      settledAtMs: round(settledAtMs),
      gaps: gaps.sort((a, b) => b[1] - a[1]).slice(0, MAX_REPORTED_GAPS),
    });
  };
  requestAnimationFrame(tick);
}

/**
 * Log the startup marks. Call once, the moment the splash is lifted onto real
 * content; `extra` carries context such as how many transactions loaded.
 */
export function perfStartupDone(extra: Record<string, unknown> = {}) {
  if (!PERF_TRACE_ENABLED || startupReported) return;
  startupReported = true;
  perfMark('splash_hide');
  const bundleStart = typeof __BUNDLE_START_TIME__ === 'number' ? __BUNDLE_START_TIME__ : null;
  log({
    kind: 'startup',
    // Metro's prelude stamps the bundle start with a monotonic clock when the
    // runtime has one, and with Date.now() otherwise. Only the latter shares a
    // clock with the marks, so pass anything else through as-is.
    bundleStart: bundleStart !== null && bundleStart > 1e12 ? bundleStart : null,
    marks: { ...marks },
    ...extra,
  });
  logSpans('startup');
  const splashHiddenAt = marks.splash_hide ?? Date.now();
  monitorFrames(POST_LAUNCH_WINDOW_MS, (report) => {
    log({ kind: 'post_launch', windowMs: POST_LAUNCH_WINDOW_MS, ...report });
    // The marks recorded after the splash lifted (tab preloads, the widget
    // snapshot, the daily backup) say what the jank in that window was. They
    // get a line of their own, in ms since the splash lifted: iOS truncates a
    // long log message, which would cut the frame report off too.
    const later: Record<string, number> = {};
    for (const [name, at] of Object.entries(marks)) {
      if (at > splashHiddenAt) later[name] = at - splashHiddenAt;
    }
    log({ kind: 'post_launch_marks', marks: later });
    logSpans('post_launch');
  });
}

/** Report how the JS thread keeps up for a couple of seconds after a tap. */
export function perfInteraction(label: string, extra: Record<string, unknown> = {}) {
  if (!PERF_TRACE_ENABLED) return;
  const startedAt = Date.now();
  monitorFrames(INTERACTION_WINDOW_MS, (report) => {
    log({
      kind: 'interaction',
      label,
      startedAt,
      windowMs: INTERACTION_WINDOW_MS,
      ...report,
      ...extra,
    });
    logSpans(label);
  });
}

function utf8Length(text: string): number {
  let bytes = 0;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code < 0x80) bytes += 1;
    else if (code < 0x800) bytes += 2;
    else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4;
      i += 1;
    } else bytes += 3;
  }
  return bytes;
}

function bodyBytes(body: unknown): number {
  if (body == null) return 0;
  if (typeof body === 'string') return utf8Length(body);
  if (body instanceof ArrayBuffer) return body.byteLength;
  if (ArrayBuffer.isView(body)) return body.byteLength;
  const size = (body as { size?: unknown }).size;
  if (typeof size === 'number') return size;
  // FormData: count the string parts and the files it names.
  const parts = (body as { getParts?: () => { string?: string; uri?: string }[] }).getParts?.();
  if (parts)
    return parts.reduce((sum, part) => sum + (part.string ? utf8Length(part.string) : 0), 0);
  return -1;
}

function responseBytes(xhr: XMLHttpRequest): number {
  try {
    const type = xhr.responseType;
    if (type === '' || type === 'text') return utf8Length(xhr.responseText ?? '');
    const response = xhr.response as unknown;
    if (response instanceof ArrayBuffer) return response.byteLength;
    const size = (response as { size?: unknown } | null)?.size;
    if (typeof size === 'number') return size;
  } catch {
    // An aborted or failed request has no body to read.
  }
  return -1;
}

/**
 * Logs one `net` line per request the JavaScript side makes (fetch runs on
 * XMLHttpRequest in React Native): host, path without its query, status, the
 * request body's bytes, the decoded response body's bytes, the response's
 * Content-Length (the bytes on the wire when the server compressed it) and how
 * long it took. Native SDKs (Firebase, RevenueCat's own calls) do not go
 * through here; `measure-network.mjs` reads their share from the process's
 * socket counters. Installed once, from bootstrap/perfStart.ts.
 */
const FETCH_PROBED = Symbol.for('m2t.perf.fetch');
const netOrigin = Date.now();

function splitUrl(url: string): { host: string; path: string } {
  const match = /^[a-z]+:\/\/([^/?#]+)([^?#]*)/i.exec(url);
  return match ? { host: match[1], path: (match[2] || '/').slice(0, 80) } : { host: '', path: url };
}

/**
 * Wraps `fetch`, which Expo replaces with its own native implementation
 * (expo/fetch) rather than React Native's XMLHttpRequest one. Called from
 * bootstrap/perfStart.ts and again from index.ts once `expo` has installed its
 * fetch; a fetch already wrapped is left alone.
 */
export function installPerfFetchProbe() {
  if (!PERF_TRACE_ENABLED || typeof globalThis.fetch !== 'function') return;
  const inner = globalThis.fetch as typeof fetch & { [FETCH_PROBED]?: boolean };
  if (inner[FETCH_PROBED]) return;
  const wrapped = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : (input as Request).url;
    const method =
      init?.method ?? (typeof input === 'object' && 'method' in input ? input.method : 'GET');
    const startedAt = Date.now();
    const reqBytes = bodyBytes(init?.body);
    const { host, path } = splitUrl(url);
    const report = (
      status: number,
      resBytes: number,
      wireBytes: number | null,
      encoding: string | null,
    ) =>
      log({
        kind: 'net',
        via: 'fetch',
        at: startedAt - netOrigin,
        method,
        host,
        path,
        status,
        reqBytes,
        resBytes,
        wireBytes,
        encoding,
        ms: Date.now() - startedAt,
      });
    let response: Response;
    try {
      response = await inner(input, init);
    } catch (error) {
      report(0, 0, null, null);
      throw error;
    }
    const wire = Number(response.headers.get('content-length') ?? NaN);
    const encoding = response.headers.get('content-encoding');
    try {
      response
        .clone()
        .arrayBuffer()
        .then(
          (buffer) =>
            report(
              response.status,
              buffer.byteLength,
              Number.isFinite(wire) ? wire : null,
              encoding,
            ),
          () => report(response.status, -1, Number.isFinite(wire) ? wire : null, encoding),
        );
    } catch {
      report(response.status, -1, Number.isFinite(wire) ? wire : null, encoding);
    }
    return response;
  }) as typeof fetch & { [FETCH_PROBED]?: boolean };
  wrapped[FETCH_PROBED] = true;
  globalThis.fetch = wrapped;
}

export function installPerfNetworkProbe() {
  installPerfFetchProbe();
  if (!PERF_TRACE_ENABLED || typeof XMLHttpRequest === 'undefined') return;
  const proto = XMLHttpRequest.prototype as XMLHttpRequest & { __m2tPerf?: boolean };
  if (proto.__m2tPerf) return;
  proto.__m2tPerf = true;
  const originalOpen = proto.open;
  const originalSend = proto.send;
  type Probed = XMLHttpRequest & { __m2tNet?: { method: string; url: string } };
  proto.open = function open(this: Probed, method: string, url: string | URL, ...rest: unknown[]) {
    this.__m2tNet = { method, url: String(url) };
    return (originalOpen as (...args: unknown[]) => void).call(this, method, url, ...rest);
  } as typeof proto.open;
  proto.send = function send(this: Probed, body?: Document | XMLHttpRequestBodyInit | null) {
    const info = this.__m2tNet;
    if (info) {
      const startedAt = Date.now();
      const reqBytes = bodyBytes(body);
      this.addEventListener('loadend', () => {
        const { host, path } = splitUrl(info.url);
        const wire = Number(this.getResponseHeader?.('content-length') ?? NaN);
        log({
          kind: 'net',
          via: 'xhr',
          at: startedAt - netOrigin,
          method: info.method,
          host,
          path,
          status: this.status,
          reqBytes,
          resBytes: responseBytes(this),
          wireBytes: Number.isFinite(wire) ? wire : null,
          encoding: this.getResponseHeader?.('content-encoding') ?? null,
          ms: Date.now() - startedAt,
        });
      });
    }
    return originalSend.call(this, body as XMLHttpRequestBodyInit);
  };
}
