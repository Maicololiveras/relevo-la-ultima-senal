import test from 'node:test';
import assert from 'node:assert/strict';
import { setDifficulty } from '../src/difficulty.ts';
import { level } from '../src/levels.ts';

for (const secret of [false, true]) {
  test(`difficulty changes enemy endurance, not terrain (secret=${secret})`, () => {
    const baseline = level(secret);
    for (const mode of ['Historia', 'Arcade', 'Pesadilla']) {
      const scene = level(secret);
      setDifficulty(scene, mode);
      assert.deepEqual(scene.solids, baseline.solids);
      scene.enemies.forEach((enemy, i) => {
        const hp = baseline.enemies[i].hp;
        assert.equal(enemy.hp, mode === 'Historia' ? Math.ceil(hp / 2) : mode === 'Arcade' ? hp : Math.ceil(hp * 1.5));
      });
    }
  });
}
