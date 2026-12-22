import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from '../src/game.ts'
import {createTips} from '../src/tips.ts'
import {createSeen} from '../src/seen.ts'

function store() { const d=new Map(); return {getItem:k=>d.get(k)??null,setItem:(k,v)=>d.set(k,v)} }
test('tips appear when they matter, one at a time and once per player',()=>{
  const disk=store(), tips=createTips(createSeen(disk)), g=create('Maix')
  g.stage=1; g.player.x=150; g.tick=90; g.enemies=[]
  assert.match(tips.next(g),/salt/i); assert.equal(tips.next(g),undefined)
  g.shots=[{hostile:true,x:200,y:160}]; assert.match(tips.next(g),/roda/i)
  g.shots=[]; g.player.wounded=true; assert.match(tips.next(g),/herid/i)
  g.player.wounded=false; g.player.demonMeter=100; assert.match(tips.next(g),/Demonio/)
  g.caves=[{x:200,id:1}]; assert.match(tips.next(g),/caverna/i)
  const again=createTips(createSeen(disk)); g.player.wounded=true; g.shots=[{hostile:true,x:200,y:160}]
  assert.equal(again.next(g),undefined)
})
test('sublevel tip stays out of places without sublevels',()=>{
  const tips=createTips(createSeen(store())), g=create('Brasa'); g.stage=1; g.tick=90; g.player.x=36; g.caves=[{x:900,id:1}]
  assert.equal(tips.next(g),undefined)
})
