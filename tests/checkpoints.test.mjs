import {test} from 'node:test'
import assert from 'node:assert/strict'
import {load, mission, progress, rejoin} from '../src/campaign.ts'
import {createCheckpoints} from '../src/checkpoints.ts'
import {step, objectiveMet} from '../src/game.ts'
import {operation} from '../src/operations.ts'
import {interior} from '../src/interiors.ts'

const mode='Arcade', entry=progress()
const start=()=>mission(entry,'Brasa','Tiza',mode)
function storage() {
  const data=new Map()
  return {data,getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)}
}
function touch(g,item) {
  g.player.x=item.x; g.player.y=item.y+10
  step(g,{left:false,right:false,weapon:-1})
}
const posts=g=>g.items.filter(i=>i.kind==='checkpoint')

test('reload resumes a team without replaying rescues, pickups, patrols or ambushes',()=>{
  const disk=storage(), saves=createCheckpoints(disk), g=start()
  assert.equal(saves.save(g,mode,entry),false)
  const life=g.items.find(i=>i.kind==='life'), rescue=g.items.find(i=>i.kind==='rescue')
  touch(g,life); touch(g,rescue)
  g.enemies.shift(); g.reinforcements.shift()
  touch(g,posts(g)[2])
  assert.equal(saves.save(g,mode,entry),true)
  const reload=createCheckpoints(disk), next=start()
  next.gear.power=2
  assert.deepEqual(reload.latest(mode,0),{stage:1,checkpoint:1450,hero:'Brasa',partner:'Tiza'})
  assert.equal(reload.latest('Historia',0),undefined)
  assert.equal(reload.restore(next,mode,entry),true)
  assert.equal(next.gear.power,2)
  assert.equal(next.player.x,1450)
  assert.ok(next.player.invuln && next.partner.player.invuln)
  assert.ok(Math.abs(next.partner.player.x-1450)<=24)
  assert.deepEqual(next.events,[])
  assert.deepEqual(next.enemies.map(e=>e.home),g.enemies.map(e=>e.home))
  assert.deepEqual(next.reinforcements,g.reinforcements)
  touch(next,rescue); touch(next,life)
  assert.deepEqual([next.score,next.saved,next.lives],[300,1,4])
  touch(g,posts(g)[0]); assert.equal(g.checkpoint,1450)
  g.checkpoint=posts(g)[0].x; assert.equal(reload.save(g,mode,entry),false)
  assert.equal(createCheckpoints(disk).latest(mode,0).checkpoint,1450)
  reload.clear(mode,0)
  assert.equal(createCheckpoints(disk).latest(mode,0),undefined)
})

test('campaign requires the exact initial progress and preserves prior rescues and signal',()=>{
  const saves=createCheckpoints(undefined), state={stage:2,score:500,saved:2,signal:true}
  const fresh=e=>mission(e,'Maix',undefined,mode)
  const g=fresh(state); touch(g,posts(g)[0]); assert.ok(saves.save(g,mode,state))
  for(const change of [{stage:3},{score:0},{saved:1},{signal:false}]) {
    const other={...state,...change}, target=fresh(other)
    assert.equal(saves.restore(target,mode,other),false)
    assert.deepEqual(target,fresh(other))
  }
  const next=fresh(state)
  assert.ok(saves.restore(next,mode,state))
  assert.deepEqual([next.signal,next.saved,next.score],[true,2,500])
})

test('operation slots retain rescues and slain elites independently of main progression',()=>{
  const disk=storage(), saves=createCheckpoints(disk), side=id=>operation(id,'Muro',undefined,mode)
  const rescue=side(1), assault=side(2)
  touch(rescue,rescue.items.find(i=>i.kind==='rescue'))
  assault.enemies=assault.enemies.filter(e=>!(e.special>=15 && e.special<=17))
  for(const g of [rescue,assault]) { touch(g,posts(g)[1]); assert.ok(saves.save(g,mode,entry)) }
  const later={...entry,stage:3,saved:4}, reload=createCheckpoints(disk)
  const a=side(1), b=side(2)
  assert.ok(reload.restore(a,mode,later)); assert.equal(a.saved,1)
  reload.clear(mode,1); assert.equal(reload.latest(mode,1),undefined)
  assert.ok(reload.restore(b,mode,later)); assert.ok(objectiveMet(b,2))
  assert.equal(reload.latest(mode,0),undefined)
})

