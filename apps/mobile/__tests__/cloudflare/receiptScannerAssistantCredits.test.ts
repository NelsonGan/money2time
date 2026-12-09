// Assistant credits against the real D1 schema, on Node's SQLite: the plan's
// monthly allowance, per-account overrides, extra credits (grants) and the
// one-charge-per-question rule, with steps claimed before the model runs and
// given back when it fails or the user drops the question. Every charge and
// refund is one batch (a transaction).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { fakeD1 } from '../helpers/d1';

// require, not import: the app's typecheck does not know Workers types.
const {
  cancelQuestion,
  claimStep,
  markAnswered,
  readCredits,
  releaseStep,
} = require('../../../cloudflare/workers/receipt-scanner/src/assistant/credits');

const SCHEMA = join(__dirname, '../../../cloudflare/d1/receipt-scanner/schema.sql');
const ACCOUNT = 'acct_curious';
const NOW = new Date('2026-12-07T08:00:00Z');

let db: DatabaseSync;
let env: never;

beforeEach(() => {
  db = new DatabaseSync(':memory:');
  db.exec(readFileSync(SCHEMA, 'utf8'));
  env = {
    MONEY2TIME_D1_RECEIPT_SCANNER: fakeD1(db),
    ASSISTANT_FREE_CREDITS: '3',
    ASSISTANT_PRO_CREDITS: '300',
  } as never;
});

afterEach(() => db.close());

const MAX_STEPS = 6;

/** One step of a question: its credits after, or null when it may not run. */
async function ask(questionId: string, isPro = false, now = NOW) {
  const claim = await claimStep(env, ACCOUNT, isPro, questionId, MAX_STEPS, now);
  return claim.ok ? claim.credits : null;
}

async function used() {
  return (await readCredits(env, ACCOUNT, false, NOW)).used;
}

function questions() {
  return (db.prepare('SELECT COUNT(*) AS n FROM assistant_question_charges').get() as { n: number })
    .n;
}

/** Extra credits, as support grants them with SQL (README: Credits). */
function grant(reference: string, credits: number, source: string, expiresAt: number | null) {
  db.prepare(
    `INSERT INTO assistant_credit_grants (id, account_id, credits, remaining, source, reference, expires_at, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?)`,
  ).run(
    `grant-${reference}`,
    ACCOUNT,
    credits,
    credits,
    source,
    reference,
    expiresAt,
    NOW.getTime(),
  );
}

function override(plan: 'free' | 'pro' | 'any', limit: number, expiresAt: number | null = null) {
  db.prepare(
    `INSERT INTO assistant_credit_overrides (account_id, plan, monthly_limit, expires_at, note, created_at)
     VALUES (?, ?, ?, ?, 'tester', ?)`,
  ).run(ACCOUNT, plan, limit, expiresAt, NOW.getTime());
}

