import test from 'node:test';
import assert from 'node:assert/strict';
import { Pads } from '../src/pads.ts';

const idle = {left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,
  upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1,power:0};
function pad(index, buttons, axes = []) {
  return {index, connected:true, mapping:'standard', axes,
    buttons:Array.from({length:17}, (_, i) => ({pressed:buttons.includes(i)}))};
}
function setup(t) {
  const view = new EventTarget();
  const doc = Object.assign(new EventTarget(), {hidden:false, dialog:false, querySelector:() => doc.dialog ? {} : null});
  const devices = [];
  for (const [name,value] of Object.entries({window:view,document:doc})) {
    Object.defineProperty(globalThis,name,{configurable:true,value});
    t.after(() => Reflect.deleteProperty(globalThis,name));
  }
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:() => devices});
  t.after(() => Reflect.deleteProperty(navigator,'getGamepads'));
  const calls = {pause:0,secret:0};
  const pads = new Pads(() => calls.secret++, () => calls.pause++);
  pads.active = true;
  function key(code, type='keydown', repeat=false) {
    const event = Object.assign(new Event(type,{cancelable:true}),{code,repeat});
    view.dispatchEvent(event);
    assert.equal(event.defaultPrevented,false);
  }
  return {pads,devices,doc,calls,key};
}

test('solo merges dual sticks and buttons without mutating primary input; cycles and Start are edges', t => {
  const {pads,devices,calls} = setup(t);
  const keyboard = Object.freeze({...idle,skill:true,weapon:4,power:8});
  assert.deepEqual(pads.read(keyboard,false),[keyboard,idle]);
  devices.push(null,pad(1,[0,4,5,6,7,9],[-.8,.7,.9,-.7]));
  const held = {...idle,left:true,down:true,rightAim:true,upAim:true,jump:true,run:true,fire:true};
  assert.deepEqual(pads.read(idle,false),[{...held,weapon:0,power:6},idle]);
  pads.clear();
  assert.deepEqual(pads.read(idle,false),[held,idle]);
  assert.equal(calls.pause,1);
  devices[1].connected = false;
  assert.deepEqual(pads.read(idle,false),[idle,idle]);
  devices[1] = pad(1,[4,5,9]);
  assert.deepEqual(pads.read(idle,false),[{...idle,weapon:1,power:7},idle]);
  assert.equal(calls.pause,2);
});

test('coop routes first connected pad to P2 and second to P1, with d-pad and stick dead zone', t => {
  const {pads,devices,key} = setup(t);
  devices.push(null,pad(1,[13,15,2],[-.1,.1,-.8,.8]),pad(2,[14,1]));
  key('Numpad0');
  assert.deepEqual(pads.read({...idle,jump:true},true),[
    {...idle,jump:true,left:true,down:true},
    {...idle,right:true,down:true,skill:true,leftAim:true,downAim:true,fire:true}]);
  devices.length = 0;
  assert.deepEqual(pads.read(idle,true),[idle,{...idle,fire:true}]);
});

test('P2 keys are independent of both presets, buffer taps, and reset on transitions and focus loss', t => {
  const {pads,key,doc} = setup(t);
  for (const code of 'ADSFZWHIJKL') key('Key'+code);
  for (const code of ['ShiftLeft','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Digit1','Digit6']) key(code);
  assert.deepEqual(pads.read(idle,true),[idle,idle]);
  for (const code of ['KeyV','KeyB','KeyG','KeyC','KeyX','Numpad8','Numpad4','Numpad0','Numpad7','Numpad9']) key(code);
  key('KeyG','keyup');
  assert.deepEqual(pads.read(idle,true),[idle,{...idle,left:true,down:true,jump:true,run:true,skill:true,upAim:true,leftAim:true,fire:true,weapon:1,power:6}]);
  assert.deepEqual(pads.read(idle,true)[1],{...idle,left:true,down:true,run:true,skill:true,upAim:true,leftAim:true,fire:true});
  pads.clear();
  key('KeyN'); key('Numpad6'); key('Numpad2');
  assert.deepEqual(pads.read(idle,false),[idle,idle]);
  assert.deepEqual(pads.read(idle,true)[1],{...idle,right:true,rightAim:true,downAim:true});
  window.dispatchEvent(new Event('blur'));
  assert.deepEqual(pads.read(idle,true),[idle,idle]);
  key('KeyN'); doc.hidden = true; doc.dispatchEvent(new Event('visibilitychange')); doc.hidden = false;
  assert.deepEqual(pads.read(idle,true),[idle,idle]);
});

