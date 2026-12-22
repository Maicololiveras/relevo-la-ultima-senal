import test from 'node:test'
import assert from 'node:assert/strict'
import * as memories from '../src/memories.ts'
import { mission, progress } from '../src/campaign.ts'
import { step } from '../src/game.ts'
import { Wardrobe } from '../src/wardrobe.ts'
import { briefing } from '../src/briefing.ts'
import { interior } from '../src/interiors.ts'
const { memory } = memories

test('interior rescue pays credits but never consumes campaign memory 9',()=>{
  const game=interior(17,'Maix',undefined,'Historia')
  const w=new Wardrobe()
  for(const item of game.items) if(item.kind==='rescue'){item.active=true;game.saved++}
  assert.ok(game.saved>0)
  assert.equal(memories.processRescues(game,0,w),undefined)
  assert.equal(w.credits,game.saved)
})

test('briefing timer waits for an open volume dialog before combat',t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const mixer=new EventTarget()
  const button={focus(){}}
  const scene={style:{setProperty(){}},querySelector:s=>s==='button'?button:{}}
  const panel={classList:{add(){},remove(){}},replaceChildren(child){scene.parentNode=child?this:null}}
  const doc={createElement:()=>scene,querySelector:()=>mixer}
  globalThis.document=doc
  t.after(()=>delete globalThis.document)
  let starts=0
  briefing(panel,2,()=>starts++)
  t.mock.timers.tick(7200)
  assert.equal(starts,0)
  doc.querySelector=()=>null
  mixer.dispatchEvent(new Event('close'))
  mixer.dispatchEvent(new Event('close'))
  assert.equal(starts,1)
})

test('last rescue and co-op exit on the same tick keep the memory and stage progress',()=>{
  const game=mission({...progress(),stage:9,saved:16},'Maix','Brasa','Arcade')
  game.enemies=[]
  const [first,last]=game.items.filter(i=>i.kind==='rescue')
  first.active=true
  game.saved++
  const wardrobe=new Wardrobe()
  wardrobe.earn(`${game.hero}:${game.scene}:${first.x}`)
  assert.equal(wardrobe.credits,1)
  const before=game.saved
  const exit=game.items.find(i=>i.kind==='exit')
  Object.assign(game.player,{x:last.x,y:last.y+10})
  Object.assign(game.partner.player,{x:exit.x,y:exit.y+10})
  step(game,{move:0},{move:0})
  assert.equal(game.ending,'Etapa superada')
  assert.equal(progress(game).stage,10)
  assert.equal(progress(game).saved,18)
  assert.equal(memories.processRescues(game,before,wardrobe)?.file,'hidden9')
  assert.equal(wardrobe.credits,2)
  assert.equal(memories.processRescues(game,game.saved,wardrobe),undefined)
  assert.equal(wardrobe.credits,2)
})

const sectors = Array.from({length:10}, (_, i) => i+1)
const clips = (event, side=false) => sectors.map(stage=>memory(stage,event,side)?.file).filter(Boolean)

test('four story memories precede main encounters only',()=>{
  assert.deepEqual(clips('start'), ['story2','story5','story8','story10'])
  assert.deepEqual(clips('start',true), [])
})

test('four secrets belong to the two nests and two completed rescues',()=>{
  assert.deepEqual(clips('nest'), ['hidden1','hidden6'])
  assert.deepEqual(clips('rescued'), ['hidden3','hidden9'])
  assert.deepEqual(clips('rescued',true), [])
  assert.deepEqual(clips('nest',true), [])
})
