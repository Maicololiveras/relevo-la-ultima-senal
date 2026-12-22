import test from 'node:test';
import assert from 'node:assert/strict';
import { Wardrobe } from '../src/wardrobe.ts';
import { loadout, reward } from '../src/forge.ts';

function storage(t, legacy = null) {
  const data = new Map([['relevo.wardrobe', JSON.stringify(legacy)]]);
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => data.get(key), setItem: (key, value) => data.set(key, value),
  }});
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
}

const base = { armor: 0, power: 0, skill: 0, weapon: 0 };

test('legacy outfits and rescue credits share a balance with first clears', t => {
  storage(t, { rescues: ['a', 'b'], owned: ['Maix'], looks: { Maix: { outfit: 2, alternate: true } } });
  const shop = new Wardrobe();
  assert.equal(shop.credits, 1);
  assert.deepEqual(loadout(shop), base);
  assert.equal(reward(shop, 'a', 2), 2);
  assert.equal(reward(shop, 'a', 4), 0);
  assert.equal(shop.credits, 3);
  shop.upgrade('armor');
  const next = new Wardrobe();
  assert.equal(reward(next, 'a', 2), 0);
  next.earn('b');
  assert.equal(next.credits, 0);
  assert.deepEqual(next.appearance('Maix'), { outfit: 2, alternate: true });
  assert.equal(reward(next, 'b', 4), 4);
  assert.equal(next.credits, 4);
});

test('invalid rewards do not consume a mission or change credits', t => {
  storage(t);
  const shop = new Wardrobe();
  for (const amount of [0, -1, 1.5, Infinity, NaN]) assert.equal(reward(shop, 'side:1', amount), 0);
  assert.equal(reward(shop, ' ', 1), 0);
  assert.equal(shop.credits, 0);
  assert.equal(reward(new Wardrobe(), 'side:1', 3), 3);
});

test('permanent ranks cost three credits each and stop at three', t => {
  storage(t);
  const shop = new Wardrobe();
  reward(shop, 'first', 2);
  shop.upgrade('skill');
  assert.deepEqual(loadout(new Wardrobe()), base);
  assert.equal(shop.credits, 2);
  reward(shop, 'second', 28);
  const expected = { ...base };
  for (const stat of ['armor', 'power', 'skill']) {
    for (let rank = 1; rank <= 3; rank++) {
      shop.upgrade(stat);
      expected[stat] = rank;
      assert.deepEqual(loadout(new Wardrobe()), expected);
    }
    shop.upgrade(stat);
    assert.deepEqual(loadout(shop), expected);
  }
  assert.equal(new Wardrobe().credits, 3);
});

test('special weapons cost six each, then switching and returning to base are free', t => {
  storage(t);
  const shop = new Wardrobe();
  reward(shop, 'first', 6);
  shop.selectWeapon(1);
  shop.selectWeapon(2);
  assert.equal(shop.credits, 0);
  const next = new Wardrobe();
  assert.deepEqual(loadout(next), { ...base, weapon: 1 });
  reward(next, 'second', 6);
  next.selectWeapon(2);
  assert.equal(new Wardrobe().credits, 0);
  for (const weapon of [2, 0, 1, 2, 0]) {
    next.selectWeapon(weapon);
    assert.deepEqual(loadout(new Wardrobe()), { ...base, weapon });
    assert.equal(next.credits, 0);
  }
});