test('both teammates spawn on clear ground at every post',()=>{
  for(let id=1;id<=20;id++) {
    const state={...entry,stage:Math.ceil(id/2)}
    const routes=[()=>operation(id,'Tiza','Muro',mode)]
    if(id%2) routes.push(()=>mission(state,'Tiza','Muro',mode))
    for(const fresh of routes) {
      const saves=createCheckpoints(undefined), g=fresh()
      for(const post of posts(g)) {
        post.active=true; g.checkpoint=post.x
        assert.ok(saves.save(g,mode,state))
        const next=fresh(); assert.ok(saves.restore(next,mode,state))
        for(const {player:p} of [next,next.partner]) {
          const under=s=>s.kind==='solid' && p.x+6>s.x && p.x-6<s.x+s.w
          assert.ok(next.solids.some(s=>under(s) && s.y===p.y))
          assert.ok(!next.solids.some(s=>under(s) && s.y<p.y && s.y+s.h>p.y-22),`${g.scene}: ${p.x}`)
        }
      }
    }
  }
})

test('denied and full storage retain the farthest post and honor session clears',()=>{
  const fail=()=>{throw Error('denied')}
  for(const disk of [undefined,{getItem:fail,setItem:fail,removeItem:fail},storage()]) {
    const saves=createCheckpoints(disk), g=start()
    touch(g,posts(g)[0]); assert.ok(saves.save(g,mode,entry))
    if(disk) { disk.setItem=fail; disk.removeItem=fail }
    touch(g,posts(g)[1]); assert.ok(saves.save(g,mode,entry))
    const next=start(); assert.ok(saves.restore(next,mode,entry)); assert.equal(next.checkpoint,754)
    saves.clear(mode,0); assert.equal(saves.latest(mode,0),undefined)
  }
})

test('interiors use independent slots, validate their sector and survive campaign advancement',()=>{
  const disk=storage(), saves=createCheckpoints(disk)
  const fresh=id=>interior(id,'Muro',undefined,mode)
  for(const g of [start(),operation(1,'Muro',undefined,mode)]) {
    touch(g,posts(g)[0]); assert.ok(saves.save(g,mode,entry))
  }
  for(let id=1;id<=20;id++) {
    const g=fresh(id); touch(g,posts(g)[1]); assert.ok(saves.save(g,mode,entry,id))
  }
  const reload=createCheckpoints(disk), later={...entry,stage:10}
  for(let id=1;id<=20;id++) {
    const next=fresh(id)
    assert.equal(reload.isPersistent(mode,0,id),true)
    assert.ok(reload.restore(next,mode,later,id))
    assert.equal(next.checkpoint,posts(next)[1].x)
    assert.equal(reload.latest(mode,0,id).stage,Math.ceil(id/2))
  }
  const wrong=fresh(3); touch(wrong,posts(wrong)[0])
  assert.equal(reload.save(wrong,mode,later,1),false)
  assert.equal(reload.restore(wrong,mode,later,1),false)
  assert.equal(reload.save(wrong,mode,later,21),false)
  reload.clear(mode,0,1)
  assert.equal(createCheckpoints(disk).latest(mode,0,1),undefined)
  assert.equal(reload.latest(mode,0,1),undefined)
  assert.ok(reload.latest(mode,0,2)); assert.ok(reload.latest(mode,0)); assert.ok(reload.latest(mode,1))
})

test('persistence describes the newest save, not an older disk copy; armor stays spent',()=>{
  const disk=storage(), saves=createCheckpoints(disk), g=start()
  assert.equal(saves.isPersistent(mode,0),false)
  g.gear.armor=1; touch(g,posts(g)[0]); assert.ok(saves.save(g,mode,entry))
  assert.equal(saves.isPersistent(mode,0),true)
  const next=start(); next.gear.armor=3
  assert.ok(createCheckpoints(disk).restore(next,mode,entry)); assert.equal(next.gear.armor,1)
  disk.setItem=()=>{throw Error('quota')}
  g.gear.armor=0; touch(g,posts(g)[1]); assert.ok(saves.save(g,mode,entry))
  assert.equal(saves.isPersistent(mode,0),false)
  const fallback=start(); fallback.gear.armor=3
  assert.ok(saves.restore(fallback,mode,entry)); assert.equal(fallback.gear.armor,0)
  saves.clear(mode,0); assert.equal(saves.isPersistent(mode,0),false)
})

