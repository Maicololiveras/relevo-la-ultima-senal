import test from 'node:test'
import assert from 'node:assert/strict'
import { step } from '../src/game.ts'
import { mission, progress, save, load } from '../src/campaign.ts'
const rest={left:false,right:false,jump:false,run:false,down:false,fire:false,skill:false,upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1}
function enter(g,kind) {
  const door=g.items.find(i=>i.kind===kind)
  Object.assign(g.player,{x:door.x,y:door.y+10,vy:0})
  step(g,rest)
}
test('ten missions: sealed exits, shared score and rescues, personal enemies, final decision',()=>{
  let state=progress()
  for(let n=1;n<=10;n++) {
    const g=mission(state,'Maix','Tiza','Arcade')
    assert.equal(g.stage,n); assert.ok(g.enemies.some(e=>e.special===n))
    assert.equal(g.score,(n-1)*500);assert.equal(g.partner.hero,'Tiza')
    enter(g,'exit');assert.equal(g.ending,'')
    g.enemies=[]
    enter(g,'rescue');const last=g.items.filter(i=>i.kind==='rescue')[1]
    Object.assign(g.player,{x:last.x,y:last.y+10});step(g,rest)
    enter(g,'exit');assert.equal(g.saved,n*2)
    assert.equal(g.ending,n===10?'Rescate':'Etapa superada')
    state=progress(g)
  }
})
test('Nido returns to the next mission; restoring the signal requires finishing the campaign',()=>{
  const g=mission(progress(),'Muro',undefined,'Historia');g.enemies=[];enter(g,'secret');assert.ok(g.secret)
  g.enemies=[];enter(g,'exit');assert.equal(g.ending,'Etapa superada')
  const next=progress(g);assert.equal(next.stage,2);assert.ok(next.signal)
  for(const signal of [false,true]) {
    const final=mission({...next,stage:10,signal},'Brasa',undefined,'Arcade');final.enemies=[];enter(final,'exit')
    assert.equal(final.ending,signal?'Señal restaurada':'Cuarentena')
  }
})
test('saved mission starts are isolated by difficulty and invalid data is rejected',()=>{
  const slots=new Map(), storage={getItem:k=>slots.get(k),setItem:(k,v)=>slots.set(k,v)}
  const state={stage:6,score:2500,saved:10,signal:true}
  save(storage,'Historia',state);assert.deepEqual(load(storage,'Historia'),state)
  assert.deepEqual(load(storage,'Pesadilla'),progress())
  for(const v of ['{','null',JSON.stringify({...state,stage:11}),JSON.stringify({...state,saved:15})]){
    slots.set([...slots.keys()][0],v);assert.deepEqual(load(storage,'Historia'),progress())
  }
})

test('a replay rejoins the saved campaign and replaces it only with a better run',async()=>{
  const {rejoin}=await import('../src/campaign.ts')
  const saved={stage:4,score:900,saved:4,signal:false}
  const run=p=>({stage:4,score:5000,saved:4,signal:false,...p})
  assert.deepEqual(rejoin(run({stage:3}),saved),{entry:run({stage:3}),replay:true,store:false})
  assert.deepEqual(rejoin(run({stage:5}),saved),{entry:run({stage:5}),replay:false,store:true})
  assert.deepEqual(rejoin(run({}),saved),{entry:saved,replay:false,store:false})
  assert.deepEqual(rejoin(run({saved:2,signal:true}),saved),{entry:saved,replay:false,store:false})
  assert.deepEqual(rejoin(run({saved:6}),saved),{entry:run({saved:6}),replay:false,store:true})
  assert.deepEqual(rejoin(run({signal:true}),saved),{entry:run({signal:true}),replay:false,store:true})
  // A post inside the sector already holds six rescues: five must not replace it.
  const held={...saved,saved:6}
  assert.deepEqual(rejoin(run({saved:5}),saved,held),{entry:saved,replay:false,store:false})
  const late={...saved,stage:5}
  assert.equal(rejoin(run({stage:5,saved:8}),late,{...late,saved:6}).store,true)
})

test('the tab copy covers refused writes and lost reads, never a disk that is ahead',async()=>{
  const {newest}=await import('../src/campaign.ts')
  const at=(stage,score=0)=>({stage,score,saved:0,signal:false})
  assert.deepEqual(newest(undefined,at(3)),at(3))
  assert.deepEqual(newest({entry:at(4),persistent:true},at(1)),at(4))
  assert.deepEqual(newest({entry:at(4),persistent:true},at(6)),at(6))
  assert.deepEqual(newest({entry:at(4),persistent:true},at(4,9)),at(4,9))
  assert.deepEqual(newest({entry:at(4),persistent:false},at(4,9)),at(4))
  // Another tab rescued more at the same sector while this one could not write.
  assert.deepEqual(newest({entry:at(4),persistent:false},{...at(4),saved:2}),{...at(4),saved:2})
})
