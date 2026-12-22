import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step} from '../src/game.ts'
import {mission,progress} from '../src/campaign.ts'
import {die,hurt} from '../src/weapons.ts'
import {Coins} from '../src/coins.ts'
import {Awards} from '../src/awards.ts'
import {Wardrobe,rank,owns,customize} from '../src/wardrobe.ts'
import {createCompletion} from '../src/completion.ts'
import {createCheckpoints} from '../src/checkpoints.ts'
import {createSeen} from '../src/seen.ts'
import {processRescues} from '../src/memories.ts'

const idle={left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,
  upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1}
function disk() {
  const data=new Map()
  return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>{data.set(k,v)},removeItem:k=>{data.delete(k)}}
}
function withDisk(t,store=disk()) {
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store})
  t.after(()=>old?Object.defineProperty(globalThis,'localStorage',old):delete globalThis.localStorage)
  return store
}
const wear=(g,kit)=>{ g.gear.kit={ranks:Array(7).fill(0),colors:Array(7).fill(0),mobility:0,protection:0,...kit}; return g }
function stand(g,a,x) { Object.assign(a.player,{x,y:180,vy:0,invuln:90}) }

test('a rescue touched on the tick the partner exits still counts, also for the ending',()=>{
  for(const first of [true,false]) {
    const g=mission({...progress(),stage:10,saved:18},'Brasa','Tiza','Historia')
    g.enemies=[]; g.reinforcements=[]
    const exit=g.items.find(i=>i.kind==='exit'), people=g.items.filter(i=>i.kind==='rescue')
    people[0].active=true; g.saved=19
    const [out,helper]=first?[g,g.partner]:[g.partner,g]
    stand(g,out,exit.x); out.player.y=exit.y+10
    const last=people[1]; last.y=170; last.x=exit.x-60
    stand(g,helper,last.x)
    step(g,idle,idle)
    assert.equal(last.active,true); assert.equal(g.saved,20); assert.equal(g.ending,'Rescate')
  }
})

test('activating a skipped earlier post never moves the respawn backwards',()=>{
  const g=mission(progress(),'Brasa',undefined,'Historia'); g.enemies=[]; g.reinforcements=[]
  const [a,b]=g.items.filter(i=>i.kind==='checkpoint').sort((p,q)=>p.x-q.x)
  for(const post of [b,a]) { Object.assign(g.player,{x:post.x,y:post.y+10,vy:0}); step(g,idle) }
  assert.ok(a.active && b.active); assert.equal(g.checkpoint,b.x)
})

test('light armor runs 5 % faster and only that armor does',()=>{
  const speed=armor=>{ const g=wear(create('Brasa'),{armor}); for(let i=0;i<10;i++) step(g,{...idle,right:true,run:true}); return g.player.vx }
  assert.ok(Math.abs(speed(0)-3.15)<1e-8); assert.equal(speed(1),3); assert.equal(speed(2),3)
})

test('clothing perks: safer respawn, longer powers and a coin magnet',()=>{
  const safe=clothing=>{ const g=wear(create('Brasa'),{clothing}); die(g,g); return g.player.invuln }
  assert.deepEqual([0,1,2].map(safe),[120,90,90])
  const power=clothing=>{
    const g=wear(create('Brasa'),{clothing}); g.enemies=[]
    g.items=[{kind:'shield',x:g.player.x,y:g.player.y-10,active:true}]
    step(g,idle); return g.player.shield
  }
  assert.equal(power(1)-power(0),60); assert.equal(power(2),power(0))
  const magnet=clothing=>{
    const g=wear(create('Brasa'),{clothing}), coins=new Coins()
    g.solids=[{kind:'solid',x:0,y:180,w:400,h:40}]; Object.assign(g.player,{x:100,y:180})
    g.enemies=[{...g.enemies[0],x:125,y:180,hp:1}]
    coins.before(g); g.enemies[0].hp=0; let got=coins.after(g,false)
    for(let i=0;i<40;i++) { coins.before(g); got+=coins.after(g,false) }
    return got
  }
  assert.deepEqual([0,1,2].map(magnet),[0,0,1])
})

test('a post keeps the five plates of Titan plus full general armor',()=>{
  const g=mission(progress(),'Brasa',undefined,'Historia'), store=disk()
  const post=g.items.find(i=>i.kind==='checkpoint'); post.active=true; g.checkpoint=post.x; g.gear.armor=5
  assert.ok(createCheckpoints(store).save(g,'Historia',progress()))
  const next=mission(progress(),'Brasa',undefined,'Historia'); next.gear.armor=5
  assert.ok(createCheckpoints(store).restore(next,'Historia',progress())); assert.equal(next.gear.armor,5)
})

