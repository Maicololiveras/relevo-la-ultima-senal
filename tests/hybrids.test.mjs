import test from 'node:test'
import assert from 'node:assert/strict'
import { enemy } from '../src/levels.ts'
import * as roster from '../src/hybrids.ts'

for (const [index, pattern, travel] of [
  [0,'runner sprints', Array(22).fill(4)],
  [1,'infected piston stalls between lunges', [...Array(9).fill(3), ...Array(14).fill(0), ...Array(12).fill(3)]],
  [2,'scorpion strikes and withdraws', [...Array(16).fill(4), ...Array(16).fill(-2)]],
  [3,'parasite accelerates', Array.from({length:24}, (_,i)=>1+i/6)]
]) test(pattern+' after a stationary warning, then rests',()=>{
  const foe=roster.hybrids?.[index]
  assert.ok(foe,pattern)
  for(const dir of [-1,1]) {
    const e=enemy('zombie',120), target={player:{x:120+dir*60,y:180}}
    e.ax=dir
    const tick=()=>{
      foe.tick({},e,target,Math.abs(target.player.x-e.x))
      assert.equal(e.y,180)
    }
    tick()
    assert.ok(e.charge>=30)
    const warning=e.charge
    for(let i=0;i<warning;i++) {
      assert.equal(e.attack,0)
      tick()
      assert.equal(e.x,120)
    }
    assert.equal(e.charge,0)
    for(const speed of travel) {
      assert.ok(e.attack>0)
      const x=e.x
      tick()
      assert.ok(Math.abs(e.x-x-dir*speed)<1e-8)
    }
    assert.equal(e.attack,0)
    const end=e.x
    for(let i=0;i<48;i++) {
      tick()
      assert.equal(e.x,end)
      assert.equal(e.attack+e.charge,0)
    }
  }
})
