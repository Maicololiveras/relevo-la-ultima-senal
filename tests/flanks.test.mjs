import test from 'node:test'
import assert from 'node:assert/strict'
import { create, step } from '../src/game.ts'
import { setDifficulty } from '../src/difficulty.ts'

const idle={left:false,right:false,run:false,down:false,jump:false,skill:false,fire:false,
  leftAim:false,rightAim:false,upAim:false,downAim:false,weapon:-1}
function wait(g,ticks=1) {
  while(ticks--) step(g,idle)
}

for(const [scene,rear,sky,front] of [['Andén',865,1190,'soldier'],['Nido',185,300,'beast']]) {
  test(`${scene}: staggered rear and overhead warnings, safe co-op entry and no checkpoint replay`,()=>{
    const g=create('Brasa','Tiza')
    if(scene==='Nido') {
      g.enemies=[]
      Object.assign(g.player,{x:1570,y:132})
      wait(g)
      assert.ok(g.secret)
    } else {
      g.player.x=754
      wait(g)
      assert.equal(g.checkpoint,754)
    }
    setDifficulty(g,'Pesadilla')
    assert.ok(g.enemies.some(e=>e.kind===front && e.x>rear))
    g.enemies=[]
    g.player.x=rear-1; g.partner.player.x=rear+64
    wait(g,40)
    assert.equal(g.enemies.length,0)
    g.player.x=rear
    wait(g,20)
    assert.match(g.hint,/atrás/)
    assert.equal(g.enemies.length,0)
    wait(g,10)
    assert.equal(g.enemies.length,1)
    const flank=g.enemies[0]
    assert.ok(flank.x<=g.player.x-48 && flank.y===180)
    assert.equal(flank.hp,5)
    const x=flank.x
    wait(g)
    assert.ok(flank.x>x)
    g.player.x=sky+64; g.partner.player.x=sky
    wait(g,20)
    assert.match(g.hint,/arriba/)
    assert.equal(g.enemies.length,1)
    wait(g,10)
    const drone=g.enemies[1]
    assert.equal(drone.kind,'drone'); assert.equal(drone.hp,3)
    assert.ok(drone.y<=16)
    for(const a of [g,g.partner]) assert.ok(Math.hypot(drone.x-a.player.x,drone.y-a.player.y)>48)
    wait(g,10)
    assert.ok(drone.y>16 && drone.y<70 && !drone.charge)
    wait(g,40)
    assert.ok(drone.y>=79 && drone.charge)
    g.enemies=[]; g.player.y=250
    wait(g)
    assert.equal(g.player.x,g.checkpoint)
    for(const x of [rear,sky]) {
      g.player.x=g.partner.player.x=x
      wait(g,60)
      assert.equal(g.enemies.length,0)
    }
  })
}
