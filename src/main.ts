import { epilogue } from './rewind.ts';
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
import { createTips } from './tips.ts';
import { createCheckpoints } from './checkpoints.ts';
import { progress, mission, newest, rejoin } from './campaign.ts';
import { radioLine } from './radio.ts';
import { bossNames } from './bosses.ts';
import { stageNames } from './levels.ts';
import { briefing, finale, paint as paintScene, prologue as openStory, reveal } from './briefing.ts';
import { createPatrol, type Finale } from './saga.ts';
import { openArchive } from './archive.ts';
import { mountMixer } from './mixer.ts';
import { create, step } from './game.ts';
import { drawWorld, caveBook, loadArt } from './render.ts';
import { clock } from './clock.ts';
import { prologue } from './cinema.ts';
import { Controls } from './input.ts';
import { Sound } from './audio.ts';
import { getHeroSheet, setHeroSheet } from './animation.ts';
import { Wardrobe } from './wardrobe.ts';
import { plates } from './kit.ts';
import { portrait } from './portraits.ts';
import { modes, rules, setDifficulty } from './difficulty.ts';

import { FruitPowers } from './fruit.ts';
import { TouchPad } from './touch.ts';
import { Pads } from './pads.ts';
import { Awards, radioCat } from './awards.ts';
const wardrobe = new Wardrobe();
import { Coins } from './coins.ts';
import { caveAt, drawGloom, placeCaves } from './caves.ts';
import { Director, scatter } from './director.ts';
import { equipped, rank, tint } from './wardrobe.ts';
let coins = new Coins();
let director: Director | undefined;
let crouched = [true, true];
let fruits = new FruitPowers();
let storage: Storage | undefined;
let difficulty: keyof typeof modes = 'Arcade';
try {
  storage = localStorage;
  const last = storage.getItem('relevo.difficulty');
  if (last === 'Historia' || last === 'Pesadilla') difficulty = last;
} catch { /* Private browsing may deny storage. */ }
const seen = createSeen(storage);
const tips = createTips(seen);
const posts = createCheckpoints(storage);
let replay = false;
const completion = createCompletion(storage);
let inside = 0;
let finalBattle = false;
let suspended: {game:ReturnType<typeof create>, fruits:FruitPowers, coins:Coins, director?:Director, camera:number, track:string, time:number} | undefined;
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
const session = new Map<string,{entry:ReturnType<typeof progress>, persistent:boolean}>();
music.loop = true;
music.volume = .24;
const controls = new Controls(canvas, pause);
const touch = new TouchPad(el('touch'));
const stage = document.querySelector<HTMLElement>('.screen')!;
const phone = matchMedia('(pointer: coarse)');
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
let noticeEnd = 0;
const awards = new Awards();
const pads = new Pads(() => {
  if (mode !== 'play' && mode !== 'main' && mode !== 'select') return;
  pirate = !pirate;
  awards.record('konami');
  notify(pirate ? '★ Frecuencia pirata · Gato de rescate' : 'Señal normal');
}, () => pause('Start del mando'));

// A title over live play: it never stops the game.
let announced = true;
function banner(kicker: string, title: string, line: string, danger = false) {
  const node = el('banner');
  node.className = danger ? 'danger' : '';
  node.replaceChildren(...[['span', kicker], ['strong', title], ['em', line]].map(([tag, text]) =>
    Object.assign(document.createElement(tag), { textContent: text })));
  node.hidden = false;
  void node.offsetWidth; // Restart the entrance animation.
  node.classList.add('show');
  node.onanimationend = event => { if (event.target === node) node.hidden = true; };
}
function announce() {
  if (announced) return;
  announced = true;
  const [title, line] = finalBattle ? [giantName, 'Derribá al coloso'] : inside ? [interiorNames[inside-1], 'Infestada: vencé al guardián y salí con vida']
    : game.operation ? [stories[game.operation-1].title, stories[game.operation-1].objective]
    : [stageNames[game.stage-1], 'Rescatá a los dos civiles y llegá a la salida'];
  const place = finalBattle ? 'ÓRBITA' : inside ? 'CAVERNA ' + (inside%2 ? 'A' : 'B') : game.operation ? 'OPERACIÓN ' + game.operation : 'SECTOR ' + game.stage;
  banner(place + ' · ' + difficulty.toUpperCase(), title, line);
}

