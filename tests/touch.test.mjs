import test from 'node:test';
import assert from 'node:assert/strict';
import { TouchPad } from '../src/touch.ts';

const idle = Object.freeze({left:false, right:false, run:false, down:false, jump:false, skill:false,
  fire:false, upAim:false, downAim:false, leftAim:false, rightAim:false, weapon:-1, power:0});

function browser() {
  const captured = new Map();
  const doc = Object.assign(new EventTarget(), {defaultView:new EventTarget(), createElement() {
    return Object.assign(new EventTarget(), {
      style: {setProperty(k,v) { this[k] = v; }},
      setPointerCapture(id) { captured.set(id, this); },
      hasPointerCapture(id) { return captured.get(id) === this; },
      releasePointerCapture(id) { captured.delete(id); },
      getBoundingClientRect: () => ({left:10, top:20, width:100, height:100}),
    });
  }});
  const root = {ownerDocument:doc, children:[], append(node) { this.children.push(node); }};
  const pad = new TouchPad(root);
  function pointer(label, id, type = 'pointerdown', x = 50, y = 50) {
    const node = root.children.find(b => b.textContent.includes(label));
    const event = Object.assign(new Event(type, {cancelable:true}), {pointerId:id, clientX:x+10, clientY:y+20});
    node.dispatchEvent(event);
    if (type === 'pointerdown' && pad.active) {
      assert.equal(captured.get(id), node);
      assert.ok(event.defaultPrevented);
    }
    if (type === 'pointerup' || type === 'pointercancel') captured.delete(id);
  }
  return {root, pad, pointer, doc, captured};
}

test('independent thumbsticks track drags, return to center and retain the other finger', () => {
  const {root, pad, pointer} = browser();
  pad.active = true;
  const knob = label => {
    const {style} = root.children.find(b => b.textContent.includes(label));
    return [style['--x'] ?? '50%', style['--y'] ?? '50%'];
  };
  const center = ['50%', '50%'];
  pointer('Mover', 1, 'pointerdown', 25, 50);
  pointer('Disparar', 2, 'pointerdown', 75, 25);
  assert.deepEqual(knob('Mover'), ['25%', '50%']);
  assert.deepEqual(knob('Disparar'), ['75%', '25%']);
  pointer('Mover', 1, 'pointermove', 75, 75);
  assert.deepEqual(knob('Mover'), ['75%', '75%']);
  pointer('Disparar', 2, 'pointercancel');
  assert.deepEqual(knob('Disparar'), center);
  assert.deepEqual(pad.merge(idle), {...idle, right:true, down:true});
  pointer('Mover', 1, 'pointerup');
  assert.deepEqual(knob('Mover'), center);
  pointer('Mover', 3, 'pointerdown', 25);
  pointer('Mover', 3, 'lostpointercapture');
  assert.deepEqual(knob('Mover'), center);
  pointer('Disparar', 4, 'pointerdown', 20);
  pad.active = false;
  assert.deepEqual(knob('Disparar'), center);
});

test('walk, sprint and crouch independently of held eight-way fire', () => {
  const {pad, pointer} = browser();
  pad.active = true;
  pointer('Mover', 1, 'pointerdown', 25);
  pointer('Disparar', 2, 'pointerdown', 90);
  for (const [x,y,aim] of [[90,50,{rightAim:true}], [90,10,{rightAim:true,upAim:true}],
    [50,10,{upAim:true}], [10,10,{leftAim:true,upAim:true}], [10,50,{leftAim:true}],
    [10,90,{leftAim:true,downAim:true}], [50,90,{downAim:true}], [90,90,{rightAim:true,downAim:true}]]) {
    pointer('Disparar', 2, 'pointermove', x, y);
    assert.deepEqual(pad.merge(idle), {...idle, left:true, fire:true, ...aim});
  }
  pointer('Mover', 1, 'pointermove', 98);
  pointer('Disparar', 2, 'pointercancel');
  assert.deepEqual(pad.merge(idle), {...idle, right:true, run:true});
  pointer('Mover', 1, 'pointermove', 50, 90);
  assert.deepEqual(pad.merge(idle), {...idle, down:true});
  pointer('Mover', 1, 'lostpointercapture');
  assert.deepEqual(pad.merge(idle), idle);
});