test('inactive menu reads one edge per press from connected standard controllers', t => {
  const {pads,devices} = setup(t);
  pads.active = false;
  devices.push(null,{...pad(1,[0]),connected:false},{...pad(2,[9]),mapping:''},pad(3,[]));
  for (const [button,action] of [[12,'up'],[13,'down'],[14,'left'],[15,'right'],[0,'accept'],[1,'back'],[9,'accept']]) {
    devices[4] = pad(4,[button]);
    assert.equal(pads.menu(),action);
    assert.equal(pads.menu(),undefined);
    devices[4] = pad(4,[]);
    assert.equal(pads.menu(),undefined);
  }
});

test('in pause Start resumes regardless of focus and A confirms the focused item', t => {
  const {pads,devices} = setup(t);
  pads.active = false;
  for (const [button,action] of [[13,'down'],[9,'back'],[0,'accept']]) {
    devices[0] = pad(0,[button]);
    assert.equal(pads.menu(true),action);
    assert.equal(pads.menu(true),undefined);
    devices[0] = pad(0,[]);
    assert.equal(pads.menu(true),undefined);
  }
});

test('Start pauses and resumes only after release across mode changes', t => {
  const {pads,devices,calls} = setup(t);
  devices.push(pad(0,[9]));
  assert.equal(pads.menu(),undefined);
  pads.read(idle,false);
  assert.equal(calls.pause,1);
  pads.clear(); pads.active = false;
  assert.equal(pads.menu(),undefined);
  devices[0] = pad(0,[]);
  assert.equal(pads.menu(),undefined);
  devices[0] = pad(0,[9]);
  assert.equal(pads.menu(),'accept');
  pads.clear(); pads.active = true;
  pads.read(idle,false);
  assert.equal(calls.pause,1);
});

test('held A does not carry an accept into jump or a jump into accept', t => {
  const {pads,devices} = setup(t);
  pads.active = false;
  devices.push(pad(0,[0]));
  assert.equal(pads.menu(),'accept');
  pads.clear(); pads.active = true;
  assert.deepEqual(pads.read(idle,false),[idle,idle]);
  assert.deepEqual(pads.read(idle,false),[idle,idle]);
  devices[0] = pad(0,[]);
  pads.read(idle,false);
  devices[0] = pad(0,[0]);
  assert.equal(pads.read(idle,false)[0].jump,true);
  assert.equal(pads.read(idle,false)[0].jump,true);
  pads.active = false;
  assert.equal(pads.menu(),undefined);
});

test('Konami on selector and in play ignores repeats, breaks on unrelated keys, dialog and clear', t => {
  const {pads,key,calls,doc} = setup(t);
  const code = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','KeyB','KeyA'];
  const send = seq => seq.forEach(c => key(c));
  pads.active = false;
  send(code); key('KeyA','keydown',true);
  assert.equal(calls.secret,1);
  pads.active = true;
  send(code.slice(0,4)); key('Space'); send(code.slice(4));
  send(code.slice(0,4)); pads.clear(); send(code.slice(4));
  doc.dialog = true; send(code); doc.dialog = false;
  assert.equal(calls.secret,1);
  key('ArrowUp'); key('ArrowUp','keydown',true); send(code.slice(1));
  assert.equal(calls.secret,2);
});
