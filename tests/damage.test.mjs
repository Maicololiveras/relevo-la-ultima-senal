import test from 'node:test'
import assert from 'node:assert/strict'
import { create, step } from '../src/game.ts'
import { enemy } from '../src/levels.ts'
import { drawWorld } from '../src/render.ts'

const idle={left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,
  upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1}
function arena(partner) {
  const g=create('Brasa',partner)
  g.items=[]; g.enemies=[]
  g.solids=[{x:0,y:180,w:384,h:36,kind:'solid'}]
  return g
}
const laser={x:40,y:170,vx:100,vy:0,weapon:2,hostile:false}
function incoming(p) {
  return {x:p.x+10,y:p.y-10,vx:-24,vy:0,weapon:0,hostile:true}
}
function labels(g) {
  const result=[]
  const ctx=new Proxy({fillText:(label,x,y)=>{if(label.startsWith('-')) result.push({label,x,y})}},
    {get:(obj,key)=>obj[key]??(()=>ctx)})
  drawWorld(ctx,g,0)
  return result
}

test('fast piercing hit shows actual loss once per target, including overkill',()=>{
  const g=arena(), a=enemy('turret',78), b=enemy('turret',110)
  b.hp=1; g.enemies=[a,b]; g.shots=[{...laser}]
  step(g,idle)
  assert.deepEqual([a.hp,b.hp,g.enemies.length,g.score],[4,0,1,100])
  const hits=labels(g)
  assert.deepEqual(hits.map(h=>[h.label,h.x]),[['-2',78],['-1',110]])
  for(let i=0;i<10;i++) step(g,idle)
  assert.ok(labels(g)[0].y<hits[0].y)
  for(let i=0;i<50;i++) step(g,idle)
  assert.deepEqual(labels(g),[])
})

test('a thin wall stops the laser and a high shot misses without feedback',()=>{
  const g=arena(), target=enemy('turret',90)
  g.enemies=[target]; g.solids.push({x:61,y:150,w:1,h:30,kind:'solid'})
  g.shots=[{...laser},{...laser,y:140}]
  step(g,idle)
  assert.deepEqual([g.shots.length,g.shots[0].y,target.hp,g.score],[1,140,6,0])
  assert.deepEqual(labels(g),[])
})

test('simultaneous boosted twin rounds have separate labels',()=>{
  const g=arena(), target=enemy('turret',50)
  g.stage=1; g.gear.weapon=1; g.gear.power=1; g.enemies=[target]; target.hp=6
  step(g,{...idle,fire:true})
  assert.equal(target.hp,3.6)
  const hits=labels(g)
  assert.deepEqual(hits.map(h=>h.label),['-1.2','-1.2'])
  assert.ok(Math.abs(hits[0].y-hits[1].y)>=12)
})

test('both players show wounds and lethal hits at impact, not at respawn',()=>{
  const g=arena('Maix'), p=g.partner.player
  p.x=130; p.wounded=true
  g.shots=[incoming(g.player),incoming(g.player),incoming(p)]
  step(g,idle)
  assert.deepEqual([g.player.wounded,g.lives,g.partner.player.x],[true,2,g.checkpoint])
  assert.deepEqual(labels(g).map(h=>[h.label,h.x]),[['-1',36],['-1',130]])
})

for(const protection of ['shield','armor','invuln']) test(`${protection} prevents a damage label`,()=>{
  const g=arena()
  g.stage=1
  if(protection==='armor') g.gear.armor=1
  else g.player[protection]=2
  g.shots=[incoming(g.player)]
  step(g,idle)
  assert.deepEqual([g.player.wounded,g.lives,g.gear.armor],[false,3,0])
  assert.deepEqual(labels(g),[])
})
