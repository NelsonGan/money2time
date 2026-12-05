#!/usr/bin/env node
// Builds .agents/ (what Codex reads) from .claude/ (the source of truth), so the
// two never drift. `--check` writes nothing and exits 1 when .agents/ is stale;
// apps/mobile/__tests__/repo/agentInstructions.test.ts runs it in CI.
//
//   node .github/scripts/sync-agent-skills.mjs          # rewrite .agents/
//   node .github/scripts/sync-agent-skills.mjs --check  # verify only
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const check = process.argv.includes('--check');

/** Every file .agents/ should hold, as { relative path: contents }. */
function expected() {
  const out = new Map();
  const skillsDir = path.join(root, '.claude/skills');
  for (const file of walk(skillsDir)) {
    const rel = path.relative(skillsDir, file);
    let body = fs.readFileSync(file);
    if (path.basename(file) === 'SKILL.md') body = Buffer.from(quoteDescription(body.toString()));
    out.set(path.join('skills', rel), body);
  }
  const commandsDir = path.join(root, '.claude/commands');
  for (const file of walk(commandsDir)) {
    const name = path.basename(file, '.md');
    const text = fs.readFileSync(file, 'utf8').replaceAll('.claude/skills/', '.agents/skills/');
    out.set(path.join('commands', `${name}.md`), Buffer.from(text));
    const description = COMMAND_DESCRIPTIONS[name];
    if (!description) throw new Error(`Add a Codex description for .claude/commands/${name}.md`);
    const skill = [
      '---',
      `name: source-command-${name}`,
      `description: ${JSON.stringify(description)}`,
      '---',
      '',
      text,
    ].join('\n');
    out.set(path.join('skills', `source-command-${name}`, 'SKILL.md'), Buffer.from(skill));
  }
  return out;
}

// Codex exposes each command as a skill, which needs a description to trigger.
const COMMAND_DESCRIPTIONS = {
  cleanup:
    'Review and fix dead code, bugs, and convention violations in changed files before merging. Use when asked to run cleanup or a pre-merge cleanup pass.',
  'create-pr':
    'Compatibility entry point for the create-pr command. Use when explicitly asked to run source-command-create-pr.',
};

// Codex's YAML parser is stricter than Claude's: quote the description.
function quoteDescription(text) {
  return text.replace(/^(---\n[\s\S]*?^description: )(.*)$/m, (all, head, value) => {
    if (/^["']/.test(value)) return all;
    return head + JSON.stringify(value);
  });
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.name === '.DS_Store') return [];
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const want = expected();
const agentsDir = path.join(root, '.agents');
const have = new Map(
  walk(agentsDir)
    .filter((file) => !path.relative(agentsDir, file).startsWith('memory'))
    .map((file) => [path.relative(agentsDir, file), fs.readFileSync(file)]),
);

const stale = [];
for (const [rel, body] of want) if (!have.get(rel)?.equals(body)) stale.push(rel);
for (const rel of have.keys()) if (!want.has(rel)) stale.push(rel);

if (check) {
  if (stale.length) {
    console.error(
      `.agents/ is out of date with .claude/ (${stale.join(', ')}).\nRun: node .github/scripts/sync-agent-skills.mjs`,
    );
    process.exit(1);
  }
} else {
  for (const rel of have.keys()) if (!want.has(rel)) fs.rmSync(path.join(agentsDir, rel));
  for (const [rel, body] of want) {
    fs.mkdirSync(path.dirname(path.join(agentsDir, rel)), { recursive: true });
    fs.writeFileSync(path.join(agentsDir, rel), body);
  }
  // Drop directories the removals emptied.
  for (const dir of fs.readdirSync(path.join(agentsDir, 'skills'))) {
    const full = path.join(agentsDir, 'skills', dir);
    if (fs.statSync(full).isDirectory() && walk(full).length === 0)
      fs.rmSync(full, { recursive: true });
  }
  console.log(`.agents/ synced (${stale.length} file(s) changed)`);
}
