import { create, step } from './game.ts';
import { drawWorld, loadArt } from './render.ts';
import { clock } from './clock.ts';
import { prologue } from './cinema.ts';
import { Controls } from './input.ts';
import { Sound } from './audio.ts';
import { getHeroSheet, setHeroSheet } from './animation.ts';
import { Wardrobe } from './wardrobe.ts';
import { portrait } from './portraits.ts';
import { modes, setDifficulty } from './difficulty.ts';

import { FruitPowers } from './fruit.ts';
import { TouchPad } from './touch.ts';
import { Pads } from './pads.ts';
import { Awards, radioCat } from './awards.ts';
const wardrobe = new Wardrobe();
let fruits = new FruitPowers();
let difficulty: keyof typeof modes = 'Arcade';

const canvas = document.querySelector('canvas')!;
const ctx = canvas.getContext('2d')!;
ctx.imageSmoothingEnabled = false;
const el = (id: string) => document.getElementById(id)!;
const panel = el('panel');
const dialog = document.querySelector('dialog')!;
const pauseButton = el('pause') as HTMLButtonElement;
const sound = new Sound();
const music = new Audio('artifacts/audio/estacion.wav');
music.loop = true;
music.volume = .24;
const controls = new Controls(canvas, pause);
const touch = new TouchPad(el('touch'));
const agents = ['Brasa', 'Tiza', 'Muro', 'Maix'] as const;
const abilities = [
  'La más rápida · F en el aire: impulso en la dirección de movimiento.',
  'Salto alto · Los puentes que activás duran más tiempo.',
  'Paso pesado · Agachate para bloquear un disparo frontal.',
  'Turno nocturno · F: modo demonio por 6 s · Turbo de 8 s.',
];
const weapons = ['Pulso', 'Abanico', 'Láser', 'Llama', 'Cohete'];
let selected = 0;
let second = -1;
let pirate = false;
let noticeTicks = 0;
const awards = new Awards();
const pads = new Pads(() => {
  if (mode !== 'play' && mode !== 'select') return;
  pirate = !pirate;
  awards.record('konami');
  notify(pirate ? '★ Frecuencia pirata · Gato de rescate' : 'Señal normal');
}, () => pause('Start del mando'));

function notify(message: string) {
  el('notice').hidden = false;
  el('notice').textContent = message;
  noticeTicks = 150;
}

function inputEnabled(enabled: boolean) {
  pads.clear();
  pads.active = touch.active = controls.active = enabled;
}
let game = create(agents[selected]);
let mode: 'loading' | 'select' | 'play' | 'pause' | 'end' | 'cinema' = 'loading';
let shake = true;
let kick = 0;
let camera = 0;

function button(label: string, action: () => void, style = '') {
  const node = document.createElement('button');
  node.textContent = label;
  node.className = style;
  node.onclick = action;
  return node;
}

function overlay(title: string, caption: string) {
  inputEnabled(false);
  el('notice').hidden = true;
  el('hint').hidden = true;
  sound.stop();
  music.pause();
  panel.hidden = false;
  const heading = document.createElement('h2');
  heading.textContent = title;
  const detail = document.createElement('p');
  detail.textContent = caption;
  panel.replaceChildren(heading, detail);
  return detail;
}

