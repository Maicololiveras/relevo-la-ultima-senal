import test from 'node:test'
import assert from 'node:assert/strict'
import * as memories from '../src/memories.ts'
import { mission, progress } from '../src/campaign.ts'
import { step } from '../src/game.ts'
const { memory } = memories

test('last rescue and co-op exit on the same tick keep the memory and stage progress',()=>{
  const game=mission({...progress(),stage:9,saved:16},'Maix','Brasa','Arcade')
  game.enemies=[]
  const [first,last]=game.items.filter(i=>i.kind==='rescue')
  first.active=true
  game.saved++
  const before=game.saved
  const exit=game.items.find(i=>i.kind==='exit')
  Object.assign(game.player,{x:last.x,y:last.y+10})
  Object.assign(game.partner.player,{x:exit.x,y:exit.y+10})
  step(game,{move:0},{move:0})
  assert.equal(game.ending,'Etapa superada')
  assert.equal(progress(game).stage,10)
  assert.equal(progress(game).saved,18)
  assert.equal(memories.rescueMemory(game,before)?.file,'hidden9')
  assert.equal(memories.rescueMemory(game,game.saved),undefined)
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
