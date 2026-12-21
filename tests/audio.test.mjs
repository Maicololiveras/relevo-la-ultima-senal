import test from 'node:test';
import assert from 'node:assert/strict';
import { Sound } from '../src/audio.ts';

test('each weapon and explosion has a distinct layered attack with headroom', t => {
  const tones = [];
  const param = () => ({ values: [], setValueAtTime(v){ this.values.push(v); },
    exponentialRampToValueAtTime(v){ this.values.push(v); } });
  globalThis.window = { AudioContext: class {
    currentTime = 1;
    createGain(){ return { gain:param(), connect(){} }; }
    createOscillator(){ return { frequency:param(), connect(node){ this.level = node.gain; },
      start(at){ this.at = at; tones.push(this); }, stop(end){ this.end = end; } }; }
  } };
  t.after(() => { delete globalThis.window; });
  const sound = new Sound();
  sound.unlock();
  function render(...events) {
    tones.length = 0;
    sound.play(events);
    return tones.map(tone => [tone.type, tone.frequency.values, tone.at, tone.end]);
  }
  const signatures = new Set();
  for (const event of ['shot0','shot1','shot2','shot3','shot4','boom','demon']) {
    const layers = render(event);
    assert.ok(layers.length >= 2, event);
    assert.ok(Math.max(...tones.map(t => t.at)) < Math.min(...tones.map(t => t.end)), event);
    const peaks = tones.map(t => Math.max(...t.level.values));
    assert.ok(peaks.every(peak => peak > .001));
    assert.ok(peaks.reduce((a,b) => a+b) <= .1, event);
    signatures.add(JSON.stringify(layers));
  }
  assert.equal(signatures.size, 7);
  assert.deepEqual(render('boom','boom','boom'), render('boom'));
});

test('local LATAM radio gives each hero a distinct delivery and replaces stale calls', t => {
  const active = [], lines = [];
  const local = {lang:'es-CO', localService:true};
  const voices = [{lang:'es-MX', localService:false}, {lang:'es-ES', localService:true}, local];
  globalThis.window = {
    SpeechSynthesisUtterance: class { constructor(text){ this.text = text; } },
    speechSynthesis: { getVoices:()=>voices, cancel(){ active.length = 0; },
      speak(line){ active.push(line); lines.push(line); } }
  };
  t.after(() => { delete globalThis.window; });
  const sound = new Sound();
  sound.unlock();
  for (const hero of ['Brasa','Tiza','Muro','Maix']) {
    for (const situation of [undefined,'rescue','win']) {
      sound.say(hero, situation);
      assert.deepEqual(active, [lines.at(-1)]);
      assert.equal(active[0].voice, local);
      assert.equal(active[0].lang, local.lang);
    }
  }
  assert.equal(new Set(lines.map(line => line.text)).size, 12);
  for (const key of ['pitch','rate']) assert.equal(new Set(lines.map(line => line[key])).size, 4);
  voices.pop();
  sound.say('Muro');
  assert.equal(active[0].voice, voices[1]);
});
