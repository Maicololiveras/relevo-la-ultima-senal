import test from 'node:test'
import assert from 'node:assert/strict'
import {mission, progress} from '../src/campaign.ts'
import {step} from '../src/game.ts'
import {foes} from '../src/foes.ts'

const idle={left:false,right:false,run:false,down:false,jump:false,skill:false,fire:false,
  upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1}
test('every local enemy winds up and threatens a nearby player without invalid movement',()=>{
  assert.equal(new Set(foes.map(f=>f.name)).size,10)
  for (let stage=1;stage<=10;stage++) {
    const g=mission({...progress(),stage},'Muro',undefined,'Arcade')
    const rival=g.enemies.find(e=>e.special===stage)
    const label=foes[stage-1].name
    g.enemies=[rival];g.items=[];g.reinforcements=[]
    g.solids=g.solids.filter(s=>s.y===180)
    g.player.x=rival.x-60
    let warned=false, attacked=false
    for(let i=0;i<240;i++) {
      step(g,idle)
      assert.ok(Number.isFinite(rival.x+rival.y),label)
      if(rival.charge>0) warned=true
      if(g.shots.length || g.events.includes('hit')){attacked=true;break}
    }
    assert.ok(warned,label+' warning');assert.ok(attacked,label+' attack')
  }
})