function notify(message: string, ms = 2500) {
  el('notice').hidden = false;
  el('notice').textContent = message;
  noticeEnd = performance.now() + ms;
}

// Phones play edge to edge: wide with the controls at the sides, or tall with them under the picture.
let turned = false;
let asked = false;
let waiting = false;
function layout() {
  const playing = phone.matches && mode !== 'main' && mode !== 'select' && mode !== 'loading';
  const tall = innerHeight > innerWidth;
  if (!tall) turned = false;
  touch.turned = turned;
  if (playing) stage.dataset.layout = tall && !turned ? 'tall' : 'wide';
  else delete stage.dataset.layout;
  stage.classList.toggle('turned', playing && turned);
  document.body.classList.toggle('playing', playing);
}
async function landscape() {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await (screen.orientation as ScreenOrientation & { lock(kind: string): Promise<void> }).lock('landscape');
    return true;
  } catch { return false; } // iPhone offers neither.
}
async function turn() {
  if (innerHeight > innerWidth && !turned && !await landscape()) turned = true;
  else if (turned) turned = false;
  else if (document.fullscreenElement) {
    screen.orientation.unlock?.();
    await document.exitFullscreen().catch(() => {});
  } else await landscape();
  layout();
}
addEventListener('resize', layout);
phone.addEventListener('change', layout);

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

// The first press asks, the second one acts. Moving away cancels.
function confirmButton(label: string, warning: string, action: () => void) {
  const node = button(label, () => {
    if (node.textContent === warning) return action();
    node.textContent = warning;
  });
  node.onblur = () => { node.textContent = label; };
  return node;
}
function leaveButton() {
  return suspended ? confirmButton('Menú principal', '¿Salir? Perdés lo que no se guardó', mainMenu) : button('Menú principal', mainMenu);
}
function postButton() {
  const held = game.ending === 'Game Over' && !finalBattle && (inside || game.operation
    ? posts.latest(difficulty, inside ? 0 : game.operation, inside) : !replay && posts.canResume(difficulty, entry));
  return held ? [button('Volver al puesto', () => {
    start(true);
    game.lives = Math.max(rules[difficulty].lives, game.lives);
  }, 'primary')] : [];
}

