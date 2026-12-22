import type { Game } from './game.ts';
import type { createSeen } from './seen.ts';

// Teach each move the first time it helps. Wording works for keyboard, gamepad and touch.
const tips: { id: string, text: string, when: (g: Game) => boolean }[] = [
  { id: 'wounded', text: 'Estás herido: otro golpe te cuesta una vida', when: g => g.player.wounded },
  { id: 'roll', text: 'Rodada: tocá abajo dos veces para esquivar el disparo',
    when: g => g.shots.some(s => s.hostile && Math.abs(s.x - g.player.x) < 150) },
  { id: 'jump', text: 'Doble salto: tocá saltar otra vez en el aire', when: g => g.stage === 1 && g.player.x > 120 },
  { id: 'demon', text: 'Demonio listo: usá la habilidad para pegar el doble', when: g => g.hero === 'Maix' && g.player.demonMeter === 100 },
  { id: 'sublevels', text: 'Hay cavernas en el camino: agachate en la entrada para bajar',
    when: g => g.caves.some(c => Math.abs(c.x - g.player.x) < 170) },
  { id: 'weapons', text: 'Cambiá de arma: el Abanico limpia grupos y el Cohete castiga a los jefes',
    when: g => g.stage === 1 && g.player.x > 1000 },
];

export function createTips(seen: ReturnType<typeof createSeen>) {
  const pending = tips.filter(tip => !seen.has('tip:' + tip.id));
  return {
    next(g: Game): string | undefined {
      if (g.tick < 60 || g.ending) return;
      const i = pending.findIndex(tip => tip.when(g));
      if (i < 0) return;
      const [tip] = pending.splice(i, 1);
      seen.play('tip:' + tip.id, done => done(), () => {});
      return tip.text;
    }
  };
}
