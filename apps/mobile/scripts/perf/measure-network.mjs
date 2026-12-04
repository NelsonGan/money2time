#!/usr/bin/env node
/**
 * Network use of a cold launch on an iOS simulator: every request the
 * JavaScript side makes in the first `--window` seconds (the `net` lines a
 * release build bundled with EXPO_PUBLIC_PERF_TRACE=1 logs, see
 * utils/perfTrace.ts), and the bytes the app's process moved over its sockets
 * in that time (macOS `nettop`), which also counts the native SDKs' traffic
 * (Firebase, RevenueCat, StoreKit) that JavaScript never sees.
 *
 *   node scripts/perf/measure-network.mjs --device <udid> --golden <dir> \
 *     [--device-set ~/.simlock/devices/ios] [--runs 5] [--window 30] [--out net.json]
 *
 * The socket counters include TLS and HTTP framing, so they are what a phone
 * pays on a metered connection; the per-request sizes are the bodies only.
 */
import { writeFileSync } from 'node:fs';

import {
  APP_BUNDLE,
  median,
  option,
  restoreIosGolden,
  run,
  simctlArgs,
  sleep,
  startIosPerfLog,
  tryRun,
} from './lib.mjs';

const device = option('device');
const golden = option('golden');
const runs = Number(option('runs', '5'));
const windowSec = Number(option('window', '30'));
const out = option('out');

if (!device) {
  console.error('usage: measure-network.mjs --device <udid> [--golden <dir>] [--runs N]');
  process.exit(1);
}

function appPid() {
  const lines = tryRun('pgrep', ['-fl', `${device}/.*\\.app/Money2Time$`]).trim();
  const first = lines.split('\n').find(Boolean);
  return first ? Number(first.split(' ')[0]) : null;
}

function socketBytes(pid) {
  const text = tryRun('nettop', [
    '-P',
    '-L',
    '1',
    '-x',
    '-J',
    'bytes_in,bytes_out',
    '-p',
    String(pid),
  ]);
  const line = text.split('\n').find((l) => l.includes(`.${pid},`));
  if (!line) return { bytesIn: 0, bytesOut: 0 };
  const [, bytesIn, bytesOut] = line.split(',');
  return { bytesIn: Number(bytesIn), bytesOut: Number(bytesOut) };
}

const log = await startIosPerfLog(device);
const results = [];
for (let index = 0; index < runs; index += 1) {
  tryRun('xcrun', simctlArgs('terminate', device, APP_BUNDLE));
  if (golden) restoreIosGolden(device, golden);
  await sleep(2000);
  log.clear();
  run('xcrun', simctlArgs('launch', device, APP_BUNDLE));
  await sleep(1000);
  const pid = appPid();
  await sleep(windowSec * 1000 - 1000);
  const sockets = pid ? socketBytes(pid) : { bytesIn: null, bytesOut: null };
  const requests = log.events().filter((event) => event.kind === 'net');
  const byHost = {};
  for (const request of requests) {
    const key = `${request.method} ${request.host}${request.path}`;
    const entry = (byHost[key] ??= { count: 0, reqBytes: 0, resBytes: 0, wireBytes: 0, ms: [] });
    entry.count += 1;
    entry.reqBytes += Math.max(0, request.reqBytes);
    entry.resBytes += Math.max(0, request.resBytes);
    entry.wireBytes += request.wireBytes ?? Math.max(0, request.resBytes);
    entry.ms.push(request.ms);
  }
  const result = {
    run: index + 1,
    jsRequests: requests.length,
    jsReqBytes: requests.reduce((sum, r) => sum + Math.max(0, r.reqBytes), 0),
    jsResBytes: requests.reduce((sum, r) => sum + Math.max(0, r.resBytes), 0),
    socketBytesIn: sockets.bytesIn,
    socketBytesOut: sockets.bytesOut,
    byHost,
  };
  console.log(
    `run ${result.run}: ${result.jsRequests} JS requests (${result.jsReqBytes} B up, ${result.jsResBytes} B down), sockets ${result.socketBytesIn} B in / ${result.socketBytesOut} B out`,
  );
  for (const [key, entry] of Object.entries(byHost)) {
    console.log(
      `   ${entry.count}x ${key} up ${entry.reqBytes} down ${entry.resBytes} (${entry.ms.join('/')} ms)`,
    );
  }
  results.push(result);
}
log.stop();
tryRun('xcrun', simctlArgs('terminate', device, APP_BUNDLE));

const keys = ['jsRequests', 'jsReqBytes', 'jsResBytes', 'socketBytesIn', 'socketBytesOut'];
const medians = Object.fromEntries(keys.map((key) => [key, median(results.map((r) => r[key]))]));
console.log(`\nmedian of ${results.length} runs (${windowSec} s after launch):`);
console.table(medians);
if (out) writeFileSync(out, JSON.stringify({ device, windowSec, results, medians }, null, 2));
