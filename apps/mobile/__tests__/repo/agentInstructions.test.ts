import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// The rules about agent-facing text that used to be prose in AGENTS.md. The
// ablation in PR "Replace agent prose with checks" found that text an agent is
// not forced to read is mostly not read, so these are checks instead.

const repo = join(__dirname, '../../../..');
const read = (path: string) => readFileSync(join(repo, path), 'utf8');

const git = (...args: string[]) =>
  execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).split('\n').filter(Boolean);

/**
 * Tracked and new files, minus those deleted in the working tree. Not
 * `existsSync`: CI's sparse checkout leaves tracked files out of the tree, and
 * they must still count.
 */
function gitFiles(...patterns: string[]): string[] {
  const deleted = new Set(git('ls-files', '--deleted', '--', ...patterns));
  return git('ls-files', '-co', '--exclude-standard', '--', ...patterns).filter(
    (path) => !deleted.has(path),
  );
}

/**
 * Budgets for always-loaded and on-demand agent text, in bytes. Raise one only
 * with evidence the extra text changes outcomes (see the PR above); otherwise
 * turn the new rule into a test or lint.
 */
const ROOT_BUDGET = 3_000;
const SKILL_BUDGET = 12_000;

describe('agent instructions', () => {
  it('CLAUDE.md only points at AGENTS.md', () => {
    expect(read('CLAUDE.md')).toMatch(/^[\s\S]{0,300}@AGENTS\.md\s*$/);
  });

  it(`AGENTS.md stays under ${ROOT_BUDGET} bytes`, () => {
    expect(Buffer.byteLength(read('AGENTS.md'))).toBeLessThanOrEqual(ROOT_BUDGET);
  });

  it('adds no documentation files outside README.md, AGENTS.md and skills', () => {
    const allowed = [
      /^(README|AGENTS|CLAUDE)\.md$/,
      /^\.claude\/(skills|commands)\//,
      /^\.agents\/(skills|commands)\//,
    ];
    const docs = gitFiles('*.md', '*.mdx').filter(
      (path) => !path.includes('node_modules/') && !allowed.some((pattern) => pattern.test(path)),
    );
    expect(docs).toEqual([]);
  });

  const skillsDir = join(repo, '.claude/skills');
  // CI checks out only what tests read: a missing .claude/ means the workflow's
  // sparse checkout lost it, not that there are no skills.
  if (!existsSync(skillsDir)) throw new Error('.claude/skills is missing: check it out');
  const skills = readdirSync(skillsDir).filter((name) =>
    statSync(join(skillsDir, name)).isDirectory(),
  );

  it.each(skills)('skill %s has a name, a description and fits its budget', (name) => {
    const text = read(`.claude/skills/${name}/SKILL.md`);
    const front = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '';
    expect(/^name: (.+)$/m.exec(front)?.[1]).toBe(name);
    const description = /^description: (.+)$/m.exec(front)?.[1] ?? '';
    expect(description.length).toBeGreaterThan(40);
    expect(description.length).toBeLessThanOrEqual(1024);
    expect(Buffer.byteLength(text)).toBeLessThanOrEqual(SKILL_BUDGET);
  });

  it('.agents/ (what Codex reads) is generated from .claude/', () => {
    // Fails with the command that fixes it.
    execFileSync('node', ['.github/scripts/sync-agent-skills.mjs', '--check'], {
      cwd: repo,
      stdio: 'pipe',
    });
  });
});

it("README.md's links to its own sections resolve", () => {
  const readme = read('README.md');
  const slug = (heading: string) =>
    heading
      .trim()
      .toLowerCase()
      .replace(/[^\w\- ]/g, '')
      .replace(/ /g, '-');
  const anchors = new Set([...readme.matchAll(/^#{1,6} (.+)$/gm)].map((match) => slug(match[1])));
  const broken = [...readme.matchAll(/\]\(#([^)]+)\)/g)]
    .map((match) => match[1])
    .filter((anchor) => !anchors.has(anchor));
  expect(broken).toEqual([]);
});

describe('what never gets committed', () => {
  it('no PR evidence (screenshots, recordings) under .github/pr-assets', () => {
    expect(
      execFileSync('git', ['ls-files', '.github/pr-assets'], { cwd: repo, encoding: 'utf8' }),
    ).toBe('');
  });

  it('no store or service credentials', () => {
    const secrets = execFileSync('git', ['ls-files'], { cwd: repo, encoding: 'utf8' })
      .split('\n')
      .filter((path) =>
        /\.p8$|(^|\/)\.env\.local$|(^|\/)\.env\.hotupdater$|service[-_]?account.*\.json$|\.keystore$|\.jks$/i.test(
          path,
        ),
      );
    expect(secrets).toEqual([]);
  });

  it('no key files but the OTA public keys', () => {
    const publicKeys = [
      'apps/mobile/keys/hot-updater-public-key.pem',
      '.github/keys/store-build-handoff.pem',
    ];
    const keys = gitFiles('*.pem', '*.key');
    expect(keys.filter((path) => !publicKeys.includes(path))).toEqual([]);
    for (const path of keys) {
      const pem = read(path);
      expect(pem).toMatch(/^-----BEGIN PUBLIC KEY-----\n/);
      expect(pem).not.toMatch(/PRIVATE KEY/);
    }
  });
});
