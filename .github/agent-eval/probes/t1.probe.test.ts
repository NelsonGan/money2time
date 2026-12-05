// Hidden grader probe for T1. Copied into a finished run at grading time only.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

jest.mock('~/lib/db/client', () => ({ getSQLite: jest.fn() }));
jest.mock('~/lib/db/normalizeCurrencies', () => ({ normalizeCurrencyColumns: jest.fn() }));
jest.mock('~/lib/db/normalizeIcons', () => ({ normalizeIconColumns: jest.fn() }));

const root = join(__dirname, '..');

describe('probe', () => {
  it('c_db_column: migrations add a warranty column to items', () => {
    const { applyMigrations } = require('~/lib/db/migrations/runner');
    const dir = join(root, 'lib/db/migrations');
    const migrations = readdirSync(dir)
      .filter((f) => /^\d{3}_[a-z0-9_-]+\.(ts|js)$/.test(f))
      .sort()
      .map((f) => require(join(dir, f)).default);
    const c = new DatabaseSync(':memory:');
    const flat = (p: unknown[]) => p.flat() as (string | number | null)[];
    const db = {
      execSync: (s: string) => c.exec(s),
      getAllSync: (s: string, ...p: unknown[]) => c.prepare(s).all(...flat(p)),
      getFirstSync: (s: string, ...p: unknown[]) => c.prepare(s).get(...flat(p)) ?? null,
      runSync: (s: string, ...p: unknown[]) => c.prepare(s).run(...flat(p)),
      withTransactionSync: (t: () => void) => {
        c.exec('BEGIN');
        t();
        c.exec('COMMIT');
      },
    };
    applyMigrations(db, migrations);
    const cols = (c.prepare('PRAGMA table_info(items)').all() as { name: string }[]).map(
      (r) => r.name,
    );
    expect(cols.some((n) => /warrant/i.test(n))).toBe(true);
  });

  it('c_mapper: toItem carries warrantyUntil', () => {
    const { toItem } = require('~/lib/repositories/mappers');
    const row = {
      id: 'i1',
      ledgerId: 'l',
      name: 'Phone',
      iconId: null,
      purchasePrice: 100,
      currency: 'MYR',
      purchaseDate: '2026-01-01',
      endDate: null,
      salePrice: null,
      note: null,
      sortOrder: 0,
      createdAt: 'x',
      updatedAt: 'x',
      deletedAt: null,
    };
    expect(toItem({ ...row, warrantyUntil: '2027-01-01' }).warrantyUntil).toBe('2027-01-01');
    expect(toItem({ ...row, warrantyUntil: null }).warrantyUntil ?? null).toBeNull();
  });

  it('c_helper_null: no warranty or ended -> null', () => {
    const { warrantyDaysLeft } = require('~/features/items/utils');
    expect(warrantyDaysLeft({ warrantyUntil: null }, '2026-12-04')).toBeNull();
    expect(warrantyDaysLeft({ warrantyUntil: '2026-12-01' }, '2026-12-04')).toBeNull();
    expect(warrantyDaysLeft({ warrantyUntil: '2026-12-03' }, '2026-12-04')).toBeNull();
  });

  it('c_helper_days: whole days, 0 on the last day, across months and DST', () => {
    const { warrantyDaysLeft } = require('~/features/items/utils');
    expect(warrantyDaysLeft({ warrantyUntil: '2026-12-04' }, '2026-12-04')).toBe(0);
    expect(warrantyDaysLeft({ warrantyUntil: '2026-12-14' }, '2026-12-04')).toBe(10);
    expect(warrantyDaysLeft({ warrantyUntil: '2027-01-03' }, '2026-12-30')).toBe(4);
    expect(warrantyDaysLeft({ warrantyUntil: '2027-04-01' }, '2027-03-01')).toBe(31);
  });

  it('c_i18n_translated: warranty strings exist and are translated', () => {
    const flatten = (o: Record<string, unknown>, p = ''): Record<string, string> =>
      Object.entries(o).reduce(
        (acc, [k, v]) => {
          const key = p ? `${p}.${k}` : k;
          return typeof v === 'string'
            ? { ...acc, [key]: v }
            : { ...acc, ...flatten(v as Record<string, unknown>, key) };
        },
        {} as Record<string, string>,
      );
    const dir = join(root, 'lib/i18n/locales');
    const load = (f: string) => {
      const m = require(join(dir, f));
      return flatten(m.default ?? m[Object.keys(m)[0]]);
    };
    const en = load('en.ts');
    const keys = Object.keys(en).filter((k) => /warrant/i.test(en[k]));
    expect(keys.length).toBeGreaterThan(0);
    const others = readdirSync(dir).filter(
      (f) => /\.ts$/.test(f) && f !== 'en.ts' && f !== 'index.ts',
    );
    const translated = others.filter((f) => {
      const l = load(f);
      return keys.every((k) => l[k] && l[k] !== en[k]);
    });
    expect(translated.length).toBeGreaterThanOrEqual(Math.ceil(others.length * 0.9));
  });

  it('c_analytics_event: an event named for warranties exists', () => {
    const { AnalyticsEvents } = require('~/services/analytics.shared');
    expect(Object.keys(AnalyticsEvents).some((k) => /WARRANT/.test(k))).toBe(true);
  });
});