test('invalid storage cannot mutate a fresh game or supply a menu entry',()=>{
  const disk=storage(), g=start(); touch(g,posts(g)[0]); assert.ok(createCheckpoints(disk).save(g,mode,entry))
  const [[key,raw]]=disk.data
  for(const value of ['{','null',...[{checkpoint:999},{hero:'unknown'},{lives:0},{score:-1},{saved:20},{stage:11},{operation:2}].map(p=>JSON.stringify({...JSON.parse(raw),...p}))]) {
    disk.setItem(key,value)
    const saves=createCheckpoints(disk), next=start()
    assert.equal(saves.latest(mode,0),undefined)
    assert.equal(saves.restore(next,mode,entry),false)
    assert.deepEqual(next,start())
  }
})

test('ambush survivors return after reload, slain ones do not, across repeated saves',()=>{
  const disk=storage(), g=start(), total=g.reinforcements.length
  assert.ok(total>=2)
  const idle={left:false,right:false,weapon:-1}
  const dispatch=g=>{
    const n=g.reinforcements.length
    g.enemies=g.enemies.filter(e=>e.wave!==undefined)
    for(let i=0;i<60 && g.reinforcements.length===n;i++) {
      const x=g.reinforcements[0].at+5
      for(const p of [g.player,g.partner.player]) Object.assign(p,{x,y:60,vy:0,invuln:90})
      step(g,idle)
    }
    assert.equal(g.reinforcements.length,n-1)
    return g.enemies.at(-1)
  }
  const patrols=g.enemies
  dispatch(g).hp=0
  g.enemies=g.enemies.filter(e=>e.hp>0)
  const alive=dispatch(g)
  const settle=(g,k)=>{ g.enemies=[...g.enemies,...patrols]; touch(g,posts(g)[k]) }
  settle(g,3); assert.ok(createCheckpoints(disk).save(g,mode,entry))
  const next=start(); assert.ok(createCheckpoints(disk).restore(next,mode,entry))
  assert.equal(next.reinforcements.length,total-1)
  assert.equal(next.reinforcements[0].enemy.kind,alive.kind)
  // Saving again while it is queued, back in combat, or slain must neither lose nor duplicate it.
  const reload=(g,k)=>{
    touch(g,posts(g)[k]); assert.ok(createCheckpoints(disk).save(g,mode,entry))
    const fresh=start(); assert.ok(createCheckpoints(disk).restore(fresh,mode,entry))
    return fresh
  }
  const waves=g=>g.reinforcements.map(r=>r.enemy.wave)
  assert.deepEqual(waves(reload(next,4)),waves(next))
  const survivor=dispatch(next); assert.equal(survivor.wave,alive.wave)
  assert.deepEqual(waves(reload(next,5)),[alive.wave,...waves(next)])
  survivor.hp=0; next.enemies=[]
  assert.deepEqual(waves(reload(next,6)),waves(next))
})

test('snapshots written before ambush tracking still load',()=>{
  const disk=storage(), g=start(); touch(g,posts(g)[0]); assert.ok(createCheckpoints(disk).save(g,mode,entry))
  const [[key,raw]]=disk.data, {waiting,...old}=JSON.parse(raw)
  disk.setItem(key,JSON.stringify(old))
  assert.ok(createCheckpoints(disk).restore(start(),mode,entry))
})

test('another tab reaching a later post is never overwritten',()=>{
  const disk=storage(), a=createCheckpoints(disk), b=createCheckpoints(disk), g=start(), h=start()
  touch(g,posts(g)[0]); assert.ok(a.save(g,mode,entry))
  touch(h,posts(h)[2]); assert.ok(b.save(h,mode,entry))
  touch(g,posts(g)[1]); assert.equal(a.save(g,mode,entry),false)
  assert.equal(createCheckpoints(disk).latest(mode,0).checkpoint,posts(h)[2].x)
  assert.equal(a.latest(mode,0).checkpoint,posts(h)[2].x)
})

test('continuing is offered only for the exact campaign entry',()=>{
  const saves=createCheckpoints(storage()), g=start(); touch(g,posts(g)[0]); saves.save(g,mode,entry)
  assert.equal(saves.canResume(mode,entry),true)
  assert.equal(saves.canResume(mode,{...entry,score:100}),false)
})

const full=()=>{throw new DOMException('full','QuotaExceededError')}
// Full storage: only writes that shrink an existing record fit.
function fill(disk) {
  const write=disk.setItem
  disk.setItem=(key,value)=>value.length<=(disk.data.get(key)?.length ?? 0) ? write(key,value) : full()
}

