// Native module pulled in at load by userAssets — stub so the file imports.
jest.mock('expo-file-system/next', () => ({
  File: class {},
  Directory: class {},
  Paths: { document: '/doc' },
}));

// Controllable raw-SQL handler standing in for the real SQLite connection.
let queryHandler: (sql: string) => { v: string | null }[] = () => [];
jest.mock('~/lib/db/client', () => ({
  getSQLite: () => ({ getAllSync: (sql: string) => queryHandler(sql) }),
}));

// In-memory AsyncStorage so the one-time backfill flag can be exercised.
const memStore: Record<string, string> = {};
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => memStore[key] ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      memStore[key] = value;
    }),
  },
}));

import { collectReferencedAssetPaths, runUserAssetGcBackfillOnce } from '~/services/userAssetGc';
import { assetRelativePathFromRef } from '~/services/userAssets';

describe('assetRelativePathFromRef', () => {
  it('returns bare relative paths unchanged', () => {
    expect(assetRelativePathFromRef('receipts/a.jpg')).toBe('receipts/a.jpg');
    expect(assetRelativePathFromRef('album-covers/b.jpg')).toBe('album-covers/b.jpg');
    expect(assetRelativePathFromRef('avatars/c.jpg')).toBe('avatars/c.jpg');
    expect(assetRelativePathFromRef('payment-qr/d.jpg')).toBe('payment-qr/d.jpg');
  });

  it('strips the custom: prefix from logo/icon ids', () => {
    expect(assetRelativePathFromRef('custom:account-logos/x.png')).toBe('account-logos/x.png');
    expect(assetRelativePathFromRef('custom:item-icons/y.png')).toBe('item-icons/y.png');
  });

  it('returns null for empty or absent values', () => {
    expect(assetRelativePathFromRef(null)).toBeNull();
    expect(assetRelativePathFromRef(undefined)).toBeNull();
    expect(assetRelativePathFromRef('')).toBeNull();
  });

  it('rejects traversal and absolute paths', () => {
    expect(assetRelativePathFromRef('../secret.png')).toBeNull();
    expect(assetRelativePathFromRef('custom:../secret.png')).toBeNull();
    expect(assetRelativePathFromRef('receipts/../../etc/passwd')).toBeNull();
    expect(assetRelativePathFromRef('/etc/passwd')).toBeNull();
  });

  it('passes built-in (non-custom) ids through — no real file matches them', () => {
    // A built-in bank logo id like "dbs" is harmless: it just never matches a
    // file on disk, so it can never cause a live file to be swept.
    expect(assetRelativePathFromRef('dbs')).toBe('dbs');
  });
});

