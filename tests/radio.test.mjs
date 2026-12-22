import test from 'node:test';
import assert from 'node:assert/strict';
import { radioLine, roar } from '../src/radio.ts';

test('each agent has a distinct short call for every boss and transformation', () => {
  const lines = new Set();
  for (const hero of ['Brasa', 'Tiza', 'Muro', 'Maix']) {
    for (let stage = 1; stage <= 10; stage++) {
      for (const mutation of [false, true]) {
        const line = radioLine(hero, stage, mutation);
        assert.match(line, /[a-záéíóúñ]/i);
        assert.ok(line.length <= 60, line);
        lines.add(line);
      }
    }
  }
  assert.equal(lines.size, 80);
  assert.match(radioLine('Brasa', 1, false), /Revisor/);
  assert.match(radioLine('Maix', 10, true), /mutó/i);
});

test('three monster voices play finite, layered calls only through the supplied gain', () => {
  const output = Object.freeze({ gain: Object.freeze({ value: .25 }) });
  const param = () => ({ values: [], setValueAtTime(v){ this.values.push(v); },
    exponentialRampToValueAtTime(v){ this.values.push(v); } });
  const signatures = new Set();
  for (let stage = 1; stage <= 10; stage++) {
    const tones = [];
    const ctx = {
      currentTime: 2,
      createGain(){ return { gain: param(), connect(bus){ assert.equal(bus, output); this.bus = bus; } }; },
      createOscillator(){ return { frequency: param(), connect(node){ this.node = node; },
        start(at){ this.at = at; tones.push(this); }, stop(end){ this.end = end; } }; }
    };
    roar(ctx, output, stage);
    assert.ok(tones.length >= 2);
    let total = 0;
    for (const tone of tones) {
      assert.equal(tone.node.bus, output);
      assert.ok(tone.at >= ctx.currentTime && tone.end > tone.at && Number.isFinite(tone.end));
      const levels = tone.node.gain.values;
      const peak = Math.max(...levels);
      assert.ok(peak > .001 && levels.at(-1) < .001);
      total += peak;
    }
    assert.ok(total <= .1);
    signatures.add(JSON.stringify(tones.map(t => [t.type, t.frequency.values, t.at, t.end])));
  }
  assert.equal(signatures.size, 3);
});
