import type { Game } from './game.ts';

export const modes = { Historia: 0.5, Arcade: 1, Pesadilla: 1.5 };

// Apply once at scene creation, never on a checkpoint respawn.
export function setDifficulty(scene: Pick<Game, 'enemies' | 'reinforcements'>, mode: keyof typeof modes) {
  const roster = scene.enemies.concat(scene.reinforcements.map(r => r.enemy));
  for (const enemy of roster) enemy.hp = Math.ceil(enemy.hp * modes[mode]);
}