function overlay(title: string, caption: string) {
  inputEnabled(false);
  el('notice').hidden = true;
  el('hint').hidden = true;
  el('banner').hidden = true;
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
  game = create(agents[selected], agents[second]);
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
  const bars = document.createElement('div');
  bars.className = 'progress';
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
    bars.replaceChildren(...([['Misiones', book.main.length, 10], ['Operaciones', sideProgress().length, 20], ['Subniveles', book.interior.length, 20]] as const).map(([name, count, size]) => {
      const node = document.createElement('div');
      node.innerHTML = `<span>${name}</span><strong>${count}/${size}</strong><i style="--done:${count / size}"></i>`;
      return node;
    }));
    secret.textContent=(completion.beaten(difficulty)?'✓ ':'★ ')+giantName;
    summary.textContent = `Sector ${entry.stage}/10 · ${stageNames[entry.stage-1]} · ${entry.saved}/20 rescates · ${book.total}/50 victorias · ◈ ${wardrobe.credits}\n${difficulty}: ${rules[difficulty].about}`;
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
  const archive = button('Archivo de Maix', () => openArchive(savedRoute().stage, seen, () => sound.muted ? 0 : movie.volume, replayScene));
  options.append(launch, button('Elegir personaje', selector), button('Mapa de misiones', atlas),
    button('Forja', () => openForge(wardrobe,agents[selected])), difficultyButton, route, archive, secret);
  panel.append(options, hero, bars, summary);
  for (const name of [game.hero, ...(game.partner ? [game.partner.hero] : [])]) setHeroSheet(name, wardrobe.sheet(name, getHeroSheet(name)));
  patrolFrame = 0;
  patrol = createPatrol(savedRoute().stage, { hero: game.hero, partner: game.partner, gear: worn() });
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

// Loadout, colors and ranks as the simulation and the drawings expect them.
function worn(): typeof game.gear {
  const clothing=equipped(wardrobe,'clothing'), armor=equipped(wardrobe,'armor');
  return {...loadout(wardrobe),kit:{
    ranks:Array.from({length:7},(_,i)=>rank(wardrobe,'weapon'+i)),
    colors:Array.from({length:7},(_,i)=>tint(wardrobe,'weapon'+i)),
    clothing:Number(clothing.at(-1)),armor:Number(armor.at(-1)),
    clothTint:tint(wardrobe,clothing),armorTint:tint(wardrobe,armor),
    mobility:rank(wardrobe,clothing),protection:rank(wardrobe,armor)
  }};
}

// The archive replays scenes without touching any progress.
function replayScene(play: (panel: HTMLElement, team: typeof game, done: () => void) => void) {
  mode = 'cinema';
  panel.className = '';
  panel.replaceChildren();
  play(panel, Object.assign(create(agents[selected], agents[second]), { gear: worn() }), mainMenu);
}

function start(resumePost=false) {
  // The press that starts the game may also ask for the whole screen, once.
  if (phone.matches && !asked) { asked = true; void landscape().then(layout); }
  el('watch').hidden = true;
  game = finalBattle ? giantMission(agents[selected],agents[second],difficulty)
    : inside ? interior(inside,agents[selected],agents[second],difficulty,Math.random)
    : game.operation ? operation(game.operation,agents[selected],agents[second],difficulty)
    : mission(entry, agents[selected], agents[second], difficulty);
  game.gear=worn();
  const weapon=Number(equipped(wardrobe,'weapon').at(-1));
  game.weapon=weapon===5 ? 0 : weapon===6 ? 2 : weapon;
  if(game.partner)game.partner.weapon=game.weapon;
  game.gear.armor+=plates(game.gear.kit!.armor);
  // System notices can cover a phone's first seconds: nothing moves before the player does.
  waiting = phone.matches && mode === 'main';
  if (waiting) game.hint = 'Tocá un control para empezar';
  coins=new Coins();
  if (!finalBattle) scatter(game, Math.random);
  director = finalBattle ? undefined : new Director(difficulty, inside ? 'cave' : game.operation ? 'operation' : 'sector', Math.random);
  if (!finalBattle) game.caves = placeCaves(game);
  caveBook.done = new Set(recordBook().interior);
  announced=false;
  try { storage?.setItem('relevo.difficulty',difficulty); } catch { /* Session only. */ }
  const restored = !finalBattle && resumePost
    && posts.restore(game,difficulty,entry,inside);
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
    reveal(panel,game,stories[game.operation-1],complete);
  } else if (!game.secret && game.stage===1) {
    seen.play('opening',finish=>openStory(panel,game,()=>sound.muted?0:movie.volume,(hero,line)=>sound.say(hero,undefined,line),finish),complete);
  } else if (game.secret) seen.play('nido',finish=>prologue(panel,true,finish),complete);
  else seen.play('intro:'+game.stage,
    finish=>briefing(panel,game,line=>sound.say(game.hero,undefined,line),finish),complete);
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
  announce();
}

function enterInterior(id:number) {
  suspended={game,fruits,coins,director,camera,track:music.src,time:music.currentTime};
  inside=id;
  start(true);
}

function returnToSector() {
  if(!suspended)return;
  ({game,fruits,coins,director,camera}=suspended);
  music.src=suspended.track;
  music.currentTime=suspended.time;
  suspended=undefined;
  crouched=[true,true];
  inside=kick=0;
  showRescues();
  resume();
}

function pause(reason: string) {
  if (mode !== 'play') return;
  mode = 'pause';
  pauseButton.textContent = 'Seguir';
  overlay('Pausa', `${reason} · ${game.hero} · ${game.scene}`);
  panel.append(button('Continuar', resume, 'primary'),
    confirmButton('Reiniciar', '¿Reiniciar desde el principio?', () => start()), leaveButton());
  if (inside) panel.append(button('Volver al sector',returnToSector));
  else if(!finalBattle && !game.secret) {
    const book=recordBook();
    for(const {id} of game.caves) {
      const tag=book.interior.includes(id)?'✓ ':posts.latest(difficulty,0,id)?'Continuar · ':'';
      panel.append(button(tag+'Subnivel '+(id%2?'A':'B')+' · '+interiorNames[id-1],()=>enterInterior(id)));
    }
  }
  // The page header is out of sight on phones.
  if (phone.matches) panel.append(...['volume', 'mute'].map(id => button(el(id).textContent!, () => { el(id).click(); pauseLabels(); })));
  panel.querySelector('button')!.focus({ preventScroll: true });
}
function pauseLabels() {
  panel.querySelector('button:last-child')!.textContent = el('mute').textContent;
}