function selector() {
  mode = 'select';
  el('watch').hidden = false;
  camera = kick = 0;
  game = create(agents[selected]);
  pauseButton.disabled = true;
  pauseButton.textContent = 'Pausa';
  el('hud').hidden = el('hint').hidden = true;
  el('help').textContent = '← → Elegir agente · Enter Iniciar · Mando: cruceta y A';
  const description = overlay('Elegí tu personaje', abilities[selected]);
  panel.classList.add('selector');
  const wardrobePanel = document.createElement('div');
  wardrobePanel.id = 'wardrobe';
  const stats = document.createElement('div');
  stats.className = 'stats';
  const options = document.createElement('div');
  options.className = 'options';
  const difficultyButton = button(`Dificultad: ${difficulty} ›`, () => {
    const list = Object.keys(modes) as (keyof typeof modes)[];
    difficulty = list[(list.indexOf(difficulty) + 1) % list.length];
    difficultyButton.textContent = `Dificultad: ${difficulty} ›`;
  });
  const duo = button('', () => {
    second = second === agents.length - 1 ? -1 : second + 1;
    showPartner();
  });
  function showPartner() {
    duo.textContent = second < 0 ? '1 jugador ›' : `J2: ${agents[second]} ›`;
    duo.setAttribute('aria-pressed', String(second >= 0));
  }
  showPartner();
  options.append(duo, difficultyButton, button('Iniciar misión  ▶', start, 'primary'));
  function paint(card: HTMLElement, name: typeof agents[number]) {
    const {outfit, alternate} = wardrobe.appearance(name);
    // Only original static vector paths; no input text is interpolated.
    card.innerHTML = portrait(name, outfit, alternate);
    card.append(name);
  }
  const row = document.createElement('div');
  row.className = 'agents';
  agents.forEach((name, i) => {
    const card = button(name, () => choose(i), 'agent');
    card.style.setProperty('--accent', ['#ffda60', '#cb98ff', '#ff9750', '#81faff'][i]);
    paint(card, name);
    row.append(card);
  });
  function choose(i: number) {
    selected = i;
    const name = agents[i];
    description.textContent = abilities[i];
    stats.replaceChildren();
    const values = [3, [5, 4, 3, 4][i], [4, 5, 4, 4][i]];
    ['Vidas', 'Velocidad', 'Salto'].forEach((label, k) => {
      const bar = document.createElement('span');
      bar.textContent = `${label} ${'▮'.repeat(values[k])}${'▯'.repeat(5 - values[k])}`;
      stats.append(bar);
    });
    wardrobe.mount(wardrobePanel, name, () => {
      paint(row.querySelectorAll('button')[i], name);
    });
    Array.from(row.children).forEach((node, k) => node.setAttribute('aria-pressed', String(i === k)));
  }
  choose(selected);
  panel.insertBefore(row, description);
  panel.insertBefore(stats, description);
  panel.append(wardrobePanel, options);
  panel.querySelector<HTMLButtonElement>('.primary')!.focus({ preventScroll: true });
}

function start() {
  el('watch').hidden = true;
  game = create(agents[selected], agents[second]);
  el('touch').querySelector('button.touch-skill')!.textContent = game.hero === 'Maix' ? 'Demonio' : 'Impulso »';
  panel.classList.remove('selector');
  if (game.partner) setHeroSheet(game.partner.hero, wardrobe.sheet(game.partner.hero, getHeroSheet(game.partner.hero)));
  setHeroSheet(game.hero, wardrobe.sheet(game.hero, getHeroSheet(game.hero)));
  setDifficulty(game, difficulty);
  fruits = new FruitPowers();
  showRescues();
  music.currentTime = 0;
  camera = kick = 0;
  sound.unlock();
  if (mode === 'select') introduction();
  else resume();
  sound.say(game.hero);
}

function introduction() {
  mode = 'cinema';
  inputEnabled(false);
  pauseButton.disabled = true;
  panel.hidden = false;
  el('hud').hidden = el('hint').hidden = true;
  el('help').textContent = 'Enter · Saltar presentación';
  if (!sound.muted) void music.play().catch(() => {});
  prologue(panel, game.secret, () => {
    resume();
    if (document.hidden || !document.hasFocus()) pause('Juego en segundo plano al terminar la presentación');
  });
}

function resume() {
  mode = 'play';
  panel.hidden = true;
  updateHud();
  el('hud').hidden = false;
  pauseButton.disabled = false;
  pauseButton.textContent = 'Pausa';
  el('help').textContent = controls.help();
  inputEnabled(true);
  canvas.focus({ preventScroll: true });
  sound.unlock();
  if (!sound.muted) void music.play().catch(() => {});
}

function pause(reason: string) {
  if (mode !== 'play') return;
  mode = 'pause';
  pauseButton.textContent = 'Seguir';
  if (getComputedStyle(el('touch')).display !== 'none') {
    el('help').textContent = 'Izquierda: mover · Derecha: apuntar y disparar · Tocá Continuar para volver';
  }
  overlay('Pausa', `${reason} · ${game.hero} · ${game.scene}`);
  panel.append(button('Continuar', resume, 'primary'), button('Reiniciar', start), button('Salir al selector', selector));
  panel.querySelector('button')!.focus({ preventScroll: true });
}