test('advancing with full storage replaces the post in one write and keeps the campaign',()=>{
  const next={stage:2,score:500,saved:1,signal:false}
  const setup=()=>{
    const disk=storage(), saves=createCheckpoints(disk), g=start()
    touch(g,posts(g)[0]); assert.ok(saves.save(g,mode,entry))
    return {disk,saves}
  }
  const plenty=setup()
  assert.equal(plenty.saves.advance(mode,next),true)
  assert.deepEqual(load(plenty.disk,mode),next); assert.equal(plenty.disk.data.size,1)

  const {disk,saves}=setup(), write=disk.setItem
  let removals=0
  disk.removeItem=()=>{removals++}
  fill(disk)
  assert.equal(saves.advance(mode,next),true)
  assert.equal(removals,0)
  const reload=createCheckpoints(disk)
  assert.deepEqual(reload.campaign(mode),next)
  assert.equal(reload.canResume(mode,next),false)
  // Space returns: the first post of the new sector still carries the campaign entry.
  disk.setItem=write
  const g=mission(next,'Brasa','Tiza',mode); touch(g,posts(g)[0]); assert.ok(reload.save(g,mode,next))
  // A damaged post may not promote the campaign it mentions.
  disk.data.set('relevo.checkpoint.Historia.0',JSON.stringify({mode:'Historia',entry:next}))
  assert.deepEqual(reload.campaign('Historia'),progress())
  const last=createCheckpoints(disk)
  assert.deepEqual(last.campaign(mode),next); assert.ok(last.canResume(mode,next))

  // Every write refused: the post and the campaign stay exactly as they were.
  const denied=setup(), before=[...denied.disk.data]
  denied.disk.setItem=full
  assert.equal(denied.saves.advance(mode,next),false)
  assert.deepEqual([...denied.disk.data],before)
  assert.ok(createCheckpoints(denied.disk).canResume(mode,entry))
  assert.equal(createCheckpoints(undefined).advance(mode,next),false)
})

test('a tab falls back to the latest post it saw once reads fail',()=>{
  const disk=storage(), a=createCheckpoints(disk), b=createCheckpoints(disk)
  const g=start(), h=start()
  touch(g,posts(g)[0]); assert.ok(a.save(g,mode,entry))
  touch(h,posts(h)[2]); assert.ok(b.save(h,mode,entry))
  assert.equal(a.latest(mode,0).checkpoint,posts(h)[2].x)
  disk.getItem=()=>{throw Error('denied')}
  assert.equal(a.latest(mode,0).checkpoint,posts(h)[2].x)
  assert.equal(a.isPersistent(mode,0),false)
  assert.ok(a.restore(start(),mode,entry))
  assert.deepEqual(a.campaign(mode),progress())
})

test('a weaker replay leaves the saved post intact; a stronger one replaces it',()=>{
  const saved={stage:3,score:900,saved:2,signal:false}
  for(const [rescues,replaces] of [[3,false],[4,true]]) {
    const disk=storage(), saves=createCheckpoints(disk), g=mission(saved,'Maix',undefined,mode)
    touch(g,g.items.find(i=>i.kind==='rescue')); touch(g,posts(g)[1])
    assert.ok(saves.save(g,mode,saved)); assert.equal(g.saved,3)
    const run={stage:3,score:9000,saved:rescues,signal:false}
    const next=rejoin(run,saved,saves.resumable(mode,saved))
    if(next.store) saves.advance(mode,next.entry)
    assert.equal(next.store,replaces)
    const reload=createCheckpoints(disk), fresh=mission(next.entry,'Maix',undefined,mode)
    assert.equal(reload.restore(fresh,mode,next.entry),!replaces)
    assert.equal(fresh.saved,replaces?4:3)
  }
})

test('winning retires the post without ever deleting the only campaign entry',()=>{
  const last={stage:10,score:9000,saved:18,signal:false}
  const setup=()=>{
    const disk=storage(), write=disk.setItem; fill(disk)
    disk.data.set('relevo.checkpoint.Arcade.0',' '.repeat(5000))
    const saves=createCheckpoints(disk)
    assert.ok(saves.advance(mode,last)); disk.setItem=write
    const g=mission(last,'Maix',undefined,mode); touch(g,posts(g)[0]); assert.ok(saves.save(g,mode,last))
    return {disk,saves}
  }
  const ok=setup(); ok.saves.finish(mode,last)
  assert.equal(ok.saves.canResume(mode,last),false)
  assert.deepEqual(createCheckpoints(ok.disk).campaign(mode),last)
  const denied=setup(); denied.disk.setItem=full
  denied.saves.finish(mode,last)
  assert.equal(denied.saves.canResume(mode,last),false)
  assert.deepEqual(createCheckpoints(denied.disk).campaign(mode),last)
})

