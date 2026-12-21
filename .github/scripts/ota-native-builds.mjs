// Marks the store build OTAs patch from, and deletes the registered store
// builds no OTA deploy will patch from again (README: OTA storage and
// retention). Run from apps/mobile with pnpm exec node, so `hot-updater` is
// on the PATH. Only main applies; anything else prints what it would do.
//
//   ota-native-builds.mjs [--platform ios|android] [--mark-only] [--apply]
//
// `register` imports every submitted .ipa and .aab into R2 as a patch base,
// 150 to 270 MB each. Hot Updater 1.2.5 patches a deploy from one build per
// scope (channel, platform and fingerprint): the one marked with
// `native-build mark`, or else the newest. Nothing says which build the store
// sells, so this marks the one most production installs ran in the last 14
// days, by each install's latest report, once at least 10 did: testers and
// Play's test devices stay below that. Then per scope it keeps
//   - the marked build and the newest, which deploys patch from;
//   - the build most production installs ran in the last 14 days;
//   - every build a patch to a scope's current release starts from, since
//     deleting a build also deletes the patches made from it;
//   - every build registered in the last day, which may still be in review;
// plus each platform's highest app version, and deletes the rest with
// `native-build delete`. A patch to an older release is never offered again.
// It never touches sandbox builds. RiceCal's copy differs only in its IDs.
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const ACCOUNT_ID = '1807480618facf8aedfbbe714a0707b7';
const DATABASE_ID = 'c3611d82-06dc-4cfb-a8ca-4b25fca940e3';
const DAY = 86_400_000;
export const INSTALL_DAYS = 14;
export const RECENT_DAYS = 1;
export const MARK_MIN_INSTALLS = 10;
const UUID7 = /^[a-f0-9]{8}-[a-f0-9]{4}-7[a-f0-9]{3}-[a-f0-9]{4}-[a-f0-9]{12}$/;

const flag = (v) => {
  if (![0, 1, true, false].includes(v)) throw new Error('Unexpected native build metadata');
  return Boolean(v);
};

// 1.11.0 above 1.9.9; null (unknown) below everything.
const version = (v) => (v === null ? [-1] : v.split('.').map(Number));
const newerVersion = (a, b) => {
  const [x, y] = [version(a), version(b)];
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  }
  return false;
};

function scopesOf(rows) {
  const scopes = new Map();
  const seen = new Set();
  for (const r of rows) {
    if (!UUID7.test(r.id) || seen.has(r.id)) throw new Error('Invalid or repeated native build ID');
    seen.add(r.id);
    if (
      typeof r.scope_key !== 'string' ||
      !r.scope_key ||
      typeof r.channel_id !== 'string' ||
      !r.channel_id ||
      !['ios', 'android'].includes(r.platform) ||
      !(r.native_app_version === null || /^\d+(\.\d+)*$/.test(r.native_app_version)) ||
      typeof r.artifact_storage_uri !== 'string' ||
      !Number.isSafeInteger(r.created_at_ms) ||
      r.created_at_ms <= 0 ||
      !Number.isSafeInteger(r.installs) ||
      r.installs < 0
    ) {
      throw new Error('Unexpected native build metadata');
    }
    const marked = flag(r.is_store_build);
    const serving = flag(r.serving);
    if (flag(r.is_sandbox)) continue;
    const scope = scopes.get(r.scope_key) ?? [];
    scope.push({ ...r, marked, serving });
    scopes.set(r.scope_key, scope);
  }
  // Hot Updater's newest is the highest ID; IDs are UUIDv7, so registration order.
  for (const builds of scopes.values()) builds.sort((a, b) => b.id.localeCompare(a.id));
  return scopes;
}

// Each scope's most installed build (the newer one on a tie), unless too few
// installs ran it or it is marked already.
export function toMark(rows) {
  const mark = [];
  for (const builds of scopesOf(rows).values()) {
    let installed = null;
    for (const b of builds) if (b.installs > (installed?.installs ?? 0)) installed = b;
    if (installed && installed.installs >= MARK_MIN_INSTALLS && !installed.marked)
      mark.push(installed);
  }
  return mark;
}

