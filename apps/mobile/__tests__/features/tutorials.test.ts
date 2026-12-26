import fs from 'node:fs';
import path from 'node:path';

import { TUTORIAL_IMAGE_SOURCES } from '~/features/tutorials/content/images.generated';
import {
  getTutorial,
  groupByCategory,
  searchTutorials,
  TUTORIAL_CATEGORY_IDS,
  TUTORIALS,
} from '~/features/tutorials/content/tutorials';

const ASSET_DIR = path.join(__dirname, '../../assets/tutorials');
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

describe('tutorial catalog', () => {
  it('has unique slug ids', () => {
    const ids = TUTORIALS.map((tutorial) => tutorial.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(SLUG);
  });

  it('only uses known categories, and every category has content', () => {
    const used = new Set(TUTORIALS.map((tutorial) => tutorial.category));
    for (const category of used) expect(TUTORIAL_CATEGORY_IDS).toContain(category);
    for (const category of TUTORIAL_CATEGORY_IDS) expect(used.has(category)).toBe(true);
  });

  it('has copy on every step', () => {
    for (const tutorial of TUTORIALS) {
      expect(tutorial.steps.length).toBeGreaterThan(0);
      expect(tutorial.title.length).toBeGreaterThan(0);
      expect(tutorial.summary.length).toBeGreaterThan(0);
      for (const step of tutorial.steps) {
        expect(step.title.length).toBeGreaterThan(0);
        expect(step.body.length).toBeGreaterThan(0);
      }
    }
  });

  // The copywriting rule in CLAUDE.md, enforced here because tutorial copy does
  // not live in the locale files and so is not covered by the parity test.
  it('uses no em or en dashes', () => {
    for (const tutorial of TUTORIALS) {
      const prose = [
        tutorial.title,
        tutorial.summary,
        ...tutorial.steps.flatMap((step) => [step.title, step.body]),
      ].join(' ');
      expect(prose).not.toMatch(/[—–]/);
    }
  });

  // Metro resolves the registry's requires at build time, so a name that has no
  // file would be a bundle-time crash rather than a missing picture.
  it('points every step at an image that exists', () => {
    for (const tutorial of TUTORIALS) {
      for (const step of tutorial.steps) {
        if (step.image === null) continue;
        expect(fs.existsSync(path.join(ASSET_DIR, `${step.image}.webp`))).toBe(true);
      }
    }
  });

  // The screen reads the image through this registry, so a name that is on disk
  // but missing from it renders an empty frame with nothing else going wrong.
  // That is the failure the generator exists to prevent, so check it ran.
  it('has a registry entry for every step image', () => {
    for (const tutorial of TUTORIALS) {
      for (const step of tutorial.steps) {
        if (step.image === null) continue;
        expect(TUTORIAL_IMAGE_SOURCES[step.image]).toBeDefined();
      }
    }
  });

  it.each([
    ['claude', 'https://claude.ai/plugins/yours'],
    ['gemini', 'https://gemini.google.com/customize/connectors'],
    ['chatgpt', 'https://chatgpt.com/plugins'],
  ])('links the %s MCP guide to the setup website and shows every step', (name, website) => {
    const guide = getTutorial('connect-' + name);
    expect(guide?.assistant?.toLowerCase()).toBe(name);
    expect(guide?.steps[0].website).toBe(website);
    expect(guide?.steps[0].body).toContain('Cloud Sync');
    expect(guide?.steps.at(-1)?.body).toContain('Select Read only');
    expect(guide?.steps.some((step) => step.body.includes('https://mcp.money2time.com/mcp'))).toBe(
      true,
    );
    for (const step of guide?.steps ?? []) {
      expect(step.screenshot?.url).toMatch(
        /^https:\/\/media\.money2time\.com\/guides\/mcp\/.+\.webp$/,
      );
      expect(step.screenshot?.height).toBeGreaterThan(0);
      expect(step.screenshot?.width).toBeGreaterThan(0);
    }
  });

  it('uses every bundled image', () => {
    const referenced = new Set(
      TUTORIALS.flatMap((tutorial) => tutorial.steps.map((step) => step.image)).filter(Boolean),
    );
    const onDisk = fs
      .readdirSync(ASSET_DIR)
      .filter((file) => file.endsWith('.webp'))
      .map((file) => file.replace(/\.webp$/, ''));
    // An orphan is dead weight in the binary, which the tutorial art is big
    // enough for to matter.
    expect(onDisk.filter((name) => !referenced.has(name))).toEqual([]);
  });
});

describe('searchTutorials', () => {
  it('returns everything for an empty query', () => {
    expect(searchTutorials('')).toHaveLength(TUTORIALS.length);
    expect(searchTutorials('   ')).toHaveLength(TUTORIALS.length);
  });

  it('never names Google Play in a tutorial listed on iOS', () => {
    const copy = (os: string) =>
      searchTutorials('', os).map(({ title, summary, steps }) =>
        JSON.stringify([title, summary, steps.map((step) => [step.title, step.body])]),
      );
    expect(copy('ios').filter((text) => /google play|play store/i.test(text))).toEqual([]);
    expect(searchTutorials('google play', 'android').map((t) => t.id)).toContain(
      'restore-pro-on-android',
    );
  });

  it('matches the title', () => {
    expect(searchTutorials('budget').map((t) => t.id)).toContain('budgets');
  });

  it('matches a keyword that the visible copy does not contain', () => {
    expect(searchTutorials('vacation').map((t) => t.id)).toContain('albums');
  });

  it('matches copy buried in a step', () => {
    expect(searchTutorials('back tap').map((t) => t.id)).toContain('automations');
  });

  it('requires every term to match', () => {
    expect(searchTutorials('budget zzzz')).toHaveLength(0);
  });

  it('ranks a title hit above a step-body hit', () => {
    const results = searchTutorials('receipt');
    expect(results.length).toBeGreaterThan(1);
    expect(results[0]?.title.toLowerCase()).toContain('receipt');
  });

  // The screen renders a search as one flat list for exactly this reason: the
  // budget tutorial has to come first, and grouping by category would push it
  // under whichever category happens to sort earlier.
  it('puts the tutorial a query names first, across categories', () => {
    expect(searchTutorials('budget')[0]?.id).toBe('budgets');
    expect(searchTutorials('goal')[0]?.id).toBe('goals');
    expect(searchTutorials('album')[0]?.id).toBe('albums');
  });

  it('is case insensitive', () => {
    expect(searchTutorials('BUDGET').map((t) => t.id)).toContain('budgets');
  });
});

describe('groupByCategory', () => {
  it('drops empty sections and keeps catalog order', () => {
    const sections = groupByCategory(searchTutorials('budget'));
    expect(sections.every((section) => section.tutorials.length > 0)).toBe(true);
    const order = groupByCategory(TUTORIALS).map((section) => section.category);
    expect(order).toEqual(TUTORIAL_CATEGORY_IDS);
  });
});

describe('getTutorial', () => {
  it('resolves a known id and nothing else', () => {
    expect(getTutorial('budgets')?.id).toBe('budgets');
    expect(getTutorial('nope')).toBeUndefined();
    expect(getTutorial(undefined)).toBeUndefined();
    expect(getTutorial(null)).toBeUndefined();
  });
});
