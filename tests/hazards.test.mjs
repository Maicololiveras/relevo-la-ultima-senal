import test from 'node:test'
import assert from 'node:assert/strict'
import {interior} from '../src/interiors.ts'
import {create,step} from '../src/game.ts'

const fresh=(id,random)=>interior(id,'Tiza','Muro','Arcade',random)
const idle={left:false,right:false,weapon:-1}

test('each interior has acid on solid footing away from checkpoints; normal scenes stay clear',()=>{
  assert.deepEqual(create('Tiza').acid,[])
  for(let id=1;id<=20;id++) {
    const g=fresh(id)
    assert.ok(g.acid.length)
    for(const {x,y,w} of g.acid) {
      assert.ok(g.solids.some(s=>s.x<=x && s.x+s.w>=x+w && s.y===y && !s.breakable))
      assert.ok(g.items.filter(i=>i.kind==='checkpoint').every(i=>i.x<x-30 || i.x>x+w+30))
    }
  }
})

test('acid hurts either teammate on contact, respects protection and can be jumped',()=>{
  const g=fresh(1)
  g.enemies=[]
  const {x,y,w}=g.acid[0]
  for(const a of [g,g.partner]) Object.assign(a.player,{x:x+w/2,y})
  step(g,{...idle,jump:true},idle)
  assert.equal(g.player.wounded,false)
  assert.equal(g.partner.player.wounded,true)
  assert.ok(g.events.includes('hit'))
  Object.assign(g.player,{y,vy:0,shield:2})
  step(g,idle,idle)
  assert.equal(g.player.wounded,false)
  assert.equal(g.lives,3)
  g.gear.armor=1
  step(g,idle,idle)
  assert.equal(g.gear.armor,0)
  assert.equal(g.player.wounded,false)
  assert.ok(g.events.includes('shield'))
})

test('random extra ambushes preserve patrol indices and ordered dispatch slots in every interior',()=>{
  for(let id=1;id<=20;id++) {
    const a=fresh(id,()=>0), b=fresh(id,()=>0.99)
    assert.deepEqual(a.enemies,b.enemies)
    assert.deepEqual(a.items,b.items)
    const slots=g=>g.reinforcements.map(r=>r.at)
    assert.ok(slots(a).length>=4)
    assert.deepEqual(slots(a),slots(b))
    assert.ok(slots(a).every((x,i,s)=>!i || x>s[i-1]))
    const kinds=g=>g.reinforcements.map(r=>r.enemy.kind)
    assert.notDeepEqual(kinds(a),kinds(b))
    assert.ok(new Set([...kinds(a),...kinds(b)]).size>=4)
    assert.deepEqual(fresh(id).reinforcements,fresh(id).reinforcements)
  }
})
