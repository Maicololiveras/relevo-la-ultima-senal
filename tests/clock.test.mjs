import test from 'node:test';
import assert from 'node:assert/strict';
import { clock } from '../src/clock.ts';
import { create, step } from '../src/game.ts';

test('jump path and held fire are independent of display refresh', () => {
  function run(hz) {
    const g = create('Brasa');
    const shots = [], path = [];
    const advance = clock(() => {
      step(g, {left:false,right:true,run:true,jump:true,down:false,skill:false,fire:true,
        upAim:true,downAim:false,leftAim:true,rightAim:false,weapon:0});
      if (g.events.includes('shot0')) shots.push(g.tick);
      path.push([g.player.x, g.player.y]);
    });
    for (let i=0;i<=hz;i++) advance(1000*i/hz,true);
    assert.deepEqual(shots, [1,10,19,28,37,46,55]);
    assert.ok(path[10][0]>path[0][0] && path[10][1]<path[0][1]);
    return path;
  }
  assert.deepEqual(run(60),run(120));
});

test('one second of play at either refresh rate advances 60 ticks and pause has no debt', () => {
  for (const hz of [60, 120]) {
    let ticks = 0;
    const time = clock(() => ticks++);
    for (let i = 0; i <= hz; i++) time(i * 1000 / hz, true);
    assert.equal(ticks, 60);
    time(1010, false);
    time(5010, false);
    time(5020, true);
    assert.equal(ticks, 60);
  }
});