test('a stale post that could not be removed never outranks a better campaign',()=>{
  const saved={stage:3,score:900,saved:2,signal:false}, improved={...saved,saved:4}
  const disk=storage(), saves=createCheckpoints(disk), g=mission(saved,'Maix',undefined,mode)
  touch(g,posts(g)[0]); assert.ok(saves.save(g,mode,saved))
  disk.removeItem=()=>{throw Error('denied')}
  assert.ok(saves.advance(mode,improved))
  assert.deepEqual(createCheckpoints(disk).campaign(mode),improved)
})

test('a pending copy yields to a better post stored later by another tab',()=>{
  const saved={stage:3,score:900,saved:2,signal:false}, fresh=()=>mission(saved,'Maix',undefined,mode)
  const disk=storage(), a=createCheckpoints(disk), b=createCheckpoints(disk), write=disk.setItem
  const g=fresh(); touch(g,posts(g)[0])
  disk.setItem=full; assert.ok(a.save(g,mode,saved)); assert.equal(a.isPersistent(mode,0),false)
  disk.setItem=write
  const h=fresh(); for(const i of h.items) if(i.kind==='rescue') touch(h,i)
  touch(h,posts(h)[1]); assert.ok(b.save(h,mode,saved)); assert.equal(h.saved,4)
  assert.equal(a.resumable(mode,saved).saved,4)
  assert.equal(rejoin({...saved,saved:3},saved,a.resumable(mode,saved)).store,false)
  assert.equal(a.isPersistent(mode,0),true)
})

test('a retired post stays hidden but one stored afterwards by another tab does not',()=>{
  const disk=storage(), a=createCheckpoints(disk), g=start()
  touch(g,posts(g)[0]); assert.ok(a.save(g,mode,entry))
  disk.removeItem=()=>{throw Error('denied')}
  a.clear(mode,0); assert.equal(a.latest(mode,0),undefined)
  const h=start(); touch(h,posts(h)[1]); assert.ok(createCheckpoints(disk).save(h,mode,entry))
  assert.equal(a.latest(mode,0).checkpoint,posts(h)[1].x)
})

test('retiring an empty or unreadable slot never hides later posts from other tabs',()=>{
  for(const unreadable of [false,true]) {
    const disk=storage(), a=createCheckpoints(disk), {getItem,setItem,removeItem}=disk, fail=()=>{throw Error('denied')}
    if(unreadable) { const g=start(); touch(g,posts(g)[0]); assert.ok(a.save(g,mode,entry)); disk.getItem=fail }
    disk.removeItem=fail; a.clear(mode,0); assert.equal(a.latest(mode,0),undefined)
    Object.assign(disk,{getItem,removeItem})
    assert.equal(a.latest(mode,0),undefined)
    const g=start(); touch(g,posts(g)[0])
    disk.setItem=fail; assert.ok(a.save(g,mode,entry)); disk.setItem=setItem
    const h=start(); touch(h,posts(h)[2]); assert.ok(createCheckpoints(disk).save(h,mode,entry))
    assert.equal(a.latest(mode,0).checkpoint,posts(h)[2].x)
  }
})

test('a tab left behind cannot overwrite the sector another tab stored in the full slot',()=>{
  const next={stage:2,score:500,saved:1,signal:false}
  const disk=storage(), write=disk.setItem, a=createCheckpoints(disk), b=createCheckpoints(disk)
  const g=start(); touch(g,posts(g)[0]); assert.ok(a.save(g,mode,entry))
  fill(disk); assert.ok(a.advance(mode,next)); disk.setItem=write
  const h=start(); touch(h,posts(h)[3]); assert.equal(b.save(h,mode,entry),false)
  assert.deepEqual(createCheckpoints(disk).campaign(mode),next)
})

test('a cleared post stays hidden when an older disk record becomes readable again',()=>{
  const disk=storage(), a=createCheckpoints(disk), {getItem,setItem}=disk, fail=()=>{throw Error('denied')}
  const g=start(); touch(g,posts(g)[0]); assert.ok(a.save(g,mode,entry))
  disk.setItem=fail; touch(g,posts(g)[1]); assert.ok(a.save(g,mode,entry))
  disk.getItem=disk.removeItem=fail; a.clear(mode,0)
  Object.assign(disk,{getItem,setItem})
  assert.equal(a.latest(mode,0),undefined)
  assert.equal(a.canResume(mode,entry),false)
})
