import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from '../src/game.ts'
import {crew} from '../src/intros.ts'
import {createOpening,createFinale,createPatrol} from '../src/saga.ts'

const heroes=['Brasa','Tiza','Muro','Maix'], sane=p=>[p.x,p.y,p.vx,p.vy,p.ax,p.ay].every(Number.isFinite)
const cast=()=>[...crew().clones,...crew().extras.map(a=>a.player)]
function run(scene,frames=scene.length) {
  for(let t=0;t<frames;t++) {
    const look=scene.tick(t), g=look.world??scene.g
    assert.ok(Number.isFinite(look.x) && (look.flash??0)<=.5 && (look.dark??0)<1,scene.title)
    assert.ok([g.player,...g.partner?[g.partner.player]:[],...cast()].every(sane),`${scene.title} ${t}`)
    assert.ok([...g.enemies,...g.shots].every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y)),`${scene.title} ${t}`)
  }
}
test('the opening runs with every team, always tells Maix\'s story and ends with the chosen agent',()=>{
  for(const hero of heroes) for(const mate of [undefined,'Muro']) {
    const acts=createOpening(create(hero,mate)); acts.forEach(a=>run(a))
    assert.deepEqual(acts.map(a=>a.speaker),['Maix','Maix','Maix',hero]); assert.equal(acts.at(-1).g.hero,hero)
    assert.ok(acts.reduce((n,a)=>n+a.length,0)/60<27)
  }
})
test('four different finales play with every agent',()=>{
  for(const hero of heroes) for(const name of ['Cuarentena','Rescate','Señal restaurada','Sol extinguido']) {
    const scene=createFinale(name,create(hero,hero==='Brasa'?'Tiza':undefined)); run(scene); assert.equal(scene.lines.length,3)
  }
})
test('the menu patrol loops across every sector without leaving the map',()=>{
  for(let stage=1;stage<=10;stage++) { const scene=createPatrol(stage,create('Maix','Brasa')); run(scene,6000); assert.ok(scene.g.player.x<scene.g.width) }
})
