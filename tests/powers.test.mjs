import test from 'node:test'
import assert from 'node:assert/strict'
import { create, step } from '../src/game.ts'
import { enemy } from '../src/levels.ts'

const idle = {left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,
  upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1}
const skill = {...idle,skill:true}
const fire = {...idle,fire:true,upAim:true}

test('campaign Maix earns a personal meter only by firing in combat and spends it on a fresh press',()=>{
  const g=create('Maix','Maix'), p=g.partner.player
  g.stage=1
  g.enemies=[]
  assert.equal(p.demonMeter,0)
  step(g,idle,skill)
  assert.equal(p.demon,0)
  for(let i=0;i<9;i++) step(g,idle,fire)
  assert.equal(p.demonMeter,0)
  g.enemies.push({...enemy('soldier',160),cooldown:1000})
  step(g,idle,fire)
  const partial=p.demonMeter
  assert.ok(partial>0 && partial<100)
  step(g,idle,skill)
  assert.deepEqual([p.demon,p.demonMeter],[0,partial])
  for(let i=0;i<360;i++) step(g,idle,{...fire,skill:true})
  assert.deepEqual([p.demon,p.demonMeter,g.player.demonMeter],[0,100,0])
  step(g,idle,idle)
  step(g,idle,skill)
  assert.deepEqual([p.demon,p.demonMeter,g.events],[360,0,['demon']])
  for(let i=0;i<359;i++) step(g,idle,fire)
  step(g,idle,idle)
  assert.deepEqual([p.demon,p.demonCooldown,p.demonMeter],[0,0,0])
})

for(const hero of ['Brasa','Tiza','Muro','Maix']) {
  test(`${hero}: campaign shield returns a hostile shot and damages its sender`,()=>{
    const g=create(hero)
    g.stage=1
    g.player.shield=60
    const target=enemy('turret',60)
    g.enemies=[target]
    g.shots.push({x:44,y:168,vx:-4,vy:1,weapon:0,hostile:true,life:60})
    step(g,idle)
    assert.equal(g.player.wounded,false)
    assert.equal(g.shots.length,1)
    const shot=g.shots[0]
    assert.deepEqual([shot.hostile,shot.hero,shot.vx,shot.vy],[false,hero,4,-1])
    for(let i=0;i<4;i++) step(g,idle)
    assert.equal(target.hp,5)
    assert.equal(g.shots.length,0)
  })
}

test('stage zero still starts ready and absorbs rather than reflects',()=>{
  const g=create('Maix')
  g.player.shield=60
  g.shots.push({x:44,y:168,vx:-4,vy:1,weapon:0,hostile:true,life:60})
  step(g,skill)
  assert.deepEqual([g.player.demon,g.player.wounded,g.shots.length],[360,false,0])
})
