// Assistant credits against the real D1 schema, on Node's SQLite: the plan's
// monthly allowance, per-user overrides, extra credits (grants) and the
// one-charge-per-question rule.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// require, not import: the app's typecheck does not know Workers types.
const {
  chargeQuestion,
  countStep,
  grantCredits,
  readCredits,
} = require('../../../cloudflare/workers/receipt-scanner/src/assistant/credits');

const SCHEMA = join(__dirname, '../../../cloudflare/d1/receipt-scanner/schema.sql');
const USER = 'm2t_curious';
const NOW = new Date('2026-12-07T08:00:00Z');

// Just enough of D1's prepare/bind/first/run API over a SQLite database.
function d1(db: DatabaseSync) {
  return {
    prepare: (sql: string) => ({
      bind: (...args: (string | number | null)[]) => {
        const statement = () => db.prepare(sql.replace(/\?(\d+)/g, ':p$1'));
        const params = () => Object.fromEntries(args.map((value, i) => [`p${i + 1}`, value]));
        return {
          first: async () => statement().get(params()) ?? null,
          run: async () => ({ meta: { changes: Number(statement().run(params()).changes) } }),
        };
      },
    }),
  };
}

let db: DatabaseSync;
let env: never;

beforeEach(() => {
  db = new DatabaseSync(':memory:');
  db.exec(readFileSync(SCHEMA, 'utf8'));
  env = {
    MONEY2TIME_D1_RECEIPT_SCANNER: d1(db),
    ASSISTANT_FREE_CREDITS: '3',
    ASSISTANT_PRO_CREDITS: '300',
  } as never;
});

afterEach(() => db.close());

async function ask(questionId: string, isPro = false, now = NOW) {
  const { credits, question } = await readCredits(env, USER, isPro, now, questionId);
  if (question.charged) {
    await countStep(env, USER, questionId);
    return credits;
  }
  if (credits.remaining <= 0) return null;
  return chargeQuestion(env, USER, questionId, credits, now);
}

function override(plan: 'free' | 'pro' | 'any', limit: number, expiresAt: number | null = null) {
  db.prepare(
    `INSERT INTO assistant_credit_overrides (app_user_id, plan, monthly_limit, expires_at, note, created_at)
     VALUES (?, ?, ?, ?, 'tester', ?)`,
  ).run(USER, plan, limit, expiresAt, NOW.getTime());
}

describe('assistant credits', () => {
  it('gives each plan its monthly allowance, resetting on the 1st', async () => {
    const free = await readCredits(env, USER, false, NOW);
    expect(free.credits).toMatchObject({ plan: 'free', limit: 3, used: 0, remaining: 3, extra: 0 });
    expect(free.credits.resetsAt).toBe('2027-01-01T00:00:00.000Z');
    const pro = await readCredits(env, USER, true, NOW);
    expect(pro.credits).toMatchObject({ plan: 'pro', limit: 300, remaining: 300 });
  });

  it('charges one credit per question, however many steps it takes', async () => {
    expect((await ask('q1'))?.remaining).toBe(2);
    await ask('q1');
    await ask('q1');
    expect((await readCredits(env, USER, false, NOW)).credits.used).toBe(1);
    const row = db
      .prepare('SELECT steps FROM assistant_questions WHERE question_id = ?')
      .get('q1') as {
      steps: number;
    };
    expect(row.steps).toBe(3);
  });

  it('never charges the same question twice, even when two steps race', async () => {
    const { credits } = await readCredits(env, USER, false, NOW, 'q1');
    const [a, b] = await Promise.all([
      chargeQuestion(env, USER, 'q1', credits, NOW),
      chargeQuestion(env, USER, 'q1', credits, NOW),
    ]);
    expect([a, b].filter(Boolean)).toHaveLength(1);
    expect((await readCredits(env, USER, false, NOW)).credits.used).toBe(1);
  });

  it('stops at the allowance and starts again next month', async () => {
    for (const id of ['q1', 'q2', 'q3']) await ask(id);
    expect(await ask('q4')).toBeNull();
    const nextMonth = new Date('2027-01-01T00:00:01Z');
    expect((await ask('q4', false, nextMonth))?.remaining).toBe(2);
  });

  it("uses a user's override for their plan in place of the plan's allowance", async () => {
    override('free', 50);
    expect((await readCredits(env, USER, false, NOW)).credits.limit).toBe(50);
    // A plan-specific override wins over one for any plan.
    override('any', 7);
    expect((await readCredits(env, USER, false, NOW)).credits.limit).toBe(50);
    expect((await readCredits(env, USER, true, NOW)).credits.limit).toBe(7);
  });

  it('ignores an expired override', async () => {
    override('any', 50, NOW.getTime() - 1);
    expect((await readCredits(env, USER, false, NOW)).credits.limit).toBe(3);
  });

  it('spends extra credits only after the allowance, soonest to expire first', async () => {
    const later = NOW.getTime() + 30 * 86_400_000;
    const sooner = NOW.getTime() + 86_400_000;
    await grantCredits(
      env,
      { appUserId: USER, credits: 2, source: 'purchase', reference: 'txn-1', expiresAt: later },
      NOW,
    );
    await grantCredits(
      env,
      { appUserId: USER, credits: 1, source: 'gift', reference: 'gift-1', expiresAt: sooner },
      NOW,
    );
    expect((await readCredits(env, USER, false, NOW)).credits).toMatchObject({
      remaining: 6,
      extra: 3,
    });

    for (const id of ['q1', 'q2', 'q3']) await ask(id);
    expect((await readCredits(env, USER, false, NOW)).credits).toMatchObject({
      used: 3,
      extra: 3,
      remaining: 3,
    });

    await ask('q4');
    const grants = db
      .prepare('SELECT reference, remaining FROM assistant_credit_grants ORDER BY reference')
      .all() as { reference: string; remaining: number }[];
    expect(grants).toEqual([
      { reference: 'gift-1', remaining: 0 },
      { reference: 'txn-1', remaining: 2 },
    ]);
  });

  it('grants a purchase once, however often it is reported', async () => {
    const grant = { appUserId: USER, credits: 20, source: 'purchase' as const, reference: 'txn-9' };
    expect(await grantCredits(env, grant, NOW)).toBe(true);
    expect(await grantCredits(env, grant, NOW)).toBe(false);
    expect((await readCredits(env, USER, false, NOW)).credits.extra).toBe(20);
  });
});