describe('assistant credits', () => {
  it('treats an empty allowance setting as unset', async () => {
    env = { ...(env as object), ASSISTANT_FREE_CREDITS: '' } as never;
    expect((await readCredits(env, ACCOUNT, false, NOW)).limit).toBe(10);
  });

  it('gives each plan its monthly allowance, resetting on the 1st', async () => {
    const free = await readCredits(env, ACCOUNT, false, NOW);
    expect(free).toMatchObject({ plan: 'free', limit: 3, used: 0, remaining: 3, extra: 0 });
    expect(free.resetsAt).toBe('2027-01-01T00:00:00.000Z');
    const pro = await readCredits(env, ACCOUNT, true, NOW);
    expect(pro).toMatchObject({ plan: 'pro', limit: 300, remaining: 300 });
  });

  it('charges one credit per question, however many steps it takes', async () => {
    expect((await ask('q1'))?.remaining).toBe(2);
    await ask('q1');
    await ask('q1');
    expect(await used()).toBe(1);
    const row = db
      .prepare('SELECT steps FROM assistant_question_charges WHERE question_id = ?')
      .get('q1') as {
      steps: number;
    };
    expect(row.steps).toBe(3);
  });

  it('never charges the same question twice, even when two steps race', async () => {
    const claims = await Promise.all([
      claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW),
      claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW),
    ]);
    expect(claims.every((claim: { ok: boolean }) => claim.ok)).toBe(true);
    expect(await used()).toBe(1);
  });

  it('never spends more than the allowance when new questions arrive at once', async () => {
    const claims = await Promise.all(
      ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'].map((id) =>
        claimStep(env, ACCOUNT, false, id, MAX_STEPS, NOW),
      ),
    );
    expect(claims.filter((claim: { ok: boolean }) => claim.ok)).toHaveLength(3);
    expect(await used()).toBe(3);
  });

  it('gives the credit back when the first step fails, so a retry under the id is the only charge', async () => {
    const first = await claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW);
    expect(await used()).toBe(1);
    await releaseStep(env, ACCOUNT, false, 'q1', first, NOW);
    expect(await used()).toBe(0);
    await ask('q1');
    const later = await claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW);
    expect(later).toMatchObject({ ok: true, step: 2 });
    // A later step failing only gives its step back.
    await releaseStep(env, ACCOUNT, false, 'q1', later, NOW);
    expect(await used()).toBe(1);
    expect(await claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW)).toMatchObject({ step: 2 });
  });

  it('keeps the credit when the charging step fails after another request stepped on the id', async () => {
    const first = await claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW);
    // A second request under the same id runs while the first is still out.
    expect(await claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW)).toMatchObject({
      ok: true,
      step: 2,
    });
    await releaseStep(env, ACCOUNT, false, 'q1', first as Extract<typeof first, { ok: true }>, NOW);
    // The other request's answer was not free: the credit stays spent.
    expect(await used()).toBe(1);
    expect(await claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW)).toMatchObject({
      ok: true,
      step: 2,
    });
  });

  it('caps the steps of one question', async () => {
    for (let step = 1; step <= MAX_STEPS; step++) expect(await ask('q1')).not.toBeNull();
    expect(await claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW)).toMatchObject({
      ok: false,
      reason: 'too_many_steps',
    });
  });

  it('stops at the allowance and starts again next month', async () => {
    for (const id of ['q1', 'q2', 'q3']) await ask(id);
    expect(await ask('q4')).toBeNull();
    const nextMonth = new Date('2027-01-01T00:00:01Z');
    expect((await ask('q4', false, nextMonth))?.remaining).toBe(2);
  });

  it("uses a user's override for their plan in place of the plan's allowance", async () => {
    override('free', 50);
    expect((await readCredits(env, ACCOUNT, false, NOW)).limit).toBe(50);
    // A plan-specific override wins over one for any plan.
    override('any', 7);
    expect((await readCredits(env, ACCOUNT, false, NOW)).limit).toBe(50);
    expect((await readCredits(env, ACCOUNT, true, NOW)).limit).toBe(7);
  });

  it('ignores an expired override', async () => {
    override('any', 50, NOW.getTime() - 1);
    expect((await readCredits(env, ACCOUNT, false, NOW)).limit).toBe(3);
  });

  it('spends extra credits only after the allowance, soonest to expire first', async () => {
    const later = NOW.getTime() + 30 * 86_400_000;
    const sooner = NOW.getTime() + 86_400_000;
    grant('txn-1', 2, 'purchase', later);
    grant('gift-1', 1, 'gift', sooner);
    expect(await readCredits(env, ACCOUNT, false, NOW)).toMatchObject({
      remaining: 6,
      extra: 3,
    });

    for (const id of ['q1', 'q2', 'q3']) await ask(id);
    expect(await readCredits(env, ACCOUNT, false, NOW)).toMatchObject({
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

    // A failed first step paid from a grant puts the credit back on it.
    const claim = await claimStep(env, ACCOUNT, false, 'q5', MAX_STEPS, NOW);
    expect(claim.charged).toMatchObject({ to: 'grant' });
    await releaseStep(env, ACCOUNT, false, 'q5', claim, NOW);
    expect((await readCredits(env, ACCOUNT, false, NOW)).extra).toBe(2);
  });
  it('returns the credits after the charge, read in the same batch', async () => {
    const claim = await claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW);
    expect(claim).toMatchObject({ ok: true, step: 1, charged: { to: 'allowance' } });
    expect(claim.credits).toMatchObject({ used: 1, remaining: 2 });
  });

  it('leaves nothing behind when there is nothing to pay with', async () => {
    for (const id of ['q1', 'q2', 'q3']) await ask(id);
    expect(await claimStep(env, ACCOUNT, false, 'q4', MAX_STEPS, NOW)).toMatchObject({
      ok: false,
      reason: 'no_credits',
      credits: { remaining: 0 },
    });
    expect(questions()).toBe(3);
  });

  it('gives the credit back to the month it was charged in, even after the month turns', async () => {
    const claim = await claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW);
    const nextMonth = new Date('2027-01-01T00:00:01Z');
    await releaseStep(env, ACCOUNT, false, 'q1', claim, nextMonth);
    expect(await used()).toBe(0);
  });

  it('gives the credit back when the user drops the question before its answer', async () => {
    await ask('q1');
    await ask('q1');
    expect(await used()).toBe(1);
    const after = await cancelQuestion(env, ACCOUNT, false, 'q1', NOW);
    expect(after).toMatchObject({ used: 0, remaining: 3 });
    // Cancelling again gives nothing more back.
    expect(await cancelQuestion(env, ACCOUNT, false, 'q1', NOW)).toMatchObject({
      used: 0,
      remaining: 3,
    });
    // A step of it still on its way is refused, not charged.
    expect(await claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW)).toMatchObject({
      ok: false,
      reason: 'cancelled',
    });
    expect(await used()).toBe(0);
  });

  it('refuses a first step that arrives after its question was cancelled', async () => {
    // The cancel overtook the step it cancels (a small request passing a big one).
    await cancelQuestion(env, ACCOUNT, false, 'q1', NOW);
    expect(await claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW)).toMatchObject({
      ok: false,
      reason: 'cancelled',
      credits: { used: 0, remaining: 3 },
    });
    expect(await used()).toBe(0);
    expect(await markAnswered(env, ACCOUNT, 'q1')).toBe(false);
  });

  it('keeps the credit of an answered question', async () => {
    await ask('q1');
    expect(await markAnswered(env, ACCOUNT, 'q1')).toBe(true);
    await cancelQuestion(env, ACCOUNT, false, 'q1', NOW);
    expect(await used()).toBe(1);
    // A cancelled question cannot be marked answered: the step gives no answer.
    await ask('q2');
    await cancelQuestion(env, ACCOUNT, false, 'q2', NOW);
    expect(await markAnswered(env, ACCOUNT, 'q2')).toBe(false);
  });

  it('never gives a credit back twice when a step fails after the question was dropped', async () => {
    const claim = await claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW);
    await cancelQuestion(env, ACCOUNT, false, 'q1', NOW);
    await releaseStep(env, ACCOUNT, false, 'q1', claim, NOW);
    expect(await used()).toBe(0);
    expect((db.prepare('SELECT count FROM assistant_usage').get() as { count: number }).count).toBe(
      0,
    );
  });

  it('puts a dropped question paid from a grant back on the grant', async () => {
    grant('gift-2', 1, 'gift', null);
    for (const id of ['q1', 'q2', 'q3']) await ask(id);
    await ask('q4');
    expect((await readCredits(env, ACCOUNT, false, NOW)).extra).toBe(0);
    await cancelQuestion(env, ACCOUNT, false, 'q4', NOW);
    expect((await readCredits(env, ACCOUNT, false, NOW)).extra).toBe(1);
  });

  it('rolls the whole charge back when one of its statements fails', async () => {
    db.exec(
      `CREATE TRIGGER fail_usage BEFORE INSERT ON assistant_usage BEGIN SELECT RAISE(ABORT, 'D1 down'); END`,
    );
    await expect(claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW)).rejects.toThrow('D1 down');
    expect(questions()).toBe(0);
    db.exec('DROP TRIGGER fail_usage');
    expect(await claimStep(env, ACCOUNT, false, 'q1', MAX_STEPS, NOW)).toMatchObject({ step: 1 });
  });
});
