import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step} from '../src/game.ts'
import {mission,progress} from '../src/campaign.ts'
import {interior} from '../src/interiors.ts'
import {operation} from '../src/operations.ts'
import {giantMission} from '../src/giant.ts'
import {enemy} from '../src/levels.ts'
import {rules,setDifficulty} from '../src/difficulty.ts'
import {createCheckpoints} from '../src/checkpoints.ts'

const idle={left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,
  upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1}
const list=['Historia','Arcade','Pesadilla']
function duel(mode,kind) {
  const g=create('Brasa'); g.mode=mode; g.stage=2; g.reinforcements=[]; g.items=[]
  g.player.x=100; const e=enemy(kind,220,kind==='drone'?120:180); g.enemies=[e]
  return {g,e}
}
function first(mode,kind) {
  const {g,e}=duel(mode,kind); let warned=0
  for(let i=0;i<200;i++) { g.player.invuln=9; step(g,idle); if(e.charge) warned++; if(g.shots.length) return {g,e,warned,speeds:g.shots.map(s=>Math.hypot(s.vx,s.vy))} }
}

test('lives fit the mode in every kind of mission, and entering a nest never refills them',()=>{
  assert.deepEqual(list.map(m=>rules[m].lives),[5,3,3])
  for(const m of list) for(const g of [mission(progress(),'Brasa',undefined,m),interior(1,'Brasa',undefined,m),
    operation(1,'Brasa',undefined,m),giantMission('Brasa',undefined,m)]) { assert.equal(g.lives,rules[m].lives); assert.equal(g.mode,m) }
  const g=mission(progress(),'Brasa',undefined,'Historia'); step(g,idle); g.lives=1; setDifficulty(g,'Historia'); assert.equal(g.lives,1)
})

test('a five-life post in Historia can be restored',()=>{
  const data=new Map(), disk={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
  const g=mission(progress(),'Brasa',undefined,'Historia'), post=g.items.find(i=>i.kind==='checkpoint')
  post.active=true; g.checkpoint=post.x; assert.ok(createCheckpoints(disk).save(g,'Historia',progress()))
  const next=mission(progress(),'Brasa',undefined,'Historia')
  assert.ok(createCheckpoints(disk).restore(next,'Historia',progress())); assert.equal(next.lives,5)
})

test('shots are slower in Historia and doubled in Pesadilla, with the same warning time',()=>{
  const [easy,mid,hard]=list.map(m=>first(m,'soldier'))
  assert.equal(easy.speeds.length,1); assert.equal(mid.speeds.length,1); assert.equal(hard.speeds.length,2)
  assert.ok(Math.abs(easy.speeds[0]-2.4)<1e-8 && Math.abs(mid.speeds[0]-3)<1e-8 && Math.abs(hard.speeds[0]-3.45)<1e-8)
  assert.ok(hard.speeds[1]<hard.speeds[0])
  assert.equal(easy.warned,mid.warned); assert.equal(hard.warned,mid.warned)
  assert.equal(first('Pesadilla','drone').speeds.length,2)
})

test('enemies rest longer in Historia and less in Pesadilla',()=>{
  const pause=mode=>{ const {g,e}=first(mode,'soldier'); let n=0; while(e.cooldown&&n<500) { g.player.invuln=9; step(g,idle); n++ } return n }
  const [easy,mid,hard]=list.map(pause)
  assert.ok(easy>mid*1.3,`${easy} ${mid}`); assert.ok(hard<mid*.75,`${hard} ${mid}`)
})

test('bosses alternate their second pattern from the first phase only in Pesadilla',()=>{
  const patterns=mode=>{
    const g=mission({...progress(),stage:2},'Brasa',undefined,mode)
    const boss=g.enemies.find(e=>e.kind==='beast'); g.enemies=[boss]; g.reinforcements=[]; g.items=[]; g.solids=g.solids.slice(0,1)
    g.player.x=boss.x-120; const counts=[]; let fired=0, was=0
    for(let i=0;i<500&&counts.length<2;i++) {
      g.player.invuln=9; g.shots=[]; step(g,idle)
      fired+=g.shots.filter(s=>s.hostile).length
      if(was&&!boss.attack) { counts.push(fired); fired=0 }
      was=boss.attack
    }
    return counts
  }
  assert.deepEqual(patterns('Arcade'),[2,2]); assert.deepEqual(patterns('Pesadilla'),[2,3])
})

test('a shell lands on a still target in every mode',()=>{
  for(const mode of list) for(const gap of [90,150,210]) {
    const {g,e}=duel(mode,'soldier'); Object.assign(e,{special:21,x:100+gap,home:100+gap}); g.solids=g.solids.slice(0,1); let hit=false
    for(let i=0;i<260&&!hit;i++) { g.player.invuln=0; step(g,idle); hit=g.player.wounded }
    assert.ok(hit,`${mode} ${gap}`)
  }
})
test('resting far away never adds rest',()=>{
  const {g,e}=duel('Historia','soldier'); Object.assign(e,{special:21,x:900,home:900,cooldown:80}); g.width=2000
  for(let i=0;i<3600;i++) step(g,idle)
  assert.ok(e.cooldown<=80,String(e.cooldown))
})
