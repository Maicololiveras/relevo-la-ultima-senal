import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeen } from '../src/seen.ts';

function storage() {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
}

test('leaving during playback does not count as watching', () => {
  const store = storage();
  let shown = 0;
  createSeen(store).play('rewind', () => shown++, assert.fail);
  createSeen(store).play('rewind', () => shown++, assert.fail);
  assert.equal(shown, 2);
});

test('skip and end advance once, persist before continuation and leave other scenes playable', () => {
  const store = storage();
  let skip;
  const events = [];
  createSeen(store).play('rewind', finish => { skip = finish; }, () => {
    events.push('done');
    const next = createSeen(store);
    next.play('rewind', assert.fail, () => events.push('seen'));
    next.play('anden', finish => { events.push('anden'); finish(); }, () => events.push('ready'));
  });
  assert.deepEqual(events, []);
  skip();
  skip();
  assert.deepEqual(events, ['done', 'seen', 'anden', 'ready']);
  createSeen(store).play('anden', assert.fail, () => events.push('seen again'));
  assert.equal(events.at(-1), 'seen again');
});

for (const [reason, store] of [
  ['unavailable', undefined],
  ['denied', { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } }],
  ['full', { getItem: () => null, setItem() { throw new Error('full'); } }],
]) {
  test(`remember completion for the session when storage is ${reason}`, () => {
    const seen = createSeen(store);
    let done = 0;
    seen.play('briefing:2', finish => finish(), () => done++);
    seen.play('briefing:2', assert.fail, () => done++);
    assert.equal(done, 2);
  });
}
