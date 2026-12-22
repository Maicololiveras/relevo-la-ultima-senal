import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step} from '../src/game.ts'
import {mission,progress} from '../src/campaign.ts'
import {operation,objectiveMet} from '../src/operations.ts'
import {interior} from '../src/interiors.ts'
import {enemy} from '../src/levels.ts'
import {createCheckpoints} from '../src/checkpoints.ts'
import {Director,scatter,pressure} from '../src/director.ts'
import {skirmishers} from '../src/skirmish.ts'

const modes=['Historia','Arcade','Pesadilla']
const dice=seed=>()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/2**32 }
const idle={left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1}
const places=m=>[mission({...progress(),stage:4},'Brasa',undefined,m),operation(6,'Brasa',undefined,m),interior(5,'Brasa',undefined,m)]
// Sweep the whole route at walking pace; check every arrival.
function sweep(g,mode,seed,high=false) {
  const place=g.interior?'cave':g.operation?'operation':'sector', d=new Director(mode,place,dice(seed)), log=[]
  d.left0=d.remaining
  g.enemies=g.enemies.filter(e=>e.kind==='beast'||e.kind==='cyborg'); g.stage||=1
  for(let i=0;i<9000;i++) {
    const x=200+i/9000*(g.width-300)
    Object.assign(g.player,{x,y:high?120:180,grounded:true,invuln:9}); g.events=[]
    const view=[Math.max(0,x-144),Math.max(0,x-144)+384], before=new Set(g.enemies)
    const waiting=new Set(d.arrivals.map(a=>a.enemy))
    d.tick(g,[view]); g.tick++
    for(const e of g.enemies) if(!before.has(e)) {
      const seen=e.x>view[0] && e.x<view[1]
      assert.ok(e.wild && e.hp>0 && e.x>0 && e.x<g.width)
      if(e.y<156 && e.kind!=='drone') assert.ok(g.solids.some(s=>s.y===e.y && e.x>s.x && e.x<s.x+s.w))
      if(seen) assert.ok(waiting.has(e) || Math.abs(e.x-x)>90,`sudden at ${e.x-x}`)
      log.push({x:Math.round(e.x),what:e.special??e.kind,air:e.kind==='drone'})
    }
    assert.ok(g.enemies.filter(e=>e.wild && Math.abs(e.x-x)<400).length<=pressure[mode].alive+(g.interior?3:0))
    if(i%400===0) g.enemies=g.enemies.filter(e=>!e.wild)
  }
  assert.ok(log.length<=d.left0); return log
}
test('arrivals change on every run, stay fair and grow with the difficulty',t=>{
  const sums=modes.map(m=>places(m).map((_,k)=>{
    const runs=[1,2,3].map(s=>sweep(places(m)[k],m,s*977))
    assert.equal(new Set(runs.map(r=>JSON.stringify(r))).size,3)
    return runs.reduce((n,r)=>n+r.length,0)/3
  }))
  t.diagnostic(sums.map(r=>r.map(n=>n.toFixed(0)).join('/')).join(' '))
  for(let k=0;k<3;k++) assert.ok(sums[0][k]<sums[1][k] && sums[1][k]<sums[2][k],String(sums))
})
test('platforms attract flyers; every kind shows up',()=>{
  const flying=high=>{ const all=[1,2,3,4].flatMap(s=>sweep(places('Pesadilla')[0],'Pesadilla',s*31,high)); return [all.filter(e=>e.air).length/all.length,new Set(all.map(e=>e.what))] }
  const [low,a]=flying(false),[high,b]=flying(true)
  assert.ok(high>low+.12,`${low} ${high}`); for(const id of [18,19,20,21]) assert.ok(a.has(id)||b.has(id),String(id))
})
test('no arrivals during a boss, a nest or after the end',()=>{
  for(const state of [{bossActive:true},{secret:true},{ending:'Game Over'}]) {
    const g=mission({...progress(),stage:3},'Brasa',undefined,'Pesadilla'), d=new Director('Pesadilla','sector',dice(5)), n=g.enemies.length
    Object.assign(g,state); g.player.x=900; for(let i=0;i<3000;i++) d.tick(g,[[756,1140]]); assert.equal(g.enemies.length,n)
  }
})
test('scattered patrols and wild arrivals never confuse a saved post or an elite hunt',()=>{
  const data=new Map(), disk={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
  const g=mission({...progress(),stage:2},'Brasa',undefined,'Arcade'), entry={...progress(),stage:2}, homes=g.enemies.map(e=>e.home)
  scatter(g,dice(8)); assert.deepEqual(g.enemies.map(e=>e.home),homes); assert.ok(g.enemies.filter(e=>e.x!==e.home).length>20)
  const gone=g.enemies.splice(5,1)[0]; g.enemies.push({...enemy('soldier',gone.home),kind:gone.kind,special:gone.special,wild:true})
  const post=g.items.find(i=>i.kind==='checkpoint'); post.active=true; g.checkpoint=post.x
  assert.ok(createCheckpoints(disk).save(g,'Arcade',entry))
  const next=mission(entry,'Brasa',undefined,'Arcade'); scatter(next,dice(99)); assert.ok(createCheckpoints(disk).restore(next,'Arcade',entry))
  assert.equal(next.enemies.length,homes.length-1)
  const hunt=operation(2,'Brasa',undefined,'Arcade'); hunt.enemies=[18,19,20,21].map(special=>({...enemy('soldier',300),special,wild:true})); assert.ok(objectiveMet(hunt,2))
})
for(const [i,foe] of skirmishers.entries()) test(`${foe.name}: warns, attacks and can be dodged`,()=>{
  const special=18+i, fly=i<2
  const run=move=>{
    const g=create('Brasa'); g.stage=4; g.items=[]; g.reinforcements=[]; g.solids=[{x:0,y:180,w:2000,h:36,kind:'solid'}]; g.width=2000
    g.player.x=600; const e={...enemy(fly?'drone':'soldier',fly?640:760,fly?60:180),special,hp:50}; g.enemies=[e]
    let warned=0,attacked=0,hits=0
    for(let t=0;t<700;t++) {
      g.player.invuln=0; const was=g.player.wounded; g.player.wounded=false
      step(g,{...idle,...move(g,e,t)}); if(e.charge) warned++
      if(e.attack||g.shots.length) { attacked++; assert.ok(warned>=26) }
      if(g.player.wounded) hits++; assert.ok(Number.isFinite(e.x+e.y))
    }
    return {attacked,hits}
  }
  const still=run(()=>({})); assert.ok(still.attacked && still.hits,JSON.stringify(still))
  // Running away from the mark beats the falling, diving and lobbed attacks; a jump beats the locked sight.
  const active=run((g,e,t)=>i===2?{jump:e.charge>0&&e.charge<12}:i===3?{left:t%240<120,right:t%240>=120,run:true}:{right:t%240<120,left:t%240>=120,run:true})
  assert.ok(active.hits<still.hits,`${JSON.stringify(still)} ${JSON.stringify(active)}`)
})
test('enemies left behind do not stop new arrivals',()=>{
  const g=mission({...progress(),stage:3},'Brasa',undefined,'Historia'), d=new Director('Historia','sector',dice(3)); g.enemies=[]
  for(let i=0;i<9000;i++) { const x=300+i*.45; Object.assign(g.player,{x,y:180,grounded:true}); d.tick(g,[[x-144,x+240]]) }
  assert.ok(g.enemies.length>pressure.Historia.alive*2,String(g.enemies.length))
})
