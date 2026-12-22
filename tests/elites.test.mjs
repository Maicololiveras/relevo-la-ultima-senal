import test from 'node:test'
import assert from 'node:assert/strict'
import { enemy } from '../src/levels.ts'
import * as roster from '../src/elites.ts'

for(const [index,pattern,range,warning,travel] of [
  [0,'ossuary accelerates into a ram',108,54,[...Array(12).fill(2),...Array(21).fill(4)]],
  [1,'puppeteer pulls back before snapping forward',72,48,[...Array(12).fill(-1),...Array(21).fill(4)]],
  [2,'priest sweeps past and recoils',96,60,[...Array(24).fill(4),...Array(12).fill(-2)]]
]) test(pattern+' after a visible warning, then rests',()=>{
  const elite=roster.elites?.[index]
  assert.ok(elite,pattern)
  for(const dir of [-1,1]) {
    const e=enemy('zombie',240)
    e.hp=17
    e.ax=dir
    const target={player:{x:e.x+dir*range,y:180}}
    function tick(distance) {
      elite.tick({},e,target,distance)
      assert.equal(e.y,180)
      assert.equal(e.hp,17)
    }
    function pose(time) {
      const pixels=[]
      elite.draw({save(){},restore(){},scale(){},translate(){},
        fillRect(...rect){pixels.push([this.fillStyle,...rect])}},e,time)
      return pixels
    }
    tick(range+1)
    assert.ok((e.x-240)*dir>0)
    assert.equal(e.charge,0)
    const start=e.x, idle=pose(0)
    assert.notDeepEqual(pose(7),idle)
    tick(range)
    assert.notDeepEqual(pose(0),idle)
    for(let t=warning;t>0;t--) {
      assert.equal(e.charge,t)
      assert.equal(e.attack,0)
      tick(range)
      assert.equal(e.x,start)
    }
    assert.equal(e.charge,0)
    for(const speed of travel) {
      assert.ok(e.attack>0)
      const x=e.x
      tick(Math.abs(target.player.x-x))
      assert.equal(e.x,x+dir*speed)
    }
    assert.equal(e.attack,0)
    const end=e.x
    for(let i=0;i<60;i++) {
      tick(24)
      assert.equal(e.x,end)
      assert.equal(e.attack+e.charge,0)
    }
  }
})
