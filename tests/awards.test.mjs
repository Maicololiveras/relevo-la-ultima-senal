import test from 'node:test';
import assert from 'node:assert/strict';
import { Awards } from '../src/awards.ts';

test('award once and retain progress between sessions without counting a defeat', () => {
  const data = new Map();
  globalThis.localStorage = { getItem: k => data.get(k), setItem: (k,v) => data.set(k,v) };
  const book = new Awards();
  assert.equal(book.record('Game Over'), false);
  for (const key of ['break', 'secret', 'Rescate', 'Cuarentena', 'Señal restaurada', 'konami']) {
    assert.equal(book.record(key), true);
    assert.equal(book.record(key), false);
  }
  assert.equal(new Awards().count, 6);
});
