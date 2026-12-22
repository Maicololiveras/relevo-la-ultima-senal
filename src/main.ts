import { prologue as rewind, epilogue } from './rewind.ts';
import { openForge, reward, loadout } from './forge.ts';
import { memory, recall, processRescues } from './memories.ts';
import { openMap } from './atlas.ts';
import { available, completed, complete } from './routes.ts';
import { operation } from './operations.ts';
import { stories } from './stories.ts';
import { interior, interiorNames } from './interiors.ts';
import { giantMission, giantName } from './giant.ts';
import { createCompletion } from './completion.ts';
import { createSeen } from './seen.ts';
import { createCheckpoints } from './checkpoints.ts';
import { progress, mission, load, save, rejoin } from './campaign.ts';
import { radioLine } from './radio.ts';
import { bossNames } from './bosses.ts';
import { briefing } from './briefing.ts';
import { mountMixer } from './mixer.ts';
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
import { Coins } from './coins.ts';
import { equipped, rank, tint } from './wardrobe.ts';
let coins = new Coins();
let fruits = new FruitPowers();
let storage: Storage | undefined;
let difficulty: keyof typeof modes = 'Arcade';
try {
  storage = localStorage;
  const last = storage.getItem('relevo.difficulty');
  if (last === 'Historia' || last === 'Pesadilla') difficulty = last;
} catch { /* Private browsing may deny storage. */ }
const seen = createSeen(storage);
const posts = createCheckpoints(storage);
let replay = false;
const completion = createCompletion(storage);
let inside = 0;
let finalBattle = false;
let suspended: {game:ReturnType<typeof create>, fruits:FruitPowers, coins:Coins, camera:number, track:string, time:number} | undefined;
function recordBook() {
  return completion.status(difficulty,savedRoute().stage,sideProgress());
}

