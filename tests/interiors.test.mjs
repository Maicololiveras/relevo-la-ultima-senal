import test from 'node:test'
import assert from 'node:assert/strict'
import {interior,interiorNames} from '../src/interiors.ts'
import {step} from '../src/game.ts'
import {mission,progress} from '../src/campaign.ts'
import {operation} from '../src/operations.ts'

const ids=Array.from({length:20},(_,i)=>i+1)
const layout=g=>JSON.stringify(g.solids)
const boss=e=>e.kind==='cyborg' || e.kind==='beast'

test('two independent interiors per sector, distinct from campaign and operation layouts',()=>{
  const known=new Set(ids.map(id=>layout(operation(id,'Tiza',undefined,'Arcade'))))
  for(let stage=1;stage<=10;stage++) known.add(layout(mission({...progress(),stage},'Tiza',undefined,'Arcade')))
  assert.equal(interiorNames.length,20)
  assert.equal(new Set(interiorNames).size,20)
  const encounters=new Set()
  for(const id of ids) {
    const g=interior(id,'Tiza','Muro','Arcade')
    assert.equal(g.hero,'Tiza'); assert.equal(g.partner.hero,'Muro')
    assert.equal(g.stage,Math.ceil(id/2)); assert.equal(g.operation,0); assert.equal(g.secret,false)
    assert.ok(g.scene.includes(interiorNames[id-1]))
    assert.ok(!g.items.some(o=>o.kind==='secret'))
    assert.equal(g.items.filter(o=>o.kind==='exit').length,1)
    assert.equal(g.enemies.filter(boss).length,1)
    assert.ok(!known.has(layout(g)),g.scene); known.add(layout(g))
    encounters.add(JSON.stringify(g.enemies.map(e=>[e.kind,e.special,e.home])))
    const hp=mode=>interior(id,'Tiza',undefined,mode).enemies.find(boss).hp
    assert.ok(hp('Historia')<hp('Arcade') && hp('Arcade')<hp('Pesadilla'))
  }
  assert.equal(encounters.size,20)
})

const GEAR={Arcade:[2,1,2],Pesadilla:[5,3,4]}
for(const [mode,hero] of [['Historia','Muro'],['Arcade','Maix'],['Pesadilla','Brasa']]) {
  for(const id of ids) test(`${mode}: interior ${id} from spawn to extraction`,()=>{
    const g=interior(id,hero,undefined,mode)
    // Caverns ask for a trip to the Forge: this blind runner never dodges.
    if(mode!=='Historia') g.gear={armor:GEAR[mode][0],power:GEAR[mode][1],skill:0,weapon:0,kit:{ranks:Array(7).fill(GEAR[mode][2]),colors:[],mobility:0,protection:GEAR[mode][2]}}
    const floors=g.solids.filter(s=>s.y===180 && s.kind==='solid')
    let jumping=0
    for(let frame=0;frame<3600 && !g.ending;frame++) {
      const p=g.player, guard=g.enemies.find(boss)
      const floor=floors.find(s=>p.x>=s.x && p.x<s.x+s.w)
      if(p.grounded && floor && floor.x+floor.w<g.width && floor.x+floor.w-p.x<13 &&
        !g.solids.some(s=>s.kind==='bridge' && s.x===floor.x+floor.w)) jumping=24
      const engage=guard && Math.abs(guard.x-p.x)<196
      const back=engage?guard.x<p.x:g.enemies.some(e=>e.x<p.x-10 && e.x>p.x-95 && e.y===180)
      step(g,{left:false,right:!engage,run:true,jump:jumping>0,down:false,skill:false,fire:true,
        leftAim:back,rightAim:!back,upAim:false,downAim:false,weapon:2})
      if(jumping) jumping--
    }
    const context=`${g.scene}: ${g.ending} x=${g.player.x} lives=${g.lives}`
    assert.ok(g.events.includes(g.stage===10?'win':'stage'),context)
    assert.ok(!g.enemies.some(boss),context)
    const posts=g.items.filter(o=>o.kind==='checkpoint')
    assert.ok(posts.length>=2 && posts.every(o=>o.active),context)
  })
}
