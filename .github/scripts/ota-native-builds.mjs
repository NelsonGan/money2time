// Keeps OTA patches fitting the phones that have them, and the OTA bucket
// small (README: OTA storage and retention). Run from apps/mobile with pnpm
// exec node, so `hot-updater` is on the PATH. Only main applies; anything else
// prints what it would do.
//
//   ota-native-builds.mjs [--platform ios|android] [--mark-only] [--apply]
//
// `register` imports every submitted .ipa and .aab with `native-build import`.
// That stores the whole binary under native-builds/ (150 to 270 MB) and,
// separately, the JS bundle the binary shipped with. Hot Updater 1.2.5
// patches a fresh install's first OTA from one build per scope (channel,
// platform and fingerprint): the one marked as the store build, or else the
// newest. It makes that patch from the stored JS bundle and never reads the
// binary again: only `native-build download`, `install` and the build cache
// of `native-build ios|android`, none of which CI uses, read it. So this
//   - marks the build most production installs ran in the last 14 days, by
//     each install's latest update report, once at least 10 did (testers and
//     Play's test devices stay below that): the build the store sells, so
//     patches fit the phones that have it;
//   - unless --mark-only, deletes the binaries, keeping every registered
//     build and its JS bundle, so any build can still be marked and patched
//     from, however long after its upload it is released.
// A sandbox build keeps its binary: that is what `native-build install` installs.
// RiceCal's copy differs only in its IDs.
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const ACCOUNT_ID = '1807480618facf8aedfbbe714a0707b7';
const DATABASE_ID = 'c3611d82-06dc-4cfb-a8ca-4b25fca940e3';
const BUCKET = 'money2time-ota';
const DAY = 86_400_000;
export const INSTALL_DAYS = 14;
export const MARK_MIN_INSTALLS = 10;
const PREFIX = 'native-builds/';
const UUID7 = /^[a-f0-9]{8}-[a-f0-9]{4}-7[a-f0-9]{3}-[a-f0-9]{4}-[a-f0-9]{12}$/;

const flag = (v) => {
  if (![0, 1, true, false].includes(v)) throw new Error('Unexpected native build metadata');
  return Boolean(v);
};

function buildsOf(rows) {
  const seen = new Set();
  return rows.map((r) => {
    if (!UUID7.test(r.id) || seen.has(r.id)) throw new Error('Invalid or repeated native build ID');
    seen.add(r.id);
    if (
      typeof r.scope_key !== 'string' ||
      !r.scope_key ||
      !['ios', 'android'].includes(r.platform) ||
      typeof r.artifact_storage_uri !== 'string' ||
      !r.artifact_storage_uri ||
      !Number.isSafeInteger(r.installs) ||
      r.installs < 0
    ) {
      throw new Error('Unexpected native build metadata');
    }
    return { ...r, marked: flag(r.is_store_build), sandbox: flag(r.is_sandbox) };
  });
}

// Each scope's most installed build (the newer one on a tie), unless too few
// installs ran it or it is marked already.
export function toMark(rows) {
  const best = new Map();
  for (const b of buildsOf(rows)) {
    if (b.sandbox) continue;
    const current = best.get(b.scope_key);
    // IDs are UUIDv7, so a higher ID is a later registration.
    if (
      !current ||
      b.installs > current.installs ||
      (b.installs === current.installs && b.id > current.id)
    )
      best.set(b.scope_key, b);
  }
  return [...best.values()].filter((b) => b.installs >= MARK_MIN_INSTALLS && !b.marked);
}

// Every stored binary except a sandbox build's. One no build points at any more
// (an import that failed after its upload) goes too, once it is a day old.
export function binariesToDelete(objects, rows, now) {
  const builds = new Map(buildsOf(rows).map((b) => [b.artifact_storage_uri, b]));
  const remove = [];
  for (const o of objects) {
    if (
      typeof o.key !== 'string' ||
      !/^native-builds\/(ios|android)\/[^/]+\/[^/]+$/.test(o.key) ||
      typeof o.storageUri !== 'string' ||
      !(o.lastModifiedAt instanceof Date) ||
      !Number.isSafeInteger(o.size)
    ) {
      throw new Error(`Unexpected object in ${PREFIX}: ${JSON.stringify(o.key)}`);
    }
    const build = builds.get(o.storageUri);
    if (build?.sandbox) continue;
    if (!build && o.lastModifiedAt.getTime() > now - DAY) continue;
    remove.push({ ...o, platform: o.key.split('/')[1], build: build?.id ?? null });
  }
  return remove;
}

