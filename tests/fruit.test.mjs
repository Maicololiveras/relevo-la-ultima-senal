import test from 'node:test'
import assert from 'node:assert/strict'
import { create, step } from '../src/game.ts'
import { FruitPowers } from '../src/fruit.ts'

function arena() {
  const g=create('Brasa'), powers=new FruitPowers()
  g.enemies=[]
  function play(slot=0,keys={},ticks=1) {
    while(ticks--) {
      powers.before(g,slot)
      step(g,{left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,
        upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1,...keys})
      powers.after(g)
    }
  }
  function kill(x,kind='turret') {
    const e=create('Brasa').enemies.find(e=>e.kind===kind)
    Object.assign(e,{x,hp:1})
    g.enemies.push(e)
    g.shots.push({x,y:e.y-10,vx:1,vy:0,weapon:0,hostile:false})
    play()
    assert.equal(e.hp,0)
  }
  function pixels(camera=0) {
    const result=[]
    powers.draw({fillRect(x,y){result.push([x,y,this.fillStyle])}},camera)
    return result
  }
  return {g,powers,play,kill,pixels}
}

test('kill drops animated fruit; only overlap collects, once, and first slot selects itself',()=>{
  const {g,powers,play,kill,pixels}=arena()
  kill(100)
  const first=pixels()
  assert.ok(first.length)
  assert.deepEqual(pixels(20),first.map(([x,y,c])=>[x-20,y,c]))
  g.player.x=86
  play(8,{},15)
  assert.notDeepEqual(pixels(),first)
  assert.equal(powers.label,'Frutas —')
  g.player.x=100
  play()
  assert.equal(powers.label,'6 · Ráfaga')
  assert.ok(g.events.includes('pickup'))
  assert.deepEqual(pixels(),[])
  play(7,{fire:true},8)
  assert.equal(powers.label,'6 · Ráfaga')
  assert.equal(g.shots.length,2)
  assert.ok(!g.events.includes('pickup'))
})

test('drone fruit lands on the ledge, not the player underneath',()=>{
  const {g,powers,play,kill}=arena()
  kill(1130,'drone')
  g.player.x=1130
  play(0,{},40)
  assert.equal(powers.label,'Frutas —')
  g.player.y=132
  play()
  assert.equal(powers.label,'6 · Ráfaga')
})

test('switching keeps unlocks, normal pickups and dash; shield cycles without reset on toggle',()=>{
  const {g,powers,play,kill}=arena()
  for(let i=0;i<3;i++) kill(g.player.x)
  assert.equal(powers.label,'678 · Ráfaga')
  play(7,{right:true,run:true},12)
  assert.equal(powers.label,'678 · Turbo')
  assert.ok(g.player.vx>3)
  play(8,{right:true,run:true},4)
  assert.equal(g.player.vx,3)
  assert.equal(powers.label,'678 · Escudo')
  const hit=()=>g.shots.push({x:g.player.x,y:170,vx:1,vy:0,weapon:0,hostile:true})
  hit(); play()
  assert.equal(g.lives,3)
  play(0,{},50)
  play(6); hit(); play(8)
  assert.equal(g.lives,3); assert.equal(g.player.wounded,true)
  play(0,{},244)
  hit(); play()
  assert.equal(g.lives,3); assert.equal(g.player.wounded,true)
  g.player.speed=200; g.player.shield=200
  play(7,{jump:true}); play(8,{skill:true}); play(6)
  assert.ok(g.player.dash)
  assert.equal(g.player.speed,197)
  assert.equal(g.player.shield,197)
})

test('respawn does not replay rewards; portal clears drops without converting live enemies',()=>{
  const {g,powers,play,kill,pixels}=arena()
  kill(g.player.x); kill(100)
  g.player.y=250
  play(); play()
  assert.equal(g.lives,2)
  assert.equal(powers.label,'6 · Ráfaga')
  g.player.x=100; play()
  assert.equal(powers.label,'67 · Ráfaga')
  assert.deepEqual(pixels(),[])
  kill(150)
  assert.ok(pixels().length)
  g.enemies.push(create('Brasa').enemies[0])
  Object.assign(g.player,{x:1570,y:132})
  play(); play()
  assert.ok(g.secret)
  assert.deepEqual(pixels(),[])
  assert.equal(powers.label,'67 · Ráfaga')
})