const canvas = document.querySelector('canvas')!;
const ctx = canvas.getContext('2d')!;
ctx.imageSmoothingEnabled = false;
const el = (id: string) => document.getElementById(id)!;
const panel = el('panel');
const dialog = el('keys') as HTMLDialogElement;
const pauseButton = el('pause') as HTMLButtonElement;
const sound = new Sound();
const music = new Audio();
let entry = progress();
const session = new Map<string,ReturnType<typeof progress>>();
music.loop = true;
music.volume = .24;
const controls = new Controls(canvas, pause);
const touch = new TouchPad(el('touch'));
const agents = ['Brasa', 'Tiza', 'Muro', 'Maix'] as const;
const abilities = [
  'La más rápida · F en el aire: impulso en la dirección de movimiento.',
  'Salto alto · Los puentes que activás duran más tiempo.',
  'Paso pesado · Agachate para bloquear un disparo frontal.',
  'Dispará cerca de enemigos. Barra llena + F: Demonio 6 s.',
];
const weapons = ['Pulso', 'Abanico', 'Láser', 'Llama', 'Cohete'];
let selected = 0;
let second = -1;
let pirate = false;
let noticeTicks = 0;
const awards = new Awards();
const pads = new Pads(() => {
  if (mode !== 'play' && mode !== 'main' && mode !== 'select') return;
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
let mode: 'loading' | 'main' | 'select' | 'play' | 'pause' | 'end' | 'cinema' = 'loading';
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

const cleared = new Map<string,number[]>();
function sideProgress() {
  const recent=cleared.get(difficulty);
  if (recent) return recent;
  try { return completed(localStorage,difficulty); } catch { return []; }
}
function clearSide(id:number) {
  const done=new Set(sideProgress());
  try { complete(localStorage,difficulty,id,savedRoute().stage); } catch { /* session only */ }
  done.add(id);
  cleared.set(difficulty,[...done]);
  return reward(wardrobe,difficulty+':side:'+id,id%2?3:6);
}
function atlas() {
  const route=savedRoute();
  const done=sideProgress();
  const book=recordBook();
  openMap(route.stage,done,difficulty,(stage,id)=>{
    if (id ? !available(id,route.stage) || Math.ceil(id/2)!==stage : stage>route.stage) return;
    replay=!id && stage<route.stage;
    entry=replay ? {...progress(),stage} : route;
    game.operation=id;
    start(!replay);
  },book.interior,book.main);
}

function paint(card: HTMLElement, name: typeof agents[number]) {
  const {outfit, alternate} = wardrobe.appearance(name);
  // Only original static vector paths; no input text is interpolated.
  card.innerHTML = portrait(name, outfit, alternate);
}

function mainMenu() {
  if (mode !== 'select') {
    entry = savedRoute();
    replay = false;
  }
  if (mode === 'loading') {
    const team = posts.latest(difficulty,0);
    if (team && posts.canResume(difficulty,entry)) {
      selected = agents.indexOf(team.hero);
      second = team.partner ? agents.indexOf(team.partner) : -1;
    }
  }
  inside = 0;
  finalBattle = false;
  suspended = undefined;
  mode = 'main';
  el('watch').hidden = false;
  camera = kick = 0;
  game = create(agents[selected]);
  pauseButton.disabled = true;
  pauseButton.textContent = 'Pausa';
  el('hud').hidden = el('hint').hidden = true;
  el('help').textContent = '↑ ↓ Elegir · Enter Confirmar · Mando: cruceta y A';
  const summary = overlay('RELEVO', '');
  panel.className = 'home';
  const subtitle = document.createElement('span');
  subtitle.textContent = 'La última señal';
  panel.querySelector('h2')!.append(subtitle);
  const hero = document.createElement('figure');
  const caption = document.createElement('figcaption');
  paint(hero, agents[selected]);
  caption.textContent = 'J1 · ' + agents[selected] + (second < 0 ? '' : '   J2 · ' + agents[second]);
  hero.append(caption);

  const options = document.createElement('div');
  options.className = 'commands';
  const launch = button('Iniciar juego', () => start(!replay), 'primary');
  const secret = button('★ '+giantName,()=>{
    if(!recordBook().unlocked) return;
    finalBattle=true;
    start();
  });
  const route = button('', () => {
    replay = !replay;
    entry = replay ? progress() : savedRoute();
    showRoute();
  });
  function showRoute() {
    const book=recordBook();
    secret.hidden=!book.unlocked;
    summary.textContent = `Sector ${entry.stage}/10 · ${entry.saved}/20 rescates · ${book.total}/50 victorias`;
    const saved = savedRoute();
    const hasPost = posts.canResume(difficulty,saved);
    route.hidden = saved.stage === 1 && !hasPost;
    route.textContent = replay ? 'Usar partida guardada ›' : 'Desde el inicio ›';
    launch.textContent = !replay && hasPost ? 'Continuar partida' : 'Iniciar juego';
  }
  showRoute();
  const difficultyButton = button(`Dificultad: ${difficulty} ›`, () => {
    const list = Object.keys(modes) as (keyof typeof modes)[];
    difficulty = list[(list.indexOf(difficulty) + 1) % list.length];
    replay = false;
    entry = savedRoute();
    showRoute();
    difficultyButton.textContent = `Dificultad: ${difficulty} ›`;
  });
  options.append(launch, button('Elegir personaje', selector), button('Mapa de misiones', atlas),
    button('Forja', () => openForge(wardrobe,agents[selected])), difficultyButton, route, secret);
  panel.append(options, hero, summary);
  launch.focus();
}

function selector() {
  mode = 'select';
  const original = [selected, second];
  el('help').textContent = '← → Elegir agente · ↑ ↓ Opciones · Enter Confirmar · Esc Volver';
  const description = overlay('Elegí tu personaje', abilities[selected]);
  panel.className = 'selector';
  const wardrobePanel = document.createElement('div');
  wardrobePanel.id = 'wardrobe';
  const stats = document.createElement('div');
  stats.className = 'stats';
  const options = document.createElement('div');
  options.className = 'options';
  const duo = button('', () => {
    second = second === agents.length - 1 ? -1 : second + 1;
    showPartner();
  });
  function showPartner() {
    duo.textContent = second < 0 ? '1 jugador ›' : `J2: ${agents[second]} ›`;
    duo.setAttribute('aria-pressed', String(second >= 0));
  }
  showPartner();
  options.append(duo, button('Volver', () => {
    [selected, second] = original;
    mainMenu();
  }, 'back'), button('Confirmar', mainMenu, 'primary'));
  const row = document.createElement('div');
  row.className = 'agents';
  agents.forEach((name, i) => {
    const card = button(name, () => choose(i), 'agent');
    card.style.setProperty('--accent', ['#ffda60', '#cb98ff', '#ff9750', '#81faff'][i]);
    paint(card, name);
    card.append(name);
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
      const card = row.querySelectorAll('button')[i];
      paint(card, name);
      card.append(name);
    });
    Array.from(row.children).forEach((node, k) => node.setAttribute('aria-pressed', String(i === k)));
  }
  choose(selected);
  panel.insertBefore(row, description);
  panel.insertBefore(stats, description);
  panel.append(wardrobePanel, options);
  panel.querySelector<HTMLButtonElement>('.primary')!.focus({ preventScroll: true });
}

function start(resumePost=false) {
  el('watch').hidden = true;
  game = finalBattle ? giantMission(agents[selected],agents[second],difficulty)
    : inside ? interior(inside,agents[selected],agents[second],difficulty,Math.random)
    : game.operation ? operation(game.operation,agents[selected],agents[second],difficulty)
    : mission(entry, agents[selected], agents[second], difficulty);
  game.gear=loadout(wardrobe);
  const clothing=equipped(wardrobe,'clothing'), armor=equipped(wardrobe,'armor');
  const weapon=Number(equipped(wardrobe,'weapon').at(-1));
  game.weapon=weapon===5 ? 0 : weapon===6 ? 2 : weapon;
  if(game.partner)game.partner.weapon=game.weapon;
  game.gear.kit={
    ranks:Array.from({length:7},(_,i)=>rank(wardrobe,'weapon'+i)),
    colors:Array.from({length:7},(_,i)=>tint(wardrobe,'weapon'+i)),
    clothing:Number(clothing.at(-1)),armor:Number(armor.at(-1)),
    clothTint:tint(wardrobe,clothing),armorTint:tint(wardrobe,armor),
    mobility:rank(wardrobe,clothing),protection:rank(wardrobe,armor)
  };
  coins=new Coins();
  try { storage?.setItem('relevo.difficulty',difficulty); } catch { /* Session only. */ }
  const restored = !finalBattle && resumePost
    && posts.restore(game,difficulty,entry,inside);
  el('touch').querySelector('button.touch-skill')!.textContent = game.hero === 'Maix' ? 'Demonio' : 'Impulso »';
  panel.className = '';
  if (game.partner) setHeroSheet(game.partner.hero, wardrobe.sheet(game.partner.hero, getHeroSheet(game.partner.hero)));
  setHeroSheet(game.hero, wardrobe.sheet(game.hero, getHeroSheet(game.hero)));
  fruits = new FruitPowers();
  showRescues();
  music.src = 'artifacts/audio/' + String(game.stage).padStart(2,'0') + '.mp3';
  kick = 0;
  camera = Math.max(0,Math.min(game.width-canvas.width,game.player.x-144));
  if (restored) notify('Partida recuperada · Puesto ' + postNumber());
  sound.unlock();
  if (!inside && !finalBattle && (mode === 'main' || mode === 'play' || mode === 'cinema')) introduction();
  else resume();
  sound.say(game.hero);
}

function introduction(rescued?:ReturnType<typeof processRescues>) {
  mode = 'cinema';
  inputEnabled(false);
  pauseButton.disabled = true;
  panel.hidden = false;
  el('hud').hidden = el('hint').hidden = true;
  el('help').textContent = 'Enter · Saltar presentación';
  const complete = () => {
    resume();
    if (document.hidden || !document.hasFocus()) pause('Juego en segundo plano al terminar la presentación');
  };
  const scene=rescued ?? memory(game.stage,game.secret?'nest':'start',!!game.operation);
  if(scene) {
    music.pause();
    panel.replaceChildren();
    seen.play(scene.file,finish=>recall(scene,sound.muted?0:movie.volume,finish),()=>{
      if(!rescued) return present();
      if(game.ending==='Etapa superada') start(!replay);
      else complete();
    });
  } else present();

  function present() {
    if (!sound.muted) void music.play().catch(() => {});
    showIntro(complete);
  }
}

function showIntro(complete:()=>void) {
  if (game.operation) {
    const side=stories[game.operation-1];
    overlay(side.title,side.story+' '+side.objective);
    panel.append(button('Desplegar ▶',complete,'primary'));
    panel.querySelector('button')!.focus();
  } else if (!game.secret && game.stage===1) {
    panel.replaceChildren();
    music.pause();
    seen.play('rewind',finish=>rewind(finish,sound.muted?0:movie.volume),()=>{
      if (!sound.muted) void music.play().catch(()=>{});
      seen.play('anden',finish=>prologue(panel,false,finish),complete);
    });
  } else if (game.secret) seen.play('nido',finish=>prologue(panel,true,finish),complete);
  else seen.play('briefing:'+game.stage,finish=>briefing(panel,game.stage,finish),complete);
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

function enterInterior(id:number) {
  suspended={game,fruits,coins,camera,track:music.src,time:music.currentTime};
  inside=id;
  start(true);
}

function returnToSector() {
  if(!suspended)return;
  ({game,fruits,coins,camera}=suspended);
  music.src=suspended.track;
  music.currentTime=suspended.time;
  suspended=undefined;
  inside=kick=0;
  showRescues();
  resume();
}

function pause(reason: string) {
  if (mode !== 'play') return;
  mode = 'pause';
  pauseButton.textContent = 'Seguir';
  if (getComputedStyle(el('touch')).display !== 'none') {
    el('help').textContent = 'Izquierda: mover · Derecha: apuntar y disparar · Tocá Continuar para volver';
  }
  overlay('Pausa', `${reason} · ${game.hero} · ${game.scene}`);
  panel.append(button('Continuar', resume, 'primary'), button('Reiniciar', () => start()), button('Menú principal', mainMenu));
  if (inside) panel.append(button('Volver al sector',returnToSector));
  else if(!finalBattle && !game.operation && !game.secret) {
    const book=recordBook();
    for(const id of [game.stage*2-1,game.stage*2]) {
      const tag=book.interior.includes(id)?'✓ ':posts.latest(difficulty,0,id)?'Continuar · ':'';
      panel.append(button(tag+'Subnivel '+(id%2?'A':'B')+' · '+interiorNames[id-1],()=>enterInterior(id)));
    }
  }
  panel.querySelector('button')!.focus({ preventScroll: true });
}

function finish() {
  mode = 'end';
  pauseButton.disabled = true;
  if (inside || finalBattle) {
    const won=game.ending!=='Game Over' && (game.ending==='Etapa superada'||game.events.includes('win')||game.ending==='Sol extinguido');
    const persistent=!won || !inside || completion.record(difficulty,'interior',inside);
    if (won && inside) posts.clear(difficulty,0,inside);
    const book=recordBook();
    const title=won ? (inside?'Subnivel superado':'Sol extinguido') : game.ending;
    const detail=finalBattle && won ? 'El Sol Hueco se apagó. Por primera vez, la radio está en silencio.' :
      game.scene+' · '+book.total+'/50 victorias'+(!persistent?' · Solo en esta pestaña':'');
    overlay(title,detail);
    if(inside)panel.append(button('Volver al sector',returnToSector,'primary'));
    if(!won)panel.append(button('Reintentar',()=>start(),inside?'':'primary'));
    panel.append(button('Menú principal',mainMenu));
    panel.querySelector('button')!.focus();
    return;
  }
  if (game.operation) {
    const id=game.operation;
    const won=game.ending==='Operación completada';
    const side=stories[id-1];
    if (won) posts.clear(difficulty,id);
    const credits=won ? clearSide(id) : 0;
    overlay(game.ending,won ? side.ending+(credits?' · +'+credits+' créditos':'') : side.objective);
    panel.append(button('Mapa de misiones',()=>{mainMenu();atlas()},'primary'),button('Reintentar',()=>start()),button('Menú principal',mainMenu));
    panel.querySelector('button')!.focus();
    return;
  }
  if (game.events.includes('win')) {
    completion.record(difficulty,'main',game.stage);
    if (!replay) posts.clear(difficulty,0);
  }
  awards.record(game.ending);
  const credits=game.events.includes('win') ? reward(wardrobe,difficulty+':main:'+game.stage,6) : 0;
  overlay(game.ending, `${epilogue(game.ending)} ${game.hero} · ${game.saved}/20 rescates · ${game.score} puntos`+(credits?' · +'+credits+' créditos':''));
  if (game.events.includes('win')) sound.say(game.hero, 'win');
  panel.append(button('Reiniciar', () => start(), 'primary'), button('Menú principal', mainMenu));
  panel.querySelector('button')!.focus({ preventScroll: true });
}

function shiftAgent(delta: number) {
  const i = (selected + delta + agents.length) % agents.length;
  const card = panel.querySelectorAll<HTMLButtonElement>('.agent')[i];
  card.click();
  card.focus({ preventScroll: true });
}

function moveFocus(root: ParentNode, delta: number) {
  const controls = Array.from(root.querySelectorAll<HTMLElement>('button:enabled, input:enabled'))
    .filter(node => node.getClientRects().length);
  const current = controls.findIndex(node => node === document.activeElement);
  controls[(current + delta + controls.length) % controls.length]?.focus();
}

function navigate(choice: 'left'|'right'|'up'|'down'|'accept'|'back') {
  const focused = document.activeElement;
  const horizontal = choice === 'left' || choice === 'right';
  const delta = choice === 'right' || choice === 'down' ? 1 : -1;
  const open = document.querySelector<HTMLDialogElement>('dialog[open]');
  if (open) {
    if (choice === 'back' || (choice === 'accept' && open.hasAttribute('data-memory'))) open.close();
    else if (open.matches('.atlas')) {
      if (choice === 'accept') open.querySelector<HTMLButtonElement>('section button')!.click();
      else open.querySelector('.atlas-chart')!.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Arrow' + choice[0].toUpperCase() + choice.slice(1), bubbles: true
      }));
    } else if (choice === 'accept') {
      if (focused instanceof HTMLButtonElement) focused.click();
    } else if (horizontal && focused instanceof HTMLInputElement && focused.type === 'range') {
      focused.stepUp(delta * 5);
      focused.dispatchEvent(new Event('input'));
    } else moveFocus(open, delta);
    return;
  }
  if (choice === 'back') {
    if (mode === 'pause') resume();
    else if (mode === 'end') mainMenu();
    else if (mode === 'select') panel.querySelector<HTMLButtonElement>('.back')!.click();
  } else if (choice === 'accept') {
    if (mode === 'select' && focused?.matches('.agent[aria-pressed=true]')) mainMenu();
    else if (focused instanceof HTMLButtonElement) focused.click();
    else panel.querySelector<HTMLButtonElement>('.primary, .cinema button')?.click();
  } else if (mode === 'select' && horizontal) {
    shiftAgent(delta);
  } else if (mode !== 'cinema') moveFocus(document.querySelector('main')!, delta);
}

