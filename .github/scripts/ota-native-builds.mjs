// Deletes the registered store builds no OTA deploy will patch from again
// (README: OTA storage and retention). Run from apps/mobile with pnpm exec
// node, so `hot-updater` is on the PATH. Only main applies; anything else
// prints what it would delete.
//
//   ota-native-builds.mjs [--platform ios|android] [--apply]
//
// `register` imports every submitted .ipa and .aab into R2 as a patch base,
// 150 to 270 MB each. Hot Updater 1.2.5 patches a deploy from one build per
// scope (channel, platform and fingerprint): the one marked with
// `native-build mark`, or else the newest. So per scope this keeps
//   - the marked build and the newest, which deploys patch from;
//   - the build most production installs came from in the last 14 days
//     (Insights), which is the one the store sells and can still be marked;
//   - every build registered in the last day, which may still be in review;
// and deletes the rest with `native-build delete`. It never touches sandbox
// builds. RiceCal's copy differs only in its IDs.
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const ACCOUNT_ID = '1807480618facf8aedfbbe714a0707b7';
const DATABASE_ID = 'c3611d82-06dc-4cfb-a8ca-4b25fca940e3';
const DAY = 86_400_000;
export const INSTALL_DAYS = 14;
export const RECENT_DAYS = 1;

const flag = (v) => {
  if (![0, 1, true, false].includes(v)) throw new Error('Unexpected native build metadata');
  return Boolean(v);
};

export function superseded(rows, now) {
  const scopes = new Map();
  const seen = new Set();
  for (const r of rows) {
    if (
      !/^[a-f0-9]{8}-[a-f0-9]{4}-7[a-f0-9]{3}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(r.id) ||
      seen.has(r.id)
    ) {
      throw new Error('Invalid or repeated native build ID');
    }
    seen.add(r.id);
    if (
      typeof r.scope_key !== 'string' ||
      !r.scope_key ||
      !['ios', 'android'].includes(r.platform) ||
      !Number.isSafeInteger(r.created_at_ms) ||
      r.created_at_ms <= 0 ||
      !Number.isSafeInteger(r.installs) ||
      r.installs < 0
    ) {
      throw new Error('Unexpected native build metadata');
    }
    const marked = flag(r.is_store_build);
    if (flag(r.is_sandbox)) continue;
    const scope = scopes.get(r.scope_key) ?? [];
    scope.push({ ...r, marked });
    scopes.set(r.scope_key, scope);
  }
  const retire = [];
  for (const builds of scopes.values()) {
    // Hot Updater's newest is the highest ID; IDs are UUIDv7, so registration order.
    builds.sort((a, b) => b.id.localeCompare(a.id));
    let installed = null;
    for (const b of builds) if (b.installs > (installed?.installs ?? 0)) installed = b;
    for (const b of builds.slice(1)) {
      if (b === installed || b.marked || b.created_at_ms > now - RECENT_DAYS * DAY) continue;
      retire.push(b);
    }
  }
  return retire;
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

// Hot Updater's own tables. Insights counts installs by the bundle their
// binary shipped with, which is a native build's min_bundle_id.
export function listSql(since) {
  if (!Number.isSafeInteger(since)) throw new Error('Invalid Insights window');
  return `SELECT n.id, n.scope_key, n.platform, n.byte_size, n.created_at_ms, n.is_sandbox,
    (n.is_store_build = 1 OR n.store_build_scope_key IS NOT NULL) AS is_store_build,
    COALESCE((SELECT SUM(d.latest_installations) FROM insights_builtin_distribution d
      JOIN channels c ON c.name = d.channel
      WHERE c.id = n.channel_id AND d.platform = n.platform
        AND d.builtin_bundle_id = n.min_bundle_id AND d.bucket_start_ms >= ${since}), 0) AS installs
    FROM native_builds n`;
}

function hu(...args) {
  return JSON.parse(
    execFileSync('hot-updater', ['native-build', ...args, '--yes', '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    }),
  );
}

export function deleteBuild(b, run = hu) {
  const result = run('delete', b.id);
  if (result?.id !== b.id || result.deleted !== true || result.artifactDeleted !== true) {
    throw new Error('Could not verify native build deletion');
  }
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const at = args.indexOf('--platform');
  const platform = at === -1 ? null : args[at + 1];
  if (platform !== null && !['ios', 'android'].includes(platform)) {
    throw new Error('--platform takes ios or android');
  }
  if (apply && process.env.GITHUB_REF !== 'refs/heads/main') {
    throw new Error('Only main can delete native builds');
  }
  const now = Date.now();
  const rows = await query(listSql(now - INSTALL_DAYS * DAY));
  const plan = superseded(rows, now).filter((b) => platform === null || b.platform === platform);
  let bytes = 0;
  for (const b of plan) {
    const size = Number.isSafeInteger(b.byte_size) ? b.byte_size : 0;
    console.log(
      apply ? 'Deleting' : 'Would delete',
      b.platform,
      b.id,
      `${Math.round(size / 1e6)} MB`,
    );
    if (apply) deleteBuild(b);
    bytes += size;
  }
  const summary = `${rows.length} native builds checked, ${plan.length} ${apply ? 'deleted' : 'superseded'} (${(bytes / 1e9).toFixed(2)} GB).`;
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
  }
}