test('beating El Sol Hueco persists per difficulty without counting as one of the 50',()=>{
  const store=disk(), ledger=createCompletion(store)
  assert.equal(ledger.beaten('Arcade'),false)
  assert.equal(ledger.record('Arcade','giant',1),true); assert.equal(ledger.record('Arcade','giant',2),false)
  const again=createCompletion(store)
  assert.equal(again.beaten('Arcade'),true); assert.equal(again.beaten('Historia'),false)
  assert.equal(again.status('Arcade',1,[]).total,0)
})

test('seen scenes can be queried without playing them',()=>{
  const store=disk(), seen=createSeen(store)
  assert.equal(seen.has('a'),false); seen.play('a',done=>done(),()=>{})
  assert.equal(seen.has('a'),true); assert.equal(createSeen(store).has('a'),true)
})

test('two tabs add up coins, purchases and upgrades instead of overwriting them',t=>{
  withDisk(t)
  const a=new Wardrobe(), b=new Wardrobe()
  a.collectCoins(10); b.collectCoins(5); assert.equal(b.credits,15)
  assert.ok(customize(a,'armor1','buy')); assert.ok(customize(b,'armor2','buy'))
  assert.ok(customize(a,'armor2','upgrade'))
  assert.equal(a.reward('x',6),6); assert.equal(b.reward('x',6),0)
  const c=new Wardrobe()
  assert.ok(owns(c,'armor1') && owns(c,'armor2')); assert.equal(rank(c,'armor2'),1); assert.equal(c.credits,15-3-6-1+6)
  assert.equal(customize(b,'armor1','buy'),false)
})

test('a tab cannot spend credits another tab already used',t=>{
  withDisk(t)
  const a=new Wardrobe(); a.collectCoins(6)
  const b=new Wardrobe(); assert.ok(customize(a,'armor2','buy'))
  assert.equal(customize(b,'weapon5','buy'),false); assert.equal(new Wardrobe().credits,0)
})

test('refused writes stay in the session and merge once storage recovers',t=>{
  const store=withDisk(t), write=store.setItem, a=new Wardrobe(), b=new Wardrobe()
  store.setItem=()=>{throw Error('full')}
  a.collectCoins(4); a.earn('civil'); assert.equal(a.credits,5)
  store.setItem=write
  b.collectCoins(2); a.collectCoins(1)
  assert.equal(a.credits,8); assert.equal(new Wardrobe().credits,8)
  a.collectCoins(1); assert.equal(new Wardrobe().credits,9)
})

test('erased or corrupt storage does not wipe the open session',t=>{
  const store=withDisk(t), a=new Wardrobe(); a.collectCoins(3)
  store.data.clear(); a.collectCoins(1); assert.equal(new Wardrobe().credits,4)
  store.data.set('relevo.wardrobe','{broken'); a.collectCoins(1); assert.equal(new Wardrobe().credits,5)
})

test('the rescue badge asks for all twenty civilians',t=>{
  withDisk(t); const lines=[]
  globalThis.document={createElement:()=>({})}; t.after(()=>delete globalThis.document)
  new Awards().show({replaceChildren(){},append:n=>lines.push(n.textContent)})
  assert.ok(lines.some(l=>l.includes('Nadie atrás') && l.includes('20 civiles')))
})

test('a rescue on the portal tick also pays its credit, and the portal opens right after',t=>{
  withDisk(t); const w=new Wardrobe()
  const g=mission(progress(),'Brasa','Tiza','Historia'); g.enemies=[]; g.reinforcements=[]
  const portal=g.items.find(i=>i.kind==='secret'), civil=g.items.find(i=>i.kind==='rescue')
  Object.assign(g.player,{x:portal.x,y:portal.y+10}); Object.assign(g.partner.player,{x:civil.x,y:civil.y+10})
  step(g,idle,idle); processRescues(g,0,w)
  assert.equal(g.saved,1); assert.equal(w.credits,1); assert.equal(g.secret,false)
  step(g,idle,idle); assert.equal(g.secret,true); assert.equal(g.saved,1)
})

test('no rescue counts once the last life is gone',()=>{
  const g=mission(progress(),'Brasa','Tiza','Historia'); g.enemies=[]; g.reinforcements=[]; g.lives=1
  const civil=g.items.find(i=>i.kind==='rescue'); Object.assign(g.player,{x:civil.x,y:civil.y+10})
  Object.assign(g.partner.player,{x:g.player.x+30,y:g.player.y,wounded:true})
  g.shots=[{x:g.player.x+30,y:g.player.y-8,vx:0,vy:0,weapon:0,hostile:true,life:9}]
  step(g,idle,idle)
  assert.equal(g.ending,'Game Over'); assert.equal(g.saved,0)
})

test('a failed read never overwrites the stored credits',t=>{
  const store=withDisk(t), read=store.getItem; new Wardrobe().collectCoins(9)
  store.getItem=()=>{throw Error('denied')}
  const w=new Wardrobe(); w.collectCoins(1); assert.equal(w.credits,1)
  store.getItem=read; w.collectCoins(1)
  assert.equal(w.credits,11); assert.equal(new Wardrobe().credits,11)
})
