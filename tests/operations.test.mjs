import {test} from 'node:test'
import assert from 'node:assert/strict'
import {operation,objectiveMet} from '../src/operations.ts'
import {step} from '../src/game.ts'
import {campaignLevel} from '../src/levels.ts'
import {modes} from '../src/difficulty.ts'

const elite=e=>e.special>=15 && e.special<=17

test('each operation has its own short route and patrol, scaled once for the chosen mode',()=>{
  const layouts=new Set(), patrols=new Set()
  for(let id=1;id<=20;id++) {
    const g=operation(id,'Tiza','Muro','Arcade')
    assert.equal(g.hero,'Tiza')
    assert.equal(g.partner.hero,'Muro')
    assert.equal(g.stage,Math.ceil(id/2))
    assert.ok(g.width<campaignLevel(g.stage).width)
    assert.equal(g.items.filter(o=>o.kind==='checkpoint').length,2)
    assert.equal(g.items.filter(o=>o.kind==='exit').length,1)
    assert.ok(!g.secret && !g.items.some(o=>o.kind==='secret'))
    assert.ok(!g.enemies.some(e=>e.kind==='beast'||e.kind==='cyborg'))
    layouts.add(JSON.stringify(g.solids.slice(1)))
    patrols.add(g.enemies.map(e=>e.special??e.kind).join(','))
    for(const mode of ['Historia','Pesadilla']) {
      const scaled=operation(id,'Tiza','Muro',mode)
      // Each mode adds its own swarm after the shared patrol.
      const shared=Math.min(...[scaled,g].map(o=>o.enemies.findLastIndex((e,i)=>e.kind==='zombie' && i>8 && o.enemies[i-1].kind==='zombie')))
      assert.ok(shared>8)
      assert.deepEqual(scaled.enemies.slice(0,shared).map(e=>e.hp),g.enemies.slice(0,shared).map(e=>Math.ceil(e.hp*modes[mode])))
    }
  }
  assert.equal(layouts.size,20)
  assert.equal(patrols.size,20)
})

for(let id=1;id<=20;id++) test(`operation ${id}: complete both targets before extraction`,()=>{
  const g=operation(id,'Maix',undefined,'Arcade')
  const rescues=g.items.filter(o=>o.kind==='rescue')
  assert.equal(rescues.length,id%2?2:0)
  assert.equal(g.enemies.filter(elite).length,id%2?0:2)
  const exit=g.items.find(o=>o.kind==='exit')
  const progress=new Set()
  let jumping=0
  for(let frame=0;frame<2400 && !g.ending;frame++) {
    const done=id%2?g.saved:2-g.enemies.filter(elite).length
    assert.equal(objectiveMet(g,id),done===2)
    if(g.player.x<exit.x-19) progress.add(done)
    const target=rescues.find(o=>!o.active)
    const dx=target?target.x-g.player.x:Infinity
    if(g.player.grounded && Math.abs(dx)<60 && !g.jumpHeld) jumping=24
    step(g,{right:dx>5,left:dx< -5,run:true,jump:jumping>0,down:false,skill:false,
      fire:true,leftAim:false,rightAim:true,upAim:false,downAim:false,weapon:2})
    if(jumping) jumping--
  }
  assert.deepEqual([...progress],[0,1,2])
  assert.ok(g.ending && g.ending!=='Game Over',`x=${g.player.x}: ${g.ending}`)
  assert.ok(Math.abs(g.player.x-exit.x)<=19)
})

test('side exits require their objective and never grant campaign endings',()=>{
  for(const id of [1,2,19,20]) {
    const g=operation(id,'Maix',undefined,'Arcade')
    g.player.x=g.items.find(o=>o.kind==='exit').x
    step(g,{weapon:-1,left:false,right:false});assert.equal(g.ending,'')
    g.saved=2;g.enemies=[];step(g,{weapon:-1,left:false,right:false})
    assert.equal(g.ending,'Operación completada')
  }
})

test('sector one operations omit absent campaign mechanisms',()=>{
  for(const id of [1,2]) {
    const g=operation(id,'Maix',undefined,'Arcade')
    for(const x of [370,600]) {
      g.player.x=x
      step(g,{weapon:-1,left:false,right:false})
      assert.doesNotMatch(g.hint,/relé|puente|torreta/i)
    }
  }
})
