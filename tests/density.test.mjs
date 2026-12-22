import test from 'node:test'
import assert from 'node:assert/strict'
import {mission,progress} from '../src/campaign.ts'
import {operation} from '../src/operations.ts'
import {step} from '../src/game.ts'

for(const [name,size,create] of [
  ['missions',10,(stage,mode)=>mission({...progress(),stage},'Maix',undefined,mode)],
  ['operations',20,(id,mode)=>operation(id,'Maix',undefined,mode)]
]) test(`${name}: more enemies on every route and difficulty`,t=>{
  const rows=Array.from({length:size},(_,i)=>['Historia','Arcade','Pesadilla'].map(mode=>create(i+1,mode)))
  t.diagnostic(rows.map(row=>row.map(g=>`${g.enemies.length}+${g.reinforcements.length}`).join('/')).join(' '))
  const baseline=[39,46,43,54,47,53,60,62,68,69]
  for(const [i,row] of rows.entries()) {
    const original=name==='missions'?baseline[i]:6
    for(const g of row) {
      assert.ok(g.enemies.length>=original*1.3,g.scene)
      for(const e of g.enemies.slice(original)) {
        assert.ok(g.items.every(o=>Math.abs(o.x-e.x)>=36),g.scene)
        assert.ok(g.operation || g.stage!==1 || e.x>=940)
      }
    }
    const [easy,normal,hard]=row.map(g=>g.enemies.length+g.reinforcements.length)
    assert.ok(easy<normal && normal<hard,row[0].scene)
  }
})

test('operation ambushes arrive before extraction even at running speed',()=>{
  for(let id=1;id<=20;id++) {
    const g=operation(id,'Maix',undefined,'Pesadilla')
    const waves=g.reinforcements.map(r=>r.enemy)
    assert.ok(waves.length>=2,g.scene)
    for(let frame=0;frame<1200 && g.reinforcements.length && !g.ending;frame++) {
      step(g,{weapon:2,right:true,left:false,run:true,fire:true,rightAim:true,leftAim:false,upAim:false,downAim:false})
    }
    assert.ok(waves.every(e=>e.home>0),g.scene)
  }
})
