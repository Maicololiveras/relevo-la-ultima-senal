import test from 'node:test';
import assert from 'node:assert/strict';
import { create } from '../src/game.ts';
import { FruitPowers } from '../src/fruit.ts';

test('a fruit collected by J2 powers both weapons', () => {
  const g = create('Brasa', 'Tiza');
  const powers = new FruitPowers();
  g.partner.player.x = g.enemies[0].x;
  powers.before(g, 0);
  g.enemies[0].hp = 0;
  powers.after(g);
  assert.equal(powers.label, '6 · Ráfaga');
  g.player.shoot = g.partner.player.shoot = 5;
  powers.before(g, 6);
  assert.deepEqual([g.player.shoot, g.partner.player.shoot], [4,4]);
});
