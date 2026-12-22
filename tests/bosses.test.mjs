import test from 'node:test'
import assert from 'node:assert/strict'
import { create } from '../src/game.ts'
import { crate } from '../src/levels.ts'
import { fire, projectiles } from '../src/weapons.ts'
import { bossNames, bossTick } from '../src/bosses.ts'

function duel(stage, hero='Brasa') {
  const g=create(hero)
  g.stage=stage
  const e=g.enemies.find(e=>e.kind==='cyborg' || e.kind==='beast')
  g.enemies=[e]
  g.items=[]
  g.solids=[]
  g.player.x=e.x-140
  return {g,e}
}

test('ten distinct volleys: warn in range, fire, recover and wind up again',()=>{
  assert.equal(bossNames.length,10)
  assert.equal(new Set(bossNames).size,10)
  const volleys=new Set()
  for(let stage=1;stage<=10;stage++) {
    const {g,e}=duel(stage)
    g.player.x=e.x-400
    for(let i=0;i<180;i++) bossTick(g,e,[g])
    assert.deepEqual([e.x,e.charge,g.shots.length],[e.home,0,0])
    g.player.x=e.x-140
    const volley=[]
    let warning=0, recovered=false
    for(let tick=0;tick<200;tick++) {
      bossTick(g,e,[g])
      if(e.charge && recovered) break
      if(e.charge) warning++
      if(volley.length && !e.attack) recovered=true
      for(const b of g.shots.splice(0)) {
        assert.ok(warning>=24 && e.attack>0)
        assert.ok(b.hostile && b.vx<0 && b.life>0 && b.life<=150)
        volley.push([tick-warning,b.vx,b.vy,b.y])
      }
      assert.equal(e.y,180)
      assert.ok(Math.abs(e.x-e.home)<=100)
    }
    assert.ok(recovered && e.charge>0)
    volleys.add(JSON.stringify(volley))
  }
  assert.equal(volleys.size,10)
})

function volley(g,e) {
  for(let i=0;i<150;i++) {
    bossTick(g,e,[g])
    if(e.cooldown && g.shots.length) return g.shots.splice(0).map(b=>[b.vx,b.vy,b.y])
  }
  assert.fail('missing volley')
}

test('the first nine bosses change attacks once at half health',()=>{
  for(let stage=1;stage<=9;stage++) {
    const {g,e}=duel(stage)
    e.maxHp=20; e.hp=11
    const initial=volley(g,e)
    assert.deepEqual(g.events,[])
    e.hp=10
    assert.notDeepEqual(volley(g,e),initial,`stage ${stage}`)
    assert.deepEqual(g.events,['mutation'])
  }
})

test('the final boss escalates at both thirds, without summons in a demo duel',()=>{
  const {g,e}=duel(10)
  e.maxHp=12; e.hp=9
  const easy=volley(g,e)
  assert.deepEqual(g.events,[])
  e.hp=8
  const medium=volley(g,e)
  assert.deepEqual(g.events,['mutation'])
  e.hp=5
  assert.deepEqual(volley(g,e),medium)
  e.hp=4
  const giant=volley(g,e)
  assert.ok(easy.length<=2 && medium.length>easy.length && giant.length>medium.length)
  assert.deepEqual(g.events,['mutation','mutation'])
  assert.deepEqual(g.enemies,[e])
})

test('burst damage preserves both mutations and calls one safe elite pair per campaign',()=>{
  for(const hp of [45,90,135]) {
    const {g,e}=duel(10), partner=create('Tiza')
    g.bossActive=true; e.maxHp=hp; e.hp=hp/3
    partner.player.x=e.x+80
    const wall=crate(e.x-80)
    g.solids=[wall]
    for(let i=0;i<160;i++) bossTick(g,e,[g,partner])
    assert.deepEqual(g.events,['mutation','mutation'])
    const adds=g.enemies.slice(1), health=hp===135?8:5
    assert.deepEqual(adds.map(a=>[a.kind,a.special,a.hp]),[['soldier',15,health],['soldier',16,health]])
    assert.ok(Math.abs(adds[0].x-adds[1].x)>=32)
    for(const a of adds) {
      assert.ok(a.x>=16 && a.x<=g.width-16 && (a.x<wall.x-12 || a.x>wall.x+wall.w+12))
      for(const actor of [g,partner]) assert.ok(Math.abs(actor.player.x-a.x)>=48)
    }
    assert.ok(g.shots.length>0)
  }
})

test('contact respects shields and hurts either player through normal damage rules',()=>{
  const {g,e}=duel(4)
  const partner=create('Muro')
  g.player.x=partner.player.x=e.x
  g.player.shield=1
  bossTick(g,e,[g,partner])
  assert.equal(g.player.wounded,false)
  assert.equal(partner.player.wounded,true)
  g.player.shield=0
  bossTick(g,e,[g,partner])
  assert.equal(g.player.wounded,true)
  assert.equal(g.lives,3)
})

test('every grounded hero can finish all ten bosses with horizontal starter shots',()=>{
  for(const hero of ['Brasa','Tiza','Muro','Maix']) for(let stage=1;stage<=10;stage++) {
    const {g,e}=duel(stage,hero)
    g.player.shield=300
    for(let i=0;i<300 && g.enemies.length;i++) {
      if(g.player.shoot) g.player.shoot--
      fire(g,g)
      bossTick(g,e,[g])
      projectiles(g,[g])
    }
    assert.equal(g.enemies.length,0,`${stage}: ${hero}`)
    assert.equal(g.score,100)
  }
})
