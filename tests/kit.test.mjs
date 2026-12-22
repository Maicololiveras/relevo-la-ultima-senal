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

test('special weapons use their own rank, not the base gun, plus general power',()=>{
  for(const [weapon,mod,ranks,shots,damage] of [[0,1,[4,0,0,0,0,2,0],2,1.1+2],[2,2,[0,0,4,0,0,0,1],1,6.3+2]]) {
    const g=geared(0)
    Object.assign(g.gear,{weapon:mod,power:2}); g.gear.kit.ranks=ranks
    g.weapon=weapon
    const target=enemy('cyborg',60); target.hp=50; g.enemies=[target]
    fire(g,g); assert.equal(g.shots.length,shots)
    for(let i=0;i<12;i++)projectiles(g,[g])
    assert.ok(Math.abs(50-target.hp-shots*damage)<.011,`${50-target.hp}`)
  }
})
