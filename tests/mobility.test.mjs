import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step} from '../src/game.ts'

function play(game,input={},frames=1) {
  while(frames--)step(game,{left:false,right:false,jump:false,down:false,weapon:-1,upAim:false,downAim:false,leftAim:false,rightAim:false,...input})
}

test('two presses jump twice, holding or a third press cannot; landing restores both',()=>{
  for(const hero of ['Brasa','Tiza','Muro','Maix']) {
    const g=create(hero)
    play(g,{jump:true},16)
    play(g,{},5)
    assert.ok(g.player.vy>0)
    play(g,{jump:true})
    assert.ok(g.player.vy<0 && g.events.includes('jump'))
    play(g);play(g,{jump:true})
    assert.ok(!g.events.includes('jump'))
    play(g,{},65)
    assert.ok(g.player.grounded)
    play(g,{jump:true});play(g);play(g,{jump:true})
    assert.ok(g.events.includes('jump'))
  }
})

test('two quick down taps roll forward with a low profile and stop at a wall',()=>{
  const g=create('Maix')
  play(g,{down:true},20);assert.equal(g.player.x,36)
  play(g);play(g,{down:true});play(g);play(g,{down:true});play(g,{},5)
  assert.ok(g.player.crouch && g.player.x>54)
  play(g,{},25);assert.ok(!g.player.crouch)
  const wall=create('Tiza')
  wall.solids.push({kind:'solid',x:65,y:120,w:15,h:60})
  play(wall,{down:true});play(wall);play(wall,{down:true});play(wall,{},12)
  assert.equal(wall.player.x,59)
})