function finish() {
  mode = 'end';
  pauseButton.disabled = true;
  awards.record(game.ending);
  const endings: Record<string, string> = {
    Rescate: 'Dos sobrevivientes a bordo. La médica reconoce una tercera voz en la radio.',
    Cuarentena: 'El andén se sella. Del otro lado todavía se escucha una llamada.',
    'Señal restaurada': 'El nido queda en silencio. Por primera vez, la ciudad responde.',
  };
  overlay(game.ending, `${endings[game.ending] ?? ''} ${game.hero} · ${game.score} puntos`);
  if (game.events.includes('win')) sound.say(game.hero, 'win');
  panel.append(button('Reiniciar', start, 'primary'), button('Cambiar agente', selector));
  panel.querySelector('button')!.focus({ preventScroll: true });
}

function shiftAgent(delta: number) {
  const i = (selected + delta + agents.length) % agents.length;
  const card = panel.querySelectorAll<HTMLButtonElement>('.agent')[i];
  card.click();
  card.focus({ preventScroll: true });
}

function menuInput() {
  if (document.hidden || !document.hasFocus()) return;
  const choice = pads.menu();
  if (!choice) return;
  const open = document.querySelector<HTMLDialogElement>('dialog[open]');
  if (open) {
    if (choice === 'back') open.close();
    return;
  }
  if (mode === 'select' && (choice === 'left' || choice === 'right')) {
    shiftAgent(choice === 'right' ? 1 : -1);
  } else if (choice === 'accept') {
    panel.querySelector<HTMLButtonElement>('.primary, .cinema button')?.click();
  } else if (choice === 'back' && mode === 'pause') resume();
  else if (choice === 'back' && mode === 'end') selector();
}

window.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || event.repeat || event.defaultPrevented) return;
  if (mode === 'select' && ['ArrowLeft', 'ArrowRight'].includes(event.code)) {
    event.preventDefault();
    shiftAgent(event.code === 'ArrowRight' ? 1 : -1);
  } else if (mode === 'select' && event.code === 'Enter' && document.activeElement?.matches('.agent')) {
    event.preventDefault();
    start();
  } else if (mode === 'pause' && event.code === 'Escape') {
    event.stopImmediatePropagation();
    resume();
  }
}, true);

const trailer = el('trailer') as HTMLDialogElement;
const movie = trailer.querySelector('video')!;
el('watch').onclick = () => {
  trailer.showModal();
  movie.muted = sound.muted;
  void movie.play().catch(() => { /* Native controls remain available. */ });
};
movie.onended = () => trailer.close();
trailer.onclose = () => {
  movie.pause();
  movie.currentTime = 0;
};

pauseButton.onclick = () => mode === 'play' ? pause('Botón Pausa') : resume();
controls.mount(el('bindings'));
el('awards').onclick = () => {
  pause('Abriste Logros');
  awards.show(document.querySelector('#book ul')!);
  (el('book') as HTMLDialogElement).showModal();
};
el('settings').onclick = () => { pause('Abriste Controles'); dialog.showModal(); };
el('close').onclick = () => dialog.close();
dialog.onclose = () => controls.clear();
el('mute').onclick = () => {
  sound.muted = !sound.muted;
  music.muted = sound.muted;
  if (!sound.muted && mode === 'play') void music.play().catch(() => {});
  el('mute').textContent = sound.muted ? 'Activar sonido' : 'Silenciar';
  el('mute').setAttribute('aria-pressed', String(sound.muted));
};
el('shake').onclick = () => {
  shake = !shake;
  el('shake').textContent = `Vibración: ${shake ? 'sí' : 'no'}`;
  el('shake').setAttribute('aria-pressed', String(shake));
};

function splitScreen() {
  return game.partner && Math.abs(game.partner.player.x - game.player.x) > 276;
}

function splitOffset(x: number) {
  return Math.max(0, Math.min(game.width - 192, Math.round(x) - 96));
}

function showRescues(announce = false) {
  const targets = game.items.filter(item => item.kind === 'rescue');
  const saved = targets.filter(item => item.active);
  const label = targets.length ? `Rescates ${saved.length}/${targets.length}` : '';
  if (announce && saved.length && label !== el('rescues').textContent) {
    for (const item of saved) wardrobe.earn(`${game.hero}:${game.scene}:${item.x}`);
    notify(`Civil a salvo · ${label}`);
    sound.say(game.hero, 'rescue');
  }
  updateLabel('rescues', label);
  el('rescues').hidden = !targets.length;
}

