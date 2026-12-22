import test from 'node:test';
import assert from 'node:assert/strict';
import { createCompletion } from '../src/completion.ts';

const ids = Array.from({ length: 20 }, (_, i) => i + 1);
const main = ids.slice(0, 10);
const empty = { main: [], interior: [], total: 0, unlocked: false };

function storage() {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
}

for (const missing of ['main', 'interior', 'side']) {
  test(`the last ${missing} win unlocks only its own difficulty`, () => {
    const store = storage();
    const ledger = createCompletion(store);
    const stages = missing === 'main' ? main.slice(0, -1) : main;
    const interior = missing === 'interior' ? ids.slice(0, -1) : ids;
    const side = missing === 'side' ? ids.slice(0, -1) : ids;
    for (const id of stages) assert.equal(ledger.record('Arcade', 'main', id), true);
    for (const id of interior) assert.equal(ledger.record('Arcade', 'interior', id), true);
    ledger.record('Arcade', 'interior', 1);
    assert.deepEqual(ledger.status('Arcade', 1, [...side, 1, 0, 21, 1.5, '20']), {
      main: stages, interior, total: 49, unlocked: false,
    });
    if (missing !== 'side') ledger.record('Arcade', missing, missing === 'main' ? 10 : 20);
    const restored = createCompletion(store);
    assert.deepEqual(restored.status('Arcade', 1, ids), { main, interior: ids, total: 50, unlocked: true });
    assert.deepEqual(restored.status('Historia', 1, []), empty);
  });
}

test('legacy progress credits earlier stages but reaching stage ten is not winning it', () => {
  const ledger = createCompletion(storage());
  for (const id of ids) ledger.record('Pesadilla', 'interior', id);
  ledger.record('Pesadilla', 'main', 2);
  assert.deepEqual(ledger.status('Pesadilla', 10, ids), {
    main: main.slice(0, 9), interior: ids, total: 49, unlocked: false,
  });
  ledger.record('Pesadilla', 'main', 10);
  assert.deepEqual(ledger.status('Pesadilla', 10, ids), { main, interior: ids, total: 50, unlocked: true });
});

test('invalid IDs, stages and corrupt stored values grant no credit', () => {
  let writes = 0;
  const store = { getItem: () => 'broken', setItem: () => writes++ };
  const ledger = createCompletion(store);
  for (const id of [0, 1.5, 11, '10', NaN]) {
    assert.equal(ledger.record('Arcade', 'main', id), false);
    assert.deepEqual(ledger.status('Arcade', id, []), empty);
  }
  assert.equal(ledger.record('Arcade', 'interior', 21), false);
  assert.equal(writes, 0);
  assert.deepEqual(ledger.status('Arcade', 1, []), empty);
});

for (const store of [undefined, {
  getItem() { throw new Error('denied'); }, setItem() { throw new Error('full'); },
}]) {
  test(`session survives ${store ? 'throwing' : 'absent'} storage`, () => {
    const ledger = createCompletion(store);
    assert.equal(ledger.record('Historia', 'main', 10), false);
    assert.equal(ledger.record('Historia', 'interior', 20), false);
    assert.deepEqual(ledger.status('Historia', 1, []), { main: [10], interior: [20], total: 2, unlocked: false });
    assert.deepEqual(ledger.status('Arcade', 1, []), empty);
  });
}
