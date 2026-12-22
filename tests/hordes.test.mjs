import test from 'node:test'
import assert from 'node:assert/strict'
import {mission,progress} from '../src/campaign.ts'
import {campaignLevel} from '../src/levels.ts'
import {step} from '../src/game.ts'

test('each mission adds four hybrid families and two elite encounters on clear ground',()=>{
  for(let stage=1;stage<=10;stage++) {
    const g=mission({...progress(),stage},'Maix',undefined,'Arcade')
    const added=g.enemies.filter(e=>e.special>10)
    assert.ok(added.length>=Math.ceil(campaignLevel(stage).enemies.length/2),g.scene)
    assert.equal(added.filter(e=>e.special>=15).length,2)
    assert.equal(new Set(added.filter(e=>e.special<15).map(e=>e.special)).size,4)
    for(const e of added) {
      assert.ok(!g.items.some(i=>Math.abs(i.x-e.x)<36))
      assert.ok(!g.solids.some(s=>s.kind==='solid' && s.y<180 && s.y+s.h>156 && e.x>=s.x-10 && e.x<=s.x+s.w+10))
      assert.ok(stage!==1 || e.x>730)
    }
  }
})

test('hybrid kills leave short-lived bone debris at the point of impact',()=>{
  const g=mission(progress(),'Brasa',undefined,'Arcade')
  const e=g.enemies.find(e=>e.special===11); e.hp=2
  assert.ok(e)
  g.shots.push({x:e.x,y:e.y-10,vx:1,vy:0,weapon:2,hostile:false,life:1})
  step(g,{weapon:-1})
  assert.equal(g.bursts[0].kind,'bone');assert.equal(g.bursts[0].x,e.x)
  for(let i=0;i<36;i++) step(g,{weapon:-1})
  assert.deepEqual(g.bursts,[])
})

test('laser range cannot bypass the final summons',()=>{
  const g=mission({...progress(),stage:10},'Brasa',undefined,'Arcade')
  const boss=g.enemies.find(e=>e.kind==='beast'||e.kind==='cyborg')
  g.player.x=boss.x-300; g.enemies=[boss]; g.reinforcements=[]
  for(let i=0;i<900 && boss.hp>30;i++) step(g,{weapon:2,fire:true,rightAim:true,leftAim:false,upAim:false,downAim:false,left:false,right:false})
  assert.ok(boss.hp<=30)
  step(g,{weapon:-1});step(g,{weapon:-1})
  assert.deepEqual(g.enemies.filter(e=>e.special>=15).map(e=>e.special),[15,16])
})
