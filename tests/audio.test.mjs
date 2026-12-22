import test from 'node:test';
import assert from 'node:assert/strict';
import { Sound } from '../src/audio.ts';
import { radioLine } from '../src/radio.ts';
import { opening, reply } from '../src/replies.ts';

test('all 136 radio calls select distinct local recordings for the four Edge speakers', async t => {
  const { sound } = audioGraph(t);
  const paths = new Set();
  window.Audio = class {
    constructor(path){ this.path = path; }
    async play(){ paths.add(this.path); }
    pause(){}
  };
  for (const hero of ['Brasa','Tiza','Muro','Maix']) {
    for (const event of [undefined,'rescue','win']) sound.say(hero,event);
    for (let stage=1; stage<=10; stage++) {
      for (const mutation of [false,true]) sound.say(hero,undefined,radioLine(hero,stage,mutation));
      sound.say(hero,undefined,reply(hero,stage));
    }
  }
  for (const line of opening) sound.say('Maix',undefined,line);
  assert.equal(paths.size,136);
  const { recordings } = await import('../src/voices.ts');
  assert.deepEqual(paths,new Set(recordings.map(r=>r.file)));
  assert.deepEqual(new Set(recordings.map(r=>r.voice)),new Set([
    'es-CO-SalomeNeural','es-MX-DaliaNeural','es-MX-JorgeNeural','es-CO-GonzaloNeural'
  ]));
  assert.ok(recordings.some(r=>r.voice==='es-CO-GonzaloNeural' && r.text.startsWith('Aquí Maix')));
});

test('recordings follow voice gain, interruption, mute and stop; only current failures speak locally', async t => {
  const { sound } = audioGraph(t);
  const clips = [], spoken = [];
  window.Audio = class {
    play(){ clips.push(this); return new Promise((_,reject)=>{ this.fail=reject; }); }
    pause(){ this.paused=true; }
  };
  window.SpeechSynthesisUtterance = class { constructor(text){ this.text=text; } };
  window.speechSynthesis = { getVoices:()=>[{lang:'es-CO',localService:true}],
    speak(line){ spoken.push(line.text); }, cancel(){} };
  sound.voiceVolume=.4;
  sound.say('Brasa');
  assert.equal(clips[0].volume,.4);
  sound.voiceVolume=.7;
  assert.equal(clips[0].volume,.7);
  sound.say('Maix','win');
  clips[0].fail();
  clips[1].fail();
  await Promise.resolve();
  assert.deepEqual(spoken,['Base, misión cumplida. Fin del turno nocturno.']);
  sound.say('Tiza'); sound.stop();
  sound.say('Muro'); sound.muted=true; sound.say('Tiza');
  sound.muted=false; sound.say('Brasa'); sound.voiceVolume=0; sound.say('Maix');
  assert.equal(clips.length,5);
  for (const clip of clips.slice(2)) clip.fail();
  await Promise.resolve();
  assert.ok(clips.every(c=>c.paused));
  assert.equal(spoken.length,1);
});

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

function audioGraph(t) {
  const sources = [];
  const node = props => ({ ...props, connect(next){ this.output = next; } });
  const param = () => ({ values: [], setValueAtTime(v){ this.values.push(v); },
    exponentialRampToValueAtTime(v){ this.values.push(v); } });
  const source = props => node({ ...props, start(at){ this.at = at; sources.push(this); }, stop(end){ this.end = end; } });
  globalThis.window = { AudioContext: class {
    currentTime = 1;
    sampleRate = 48000;
    destination = {};
    createGain(){ return node({ gain:param() }); }
    createOscillator(){ return source({ frequency:param() }); }
    createStereoPanner(){ return node({ pan:{} }); }
    createDynamicsCompressor(){ return node({ threshold:{}, ratio:{}, attack:{}, release:{} }); }
    createBuffer(_, length){ const data = new Float32Array(length); return { getChannelData:()=>data }; }
    createBufferSource(){ return source({}); }
  } };
  t.after(() => { delete globalThis.window; });
  const sound = new Sound();
  sound.unlock();
  return { sound, sources };
}

