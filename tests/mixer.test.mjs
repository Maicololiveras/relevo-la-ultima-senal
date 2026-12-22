import test from 'node:test';
import assert from 'node:assert/strict';
import { mountMixer } from '../src/mixer.ts';

function mixer(saved = null) {
  const storage = {
    getItem: key => key === 'relevo.mixer' ? saved : null,
    setItem(key, value) { if (key === 'relevo.mixer') saved = value; }
  };
  function createElement(tag) {
    return { tag, children: [], append(...nodes) { this.children.push(...nodes); },
      setAttribute(name, value) { this[name] = value; } };
  }
  const dialog = createElement('dialog');
  dialog.ownerDocument = { createElement, defaultView: { localStorage: storage } };
  dialog.close = () => { dialog.closed = true; };
  const sound = { muted: true }, music = { muted: false }, movie = { muted: true };
  mountMixer(dialog, sound, music, movie);
  const nodes = dialog.children.flatMap(node => [node, ...node.children]);
  const all = tag => nodes.filter(node => node.tag === tag);
  const inputs = all('input');
  return { dialog, all, inputs, storage,
    levels: () => [music.volume, sound.effectsVolume, sound.voiceVolume, movie.volume],
    muted: () => [sound.muted, music.muted, movie.muted],
    slide(i, value) { inputs[i].value = String(value); inputs[i].oninput(); }
  };
}

test('named dialog exposes labelled percentage sliders, defaults and close', () => {
  const { dialog, all, inputs, levels } = mixer();
  assert.equal(dialog['aria-labelledby'], all('h2')[0].id);
  assert.deepEqual(all('label').map(l => l.textContent), ['General', 'Música', 'Efectos', 'Voces', 'Tráiler']);
  assert.deepEqual(inputs.map(i => i.value), ['100','24','100','100','100']);
  inputs.forEach((input, i) => {
    assert.deepEqual([input.type, input.min, input.max], ['range','0','100']);
    assert.ok(input.id);
    assert.equal(all('label')[i].htmlFor, input.id);
    assert.equal(all('output')[i].textContent, input.value + '%');
  });
  assert.deepEqual(levels(), [.24, 1, 1, 1]);
  all('button')[0].onclick();
  assert.equal(dialog.closed, true);
});

test('master scales independent channels live and settings survive remount without changing mute', () => {
  const ui = mixer();
  [50, 80, 40, 20, 0].forEach((value, i) => ui.slide(i, value));
  assert.deepEqual(ui.levels(), [.4, .2, .1, 0]);
  assert.deepEqual(ui.all('output').map(o => o.textContent), ['50%', '80%', '40%', '20%', '0%']);
  assert.deepEqual(ui.muted(), [true, false, true]);
  const restored = mixer(ui.storage.getItem('relevo.mixer'));
  assert.deepEqual(restored.levels(), ui.levels());
  restored.slide(0, 100);
  assert.deepEqual(restored.levels(), [.8, .4, .2, 0]);
});

test('invalid saved percentages fall back individually and failed saves do not block mixing', () => {
  const ui = mixer('{"general":-1,"music":101,"effects":"30","voices":null,"trailer":45}');
  assert.deepEqual(ui.levels(), [.24, 1, 1, .45]);
  const broken = mixer('{');
  assert.deepEqual(broken.levels(), [.24, 1, 1, 1]);
  broken.storage.setItem = () => { throw Error('quota'); };
  broken.slide(0, 0);
  assert.deepEqual(broken.levels(), [0, 0, 0, 0]);
});
