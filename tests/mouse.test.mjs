import test from 'node:test';
import assert from 'node:assert/strict';
import { Controls } from '../src/input.ts';
import { create, step } from '../src/game.ts';

const origin = {x:120, y:80};
const idle = { left:false, right:false, run:false, jump:false, down:false, skill:false, fire:false,
  upAim:false, downAim:false, leftAim:false, rightAim:false, weapon:-1, power:0 };

function setup() {
  const view = new EventTarget();
  const canvas = Object.assign(new EventTarget(), {
    ownerDocument: Object.assign(new EventTarget(), {defaultView:view}),
    width:384, height:216,
    getBoundingClientRect: () => ({left:35, top:17, width:768, height:432}),
  });
  const controls = new Controls(canvas, () => {});
  controls.active = true;
  const send = (target, type, dx=0, dy=0, extra={}) => target.dispatchEvent(Object.assign(
    new Event(type, {cancelable:true}), {pointerType:'mouse', pointerId:1, button:2, buttons:2,
      clientX:35 + 2*(origin.x + dx), clientY:17 + 2*(origin.y + dy), ...extra}));
  return {controls, canvas, view, send};
}

test('held right click follows a scaled cursor from the moving muzzle, including split view', () => {
  const {controls, canvas, view, send} = setup();
  const g = create('Brasa', 'Tiza');
  g.player.x = 610.25;
  g.enemies = [];
  g.items = [];
  g.reinforcements = [];
  g.solids = [{kind:'solid', x:0, y:180, w:g.width, h:36}];
  view.dispatchEvent(Object.assign(new Event('keydown'), {code:'KeyD'}));
  view.dispatchEvent(Object.assign(new Event('keydown'), {code:'ArrowLeft'}));
  const p = g.player;
  for (let tick=0; tick<=9; tick++) {
    const offset = tick ? Math.round(p.x)-96 : 460;
    const x = tick ? 25 : 310, y = tick ? 151 : 169.25;
    if (tick < 2) send(tick ? view : canvas, tick ? 'pointermove' : 'pointerdown', x-origin.x, y-origin.y);
    if (tick === 9) view.dispatchEvent(Object.assign(new Event('keydown'), {code:'KeyS'}));
    step(g, controls.read({x:p.x-offset, y:p.y-10}));
    const dx = x+offset-p.x, dy = y-(p.y-(tick===9 ? 6 : 11));
    const length = Math.hypot(dx,dy);
    assert.ok(Math.abs(p.ax-dx/length)<1e-10 && Math.abs(p.ay-dy/length)<1e-10, `weapon angle at tick ${tick}`);
    assert.equal(g.shots.length, tick===9 ? 2 : 1);
    if (tick===0 || tick===9) {
      const shot = g.shots.at(-1);
      assert.ok(Math.abs(shot.vx-7*dx/length)<1e-10 && Math.abs(shot.vy-7*dy/length)<1e-10);
    }
    assert.equal(g.partner.player.ax, 1);
  }
});

test('spread stays centered on an off-axis click and hits the pointed target', () => {
  const {controls, canvas, send} = setup();
  const g = create('Brasa');
  g.enemies = [{kind:'turret', x:156, y:148, hp:5}];
  g.weapon = 1;
  send(canvas, 'pointerdown', 156-origin.x, 136-origin.y);
  step(g, controls.read({x:36,y:170}));
  const angle = Math.atan2(-33,120);
  assert.equal(g.shots.length,5);
  g.shots.forEach(({vx,vy},i) => {
    assert.ok(Math.abs(Math.atan2(vy,vx)-angle-(i-2)*.16)<1e-10);
  });
  for (let i=0; i<21; i++) step(g, idle);
  assert.equal(g.enemies[0].hp,4.3);
});

test('right click tracks the cursor and moving player until release outside', () => {
  const {controls, canvas, view, send} = setup();
  view.dispatchEvent(Object.assign(new Event('keydown'), {code:'KeyD'}));
  view.dispatchEvent(Object.assign(new Event('keydown'), {code:'ArrowLeft'}));
  send(canvas, 'pointerdown', 50, 20);
  const shot = {...idle, right:true, leftAim:true, fire:true};
  assert.deepEqual(controls.read(origin), {...shot, pointer:{dx:50,y:100}});
  assert.deepEqual(controls.read({x:170,y:120}), {...shot, pointer:{dx:0,y:100}});
  for (const [x,y] of [[50,21],[0,50],[-50,50],[-50,0],[-50,-50],[50,-50]]) {
    send(view, 'pointermove', x, y, {button:-1});
    assert.deepEqual(controls.read(origin), {...shot, pointer:{dx:x,y:origin.y+y}});
  }
  send(view, 'pointerup', 400, 0, {buttons:0});
  assert.deepEqual(controls.read(origin), {...idle, right:true, leftAim:true});
});

test('quick click fires once; cancellation, blur and pause discard pending shots', () => {
  const {controls, canvas, view, send} = setup();
  send(canvas, 'pointerdown', -20, 0);
  send(view, 'pointerup', -20, 0, {buttons:0});
  assert.deepEqual(controls.read(origin), {...idle, pointer:{dx:-20,y:80}, fire:true});
  assert.deepEqual(controls.read(origin), idle);
  for (const stop of [() => send(view, 'pointercancel'), () => view.dispatchEvent(new Event('blur')),
    () => { controls.active = false; controls.active = true; }]) {
    send(canvas, 'pointerdown', 20, 0);
    stop();
    assert.deepEqual(controls.read(origin), idle);
  }
});

test('only active canvas mouse input claims the menu and right button', () => {
  const {controls, canvas, view, send} = setup();
  assert.match(controls.help(), /clic derecho/i);
  assert.equal(send(canvas, 'contextmenu'), false);
  assert.equal(send(view, 'contextmenu'), true);
  assert.equal(send(canvas, 'contextmenu', 0, 0, {pointerType:'touch'}), true);
  assert.equal(send(canvas, 'pointerdown', 0, 0, {pointerType:'touch'}), true);
  assert.equal(send(canvas, 'pointerdown', 0, 0, {button:0, buttons:1}), true);
  assert.deepEqual(controls.read(origin), idle);
  controls.active = false;
  assert.equal(send(canvas, 'contextmenu'), true);
  assert.equal(send(canvas, 'pointerdown'), true);
  assert.deepEqual(controls.read(origin), idle);
});
