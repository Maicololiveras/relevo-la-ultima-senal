import test from 'node:test'
import assert from 'node:assert/strict'
import * as levels from '../src/levels.ts'

const names=['Andén infectado','Ciudad en ruinas','Laboratorio Omega','Selva contaminada',
  'Convoy blindado','Base submarina','Fábrica de cíborgs','Invasión orbital','Colmena alienígena','La última señal']

test('campaign order and distinct geography, encounters and ambushes',()=>{
  assert.deepEqual(levels.stageNames,names)
  const maps=names.map((_,i)=>levels.campaignLevel(i+1))
  for(const key of ['solids','enemies','reinforcements']) {
    assert.equal(new Set(maps.map(m=>JSON.stringify(m[key]))).size,10,key)
  }
})

for(const [i,name] of names.entries()) test(`${name}: ground route, rescues, boss and Nido access`,()=>{
  const stage=i+1
  const map=levels.campaignLevel(stage)
  assert.equal(map.scene,`${String(stage).padStart(2,'0')} · ${name}`)
  assert.equal(map.secret,false)
  const items=kind=>map.items.filter(o=>o.kind===kind)
  assert.equal(items('exit').length,1)
  const exit=items('exit')[0]
  assert.ok(exit.x>1790 && exit.x<map.width)
  assert.equal(items('rescue').length,2)
  assert.ok(items('checkpoint').length>0)
  const floor=map.solids.filter(s=>s.kind==='solid' && s.y===180).sort((a,b)=>a.x-b.x)
  let end=0
  const gaps=[]
  for(const s of floor) {
    if(s.x>end) gaps.push([end,s.x])
    end=Math.max(end,s.x+s.w)
  }
  assert.deepEqual(gaps,stage===1?[[492,720]]:[])
  assert.ok(end>=exit.x)
  for(const c of items('checkpoint')) {
    assert.equal(c.y,170)
    assert.ok(floor.some(s=>s.x<=c.x && c.x<s.x+s.w))
    assert.ok(!map.solids.some(s=>s.breakable && c.x>=s.x && c.x<=s.x+s.w))
  }
  assert.ok(map.solids.some(s=>s.breakable))
  assert.ok(map.solids.some(s=>s.kind==='moving'))
  assert.ok(map.reinforcements.length>0)
  if(stage===1) assert.ok(items('on').some(o=>o.x<492))
  else assert.ok(!map.enemies.some(e=>e.kind==='turret'))
  const bosses=map.enemies.filter(e=>e.kind==='cyborg' || e.kind==='beast')
  assert.equal(bosses.length,1)
  const boss=bosses[0]
  assert.equal(boss.kind,stage%2?'cyborg':'beast')
  assert.ok(boss.hp>=18 && boss.hp<=40)
  assert.ok(Math.abs(exit.x-boss.x-230)<=60)
  assert.equal(items('secret').length,stage===1 || stage===6?1:0)
  for(const o of items('secret')) assert.ok(o.x>boss.x && o.x<exit.x && o.y<170)
})
