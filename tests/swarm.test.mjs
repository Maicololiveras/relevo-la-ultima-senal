import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step} from '../src/game.ts'
import {mission,progress} from '../src/campaign.ts'
import {operation} from '../src/operations.ts'
import {interior} from '../src/interiors.ts'

const modes=['Historia','Arcade','Pesadilla'], total=g=>g.enemies.length+g.reinforcements.length
// Totals published in 0.5.2.
const before={campaign:[873,956,1032],operations:[301,321,341],sublevels:[319,319,319]}
const kinds={
  campaign:[10,(i,m)=>mission({...progress(),stage:i},'Maix',undefined,m)],
  operations:[20,(i,m)=>operation(i,'Maix',undefined,m)],
  sublevels:[20,(i,m)=>interior(i,'Maix',undefined,m)]
}
for(const [name,[size,make]] of Object.entries(kinds)) test(`${name}: every place gains enemies and each mode clearly outnumbers the previous one`,t=>{
  const sums=[0,0,0]
  for(let i=1;i<=size;i++) {
    const row=modes.map(m=>make(i,m)); row.forEach((g,k)=>sums[k]+=total(g))
    assert.ok(total(row[0])<total(row[1]) && total(row[1])<total(row[2]),`${name} ${i}`)
    for(const g of row) for(const e of g.enemies) {
      if(e.kind==='drone') continue
      assert.ok(g.solids.some(s=>Math.abs(s.y-e.y)<.01 && e.x>=s.x && e.x<=s.x+s.w),`${name} ${i} floats at ${e.x}`)
    }
  }
  t.diagnostic(sums.join('/'))
  assert.ok(sums[0]>=before[name][0]); assert.ok(sums[1]>=before[name][1]*1.15); assert.ok(sums[2]>=before[name][2]*(name==='campaign'?1.3:1.6))
})

const idle={left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,
  upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1}
test('only the second jump spins, and landing or another move ends it',()=>{
  const g=create('Brasa'); g.enemies=[]; g.reinforcements=[]
  step(g,{...idle,jump:true}); assert.equal(g.player.spin,0)
  for(let i=0;i<8;i++) step(g,idle)
  step(g,{...idle,jump:true}); assert.ok(g.player.spin>10); assert.equal(g.player.crouch,false)
  step(g,{...idle,skill:true}); assert.ok(g.player.dash); assert.equal(g.player.spin,0)
  for(let i=0;i<90;i++) step(g,idle); assert.ok(g.player.grounded && !g.player.spin)
})