function menuInput() {
  if (document.hidden || !document.hasFocus()) return;
  const choice = pads.menu(mode === 'pause' && !document.querySelector('dialog[open]'));
  if (choice) navigate(choice);
}

window.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || event.defaultPrevented ||
      mode === 'play' || mode === 'cinema' || mode === 'loading') return;
  const arrows = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' } as const;
  const choice = arrows[event.code as keyof typeof arrows];
  if (choice || event.code === 'Escape' || event.code === 'Enter') {
    event.preventDefault();
    if (mode === 'pause' && event.code === 'Escape') event.stopImmediatePropagation();
    if (!event.repeat) navigate(choice ?? (event.code === 'Escape' ? 'back' : 'accept'));
  }
}, true);

const trailer = el('trailer') as HTMLDialogElement;
const movie = trailer.querySelector('video')!;
const mixer = el('mixer') as HTMLDialogElement;
mountMixer(mixer,sound,music,movie);
el('volume').onclick = () => { pause('Abriste Volumen'); mixer.showModal(); };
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
  const hunt=game.operation && game.operation%2===0;
  const label = hunt ? 'Élites '+(2-game.enemies.filter(e=>e.special && e.special>=15).length)+'/2' : targets.length ? `Rescates ${saved.length}/${targets.length}` : '';
  if (announce && saved.length && label !== el('rescues').textContent) {
    notify(`Civil a salvo · ${label}`);
    sound.say(game.hero, 'rescue');
  }
  updateLabel('rescues', label);
  el('rescues').hidden = !targets.length && !hunt;
}

