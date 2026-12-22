import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step} from '../src/game.ts'
import {hurt,fire,projectiles} from '../src/weapons.ts'
import {enemy} from '../src/levels.ts'

function geared(rank) {
  const game=create('Brasa')
  game.stage=1
  game.gear.kit={ranks:[rank,0,0,0,0,0,0],mobility:rank,protection:rank}
  return game
}
for(let rank=1;rank<=4;rank++) {
  test(`rank ${rank}: +${rank*5}% only for this gun, including actual HP loss`,()=>{
    const g=geared(rank)
    const target=enemy('cyborg',55)
    target.hp=10
    g.enemies=[target]
    fire(g,g)
    for(let i=0;i<4;i++)projectiles(g,[g])
    assert.equal(target.hp,9-rank/20)
    g.weapon=2;g.player.shoot=0;fire(g,g)
    assert.equal(g.shots.at(-1).bonus,0)
  })
  test(`rank ${rank}: speed and protection match the displayed increase`,()=>{
    const g=geared(rank)
    for(let i=0;i<10;i++)step(g,{right:true,left:false,run:true,weapon:-1})
    assert.ok(Math.abs(g.player.vx-(3+3*rank/20))<1e-8)
    hurt(g,g)
    assert.equal(g.player.invuln,[90,95,99,104,108][rank])
  })
}
