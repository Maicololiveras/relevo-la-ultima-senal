import test from 'node:test'
import assert from 'node:assert/strict'
import { create, step } from '../src/game.ts'
import { enemy } from '../src/levels.ts'

const idle={left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,
  upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1}
const fire={...idle,fire:true}
function mission(hero='Brasa',partner) {
  const g=create(hero,partner)
  g.stage=1
  g.enemies=[]
  return g
}
function hit(g,p,weapon=0) {
  g.shots.push({x:p.x+8,y:p.y-10,vx:-4,vy:0,weapon,hostile:true})
  step(g,idle)
}

test('armor is spent across the team, after shield reflection, not on invulnerable hits',()=>{
  const g=mission('Brasa','Maix'), p=g.partner.player
  assert.deepEqual(g.gear,{armor:0,power:0,skill:0,weapon:0})
  g.gear={armor:2,power:3,skill:0,weapon:2}
  p.shield=2
  const target=enemy('turret',80)
  g.enemies=[target]
  hit(g,p,2)
  for(let n=0;n<4;n++) step(g,idle)
  assert.equal(target.hp,4)
  hit(g,p)
  assert.deepEqual([p.wounded,p.invuln,g.events],[false,90,['shield']])
  hit(g,p)
  hit(g,g.player)
  assert.equal(g.player.wounded,false)
  for(let n=0;n<90;n++) step(g,idle)
  hit(g,p)
  assert.deepEqual([p.wounded,g.lives],[true,3])
})

test('twin pulse fires two parallel rounds with one cooldown and meter charge',()=>{
  const g=mission('Maix')
  g.gear.weapon=1
  g.enemies=[enemy('turret',120)]
  step(g,fire)
  assert.equal(g.shots.length,2)
  assert.notEqual(g.shots[0].y,g.shots[1].y)
  for(const b of g.shots) assert.deepEqual([b.vx,b.vy],[7,0])
  assert.deepEqual([g.player.shoot,g.player.demonMeter,g.events],[9,3,['shot0']])
})

test('power adds per rank and heavy laser doubles only gun 2 base damage',()=>{
  for(const [weapon,gun,damage] of [[0,0,1.6],[2,0,1.6],[1,2,3.2],[2,2,6.4]]) {
    const g=mission(), target=enemy('turret',50)
    target.hp=20
    g.enemies=[target]
    g.gear.power=3; g.gear.weapon=weapon
    step(g,{...fire,weapon:gun})
    assert.ok(Math.abs(target.hp-(20-damage))<1e-9)
  }
})

for(const rank of [0,1,2,3]) test(`skill rank ${rank}: charge and airborne dash`,()=>{
  const g=mission('Maix')
  g.gear.skill=rank
  g.enemies=[enemy('turret',120)]
  step(g,fire)
  assert.equal(g.player.demonMeter,3+rank)
  for(const hero of ['Brasa','Tiza','Muro','Maix']) {
    const team=mission('Brasa',hero)
    team.gear.skill=rank
    step(team,idle,{...idle,jump:true})
    step(team,idle,{...idle,skill:true})
    assert.equal(team.partner.player.dash,hero==='Maix'?0:hero==='Brasa'?9+rank:3*rank)
  }
})

test('demo ignores equipped gear',()=>{
  const g=create('Brasa'), target=enemy('turret',50)
  g.gear={armor:3,power:3,skill:3,weapon:1}
  g.enemies=[target]
  hit(g,g.player)
  step(g,fire)
  assert.deepEqual([g.player.wounded,target.hp],[true,5])
  step(g,{...idle,jump:true})
  step(g,{...idle,skill:true})
  assert.equal(g.player.dash,9)
})
