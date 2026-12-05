import type { SQLiteDatabase } from 'expo-sqlite';

import { applyMigrations, assertMigrationOrder, type MigrationRunResult } from './runner';
import type { DbMigration } from './types';

export type { MigrationRunResult } from './runner';

const MIGRATION_FILE_PATTERN = /^\.\/(\d{3})_[a-z0-9_-]+\.(ts|js)$/i;

interface RequireContext {
  keys(): string[];
  <T = unknown>(id: string): T;
}

interface RequireWithContext extends NodeRequire {
  context(
    path: string,
    recursive?: boolean,
    filter?: RegExp,
    mode?: 'sync' | 'eager' | 'weak' | 'lazy' | 'lazy-once',
  ): RequireContext;
}

function versionFromFilePath(path: string) {
  const match = path.match(MIGRATION_FILE_PATTERN);
  if (!match?.[1]) {
    throw new Error(`Invalid migration file name: ${path}`);
  }
  return Number(match[1]);
}

/**
 * Every migration, by its file name, whose module is only evaluated when the
 * migration runs. A launch on an up-to-date database runs none of them, and
 * evaluating all of them (a hundred modules) was a visible share of every
 * launch. `__tests__/db/migrationFiles.test.ts` checks that each file declares
 * the version and name its file name gives.
 */
function loadMigrations(): readonly DbMigration[] {
  const context = (require as RequireWithContext).context(
    '.',
    false,
    /^\.\/(\d{3})_[a-z0-9_-]+\.(ts|js)$/i,
  );

  return context
    .keys()
    .map((path: string): DbMigration => {
      const expectedVersion = versionFromFilePath(path);
      const name = path.replace(/^\.\//, '').replace(/\.(ts|js)$/i, '');
      return {
        version: expectedVersion,
        name,
        up(db) {
          const migration = context<{ default?: DbMigration }>(path).default;
          if (!migration) {
            throw new Error(`Migration "${path}" must export a default DbMigration`);
          }
          if (migration.version !== expectedVersion) {
            throw new Error(
              `Migration "${path}" has version ${migration.version}, expected ${expectedVersion}.`,
            );
          }
          migration.up(db);
        },
      };
    })
    .sort((a: DbMigration, b: DbMigration) => a.version - b.version);
}

const MIGRATIONS = loadMigrations();

assertMigrationOrder(MIGRATIONS);

export function runMigrations(db: SQLiteDatabase): MigrationRunResult {
  return applyMigrations(db, MIGRATIONS);
}
