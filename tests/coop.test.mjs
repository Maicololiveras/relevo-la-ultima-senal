import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step} from '../src/game.ts'

const idle={left:false,right:false,run:false,down:false,jump:false,skill:false,fire:false,
  leftAim:false,rightAim:false,upAim:false,downAim:false,weapon:-1}
function play(g,a={},b={},ticks=1) {
  const events=[]
  while(ticks--){step(g,{...idle,...a},{...idle,...b}); events.push(...g.events)}
  return events
}
function team(){const g=create('Brasa','Tiza'); g.enemies=[]; return g}
function hit(g,p){g.shots.push({x:p.x,y:p.y-10,vx:1,vy:0,weapon:0,hostile:true})}

test('solo stays solo; independent movement, abilities, weapon choice and no friendly fire',()=>{
  const solo=create('Brasa'); step(solo,idle); assert.equal(solo.partner,undefined)
  const g=team(), b=g.partner
  play(g,{fire:true,weapon:2},{fire:true,leftAim:true,weapon:1},6)
  assert.equal(g.weapon,2); assert.equal(b.weapon,1); assert.ok(!g.player.wounded && !b.player.wounded)
  play(g,{jump:true,left:true},{jump:true,right:true}); play(g,{skill:true},{right:true,skill:true})
  assert.ok(g.player.dash && !b.player.dash); assert.ok(b.player.y<g.player.y && b.player.vx>0)
  assert.equal(g.solids.find(s=>s.kind==='moving').x,169)
})
test('both players stop against a real crate; all guns can break it once',()=>{
  for(let weapon=0;weapon<5;weapon++) {
    const g=team(), box=g.solids.find(s=>s.breakable), run={right:true,run:true}
    play(g,run,run,60)
    for(const actor of [g,g.partner]) assert.equal(actor.player.x,box.x-6)
    const shot={fire:true,weapon}
    const events=play(g,weapon%2?shot:{},weapon%2?{}:shot,3)
    assert.equal(events.filter(e=>e==='break').length,1); assert.ok(!g.solids.includes(box))
    play(g,run,run,16); assert.ok(g.player.x>box.x && g.partner.player.x>box.x)
  }
})
test('partner activates ON with spread, primary triggers OFF via rocket splash, hostile shots ignored',()=>{
  const g=team(); g.partner.player.x=387
  g.shots.push({x:424,y:170,vx:1,vy:0,weapon:0,hostile:true}); play(g); assert.equal(g.bridge,0)
  const events=play(g,{}, {fire:true,weapon:1},12)
  assert.equal(events.filter(e=>e==='relay').length,1); assert.ok(g.bridge>520)
  Object.assign(g.player,{x:758,y:180})
  g.solids.push({x:792,y:130,w:3,h:50,kind:'solid'})
  const off=g.items.find(o=>o.kind==='off'); off.y=143
  const splash=play(g,{fire:true,weapon:4},{},15)
  assert.equal(splash.filter(e=>e==='relay').length,1); assert.equal(g.bridge,0); assert.ok(off.active)
})
test('standing on opposite switches does not repeatedly undo the last relay decision',()=>{
  const g=team(); g.player.x=424; play(g); assert.ok(g.bridge)
  Object.assign(g.partner.player,{x:810,y:132}); play(g); assert.equal(g.bridge,0)
  assert.ok(!play(g,{}, {},5).includes('relay')); assert.equal(g.bridge,0)
})
test('nearest player draws AI, takes independent damage, respawns at shared checkpoint',()=>{
  const g=create('Brasa','Muro'), b=g.partner
  g.enemies=g.enemies.filter(e=>e.kind==='soldier'); b.player.x=1030
  play(g); assert.ok(g.enemies[0].ax>0)
  g.enemies=[]; g.player.x=754; play(g); assert.equal(g.checkpoint,754)
  hit(g,b.player); play(g); assert.ok(b.player.wounded && !g.player.wounded); assert.equal(g.lives,3)
  play(g,{}, {},90); hit(g,b.player); play(g)
  assert.equal(g.lives,2); assert.equal(b.player.x,754); assert.ok(!b.player.wounded)
  b.player.y=250; play(g); assert.equal(g.lives,1)
  g.player.y=b.player.y=250; play(g); assert.equal(g.lives,0); assert.equal(g.ending,'Game Over')
})
test('partner can rescue, collect, enter a room and finish for both',()=>{
  const g=team(), b=g.partner
  Object.assign(b.player,{x:1100,y:132}); play(g); assert.equal(g.score,250)
  Object.assign(b.player,{x:931,y:180}); play(g); assert.ok(b.player.shield && !g.player.shield)
  Object.assign(b.player,{x:1570,y:132}); play(g)
  assert.ok(g.secret && g.player.x<80 && b.player.x<80); assert.equal(g.events.filter(e=>e==='secret').length,1)
  g.enemies=[]; b.player.x=656; play(g); assert.equal(g.ending,'Señal restaurada')
})
