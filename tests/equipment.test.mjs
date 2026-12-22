import test from 'node:test';
import assert from 'node:assert/strict';
import { Wardrobe, pieces, equipped, owns, rank, tint, customize } from '../src/wardrobe.ts';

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
  return data;
}

test('collected coins accumulate across pickups and reloads, including spent coins', t => {
  storage(t);
  const w = new Wardrobe();
  w.collectCoins(1);
  w.collectCoins(2);
  w.collectCoins(2);
  assert.equal(w.credits, 5);
  assert.ok(customize(w, 'weapon0', 'upgrade'));
  const saved = new Wardrobe();
  assert.equal(saved.credits, 4);
  assert.equal(rank(saved, 'weapon0'), 1);
  saved.collectCoins(1);
  assert.equal(new Wardrobe().credits, 5);
});

test('invalid or overflowing coin totals never change earnings or the save', t => {
  const data = storage(t);
  const w = new Wardrobe();
  w.earn('a');
  w.reward('first', 3);
  const before = data.get('relevo.wardrobe');
  for (const amount of [0, -1, 1.5, Infinity, NaN, '2', Number.MAX_SAFE_INTEGER]) w.collectCoins(amount);
  assert.equal(w.credits, 4);
  assert.equal(data.get('relevo.wardrobe'), before);
  for (const coins of [-1, 1.5, '2', Number.MAX_SAFE_INTEGER]) {
    data.set('relevo.wardrobe', JSON.stringify({ rescues: ['a'], coins }));
    assert.equal(new Wardrobe().credits, 1);
  }
  data.delete('relevo.wardrobe'); // Otherwise the open tab adopts the foreign record.
  w.collectCoins(Number.MAX_SAFE_INTEGER - 4);
  w.earn('b');
  assert.equal(w.credits, Number.MAX_SAFE_INTEGER);
  assert.equal(new Wardrobe().credits, Number.MAX_SAFE_INTEGER);
});

test('the five original guns, two free outfits and starter armor need no purchase', t => {
  storage(t);
  const w = new Wardrobe();
  const guns = ['Pulso', 'Abanico', 'Láser', 'Llama', 'Cohete', 'Pulso gemelo', 'Láser pesado'];
  assert.deepEqual(pieces.filter(p => p.slot === 'weapon').map(p => p.name), guns);
  for (const [slot, count, free] of [['weapon', 7, 5], ['clothing', 3, 2], ['armor', 3, 1]]) {
    assert.equal(equipped(w, slot), slot + '0');
    assert.equal(pieces.filter(p => p.slot === slot).length, count);
    for (let i = 0; i < count; i++) {
      const id = slot + i;
      assert.equal(owns(w, id), i < free);
      assert.equal(pieces.find(p => p.id === id).price === 0, i < free);
      assert.equal(rank(w, id), 0);
      assert.equal(tint(w, id), 0);
    }
  }
  assert.ok(customize(w, 'weapon4', 'equip'));
  assert.ok(customize(w, 'clothing1', 'equip'));
  assert.equal(equipped(new Wardrobe(), 'weapon'), 'weapon4');
  assert.equal(equipped(new Wardrobe(), 'clothing'), 'clothing1');
  assert.equal(w.credits, 0);
});

test('each slot keeps independent purchases, colors and four one-credit ranks', t => {
  storage(t);
  const w = new Wardrobe();
  let balance = w.reward('level', 50);
  for (const id of ['weapon6', 'clothing2', 'armor1']) {
    const { slot, price } = pieces.find(p => p.id === id);
    assert.ok(customize(w, id, 'buy'));
    balance -= price;
    assert.ok(owns(w, id));
    assert.equal(customize(w, id, 'buy'), false);
    assert.ok(customize(w, id, 'equip'));
    assert.ok(customize(w, id, 'color', 5));
    assert.equal(w.credits, balance);
    for (let i = 1; i <= 4; i++) {
      assert.ok(customize(w, id, 'upgrade'));
      assert.equal(rank(w, id), i);
      assert.equal(w.credits, --balance);
    }
    assert.equal(customize(w, id, 'upgrade'), false);
    assert.equal(rank(w, slot + '0'), 0);
    assert.equal(tint(w, slot + '0'), 0);
  }
  const saved = new Wardrobe();
  assert.equal(saved.credits, balance);
  for (const slot of ['weapon', 'clothing', 'armor']) {
    const id = equipped(saved, slot);
    assert.equal(id, { weapon: 'weapon6', clothing: 'clothing2', armor: 'armor1' }[slot]);
    assert.equal(rank(saved, id), 4);
    assert.equal(tint(saved, id), 5);
    assert.ok(customize(saved, id, 'color', 0));
    assert.equal(tint(saved, id), 0);
  }
});

test('locked, invalid and unaffordable changes leave balance and save untouched', t => {
  const data = storage(t);
  const w = new Wardrobe();
  w.earn('a');
  assert.ok(customize(w, 'weapon0', 'upgrade'));
  const before = data.get('relevo.wardrobe');
  for (const action of ['buy', 'equip', 'upgrade', 'color']) {
    assert.equal(customize(w, 'weapon5', action, 1), false);
    assert.equal(customize(w, 'missing', action, 1), false);
  }
  for (const color of [-1, 0.5, 6, undefined]) assert.equal(customize(w, 'weapon0', 'color', color), false);
  assert.equal(customize(w, 'weapon0', 'upgrade'), false);
  assert.equal(w.credits, 0);
  assert.equal(rank(w, 'weapon0'), 1);
  assert.equal(tint(w, 'weapon0'), 0);
  assert.equal(equipped(w, 'weapon'), 'weapon0');
  assert.equal(data.get('relevo.wardrobe'), before);
});

test('legacy purchases and global ranks share credits without double billing', t => {
  storage(t, { rescues: ['a'], missions: { level: 18 }, owned: ['Maix'], looks: { Maix: { outfit: 2 } },
    ranks: { power: 3 }, weapons: [1], weapon: 1 });
  const w = new Wardrobe();
  assert.equal(w.credits, 3);
  assert.equal(equipped(w, 'weapon'), 'weapon5');
  assert.ok(owns(w, 'weapon5'));
  assert.ok(owns(w, 'clothing2'));
  assert.equal(rank(w, 'weapon5'), 0);
  w.upgrade('power');
  w.upgrade('armor');
  assert.equal(w.credits, 0);
  w.reward('next', 6);
  assert.ok(customize(w, 'weapon6', 'buy'));
  assert.ok(customize(w, 'weapon6', 'equip'));
  assert.deepEqual(w.loadout, { armor: 1, power: 3, skill: 0, weapon: 2 });
  w.selectWeapon(1);
  const saved = new Wardrobe();
  assert.equal(equipped(saved, 'weapon'), 'weapon5');
  assert.equal(saved.appearance('Maix').outfit, 2);
  assert.equal(saved.credits, 0);
});
