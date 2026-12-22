import type { schema } from './schema.generated';

export type Input = Record<string, unknown>;
export type Value = string | number | null;
export type Row = Record<string, Value>;
export type Table = keyof typeof schema;
export class InputError extends Error {}

export function check(valid: unknown, message = 'Invalid arguments'): asserts valid {
  if (!valid) throw new InputError(message);
}

/** Runs a check of one record of a batch, naming the record in what it says is wrong. */
export function naming<T>(record: string, run: () => T): T {
  try {
    return run();
  } catch (error) {
    if (error instanceof InputError) throw new InputError(`${record}: ${error.message}`);
    throw error;
  }
}

export function object(value: unknown): value is Input {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
export interface Change {
  table: Table;
  id: string;
  op: string;
  rev: string | null;
  before: Row | null;
  after: Row | null;
}
export const recordOf = ({ table, id }: Pick<Change, 'table' | 'id'>) => `${table} ${id}`;
export interface Plan {
  changes: Change[];
  dependencies: { table: Table; id: string; rev: string }[];
  /**
   * Receipt uploads this proposal names, and when it locked them: the ones
   * still locked at `at` are released if it saves nothing.
   */
  locked?: { paths: string[]; at: number };
}
