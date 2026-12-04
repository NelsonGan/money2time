#!/usr/bin/env node
/**
 * Tab-switch timing on an iOS simulator, against a release build bundled with
 * EXPO_PUBLIC_PERF_TRACE=1 (see utils/perfTrace.ts): per run, restore the
 * snapshot, cold launch, wait until the hidden tabs have preloaded, then tap
 * each bottom-bar tab in turn and collect the `tab_<name>` frame report the
 * shell logs for each switch (longest freeze and dropped-frame time in the
 * 2.5 s after the tap). A second pass over the same tabs times switching back
 * to a page that is already mounted.
 *
 *   node scripts/perf/measure-tabs-ios.mjs --device <udid> --golden <dir> \
 *     --agent-device <command> [--device-set ~/.simlock/devices/ios] [--runs 5] \
 *     [--tabs accounts:131,insights:200,albums:269,settings:338,calendar:62] [--y 818]
 *
 * The defaults are the default bottom bar on an iPhone 18 Pro (402 x 874 points).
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
  waitFor,
} from './lib.mjs';

const device = option('device');
const golden = option('golden');
const agentDevice = option('agent-device');
const runs = Number(option('runs', '5'));
const out = option('out');
const y = option('y', '818');
const tabs = option('tabs', 'accounts:131,insights:200,albums:269,settings:338,calendar:62')
  .split(',')
  .map((entry) => {
    const [name, x] = entry.split(':');
    return { name, x };
  });

if (!device || !golden || !agentDevice) {
  console.error('usage: measure-tabs-ios.mjs --device <udid> --golden <dir> --agent-device <cmd>');
  process.exit(1);
}

const ui = (...args) => tryRun(agentDevice, args);
const log = await startIosPerfLog(device);

async function report(label) {
  await waitFor(log.events, (events) => events.some((event) => event.label === label), 8000);
  await sleep(400);
  const events = log.events();
  const frames = events.find((event) => event.kind === 'interaction' && event.label === label);
  if (!frames) return null;
  const spans = events.find((event) => event.kind === 'spans' && event.phase === label)?.spans;
  return {
    maxGapMs: frames.maxGapMs,
    jankMs: frames.jankMs,
    firstFrameMs: frames.firstFrameMs,
    spans: spans ?? {},
  };
}

const results = [];
for (let index = 0; index < runs; index += 1) {
  tryRun('xcrun', simctlArgs('terminate', device, APP_BUNDLE));
  restoreIosGolden(device, golden);
  await sleep(1500);
  log.clear();
  run('xcrun', simctlArgs('launch', device, APP_BUNDLE));
  await waitFor(log.events, (events) => events.some((event) => event.kind === 'post_launch'));
  await sleep(2500);
  ui('open', APP_BUNDLE);
  await sleep(500);
  const result = { run: index + 1 };
  for (const pass of ['first', 'again']) {
    for (const tab of tabs) {
      log.clear();
      ui('press', tab.x, y);
      const frames = await report(`tab_${tab.name}`);
      result[`${pass}:${tab.name}`] = frames;
      await sleep(700);
    }
  }
  console.log(
    `run ${index + 1}: ` +
      Object.entries(result)
        .filter(([key]) => key !== 'run')
        .map(([key, value]) => `${key} ${value?.maxGapMs ?? '-'}/${value?.jankMs ?? '-'}`)
        .join('  '),
  );
  results.push(result);
}
log.stop();

const medians = {};
for (const key of Object.keys(results[0] ?? {}).filter((k) => k !== 'run')) {
  medians[`${key}.maxGapMs`] = median(results.map((r) => r[key]?.maxGapMs));
  medians[`${key}.jankMs`] = median(results.map((r) => r[key]?.jankMs));
}
console.table(medians);
if (out) writeFileSync(out, JSON.stringify({ device, results, medians }, null, 2));
