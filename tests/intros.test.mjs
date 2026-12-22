import test from 'node:test'
import assert from 'node:assert/strict'
import {mission,progress} from '../src/campaign.ts'
import {operation} from '../src/operations.ts'
import {createScene,createReveal,crew,length} from '../src/intros.ts'
import {replies} from '../src/replies.ts'

const heroes=['Brasa','Tiza','Muro','Maix']
test('nine distinct scenes play to the end with every agent, alone or in a team',()=>{
  const looks=new Set()
  for(let stage=2;stage<=10;stage++) for(const hero of heroes) for(const mate of [undefined,'Tiza']) {
    const game=mission({...progress(),stage},hero,mate,'Pesadilla'), before=JSON.stringify(game)
    const scene=createScene(game), track=[]
    for(let t=0;t<length;t++) {
      const look=scene.tick(t); const all=[scene.g.player,scene.g.partner?.player,...crew().clones,...crew().extras.map(a=>a.player)].filter(Boolean)
      for(const p of all) assert.ok([p.x,p.y,p.vx,p.ax,p.ay].every(Number.isFinite),`${stage} ${t}`)
      assert.ok(!scene.g.enemies.some(e=>e.kind==='cyborg'||e.kind==='beast'),'bosses stay secret')
      for(const e of scene.g.enemies) assert.ok(Number.isFinite(e.x) && Number.isFinite(e.y))
      assert.ok(Number.isFinite(look.x) && (look.flash??0)<=.5 && (look.dark??0)<1)
      if(t%84===0) track.push(Math.round(look.x),Math.round(scene.g.player.x),scene.g.enemies.length,look.dark??0)
    }
    assert.equal(scene.lines.length,2); assert.equal(JSON.stringify(game),before)
    if(hero==='Brasa' && !mate) looks.add(track.join())
    if(stage===10) assert.equal(new Set([hero,mate,...crew().extras.map(a=>a.hero)].filter(Boolean)).size,4)
  }
  assert.equal(looks.size,9)
})
test('every agent answers with ten different lines',()=>{
  assert.equal(new Set(heroes.flatMap(h=>replies[h])).size,40)
})
test('operations show their real goals before the team and leave the mission intact',()=>{
  for(let id=1;id<=20;id++) {
    const game=operation(id,'Brasa','Muro','Arcade'), before=JSON.stringify(game), scene=createReveal(game)
    const goals=id%2?game.items.filter(i=>i.kind==='rescue'):game.enemies.filter(e=>e.special>=15)
    const seen=new Set(); let look
    for(let t=0;t<500;t++) { look=scene.tick(t); for(const goal of goals) if(goal.x>look.x+20 && goal.x<look.x+364) seen.add(goal.x) }
    assert.equal(seen.size,2,`${id}`); assert.equal(look.x,0); assert.equal(scene.g.player.x,60)
    assert.equal(JSON.stringify(game),before)
  }
})
