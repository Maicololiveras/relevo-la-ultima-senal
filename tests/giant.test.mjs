import test from 'node:test'
import assert from 'node:assert/strict'
import { step } from '../src/game.ts'
import { giantMission, giantName } from '../src/giant.ts'

const idle={left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,
  upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1}

test('the hidden arena scales one giant and preserves the team',()=>{
  for(const [mode,hp] of [['Historia',144],['Arcade',288],['Pesadilla',432]]) {
    const g=giantMission('Tiza','Muro',mode)
    assert.deepEqual([g.stage,g.operation,g.secret,g.scene,g.width],[10,0,false,giantName,384])
    assert.deepEqual([g.hero,g.partner.hero],['Tiza','Muro'])
    assert.deepEqual(g.enemies.map(e=>[e.hp,e.maxHp]),[[hp,hp]])
    assert.deepEqual(g.reinforcements,[])
  }
})

test('a visible windup precedes the sweep and ignoring attacks is lethal',()=>{
  const g=giantMission('Brasa',undefined,'Historia')
  let warning=0
  while(!g.shots.length && g.tick<100) {
    step(g,idle)
    if(g.enemies[0].charge) warning++
  }
  assert.ok(warning>=30 && g.shots.some(b=>b.hostile))
  while(!g.ending && g.tick<1500) step(g,idle)
  assert.equal(g.ending,'Game Over')
})

test('Historia: jump low sweeps, duck high ones and fire rockets through all phases',()=>{
  const g=giantMission('Brasa',undefined,'Historia')
  const phases=[],rain=new Set()
  while(g.enemies.length && !g.ending && g.tick<2400) {
    const jump=g.shots.some(b=>b.hostile && !b.vy && b.y>168 && b.x>g.player.x && b.x-g.player.x<56)
    step(g,{...idle,down:!jump,jump,fire:true,weapon:4})
    if(g.events.includes('mutation')) phases.push(g.enemies[0].phase)
    if(g.shots.some(b=>b.hostile && b.vy>0)) rain.add(g.enemies[0]?.phase)
  }
  assert.deepEqual(phases,[2,3])
  assert.ok(rain.has(2) && rain.has(3))
  assert.equal(g.enemies.length,0)
  assert.ok(g.lives>0)
  assert.equal(g.score,100)
})