function finish() {
  mode = 'end';
  pauseButton.disabled = true;
  if (inside || finalBattle) {
    const won=game.ending!=='Game Over' && (game.ending==='Etapa superada'||game.events.includes('win')||game.ending==='Sol extinguido');
    const persistent=!won || (inside ? completion.record(difficulty,'interior',inside) : completion.record(difficulty,'giant',1));
    const credits=!won ? 0 : finalBattle ? reward(wardrobe,difficulty+':giant',10) : reward(wardrobe,difficulty+':interior:'+inside,5);
    if (won && inside) posts.clear(difficulty,0,inside);
    const closing = () => {
    const book=recordBook();
    const title=won ? (inside?'Subnivel superado':'Sol extinguido') : game.ending;
    const detail=(finalBattle && won ? 'El Sol Hueco se apagó. Por primera vez, la radio está en silencio.' :
      game.scene+' · '+book.total+'/50 victorias')+(credits?' · +'+credits+' créditos':'')+(!persistent?' · Solo en esta pestaña':'');
    overlay(title,detail);
    const post=postButton();
    panel.append(...post);
    if(inside)panel.append(button('Volver al sector',returnToSector,post.length?'':'primary'));
    if(!won)panel.append(button('Reintentar',()=>start(),inside?'':'primary'));
    panel.append(leaveButton());
    panel.querySelector('button')!.focus();
    };
    if (won && finalBattle) return seen.play('ending:Sol extinguido', done => act(done, 'Sol extinguido'), closing);
    return closing();
  }
  if (game.operation) {
    const id=game.operation;
    const won=game.ending==='Operación completada';
    const side=stories[id-1];
    if (won) posts.clear(difficulty,id);
    const credits=won ? clearSide(id) : 0;
    overlay(game.ending,won ? side.ending+(credits?' · +'+credits+' créditos':'') : side.objective);
    const post=postButton();
    panel.append(...post,button('Mapa de misiones',()=>{mainMenu();atlas()},post.length?'':'primary'),button('Reintentar',()=>start()),button('Menú principal',mainMenu));
    panel.querySelector('button')!.focus();
    return;
  }
  if (game.events.includes('win')) {
    completion.record(difficulty,'main',game.stage);
    if (!replay) posts.finish(difficulty, savedRoute());
  }
  awards.record(game.ending);
  const credits=game.events.includes('win') ? reward(wardrobe,difficulty+':main:'+game.stage,6) : 0;
  if (game.events.includes('win')) return seen.play('ending:'+game.ending, done => act(done, game.ending as Finale), () => results(credits));
  results(credits);
}

// Show an acted ending, then return to the menus.
function act(done: () => void, ending: Finale) {
  mode = 'cinema';
  inputEnabled(false);
  panel.hidden = false;
  panel.className = '';
  el('hud').hidden = el('hint').hidden = el('banner').hidden = el('notice').hidden = true;
  finale(panel, ending, game, () => { mode = 'end'; done(); });
}

function results(credits: number) {
  overlay(game.ending, `${epilogue(game.ending)} ${game.hero} · ${game.saved}/20 rescates · ${game.score} puntos`+(credits?' · +'+credits+' créditos':''));
  if (game.events.includes('win')) sound.say(game.hero, 'win');
  const post = postButton();
  panel.append(...post, button('Reiniciar', () => start(), post.length ? '' : 'primary'), button('Menú principal', mainMenu));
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
    else if (mode === 'end') suspended ? returnToSector() : mainMenu();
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

for (const [name, label, title, act] of [['pause', '❚❚', 'Pausa', () => pause('Botón Pausa')], ['turn', '⟳', 'Girar o pantalla completa', turn]] as const) {
  const node = button(label, () => void act(), 'touch-' + name);
  node.setAttribute('aria-label', title);
  el('touch').append(node);
}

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
  const label = hunt ? 'Élites '+(2-game.enemies.filter(e=>e.special && e.special>=15 && e.special<=17).length)+'/2' : targets.length ? `Rescates ${saved.length}/${targets.length}` : '';
  if (announce && saved.length && label !== el('rescues').textContent) {
    notify(`Civil a salvo · ${label}`);
    sound.say(game.hero, 'rescue');
  }
  updateLabel('rescues', label);
  el('rescues').hidden = !targets.length && !hunt;
}