test('one-tap skill and short jump coexist with keyboard; cycle slots once per press', () => {
  const {pad, pointer} = browser();
  pad.active = true;
  const keys = Object.freeze({...idle, right:true, weapon:3, power:7});
  pointer('Impulso', 1);
  pointer('Saltar', 2);
  pointer('Saltar', 2, 'pointerup');
  assert.deepEqual(pad.merge(keys), {...keys, skill:true, jump:true});
  // Holding does not repeat it.
  assert.deepEqual(pad.merge(idle), idle);
  pointer('Impulso', 1, 'pointerup');
  for (const [weapon,power] of [[4,8],[0,6],[1,7],[2,8],[3,6]]) {
    pointer('Arma', 3);
    pointer('Poder', 4);
    assert.deepEqual(pad.merge(idle), {...idle, weapon, power});
    assert.deepEqual(pad.merge(idle), idle);
    pointer('Arma', 3, 'pointerup');
    pointer('Poder', 4, 'pointerup');
  }
});

test('inactive controls hide; clear, pause, focus loss and cancellation drop pending input', () => {
  const {pad, root, pointer, doc, captured} = browser();
  assert.ok(root.hidden);
  pointer('Saltar', 1);
  pad.active = true;
  assert.equal(root.hidden, false);
  assert.deepEqual(pad.merge(idle), idle);
  for (const stop of [() => pad.clear(), () => { pad.active = false; assert.ok(root.hidden); pad.active = true; },
    () => doc.defaultView.dispatchEvent(new Event('blur')),
    () => { doc.hidden = true; doc.dispatchEvent(new Event('visibilitychange')); }]) {
    pointer('Mover', 1, 'pointerdown', 5);
    pointer('Saltar', 2);
    pointer('Arma', 3);
    stop();
    assert.equal(captured.size, 0);
    pointer('Mover', 1, 'pointermove', 90);
    assert.deepEqual(pad.merge(idle), idle);
  }
  pointer('Poder', 4);
  pointer('Poder', 4, 'pointercancel');
  assert.deepEqual(pad.merge(idle), idle);
});

test('one tap rolls, enters a cavern or hops into a dash, whatever the button can do now', () => {
  const {pad, root, pointer} = browser();
  root.querySelector = s => { const node = root.children.find(b => b.className === s.slice(1)); node.classList ??= {toggle() {}}; return node; };
  pad.active = true;
  const now = {weapon:2, weaponName:'Láser', powers:[7], power:0, powerName:'', skill:'ready', skillName:'Impulso »', grounded:true, cave:false};
  const play = label => { pointer(label, 1); pointer(label, 1, 'pointerup'); return Array.from({length:8}, () => pad.merge(idle)).map(f => ['jump','skill','down'].filter(k => f[k]).join() || '-').join(' '); };
  pad.sync(now);
  assert.equal(play('Rodar'), 'down - down - - - - -');
  assert.equal(play('Impulso'), 'jump - - - - skill - -');
  pointer('Láser', 2); assert.equal(pad.merge(idle).weapon, 3); pointer('Láser', 2, 'pointerup');
  pointer('↻', 9, 'pointerup');
  pad.sync({...now, grounded:false, cave:true});
  assert.equal(play('Impulso'), 'skill - - - - - - -');
  assert.equal(play('Entrar'), '- down - - - - - -');
  pad.sync({...now, powers:[], skill:'none'});
  assert.ok(root.querySelector('.touch-power').hidden && root.querySelector('.touch-skill').hidden);
  pad.sync({...now, skillName:'Demonio'});
  assert.equal(play('Demonio'), 'skill - - - - - - -');
});

test('a game turned a quarter keeps directions as the player sees them', () => {
  const {pad, pointer} = browser();
  pad.active = pad.turned = true;
  pointer('Mover', 1, 'pointerdown', 50, 95);
  assert.deepEqual(pad.merge(idle), {...idle, right:true, run:true});
  pointer('Mover', 1, 'pointermove', 5, 50);
  assert.deepEqual(pad.merge(idle), {...idle, down:true});
});
