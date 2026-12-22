import test from 'node:test'
import assert from 'node:assert/strict'
import {mission,progress} from '../src/campaign.ts'
import {operation} from '../src/operations.ts'
import {interior} from '../src/interiors.ts'
import {step} from '../src/game.ts'
import {placeCaves,caveAt} from '../src/caves.ts'

const idle={left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1}
test('every sector has two reachable mouths and every operation one, covering the twenty caverns',()=>{
  const main=new Set(), side=new Set()
  for(const mode of ['Historia','Arcade','Pesadilla']) {
    for(let s=1;s<=10;s++) check(mission({...progress(),stage:s},'Brasa',undefined,mode),2,main)
    for(let i=1;i<=20;i++) check(operation(i,'Brasa',undefined,mode),1,side)
  }
  assert.equal(main.size,20); assert.equal(side.size,20)
  assert.deepEqual(placeCaves(interior(3,'Brasa',undefined,'Arcade')),[])
  function check(g,count,ids) {
    const caves=placeCaves(g); assert.equal(caves.length,count)
    for(const c of caves) {
      ids.add(c.id); assert.ok(Math.ceil(c.id/2)===g.stage,g.scene)
      assert.ok(g.solids.some(s=>s.y===180 && s.kind==='solid' && c.x>s.x+20 && c.x<s.x+s.w-20),g.scene)
      assert.ok(!g.solids.some(s=>s.y<180 && s.y+s.h>150 && s.kind==='solid' && c.x>s.x-12 && c.x<s.x+s.w+12),`${g.scene} ${c.x}`)
      assert.ok(g.items.every(o=>Math.abs(o.x-c.x)>20),g.scene); assert.ok(c.x<g.width-200)
    }
    if(count===2) assert.ok(Math.abs(caves[0].x-caves[1].x)>800)
  }
})
test('a mouth answers only to someone standing in it',()=>{
  const g=mission(progress(),'Brasa',undefined,'Arcade'); g.enemies=[]; g.reinforcements=[]; g.caves=placeCaves(g); const {x,id}=g.caves[0]
  g.player.x=x; step(g,idle); assert.equal(caveAt(g.caves,g.player).id,id); assert.match(g.hint,/caverna/)
  g.player.roll=5; assert.equal(caveAt(g.caves,g.player),undefined); g.player.roll=0
  g.player.x=x+40; assert.equal(caveAt(g.caves,g.player),undefined)
  g.player.x=x; g.player.y=120; assert.equal(caveAt(g.caves,g.player),undefined)
})