export function superseded(rows, now) {
  const scopes = scopesOf(rows);
  const keep = new Set();
  const highest = new Map();
  for (const builds of scopes.values()) {
    keep.add(builds[0]);
    let installed = null;
    for (const b of builds) {
      if (b.installs > (installed?.installs ?? 0)) installed = b;
      if (b.marked || b.serving || b.created_at_ms > now - RECENT_DAYS * DAY) keep.add(b);
      const key = `${b.platform} ${b.channel_id}`;
      if (
        !highest.has(key) ||
        newerVersion(b.native_app_version, highest.get(key).native_app_version)
      )
        highest.set(key, b);
    }
    if (installed) keep.add(installed);
  }
  for (const b of highest.values()) keep.add(b);
  return [...scopes.values()].flat().filter((b) => !keep.has(b));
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

// Hot Updater's own tables. Every update report carries the bundle its binary
// shipped with (metadata.min_bundle_id, a native build's min_bundle_id), and
// bundle_event_heads keeps each install's latest report. A scope's current
// release is its newest enabled one.
export function listSql(since) {
  if (!Number.isSafeInteger(since)) throw new Error('Invalid install window');
  return `SELECT n.id, n.scope_key, n.channel_id, n.platform, n.native_app_version,
    n.artifact_storage_uri, n.byte_size, n.created_at_ms, n.is_sandbox,
    (n.is_store_build = 1 OR n.store_build_scope_key IS NOT NULL) AS is_store_build,
    (SELECT COUNT(*) FROM bundle_event_heads h JOIN channels c ON c.name = h.channel
      WHERE c.id = n.channel_id AND h.platform = n.platform AND h.received_at_ms >= ${since}
        AND json_extract(h.metadata, '$.min_bundle_id') = n.min_bundle_id) AS installs,
    EXISTS (SELECT 1 FROM bundle_patches p JOIN releases r ON r.bundle_id = p.bundle_id
      WHERE p.base_bundle_id = n.min_bundle_id AND r.enabled = 1
        AND r.id = (SELECT MAX(s.id) FROM releases s WHERE s.scope_key = r.scope_key AND s.enabled = 1)
    ) AS serving
    FROM native_builds n`;
}

// Read again right before deleting: someone may have marked it meanwhile.
export function recheckSql(id) {
  if (!UUID7.test(id)) throw new Error('Invalid native build ID');
  return `SELECT (is_store_build = 1 OR store_build_scope_key IS NOT NULL) AS marked
    FROM native_builds WHERE id = '${id}'`;
}

function hu(...args) {
  try {
    return JSON.parse(
      execFileSync('hot-updater', ['native-build', ...args, '--json'], {
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'pipe'],
      }),
    );
  } catch (error) {
    // The CLI exits 1 when it deleted the build but not its binary, after printing the result.
    try {
      return JSON.parse(String(error.stdout));
    } catch {
      throw error;
    }
  }
}

// The CLI deletes the build's row first, so a binary it could not delete is in
// no list any more: name it for whoever deletes it by hand.
export function deleteBuild(b, run = hu) {
  const result = run('delete', b.id, '--yes');
  if (result?.id === b.id && result.deleted === true && result.artifactDeleted !== true) {
    throw new Error(
      `Deleted native build ${b.id}, but not its binary ${b.artifact_storage_uri}. Delete that object from R2 by hand.`,
    );
  }
  if (result?.id !== b.id || result.deleted !== true) {
    throw new Error(`Could not verify that native build ${b.id} was deleted`);
  }
}

// Marking moves the mark off the scope's previous store build.
export function markBuild(b, run = hu) {
  const result = run('mark', b.id);
  if (result?.nativeBuild?.id !== b.id || result.nativeBuild.is_store_build !== true) {
    throw new Error(`Could not verify that native build ${b.id} was marked`);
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
  let rows = await query(listSql(now - INSTALL_DAYS * DAY));
  const marks = toMark(rows).filter(ofPlatform);
  for (const b of marks) {
    console.log(apply ? 'Marking' : 'Would mark', b.platform, b.id, `(${b.installs} installs)`);
    if (apply) markBuild(b);
    rows = rows.map((r) =>
      r.scope_key === b.scope_key ? { ...r, is_store_build: r.id === b.id ? 1 : 0 } : r,
    );
  }
  const marked = `${marks.length} store build${marks.length === 1 ? '' : 's'} ${apply ? 'marked' : 'to mark'}`;
  if (markOnly) {
    console.log(`${marked}.`);
    if (process.env.GITHUB_STEP_SUMMARY)
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${marked}.\n`);
    process.exit(0);
  }
  const plan = superseded(rows, now).filter(ofPlatform);
  let count = 0;
  let bytes = 0;
  for (const b of plan) {
    const size = Number.isSafeInteger(b.byte_size) ? b.byte_size : 0;
    if (apply) {
      const [current] = await query(recheckSql(b.id));
      if (!current || flag(current.marked)) {
        console.log('Skipping', b.platform, b.id, current ? '(marked since)' : '(gone)');
        continue;
      }
    }
    console.log(
      apply ? 'Deleting' : 'Would delete',
      b.platform,
      b.id,
      `${Math.round(size / 1e6)} MB`,
    );
    if (apply) deleteBuild(b);
    count += 1;
    bytes += size;
  }
  const summary = `${rows.length} native builds checked, ${marked}, ${count} ${apply ? 'deleted' : 'superseded'} (${(bytes / 1e9).toFixed(2)} GB).`;
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
  }
}
