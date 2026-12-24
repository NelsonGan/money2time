import assert from 'node:assert/strict';
import test from 'node:test';
import { translateCopy } from '../src/app/api/translate/translate.ts';

const source = { description: 'Track spending.', whatsNew: 'New icons.', keywords: 'budget' };
const french = { description: 'Suivez vos dépenses.', whatsNew: 'Nouvelles icônes.', keywords: 'budget' };
const answer = (copy) => Response.json({ choices: [{ message: { content: JSON.stringify(copy) } }] });

test('a complete listing needs only Ember', async (t) => {
  const send = t.mock.method(globalThis, 'fetch', async () => answer(french));
  assert.deepEqual(await translateCopy('key', source, 'French', 'fr'), french);
  assert.equal(send.mock.calls.length, 1);
  const body = JSON.parse(send.mock.calls[0].arguments[1].body);
  assert.equal(body.model, 'meta/muse-ember-1.1');
  assert.equal(body.reasoning.effort, 'minimal');
});

test('Haiku gets the original listing if Ember fails or violates the store limits', async (t) => {
  for (const failure of [
    () => new Response(null, { status: 429 }),
    () => answer({ description: 'Incomplete' }),
    () => Response.json({ choices: [{ message: { content: JSON.stringify(french) }, finish_reason: 'error' }] }),
    () => answer({ ...french, keywords: 'a'.repeat(101) }),
    () => { throw new Error('timeout'); },
  ]) {
    const bodies = [];
    const send = t.mock.method(globalThis, 'fetch', async (_, init) => {
      bodies.push(JSON.parse(init.body));
      return bodies.length === 1 ? failure() : answer(french);
    });
    assert.deepEqual(await translateCopy('key', source, 'French', 'fr'), french);
    assert.deepEqual(bodies.map(b => b.model), ['meta/muse-ember-1.1', 'anthropic/claude-haiku-5.5']);
    assert.deepEqual(bodies[0].messages, bodies[1].messages);
    assert.equal(bodies[1].temperature, undefined);
    send.mock.restore();
  }
});
