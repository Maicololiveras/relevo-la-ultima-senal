import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mission,progress} from '../src/campaign.ts'
import {step} from '../src/game.ts'
import {FruitPowers} from '../src/fruit.ts'

// Exercise the same inputs as a player, never altering the map, health or position.
for(const [hero,mode,goal] of [['Muro','Historia','Cuarentena'],['Maix','Arcade','Cuarentena'],['Brasa','Pesadilla','Cuarentena'],['Tiza','Historia','Rescate'],['Maix','Historia','Señal restaurada']]) {
  test(`${hero}: ten consecutive missions with ${mode} controls`,()=>{
    let state=progress()
    for(let n=1;n<=10;n++) {
      const g=mission(state,hero,undefined,mode)
      const fruits=new FruitPowers()
      let jumping=0
      for(let frame=0;frame<12000 && !g.ending;frame++) {
        const p=g.player
        const boss=g.enemies.find(e=>e.kind==='cyborg'||e.kind==='beast')
        const engage=boss && Math.abs(boss.x-p.x)<194
        const behind=g.enemies.find(e=>e.x<p.x-10 && e.x>p.x-105 && e.y===180)
        const back=engage?boss.x<p.x:!!behind
        const target=g.items.find(o=>!o.active && (goal==='Rescate' && o.kind==='rescue' || goal==='Señal restaurada' && o.kind==='secret'))
        const dx=target?target.x-p.x:Infinity
        if(p.grounded && Math.abs(dx)<=65 && !g.jumpHeld) jumping=24
        const input={right:!engage && dx>5,left:dx< -5,run:true,jump:jumping>0,down:false,skill:frame%120===0,
          fire:true,leftAim:back,rightAim:!back,upAim:false,downAim:false,weapon:2}
        if(jumping) jumping--
        fruits.before(g,6);step(g,input);fruits.after(g)
      }
      if(goal==='Rescate') assert.equal(g.saved,2*n,g.scene)
      if(goal==='Señal restaurada' && (n===1||n===6)) assert.ok(g.secret,g.scene)
      assert.equal(g.ending,n===10?goal:'Etapa superada',`${g.scene}: ${g.ending} x=${g.player.x} lives=${g.lives}`)
      state=progress(g)
    }
  })
}