test('ambush, boss and stage have distinct multi-note signals', t => {
  const { sound, sources } = audioGraph(t);
  const signals = new Set();
  for (const event of ['ambush','boss','stage']) {
    sources.length = 0;
    sound.play([event]);
    assert.ok(new Set(sources.map(s => s.at)).size >= 2, event);
    signals.add(sources.map(s => s.frequency.values[0]).join(','));
  }
  assert.equal(signals.size, 3);
});

test('hits and blasts add one short soft noise transient each and mute stops both', t => {
  const { sound, sources } = audioGraph(t);
  sound.play(['hit','boom','boom']);
  const noise = sources.filter(s => s.buffer);
  assert.equal(noise.length, 2);
  for (const s of noise) {
    assert.ok(new Set(s.buffer.getChannelData(0)).size > 100);
    assert.ok(s.end > s.at && s.end - s.at < .2);
    const peak = Math.max(...s.output.gain.values);
    assert.ok(peak > 0 && peak <= .03);
  }
  sound.muted = true;
  assert.ok(sources.every(s => s.end === undefined));
});

test('weapon positions differ and overlapping volleys share compression', t => {
  const { sound, sources } = audioGraph(t);
  const pans = new Set(), buses = new Set();
  for (let i = 0; i < 5; i++) {
    sound.play([`shot${i}`]);
    const panner = sources.at(-1).output.output;
    pans.add(panner.pan?.value);
    buses.add(panner.output);
  }
  assert.equal(pans.size, 5);
  assert.equal(buses.size, 1);
  const [bus] = buses;
  assert.ok(bus.threshold.value < -12 && bus.ratio.value > 1);
});

test('effects and local speech have independent volume controls', t => {
  const { sound, sources } = audioGraph(t);
  const lines = [];
  window.SpeechSynthesisUtterance = class {};
  window.speechSynthesis = { getVoices:()=>[{lang:'es-CO',localService:true}],
    speak(line){ lines.push(line); }, cancel(){} };
  assert.equal(sound.effectsVolume, 1);
  assert.equal(sound.voiceVolume, 1);
  sound.effectsVolume = 0;
  sound.voiceVolume = .4;
  sound.play(['boom']);
  sound.say('Brasa');
  assert.equal(sources.length, 0);
  assert.equal(lines[0].volume, .4);
  sound.effectsVolume = .5;
  sound.voiceVolume = 0;
  sound.say('Muro');
  sound.play(['jump']);
  assert.equal(lines.length, 1);
  assert.equal(Math.max(...sources[0].output.gain.values), .065 * .5);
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

test('local boss calls use the authored line and respect voice mute', t=>{
  const {sound}=audioGraph(t); const lines=[]
  window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}}
  window.speechSynthesis={getVoices:()=>[{lang:'es-CO',localService:true}],speak:l=>lines.push(l.text),cancel(){}}
  sound.say('Maix',undefined,'¡Al núcleo!');sound.voiceVolume=0; sound.say('Maix',undefined,'Otra')
  assert.deepEqual(lines,['¡Al núcleo!'])
})

test('a stalled recording falls back to local speech, a playing one does not',async t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const { Sound } = await import('../src/audio.ts')
  for(const stalls of [true,false]) {
    let spoken=0
    const previous=globalThis.window
    globalThis.window={
      Audio:class{ pause(){} play(){ return stalls ? new Promise(()=>{}) : Promise.resolve() } },
      SpeechSynthesisUtterance:class{},
      speechSynthesis:{getVoices:()=>[{lang:'es-CO',localService:true}],speak(){spoken++},cancel(){}},
    }
    try {
      const sound=new Sound()
      sound.unlocked=true
      sound.say('Maix')
      await Promise.resolve(); await Promise.resolve()
      t.mock.timers.tick(2500)
      assert.equal(spoken,stalls?1:0)
    } finally { globalThis.window=previous }
  }
})