function savedRoute() {
  const disk = posts.campaign(difficulty);
  const route = newest(session.get(difficulty), disk);
  // Remember what was read, in case storage stops answering later.
  if (route === disk) session.set(difficulty, { entry: disk, persistent: true });
  return route;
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
  if (waiting && !(input.weapon >= 0 || Object.values(input).includes(true) || Object.values(partner).includes(true))) return;
  waiting = false;
  fruits.before(game, input.power || partner.power);
  const previousSaved=game.saved;
  const previousPost=game.checkpoint;
  coins.before(game);
  step(game, input, partner);
  director?.tick(game, splitScreen() && game.partner
    ? [game.player, game.partner.player].map(p => [splitOffset(p.x), splitOffset(p.x) + 192]) : [[camera, camera + 384]]);
  // A fresh press on a mouth; the running sector waits outside.
  const mouth = !game.ending && ((input.down && !crouched[0] && caveAt(game.caves, game.player)) ||
    (partner.down && !crouched[1] && game.partner && caveAt(game.caves, game.partner.player)));
  crouched = [input.down, partner.down];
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
  if (!noticeEnd) {
    const tip = tips.next(game);
    if (tip) notify('Consejo · ' + tip, 4500);
  }
  if (finalBattle && !game.ending && !game.enemies.length) {
    game.ending='Sol extinguido';
    sound.play(['win']);
  }
  if ((inside || finalBattle) && game.ending) return finish();
  if (game.ending === 'Etapa superada') {
    completion.record(difficulty,'main',game.stage);
    const credits=reward(wardrobe,difficulty+':main:'+game.stage,6);
    const saved = savedRoute();
    const next = rejoin(progress(game), saved, posts.resumable(difficulty, saved));
    ({ entry, replay } = next);
    let persistent = true;
    if (next.store) {
      persistent = posts.advance(difficulty, entry);
      session.set(difficulty, { entry, persistent });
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
    if (changing) notify(call,3500);
    else banner('PELIGRO', finalBattle ? giantName : bossNames[game.stage-1], game.hero+': '+call, true);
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
  else if(rescued && !seen.has(rescued.file)) introduction(rescued);
  else if (mouth) enterInterior(mouth.id);
});

// Half rate is enough behind a menu, and one still picture when motion is reduced.
let patrol: ReturnType<typeof createPatrol> | undefined;
let patrolFrame = 0;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const patrolClock = clock(() => {
  if (!patrol) return;
  const look = patrol.tick(patrolFrame);
  if (patrolFrame++ % 2 === 0) paintScene(ctx, patrol, look, patrolFrame, true);
});

let shownMode = mode;
function frame(now: number) {
  if (shownMode !== mode) { shownMode = mode; layout(); }
  patrolClock(now, mode === 'main' && !document.querySelector('dialog[open]') && !(calm.matches && patrolFrame > 0));
  if (mode !== 'play') menuInput();
  advance(now, mode === 'play');
  if (noticeEnd && now >= noticeEnd) {
    noticeEnd = 0;
    el('notice').hidden = true;
  }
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
    director?.draw(ctx,offset);
    if (inside) drawGloom(ctx, game, offset);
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

function touchButtons() {
  if (!touch.active || !phone.matches) return;
  const p = game.player, maix = game.hero === 'Maix';
  const dash = game.hero === 'Brasa' || (!!game.stage && game.gear.skill > 0);
  touch.sync({
    weapon: game.weapon, weaponName: weapons[game.weapon], powers: fruits.slots, power: fruits.current, powerName: fruits.name,
    skill: maix ? (p.demonMeter === 100 && !p.demon ? 'ready' : 'wait') : !dash ? 'none' : p.dashed ? 'wait' : 'ready',
    skillName: maix ? (p.demon ? 'Demonio 🔥' : p.demonMeter === 100 ? 'Demonio' : `Demonio ${p.demonMeter}%`) : 'Impulso »',
    grounded: p.grounded, cave: !!caveAt(game.caves, p),
  });
}

function updateHud() {
  touchButtons();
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
  try { sessionStorage.removeItem('relevo.boot'); } catch { /* Nothing to clear. */ }
  mainMenu();
  requestAnimationFrame(frame);
}).catch(() => {
  overlay('No se cargó el arte', 'Comprobá que la terminal del servidor siga abierta.');
  panel.append(button('Reintentar', () => location.reload(), 'primary'));
});
