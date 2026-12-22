import type { Game } from './game.ts';
import type { Enemy } from './levels.ts';

export const modes = { Historia: 0.5, Arcade: 1, Pesadilla: 1.5 };
export type Mode = keyof typeof modes;

// Warnings last the same in every mode: harder never means unreadable.
export const rules: Record<Mode, { lives: number, shot: number, about: string }> = {
  Historia: { lives: 5, shot: .8, about: '5 vidas · disparos lentos y enemigos que dan respiro' },
  Arcade: { lives: 3, shot: 1, about: '3 vidas · el combate original' },
  Pesadilla: { lives: 3, shot: 1.15, about: '3 vidas · ráfagas dobles, menos respiro y jefes imprevisibles' },
};

type Scene = Pick<Game, 'enemies' | 'reinforcements'> & Partial<Pick<Game, 'mode' | 'lives' | 'tick'>>;

// Apply once at scene creation, never on a checkpoint respawn.
export function setDifficulty(scene: Scene, mode: Mode) {
  const roster = scene.enemies.concat(scene.reinforcements.map(r => r.enemy));
  for (const enemy of roster) enemy.hp = Math.ceil(enemy.hp * modes[mode]);
  scene.mode = mode;
  // A nest opens mid-run and keeps the lives left.
  if (scene.lives !== undefined && !scene.tick) scene.lives = rules[mode].lives;
}

// Stretch or shorten only the rest between attacks.
export function pace(g: Game, e: Enemy) {
  if (e.cooldown <= 1) return;
  if (g.mode === 'Pesadilla' && g.tick % 2 === 0) e.cooldown--;
  if (g.mode === 'Historia' && g.tick % 3 === 0) e.cooldown++;
}
