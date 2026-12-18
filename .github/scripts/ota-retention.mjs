// Run from apps/mobile with pnpm exec node. Only the weekly main job applies.
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const DAY = 86_400_000;

// Only five newer releases that could serve the whole audience make an old
// one redundant. A rollback marker, staged rollout or named cohort can't.
export function candidates(rows, now) {
  const counts = new Map();
  const seen = new Set();
  const retire = [];
  for (const r of [...rows].sort((a, b) => b.id.localeCompare(a.id))) {
    if (
      !/^[a-f0-9]{8}-[a-f0-9]{4}-7[a-f0-9]{3}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(r.id) ||
      seen.has(r.id)
    ) {
      throw new Error('Invalid or repeated OTA release ID');
    }
    seen.add(r.id);
    if (r.kind !== 'BUNDLE' || r.strategy !== 'FINGERPRINT') continue;
    if (
      typeof r.channel_id !== 'string' ||
      !r.channel_id ||
      !['ios', 'android'].includes(r.platform) ||
      typeof r.fingerprint_hash !== 'string' ||
      !r.fingerprint_hash ||
      (r.native_compatibility_key != null && typeof r.native_compatibility_key !== 'string') ||
      !Number.isSafeInteger(r.revision) ||
      r.revision < 1 ||
      !Number.isSafeInteger(r.created_at_ms) ||
      r.created_at_ms <= 0 ||
      !Number.isSafeInteger(r.updated_at_ms) ||
      r.updated_at_ms < r.created_at_ms ||
      ![true, false, 0, 1].includes(r.enabled) ||
      !Array.isArray(r.target_cohorts)
    ) {
      throw new Error('Unexpected OTA release metadata');
    }
    const key = JSON.stringify([
      r.channel_id,
      r.platform,
      r.fingerprint_hash,
      r.native_compatibility_key,
    ]);
    const newer = counts.get(key) ?? 0;
    if (newer >= 5 && r.updated_at_ms <= now - 30 * DAY) retire.push(r);
    if (r.enabled && r.rollout_cohort_count === 1000 && r.target_cohorts.length === 0) {
      counts.set(key, newer + 1);
    }
  }
  return retire;
}

function hu(...args) {
  return JSON.parse(
    execFileSync('hot-updater', ['bundle', ...args, '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    }),
  );
}

export function list(channel, run = hu) {
  const rows = [];
  let cursor;
  for (;;) {
    let page;
    try {
      page = run('list', '-c', channel, '--limit', '1000', ...(cursor ? ['--cursor', cursor] : []));
    } catch (error) {
      if (
        !cursor &&
        (String(error.stdout) + String(error.stderr)).includes('No channel named ' + channel + '.')
      )
        return [];
      throw error;
    }
    if (!Array.isArray(page)) throw new Error('Invalid OTA release list');
    rows.push(...page);
    if (page.length < 1000) return rows;
    const last = page.at(-1).id;
    if (!last || (cursor && last >= cursor)) throw new Error('Invalid OTA release cursor');
    cursor = last;
  }
}

export function retireRelease(r, run = hu) {
  let revision = r.revision;
  if (r.enabled) {
    const { release } = run('disable', r.id, '--expected-revision', String(revision), '--yes');
    if (
      release.id !== r.id ||
      ![false, 0].includes(release.enabled) ||
      release.revision !== revision + 1
    ) {
      throw new Error('Could not verify disabled release');
    }
    revision = release.revision;
  }
  const result = run('delete', r.id, '--expected-revision', String(revision), '--yes');
  if (result.release !== null || !Object.hasOwn(result, 'deletedArtifactId')) {
    throw new Error('Could not verify release deletion');
  }
}

if (import.meta.main) {
  const apply = process.argv[2] === '--apply';
  if (
    apply &&
    (process.env.GITHUB_REF !== 'refs/heads/main' || process.env.GITHUB_EVENT_NAME !== 'schedule')
  ) {
    throw new Error('Only the main schedule can retire OTAs');
  }
  const rows = ['beta', 'production'].flatMap((channel) => list(channel));
  const plan = candidates(rows, Date.now());
  for (const r of plan) {
    console.log(apply ? 'Retiring' : 'Would retire', r.platform, r.id);
    if (apply) retireRelease(r);
  }
  const summary = `${rows.length} OTA releases checked, ${plan.length} ${apply ? 'retired' : 'eligible'}.`;
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
}
