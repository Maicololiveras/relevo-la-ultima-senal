import test from 'node:test';
import assert from 'node:assert/strict';

function browser(storage = new Map()) {
  const view = new EventTarget();
  view.localStorage = { getItem: k => storage.get(k), setItem: (k,v) => storage.set(k,v) };
  const doc = Object.assign(new EventTarget(), { defaultView: view, createElement: () => ({}) });
  const controlsPanel = { children: [], append(...nodes) { this.children.push(...nodes); } };
  const key = (code, type = 'keydown', repeat = false) => view.dispatchEvent(
    Object.assign(new Event(type, { cancelable: true }), { code, repeat }));
  return { canvas: { ownerDocument: doc }, view, doc, key, controlsPanel };
}

const idle = { left:false, right:false, run:false, jump:false, down:false, skill:false, fire:false,
  upAim:false, downAim:false, leftAim:false, rightAim:false, weapon:-1, power:0 };

test('help follows current bindings, including remapped aim and restored defaults', async () => {
  const { Controls } = await import('../src/input.ts');
  const {canvas, key, controlsPanel} = browser();
  const pad = new Controls(canvas, () => {});
  pad.mount(controlsPanel);
  const click = label => controlsPanel.children.find(b => b.textContent.startsWith(label)).onclick();
  const slots = '1–5 Armas · 6–8 Poderes · Esc Pausa';
  const defaults = 'A/D Mover · Mayús izq. Correr · S Agacharse · Espacio Saltar · F Habilidad · ←/↑/↓/→ Apuntar · Z Disparar · ' + slots;
  assert.equal(pad.help(), defaults);
  click('Alternativo');
  click('Saltar'); key('KeyQ');
  assert.equal(pad.help(), 'A/D Mover · W Correr · S Agacharse · Q Saltar · F Habilidad · J/I/K/L Apuntar · H Disparar · ' + slots);
  click('Restaurar');
  assert.equal(pad.help(), defaults);
});

test('switch powers without dropping fire or weapon selection', async () => {
  const { Controls } = await import('../src/input.ts');
  const {canvas, key} = browser();
  const pad = new Controls(canvas, () => {});
  pad.active = true;
  key('KeyZ'); key('Digit2');
  for (const power of [6,7,8]) {
    key(`Digit${power}`); key(`Digit${power}`, 'keyup');
    assert.deepEqual(pad.read(), {...idle, power, weapon:1, fire:true});
  }
});

test('default held chords, diagonal aim, taps and all weapon slots', async () => {
  const { Controls } = await import('../src/input.ts');
  const {canvas, key} = browser();
  const pad = new Controls(canvas, () => {});
  assert.equal(key('Space'), true);
  pad.active = true;
  assert.deepEqual(pad.read(), idle);
  for (const code of ['KeyD','ShiftLeft','KeyZ','ArrowUp','ArrowLeft','Space']) assert.equal(key(code), false);
  key('Space','keyup');
  const chord = {...idle, right:true, run:true, fire:true, upAim:true, leftAim:true};
  assert.deepEqual(pad.read(), {...chord, jump:true});
  assert.deepEqual(pad.read(), chord);
  pad.clear();
  for (const code of ['KeyA','KeyS','KeyF','ArrowDown','ArrowRight']) key(code);
  assert.deepEqual(pad.read(), {...idle, left:true, down:true, skill:true, downAim:true, rightAim:true});
  pad.clear();
  for (let n=1; n<=5; n++) {
    key(`Digit${n}`);
    key(`Digit${n}`, 'keyup');
    assert.deepEqual(pad.read(), {...idle, weapon:n-1});
    assert.deepEqual(pad.read(), idle);
  }
});

test('pause clears held and pending input, repeat cannot restart it', async () => {
  const { Controls } = await import('../src/input.ts');
  const {canvas, key, view, doc} = browser();
  const pauses = [];
  const pad = new Controls(canvas, reason => pauses.push(reason));
  pad.active = true;
  for (const pause of [() => key('Escape'), () => view.dispatchEvent(new Event('blur')),
    () => { doc.hidden = true; doc.dispatchEvent(new Event('visibilitychange')); }]) {
    key('KeyZ'); key('Space'); key('Space','keyup');
    pause();
    key('KeyZ','keydown',true);
    assert.deepEqual(pad.read(), idle);
  }
  assert.deepEqual(pauses, ['Tecla Esc', 'La ventana perdió el foco', 'Juego en segundo plano']);
});

test('Spanish controls reject conflicts, remember a binding, offer alternate layout and restore defaults', async () => {
  const { Controls } = await import('../src/input.ts');
  const storage = new Map();
  function mount() {
    const {canvas, key, controlsPanel} = browser(storage);
    const pad = new Controls(canvas, () => {});
    pad.mount(controlsPanel);
    const click = label => controlsPanel.children.find(b => label.test(b.textContent)).onclick();
    return {pad, key, click, controlsPanel};
  }
  const first = mount();
  first.click(/^Saltar/); first.key('KeyA');
  assert.ok(first.controlsPanel.children.some(b => /conflicto/i.test(b.textContent)));
  assert.equal(storage.size, 0);
  first.click(/^Saltar/); first.key('KeyQ');
  const {pad, key, click} = mount();
  pad.active = true;
  key('KeyQ'); assert.deepEqual(pad.read(), {...idle, jump:true});
  pad.active = false; click(/^Alternativo/);
  pad.active = true; key('KeyI'); assert.deepEqual(pad.read(), {...idle, upAim:true});
  pad.active = false; click(/^Restaurar/);
  pad.active = true; key('Space'); assert.deepEqual(pad.read(), {...idle, jump:true});
});

test('sound requires unlock, speaks only local Spanish and stops on mute', async t => {
  const { Sound } = await import('../src/audio.ts');
  const spoken = [], tones = [];
  const voice = {lang:'es-MX', localService:true};
  const voices = [{lang:'es-ES',localService:false},{lang:'en-US',localService:true}];
  const param = {setValueAtTime(){}, exponentialRampToValueAtTime(){}};
  const view = {
    speechSynthesis: { getVoices:()=>voices, speak:u=>spoken.push(u), cancel:()=>spoken.length=0 },
    SpeechSynthesisUtterance: class {constructor(text){this.text=text;}},
    AudioContext: class {
      currentTime = 0;
      createOscillator(){return {frequency:param,connect(){},start(){tones.push(this)},stop(time){if(time===undefined)this.stopped=true;}};}
      createGain(){return {gain:param,connect(){}};}
    }
  };
  globalThis.window = view;
  t.after(() => { delete globalThis.window; });
  const sound = new Sound();
  sound.play(['jump']); sound.say('Brasa'); assert.equal(tones.length,0); assert.equal(spoken.length,0);
  sound.unlock(); sound.say('Brasa'); assert.equal(spoken.length,0);
  voices.push(voice); sound.say('Brasa'); assert.equal(spoken[0].voice,voice);
  for (const event of ['jump','land','dash','hit','death','pickup','relay','boom','shield','shot0','shot1','shot2','shot3','shot4','secret','win']) {
    const count = tones.length;
    sound.play([event]); assert.ok(tones.length > count, event);
  }
  sound.muted = true;
  assert.ok(tones.every(tone => tone.stopped)); assert.equal(spoken.length,0);
  const count = tones.length;
  sound.play(['hit']); sound.say('Muro'); assert.equal(tones.length,count); assert.equal(spoken.length,0);
});