const advance = clock(() => {
  if (mode !== 'play') return;
  const scene = game.scene;
  const offset = splitScreen() ? splitOffset(game.player.x) : Math.round(camera);
  const origin = { x: game.player.x - offset, y: game.player.y - 10 };
  const [input, partner] = pads.read(touch.merge(controls.read(origin)), !!game.partner);
  if (mode !== 'play') return;
  fruits.before(game, input.power || partner.power);
  step(game, input, partner);
  fruits.after(game);
  for (const e of game.events) {
    if (awards.record(e)) notify(e === 'break' ? '★ Demolición' : '★ Bajo el andén');
  }
  if (scene !== game.scene) {
    setDifficulty(game, difficulty);
    showRescues();
    introduction();
  }
  if (game.events.includes('pickup')) showRescues(true);
  const center = game.partner ? (game.player.x + game.partner.player.x) / 2 - 192 : game.player.x - 144;
  const target = Math.max(0, Math.min(game.width - canvas.width, center));
  camera = scene !== game.scene || Math.abs(camera - target) > 260 ? target : camera + (target - camera) * .13;
  sound.play(game.events);
  kick = game.events.some(e => e === 'hit' || e === 'boom') ? 5 : Math.max(0, kick - 1);
  if (game.ending) finish();
});

function frame(now: number) {
  if (mode !== 'play') menuInput();
  advance(now, mode === 'play');
  if (noticeTicks && --noticeTicks === 0) el('notice').hidden = true;
  if (mode !== 'play') {
    requestAnimationFrame(frame);
    return;
  }
  ctx.save();
  ctx.fillStyle = '#081321';
  ctx.fillRect(0, 0, 384, 216);
  if (shake && kick && mode === 'play') ctx.translate(kick % 2 ? 1 : -1, 0);
  const view = (offset: number) => {
    drawWorld(ctx, game, offset);
    fruits.draw(ctx, offset);
    if (pirate) radioCat(ctx, game.player.x - offset, game.player.y, game.tick);
  };
  if (game.partner && splitScreen()) {
    [game.player, game.partner.player].forEach((actor, index) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(index * 192, 0, 192, 216);
      ctx.clip();
      ctx.translate(index * 192, 0);
      view(splitOffset(actor.x));
      ctx.restore();
    });
    ctx.fillStyle = '#82ffbf';
    ctx.fillRect(191, 0, 2, 216);
  } else view(Math.round(camera));
  ctx.restore();
  updateHud();
  requestAnimationFrame(frame);
}

function updateHud() {
  const team = game.partner ? `J1 ${statusLine(game)}  J2 ${statusLine(game.partner)}` : statusLine(game);
  updateLabel('status', `♥ ${game.lives}  ${team}`);
  updateLabel('points', `${fruits.label}  ${game.scene} · ${game.score}`);
  el('hint').hidden = !game.hint;
  updateLabel('hint', game.hint);
}

function statusLine(actor: NonNullable<typeof game.partner>) {
  const p = actor.player;
  const demon = actor.hero !== 'Maix' ? '' : p.demon > 0 ? ` 🔥 ${Math.ceil(p.demon / 60)}s`
    : p.demonCooldown > 0 ? ` ↻ ${Math.ceil(p.demonCooldown / 60)}s` : ' Demonio ✓';
  const guard = actor.hero === 'Muro' ? (p.guardCooldown ? ` ◇${Math.ceil(p.guardCooldown / 60)}s` : ' ◇✓') : '';
  return weapons[actor.weapon] + (p.wounded ? ' ⚠' : '') + (p.shield ? ' ◆' : '') + (p.speed ? ' »' : '') + guard + demon;
}

function updateLabel(id: string, text: string) {
  const node = el(id);
  if (node.textContent !== text) node.textContent = text;
}

loadArt().then(() => {
  selector();
  requestAnimationFrame(frame);
}).catch(() => overlay('No se cargó el arte', 'Comprobá los archivos y recargá la página.'));