async function query(sql) {
  const token = process.env.HOT_UPDATER_CLOUDFLARE_API_TOKEN;
  if (!token) throw new Error('HOT_UPDATER_CLOUDFLARE_API_TOKEN is not set');
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/d1/database/${DATABASE_ID}/query`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sql }),
      signal: AbortSignal.timeout(30_000),
    },
  );
  const body = await response.json().catch(() => null);
  const rows = body?.result?.[0]?.results;
  if (!response.ok || body?.success !== true || !Array.isArray(rows)) {
    throw new Error(`D1 query failed: ${JSON.stringify(body?.errors ?? response.status)}`);
  }
  return rows;
}

// Hot Updater's own tables. Every update report carries the JS bundle its
// binary shipped with (metadata.min_bundle_id, a native build's
// min_bundle_id), and bundle_event_heads keeps each install's latest report.
export function listSql(since) {
  if (!Number.isSafeInteger(since)) throw new Error('Invalid install window');
  // Grouped once, so the cost follows the reports, not the reports times the builds.
  return `WITH recent AS (
      SELECT c.id AS channel_id, h.platform,
        json_extract(h.metadata, '$.min_bundle_id') AS min_bundle_id, COUNT(*) AS installs
      FROM bundle_event_heads h JOIN channels c ON c.name = h.channel
      WHERE h.received_at_ms >= ${since}
      GROUP BY 1, 2, 3)
    SELECT n.id, n.scope_key, n.platform, n.artifact_storage_uri, n.is_sandbox,
      (n.is_store_build = 1 OR n.store_build_scope_key IS NOT NULL) AS is_store_build,
      COALESCE(r.installs, 0) AS installs
    FROM native_builds n LEFT JOIN recent r ON r.channel_id = n.channel_id
      AND r.platform = n.platform AND r.min_bundle_id = n.min_bundle_id`;
}

function hu(...args) {
  return JSON.parse(
    execFileSync('hot-updater', ['native-build', ...args, '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    }),
  );
}

// Marking moves the mark off the scope's previous store build.
export function markBuild(b, run = hu) {
  const result = run('mark', b.id);
  if (result?.nativeBuild?.id !== b.id || result.nativeBuild.is_store_build !== true) {
    throw new Error(`Could not verify that native build ${b.id} was marked`);
  }
}

// The R2 adapter hot-updater.config.ts uses.
export function bucket() {
  const accessKeyId = process.env.HOT_UPDATER_CLOUDFLARE_R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.HOT_UPDATER_CLOUDFLARE_R2_SECRET_ACCESS_KEY;
  if (!accessKeyId || !secretAccessKey) throw new Error('The R2 access key is not set');
  const mobile = createRequire(new URL('../../apps/mobile/package.json', import.meta.url));
  const { r2Storage } = mobile('@hot-updater/cloudflare');
  return r2Storage({
    bucketName: BUCKET,
    accountId: ACCOUNT_ID,
    credentials: { accessKeyId, secretAccessKey },
  });
}

export async function deleteBinary(o, storage) {
  await storage.delete({ storageUri: o.storageUri });
  if ((await storage.exists({ storageUri: o.storageUri })).exists) {
    throw new Error(`${o.storageUri} is still in R2 after deleting it`);
  }
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const markOnly = args.includes('--mark-only');
  const at = args.indexOf('--platform');
  const platform = at === -1 ? null : args[at + 1];
  if (platform !== null && !['ios', 'android'].includes(platform)) {
    throw new Error('--platform takes ios or android');
  }
  if (apply && process.env.GITHUB_REF !== 'refs/heads/main') {
    throw new Error('Only main can change native builds');
  }
  const now = Date.now();
  const ofPlatform = (b) => platform === null || b.platform === platform;
  const rows = await query(listSql(now - INSTALL_DAYS * DAY));
  const marks = toMark(rows).filter(ofPlatform);
  for (const b of marks) {
    console.log(apply ? 'Marking' : 'Would mark', b.platform, b.id, `(${b.installs} installs)`);
    if (apply) markBuild(b);
  }
  const lines = [
    `${rows.length} native builds, ${marks.length} store build${marks.length === 1 ? '' : 's'} ${apply ? 'marked' : 'to mark'}`,
  ];
  if (!markOnly) {
    const storage = bucket();
    const objects = await storage.listObjects(PREFIX);
    const plan = binariesToDelete(objects, rows, now).filter(ofPlatform);
    let bytes = 0;
    for (const o of plan) {
      const what = o.build ? `of native build ${o.build}` : '(no build points at it)';
      console.log(
        apply ? 'Deleting' : 'Would delete',
        o.key,
        what,
        `${Math.round(o.size / 1e6)} MB`,
      );
      if (apply) await deleteBinary(o, storage);
      bytes += o.size;
    }
    lines.push(
      `${plan.length} binar${plan.length === 1 ? 'y' : 'ies'} ${apply ? 'deleted' : 'to delete'} (${(bytes / 1e9).toFixed(2)} GB)`,
    );
  }
  const summary = `${lines.join(', ')}.`;
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
  }
}
