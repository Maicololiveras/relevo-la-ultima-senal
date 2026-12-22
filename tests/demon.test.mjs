import test from 'node:test'
import assert from 'node:assert/strict'
import { create, step } from '../src/game.ts'

const idle = {left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,
  upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1}
const skill = {...idle,skill:true}
function arena(hero='Maix', partner) {
  const g=create(hero,partner)
  g.enemies=[]
  g.items=[]
  return g
}
function state(p,active,cooldown) {
  assert.deepEqual([p.demon,p.demonCooldown],[active,cooldown])
}

test('Maix: 360 active ticks, then 720 locked ticks; holding never reactivates',()=>{
  const g=arena()
  state(g.player,0,0)
  step(g,skill)
  state(g.player,360,0)
  step(g,idle)
  for(let i=0;i<358;i++) step(g,skill)
  state(g.player,1,0)
  step(g,idle)
  state(g.player,0,720)
  for(let i=0;i<719;i++) step(g,skill)
  state(g.player,0,1)
  step(g,skill)
  state(g.player,0,0)
  step(g,idle)
  step(g,skill)
  state(g.player,360,0)
})

test('respawn clears active form and cooldown without retriggering held skill',()=>{
  for(const elapsed of [0,360]) {
    const g=arena()
    step(g,skill)
    for(let i=0;i<elapsed;i++) step(g,skill)
    g.player.y=240
    step(g,skill)
    assert.equal(g.lives,2)
    step(g,skill)
    state(g.player,0,0)
  }
})

test('only Maix transforms airborne, independently as player two',()=>{
  for(const hero of ['Brasa','Tiza','Muro','Maix']) {
    const g=arena(hero,'Maix')
    const jump={...idle,jump:true}
    step(g,jump,jump)
    assert.equal(g.partner.player.grounded,false)
    step(g,hero==='Maix'?idle:skill,skill)
    state(g.player,0,0)
    state(g.partner.player,360,0)
    if(hero==='Brasa') assert.equal(g.player.dash,9)
  }
})

for(const [weapon,base] of [1,3.5,2,.6,4].entries()) {
  test(`weapon ${weapon}: Maix doubles damage only for shots fired in demon form`,()=>{
    for(const active of [false,true]) {
      const g=arena('Maix','Maix')
      const target={kind:'turret',x:g.partner.player.x+19,y:180,hp:30}
      g.enemies.push(target)
      step(g,active?idle:skill,{...idle,skill:active,weapon,fire:true})
      for(let i=0;i<4;i++) step(g,idle,idle)
      assert.ok(Math.abs(30-target.hp-(active?2*base:base))<1e-9)
    }
  })
}