function savedRoute() {
  // Session entries exist only while the disk refuses them; another tab may be ahead.
  const recent = session.get(difficulty);
  let disk = progress();
  try { disk = load(localStorage, difficulty); } catch { /* Session only. */ }
  return recent && recent.stage >= disk.stage ? recent : disk;
}

function postNumber() {
  return game.items.filter(i=>i.kind==='checkpoint' && i.x<=game.checkpoint).length;
}

const advance = clock(() => {
  if (mode !== 'play') return;
  const scene = game.scene;
  const offset = splitScreen() ? splitOffset(game.player.x) : Math.round(camera);
  const jitter=shake && kick ? (kick%2?1:-1) : 0;
  const origin = { x: game.player.x - offset + jitter, y: game.player.y - 10 };
  const [input, partner] = pads.read(touch.merge(controls.read(origin)), !!game.partner);
  if (mode !== 'play') return;
  fruits.before(game, input.power || partner.power);
  const previousSaved=game.saved;
  const previousPost=game.checkpoint;
  coins.before(game);
  step(game, input, partner);
  const collected=coins.after(game,!!inside || game.secret);
  if(collected) {
    wardrobe.collectCoins(collected);
    notify('+'+collected+' ◈'+(inside || game.secret ? ' · Caverna ×2' : ''));
  }
  fruits.after(game);
  for (const e of game.events) {
    if (awards.record(e)) notify(e === 'break' ? '★ Demolición' : '★ Bajo el andén');
  }
  const rescued=processRescues(game,previousSaved,wardrobe);
  if (previousPost!==game.checkpoint && !game.secret && (!replay||inside) && !game.ending) {
    if (posts.save(game,difficulty,entry,inside)) {
      const label = posts.isPersistent(difficulty,game.operation,inside) ? 'Guardado' : 'Solo en esta pestaña';
      notify(label+' · Puesto '+postNumber());
    }
  }
  if (game.events.includes('pickup')) showRescues(true);
  if (finalBattle && !game.ending && !game.enemies.length) {
    game.ending='Sol extinguido';
    sound.play(['win']);
  }
  if ((inside || finalBattle) && game.ending) return finish();
  if (game.ending === 'Etapa superada') {
    completion.record(difficulty,'main',game.stage);
    const credits=reward(wardrobe,difficulty+':main:'+game.stage,6);
    const next = rejoin(progress(game), savedRoute());
    ({ entry, replay } = next);
    let persistent = true;
    if (next.store) {
      session.set(difficulty, entry);
      try {
        save(localStorage, difficulty, entry);
        session.delete(difficulty);
        // The old post is the last recovery point until the new sector is on disk.
        posts.clear(difficulty,0);
      } catch { persistent = false; }
    }
    if(rescued) introduction(rescued);
    else start(!replay);
    sound.play(['stage']);
    if (credits) notify('Misión cumplida · +'+credits+' créditos');
    if (!persistent) notify('Avance guardado solo en esta sesión');
    return;
  }
  if (game.events.includes('boss')) {
    const theme = game.stage === 10 ? 'mutacion-finale' : [2,5,7].includes(game.stage) ? 'mutacion-industrial'
      : [3,4,6,9].includes(game.stage) ? 'mutacion-alien' : 'boss';
    music.src = 'artifacts/audio/' + theme + '.mp3';
    if (!sound.muted) void music.play().catch(() => {});
  }
  if (game.events.includes('boss') || game.events.includes('mutation')) {
    const changing=game.events.includes('mutation');
    const call=radioLine(game.hero,game.stage,changing);
    if (changing) sound.mutation(game.stage);
    sound.say(game.hero,undefined,call);
    notify(finalBattle ? giantName : changing ? call : bossNames[game.stage-1]);
  }
  if (scene !== game.scene) {
    music.src = 'artifacts/audio/estacion.wav';
    setDifficulty(game, difficulty);
    showRescues();
    introduction();
  }
  if (game.operation && game.events.includes('boom')) showRescues(true);
  const center = game.partner ? (game.player.x + game.partner.player.x) / 2 - 192 : game.player.x - 144;
  const target = Math.max(0, Math.min(game.width - canvas.width, center));
  camera = scene !== game.scene || Math.abs(camera - target) > 260 ? target : camera + (target - camera) * .13;
  sound.play(game.events);
  kick = game.events.some(e => e === 'hit' || e === 'boom') ? 5 : Math.max(0, kick - 1);
  if (game.ending) finish();
  else if(rescued) introduction(rescued);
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
    coins.draw(ctx,offset);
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
  updateLabel('status', `♥ ${game.lives}  ${team} · ◈ ${wardrobe.credits}`);
  updateLabel('points', `${fruits.label}  ${game.scene} · ${game.score}`);
  el('hint').hidden = !game.hint;
  updateLabel('hint', game.hint);
}

function statusLine(actor: NonNullable<typeof game.partner>) {
  const p = actor.player;
  const demon = actor.hero !== 'Maix' ? '' : p.demon > 0 ? ` 🔥 ${Math.ceil(p.demon / 60)}s`
    : p.demonMeter < 100 ? ` Demonio ${p.demonMeter}%` : ' Demonio ✓';
  const guard = actor.hero === 'Muro' ? (p.guardCooldown ? ` ◇${Math.ceil(p.guardCooldown / 60)}s` : ' ◇✓') : '';
  return weapons[actor.weapon] + (p.wounded ? ' ⚠' : '') + (p.shield ? ' ◆' : '') + (p.speed ? ' »' : '') + guard + demon;
}

function updateLabel(id: string, text: string) {
  const node = el(id);
  if (node.textContent !== text) node.textContent = text;
}

loadArt().then(() => {
  mainMenu();
  requestAnimationFrame(frame);
}).catch(() => overlay('No se cargó el arte', 'Comprobá los archivos y recargá la página.'));
