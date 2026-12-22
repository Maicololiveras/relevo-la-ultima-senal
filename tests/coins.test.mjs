import test from 'node:test';
import assert from 'node:assert/strict';
import { create } from '../src/game.ts';
import { Coins } from '../src/coins.ts';

function frame(coins, g, cavern = false, kill = false) {
  coins.before(g);
  g.tick++;
  if (kill) g.enemies.shift().hp = -1;
  return coins.after(g, cavern);
}

test('only live-to-dead transitions drop coins, first guaranteed then occasional', () => {
  const g = create('Brasa');
  const coins = new Coins();
  const enemy = {...g.enemies[0], x:g.player.x, y:g.player.y, hp:1};
  g.enemies = [{...enemy, hp:0}, enemy];
  coins.before(g);
  g.enemies = [];
  assert.equal(coins.after(g, false), 0);
  g.enemies = Array.from({length:4}, () => ({...enemy}));
  assert.deepEqual(Array.from({length:4}, () => frame(coins, g, false, true)), [1,0,0,1]);
});

test('a spinning coin falls onto a platform and J2 collects double in a cavern', () => {
  const g = create('Brasa', 'Tiza');
  const coins = new Coins();
  g.solids = [{kind:'oneway', x:200, y:150, w:80, h:8}, {kind:'solid', x:0, y:180, w:400, h:40}];
  Object.assign(g.enemies[0], {x:240, y:90});
  assert.equal(frame(coins, g, true, true), 0);
  const widths = new Set();
  for (let i=0; i<60; i++) {
    assert.equal(frame(coins, g, true), 0);
    const pixels = [];
    coins.draw({fillRect(x,y,w,h) { pixels.push({x,y,w,h}); }}, 100);
    assert.ok(pixels.length);
    const left = Math.min(...pixels.map(p => p.x));
    const right = Math.max(...pixels.map(p => p.x+p.w));
    assert.equal((left+right)/2, 140);
    widths.add(right-left);
    const bottom = Math.max(...pixels.map(p => p.y+p.h));
    assert.ok(bottom <= 150);
    if (i===59) assert.ok(bottom > 128);
  }
  assert.ok(widths.size > 1);
  Object.assign(g.partner.player, {x:240, y:150});
  assert.equal(frame(coins, g, true), 2);
  assert.equal(frame(coins, g, true), 0);
  coins.draw({fillRect:() => assert.fail('collected coin still visible')}, 100);
});

test('two overlapping players collect a single credit together', () => {
  const g = create('Brasa', 'Tiza');
  g.partner.player.x = g.player.x;
  Object.assign(g.enemies[0], {x:g.player.x, y:g.player.y});
  assert.equal(frame(new Coins(), g, false, true), 1);
});

test('a kill below the lip of a pit leaves its coin on the nearest ledge', () => {
  const g = create('Brasa');
  const coins = new Coins();
  // The low platform far away must not attract the coin.
  g.solids = [{kind:'oneway', x:700, y:210, w:80, h:8}, {kind:'solid', x:0, y:180, w:200, h:40},
    {kind:'solid', x:260, y:180, w:200, h:40}];
  Object.assign(g.enemies[0], {x:215, y:205});
  Object.assign(g.player, {x:20, y:180});
  frame(coins, g, false, true);
  for (let i=0; i<30; i++) assert.equal(frame(coins, g), 0);
  Object.assign(g.player, {x:194, y:180});
  assert.equal(frame(coins, g), 1);
});