describe('collectReferencedAssetPaths', () => {
  afterEach(() => {
    queryHandler = () => [];
  });

  it('gathers and normalizes references from every asset-bearing column', () => {
    // Discriminate on the COLUMN, not the table: `accounts` is now queried
    // three times (logo_id, goal_emoji and goal_cover_uri), so a `FROM accounts`
    // branch would answer all of them and let two go unasserted.
    queryHandler = (sql) => {
      if (sql.includes('profile_avatar_uri')) return [{ v: 'avatars/me.jpg' }];
      if (sql.includes('payment_qr_uri')) return [{ v: 'payment-qr/pay.jpg' }];
      if (sql.includes('receipt_uri')) return [{ v: 'receipts/live.jpg' }];
      if (sql.includes('receipt_image_uri')) return [{ v: 'receipts/split.jpg' }];
      if (sql.includes('cover_photo_uri')) return [{ v: 'album-covers/trip.jpg' }];
      if (sql.includes('logo_id')) return [{ v: 'custom:account-logos/bank.png' }, { v: 'dbs' }];
      if (sql.includes('goal_emoji')) return [{ v: 'custom:category-icons/goal.png' }];
      if (sql.includes('goal_cover_uri')) return [{ v: 'goal-covers/japan.jpg' }];
      // A bundled template id names no file, like a built-in logo id.
      if (sql.includes('card_design'))
        return [{ v: 'custom:card-designs/mine.text-light.jpg' }, { v: 'marble/black' }];
      // The icon columns are a mixed namespace: only the `custom:` value names
      // a file, but a bundled id and an `emoji:` glyph must survive the pass
      // without throwing or matching anything real.
      // An album's own icon (migration 095), picked like a category's.
      if (sql.includes('icon AS v FROM albums'))
        return [{ v: 'custom:category-icons/album.png' }, { v: 'emoji:🏝️' }];
      if (sql.includes('FROM categories'))
        return [{ v: 'custom:category-icons/cat.png' }, { v: 'meal' }, { v: 'emoji:🎌' }];
      if (sql.includes('FROM ledgers')) return [{ v: 'custom:category-icons/ledger.png' }];
      if (sql.includes('FROM budget_templates')) return [{ v: 'custom:category-icons/tpl.png' }];
      if (sql.includes('template_emoji')) return [{ v: 'custom:category-icons/tpl.png' }];
      if (sql.includes('icon_id')) return [{ v: 'custom:item-icons/thing.png' }];
      return [];
    };

    expect(collectReferencedAssetPaths()).toEqual(
      new Set([
        'avatars/me.jpg',
        'payment-qr/pay.jpg',
        'receipts/live.jpg',
        'receipts/split.jpg',
        'album-covers/trip.jpg',
        'goal-covers/japan.jpg',
        'card-designs/mine.text-light.jpg',
        'marble/black',
        'account-logos/bank.png',
        'dbs',
        'category-icons/goal.png',
        'category-icons/cat.png',
        'category-icons/album.png',
        'category-icons/ledger.png',
        'emoji:🏝️',
        // A template and the months frozen from it share one file; the set
        // dedupes, and the sweep stays reference-counted rather than unlinking.
        'category-icons/tpl.png',
        'meal',
        'emoji:🎌',
        'item-icons/thing.png',
      ]),
    );
  });

  it("keeps a savings goal's cover photo out of the sweep", () => {
    // Regression guard: accounts.goal_cover_uri is a bare relative path, not a
    // `custom:` id, so it is easy to leave off the allow-list — and the cost of
    // that is every goal cover being deleted on the next GC.
    queryHandler = (sql) => (sql.includes('goal_cover_uri') ? [{ v: 'goal-covers/live.jpg' }] : []);
    expect(collectReferencedAssetPaths().has('goal-covers/live.jpg')).toBe(true);
  });

  it("keeps an account's uploaded card design out of the sweep", () => {
    queryHandler = (sql) =>
      sql.includes('card_design') ? [{ v: 'custom:card-designs/live.text-dark.jpg' }] : [];
    expect(collectReferencedAssetPaths().has('card-designs/live.text-dark.jpg')).toBe(true);
  });

  it('keeps an uploaded category icon out of the sweep', () => {
    // Regression guard: if categories.icon were ever dropped from the
    // allow-list, every custom category icon would be deleted on the next GC.
    queryHandler = (sql) =>
      sql.includes('FROM categories') ? [{ v: 'custom:category-icons/live.png' }] : [];
    expect(collectReferencedAssetPaths().has('category-icons/live.png')).toBe(true);
  });

  it('only queries live (non-soft-deleted) rows so orphans behind deleted rows are swept', () => {
    const seen: string[] = [];
    queryHandler = (sql) => {
      seen.push(sql);
      return [];
    };
    collectReferencedAssetPaths();
    // Every row-bearing table must be scoped to deleted_at IS NULL, otherwise a
    // deleted transaction's receipt would count as referenced and never reclaimed.
    const rowTables = seen.filter((sql) =>
      /FROM (transactions|receipt_splits|albums|accounts|items|categories|budget_templates|monthly_budgets)/.test(
        sql,
      ),
    );
    expect(rowTables.length).toBeGreaterThanOrEqual(9);
    rowTables.forEach((sql) => expect(sql).toContain('deleted_at IS NULL'));
  });

  it('drops null column values without adding them to the set', () => {
    queryHandler = (sql) => (sql.includes('FROM transactions') ? [{ v: null }] : []);
    expect(collectReferencedAssetPaths().size).toBe(0);
  });
});

describe('runUserAssetGcBackfillOnce', () => {
  afterEach(() => {
    queryHandler = () => [];
  });

  it('sweeps once, then no-ops on later launches via the persisted flag', async () => {
    let queries = 0;
    queryHandler = () => {
      queries += 1;
      return [];
    };

    await runUserAssetGcBackfillOnce();
    const afterFirstRun = queries;
    expect(afterFirstRun).toBeGreaterThan(0); // it actually collected references

    await runUserAssetGcBackfillOnce();
    // The done-flag short-circuits before any DB work on subsequent launches.
    expect(queries).toBe(afterFirstRun);
  });
});
