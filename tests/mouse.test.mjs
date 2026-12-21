import test from 'node:test';
import assert from 'node:assert/strict';
import { Controls } from '../src/input.ts';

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

test('right click tracks the cursor and moving player in eight directions until release outside', () => {
  const {controls, canvas, view, send} = setup();
  view.dispatchEvent(Object.assign(new Event('keydown'), {code:'KeyD'}));
  view.dispatchEvent(Object.assign(new Event('keydown'), {code:'ArrowLeft'}));
  send(canvas, 'pointerdown', 50, 20);
  const shot = {...idle, right:true, fire:true};
  assert.deepEqual(controls.read(origin), {...shot, rightAim:true});
  assert.deepEqual(controls.read({x:170,y:120}), {...shot, upAim:true});
  for (const [x,y,aim] of [[50,21,{rightAim:true,downAim:true}], [0,50,{downAim:true}],
    [-50,50,{leftAim:true,downAim:true}], [-50,0,{leftAim:true}], [-50,-50,{leftAim:true,upAim:true}],
    [50,-50,{rightAim:true,upAim:true}]]) {
    send(view, 'pointermove', x, y, {button:-1});
    assert.deepEqual(controls.read(origin), {...shot, ...aim});
  }
  send(view, 'pointerup', 400, 0, {buttons:0});
  assert.deepEqual(controls.read(origin), {...idle, right:true, leftAim:true});
});

test('quick click fires once; cancellation, blur and pause discard pending shots', () => {
  const {controls, canvas, view, send} = setup();
  send(canvas, 'pointerdown', -20, 0);
  send(view, 'pointerup', -20, 0, {buttons:0});
  assert.deepEqual(controls.read(origin), {...idle, leftAim:true, fire:true});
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
