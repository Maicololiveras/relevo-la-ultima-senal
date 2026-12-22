import { briefing, finale, prologue as opening } from './briefing.ts';
import { prologue as film } from './cinema.ts';
import type { Game } from './game.ts';
import { stageNames } from './levels.ts';
import { memory, recall } from './memories.ts';
import { prologue as dream } from './rewind.ts';
import type { Finale } from './saga.ts';
import type { createSeen } from './seen.ts';
import { chapters } from './stories.ts';

type Play = (panel: HTMLElement, team: Game, done: () => void) => void;
const quiet = () => {};
const volume = () => document.querySelector<HTMLVideoElement>('#trailer video')!.volume;
const endings: Finale[] = ['Cuarentena', 'Rescate', 'Señal restaurada', 'Sol extinguido'];

// Maix's diary: every scene already lived, one press away. Nothing ahead is named.
export function openArchive(reached: number, seen: ReturnType<typeof createSeen>, replay: (play: Play) => void) {
  const dialog = document.createElement('dialog');
  dialog.className = 'archive';
  dialog.setAttribute('aria-labelledby', 'archive-title');
  dialog.innerHTML = `<h2 id="archive-title">Archivo de Maix</h2><ol></ol><button type="button">Volver</button>`;
  dialog.querySelector('button')!.onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  const list = dialog.querySelector('ol')!;
  function entry(title: string, text: string, scenes: [string, Play][]) {
    const row = document.createElement('li');
    const heading = Object.assign(document.createElement('h3'), { textContent: title });
    row.append(heading, Object.assign(document.createElement('p'), { textContent: text }));
    if (!scenes.length) row.className = 'locked';
    for (const [label, play] of scenes) {
      const node = Object.assign(document.createElement('button'), { type: 'button', textContent: '▶ ' + label });
      node.onclick = () => { dialog.close(); replay(play); };
      row.append(node);
    }
    list.append(row);
  }
  entry('Prólogo', 'Tres golpes en la ventanilla del tren de las seis.', [
    ['Apertura', (panel, team, done) => opening(panel, Object.assign(team, { stage: 1 }), volume, quiet, done)],
    ['Versión original', (_panel, _team, done) => dream(done, volume())],
    ['El andén', (panel, _team, done) => film(panel, false, done)],
  ]);
  for (let stage = 1; stage <= 10; stage++) {
    const tag = 'Sector ' + String(stage).padStart(2, '0');
    if (stage > reached) { entry(tag, 'Todavía no llegaste hasta acá.', []); continue; }
    const scenes: [string, Play][] = stage === 1 ? [] : [['Llegada', (panel, team, done) =>
      briefing(panel, Object.assign(team, { stage }), quiet, done)]];
    for (const [event, label] of [['start', 'Recuerdo'], ['nest', 'Recuerdo del Nido'], ['rescued', 'Recuerdo del rescate']] as const) {
      const scene = memory(stage, event, false);
      if (scene && seen.has(scene.file)) scenes.push([label, (_panel, _team, done) => recall(scene, volume(), done)]);
    }
    entry(`${tag} · ${stageNames[stage - 1]}`, chapters[stage - 1], scenes);
  }
  const known = endings.filter(name => seen.has('ending:' + name));
  entry('Finales', known.length ? `${known.length} de 4 vividos.` : 'Todavía no viviste ningún final.',
    known.map(name => [name, (panel, team, done) => finale(panel, name, team, done)]));
  document.body.append(dialog);
  dialog.showModal();
}
