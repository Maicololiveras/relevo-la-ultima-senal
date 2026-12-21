import test from 'node:test'
import assert from 'node:assert/strict'
import { create, step } from '../src/game.ts'

function play(g, keys = {}, ticks = 1) {
  while (ticks--) step(g, {left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,
    upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1,...keys})
}
function arena(hero = 'Brasa') {
  const g = create(hero)
  g.items = []; g.enemies = []
  g.solids = [{x:0,y:180,w:384,h:36,kind:'solid'}]
  Object.assign(g.player,{x:64,y:180})
  return g
}
const sprint = {right:true,run:true}
const heroes = ['Brasa','Tiza','Muro','Maix']
for (const hero of heroes) {
  for (const route of ['Cuarentena','Rescate','Señal restaurada']) {
    test(`${hero}: ${route} by controls only`, () => {
      const g = create(hero), initial = g.scene
      let jumped = false, entered = false, crossed = false
      const seen = new Set()
      for (let i=0; i<1200 && !g.ending; i++) {
        const target = route==='Rescate' ? 'rescue' : 'secret'
        const item = g.items.find(o=>o.kind===target)
        const jump = route!=='Cuarentena' && !jumped && item && g.player.x >= item.x-72
        if (jump) jumped = true
        for (const e of g.enemies) if (Math.abs(e.x-g.player.x)<190) seen.add(e.kind)
        const fight = g.enemies.some(e=>['soldier','cyborg','beast'].includes(e.kind) && e.x-g.player.x<135 && e.x>g.player.x)
        const fire = g.enemies.some(e=>e.x>g.player.x && e.x-g.player.x<180 && e.y===180)
        const beast = g.enemies.find(e=>e.kind==='beast' && Math.abs(e.x-g.player.x)<180)
        play(g,{right:!fight && !beast,run:true,fire:fire || !!beast,jump:!!jump,
          leftAim:!!beast && beast.x<g.player.x,weapon:entered?2:0})
        if (g.bridge && g.player.x>600) crossed = true
        if (g.scene!==initial && !g.ending) entered = true
      }
      assert.ok(crossed); assert.equal(entered,route==='Señal restaurada')
      assert.equal(g.ending,route,`x=${g.player.x}, lives=${g.lives}, enemies=${g.enemies.map(e=>e.kind)}`); assert.ok(g.score>0)
      assert.ok(seen.has('soldier') && seen.has('cyborg'))
      if(entered) assert.ok(seen.has('beast'))
      if(route==='Rescate') assert.equal(g.items.filter(o=>o.kind==='rescue' && o.active).length,2)
    })
  }
}
test('enemy windups, movement or tracking, and attacks',()=>{
  const windups={zombie:12,alien:16,soldier:18,turret:24,drone:20,cyborg:30,beast:32,sentinel:42}
  for(const [kind,ticks] of Object.entries(windups)) {
    const g=arena(); g.bridge=300
    const e={kind,x:124,y:kind==='drone'?115:180,hp:10,home:124,charge:0,attack:0,ax:1,ay:0,cooldown:0}
    g.enemies=[e]; let moved=false, fired=false, wound=false, attacked=false, hit=false
    for(let i=0;i<150;i++){
      play(g); hit ||= g.player.wounded; moved ||= kind==='turret'?e.ax<0:e.x!==124 || e.y!==115 && kind==='drone'
      wound ||= e.charge===ticks; fired ||= g.shots.some(s=>s.hostile); attacked ||= e.attack>0
    }
    assert.ok(moved && wound && attacked,kind)
    if(['zombie','beast','alien'].includes(kind)) assert.ok(hit,kind)
    else assert.ok(fired,kind)
  }
})
test('eight normalized aim vectors; movement independent',()=>{
  for(let x=-1;x<=1;x++) for(let y=-1;y<=1;y++) if(x||y){
    const g=arena(); play(g,{right:true,leftAim:x<0,rightAim:x>0,upAim:y<0,downAim:y>0,fire:true})
    assert.equal(g.player.ax,x/Math.hypot(x,y)); assert.equal(g.player.ay,y/Math.hypot(x,y))
    assert.ok(g.player.vx>0); assert.equal(g.shots.length,1)
  }
})
test('run speeds, braking, jump height and single airborne dash with landing reset',()=>{
  const runners=heroes.map(arena)
  for(const g of runners) play(g,sprint,15)
  const [b,t,m,maix]=runners
  assert.equal(maix.player.vx,t.player.vx)
  assert.ok(b.player.vx>t.player.vx && t.player.vx>m.player.vx)
  for(const g of runners) { play(g,{},10); assert.equal(g.player.vx,0); play(g,{jump:true}); play(g,{},12) }
  assert.ok(t.player.y<b.player.y)
  assert.equal(maix.player.y,b.player.y)
  for(const g of runners) play(g,{right:true,leftAim:true,skill:true})
  assert.ok(b.player.dash && b.player.vx>0); assert.equal(b.player.invuln,0)
  assert.equal(t.player.dash+m.player.dash+maix.player.dash,0)
  play(b,{},10); play(b,{skill:true}); assert.equal(b.player.dash,0)
  play(b,{},50); assert.ok(b.player.grounded); play(b,{jump:true}); play(b,{skill:true}); assert.ok(b.player.dash)
})
test('wall stops dash and point-blank laser; low ceiling prevents standing',()=>{
  const g=arena(); g.solids.push({x:72,y:0,w:1,h:180,kind:'solid'})
  play(g,{jump:true}); play(g,{...sprint,skill:true,weapon:2,fire:true})
  assert.ok(g.player.x<72); assert.equal(g.shots.length,0)
  const h=arena(); play(h,{down:true}); h.solids.push({x:45,y:140,w:50,h:25,kind:'solid'})
  play(h); assert.ok(h.player.crouch); play(h,sprint,40); assert.ok(!h.player.crouch)
  h.solids.push({x:h.player.x-20,y:135,w:40,h:10,kind:'solid'})
  play(h,{jump:true}); play(h,{},3); assert.ok(h.player.y>=165 && h.player.vy>=0)
})
test('one-way ascent, landing, moving platform carry',()=>{
  const g=arena(); g.solids.push({x:30,y:140,w:90,h:6,kind:'oneway'})
  play(g,{jump:true}); play(g,{},45); assert.equal(g.player.y,140)
  const h=create('Tiza'), platform=h.solids.find(s=>s.kind==='moving')
  Object.assign(h.player,{x:platform.x+10,y:platform.y}); const x=platform.x
  play(h,{},10); assert.notEqual(x,platform.x); assert.ok(Math.abs(h.player.x-platform.x-10)<0.001)
})
test('laser crosses an enemy but cannot hit through a one-pixel wall',()=>{
  const g=arena()
  g.solids.push({x:80,y:140,w:1,h:40,kind:'solid'})
  g.enemies=[72,91].map(x=>({kind:'zombie',x,y:180,hp:1,home:x,attack:0,charge:0,cooldown:0}))
  play(g,{fire:true,weapon:2})
  assert.equal(g.shots.length,0); assert.equal(g.enemies.length,1); assert.equal(g.enemies[0].hp,1)
})
test('expired bridge drops the runner once and restores the near checkpoint',()=>{
  const g=create('Brasa'); g.enemies=[]
  for(let n=0;n<220 && g.player.x<550;n++) play(g,{...sprint,fire:true})
  assert.ok(g.bridge>0); assert.equal(g.checkpoint,371)
  play(g,{},g.bridge+45)
  assert.equal(g.bridge,0); assert.equal(g.lives,2); assert.equal(g.player.x,371)
  assert.ok(g.player.grounded); assert.ok(!g.solids.some(s=>s.kind==='bridge'))
})
test('OFF ledge: standing stops at the tunnel; crouch stays locked until clear',()=>{
  const g=create('Muro'); g.enemies=[]
  Object.assign(g.player,{x:810,y:132})
  play(g,sprint,22); assert.equal(g.player.x,830); assert.equal(g.player.y,132)
  play(g,{right:true,down:true},18); play(g,sprint,20)
  assert.ok(g.player.x>860 && g.player.crouch); assert.equal(g.lives,4)
  play(g,sprint,42); assert.ok(g.player.x>906 && !g.player.crouch)
})
test('secret portal requires cyborg defeat',()=>{
  const g=create('Brasa'); Object.assign(g.player,{x:1570,y:132})
  play(g); assert.equal(g.secret,false); assert.equal(g.hint,'Derrota al cíborg')
})
test('holding jump gives a higher arc than tapping it for each hero',()=>{
  for (const hero of heroes) {
    const tap=arena(hero), held=arena(hero)
    play(tap,{jump:true}); play(tap,{},16)
    play(held,{jump:true},17)
    assert.ok(held.player.y+8<tap.player.y,hero)
    play(tap,{},50); play(held,{},50)
    assert.equal(tap.player.y,180); assert.equal(held.player.y,180)
  }
})

test('edge grace and buffered landing jump',()=>{
  const g=arena(); g.solids[0].w=70
  while(g.player.grounded) play(g,sprint)
  play(g,sprint,3); play(g,{jump:true}); assert.ok(g.player.vy<0)
  const h=arena(); Object.assign(h.player,{grounded:false,y:170,vy:3})
  play(h,{jump:true}); play(h,{},4); assert.ok(h.player.vy<0)
})
test('relay duration and shutdown',()=>{
  const durations=['Brasa','Tiza'].map(hero=>{
    const g=create(hero)
    for(const kind of ['on','off']) {
      const item=g.items.find(o=>o.kind===kind); Object.assign(g.player,{x:item.x,y:item.y+10}); play(g)
      assert.equal(g.bridge>0,kind==='on'); assert.equal(g.items.find(o=>o.kind==='on').active,kind==='on')
      if(kind==='on') g.duration=g.bridge
    }
    return g.duration
  }); assert.ok(durations[1]>durations[0])
})
function incoming(g,side=1){g.shots.push({x:g.player.x+side*8,y:172,vx:-side*3,vy:0,weapon:0,hostile:true})}
test('Muro blocks one frontal shot only; invulnerability prevents double loss',()=>{
  const g=arena('Muro'); incoming(g); play(g,{down:true}); assert.equal(g.lives,3); assert.equal(g.player.wounded,false); assert.ok(g.player.guardCooldown)
  incoming(g); incoming(g); play(g,{down:true}); assert.equal(g.lives,3); assert.ok(g.player.wounded)
  incoming(g); play(g); assert.equal(g.lives,3); assert.ok(g.player.wounded)
  const h=arena('Muro'); incoming(h,-1); play(h,{down:true}); assert.equal(h.lives,3); assert.ok(h.player.wounded)
  const k=arena('Muro'); k.enemies.push({kind:'zombie',x:64,y:180,hp:3}); play(k,{down:true}); assert.equal(k.lives,3); assert.ok(k.player.wounded)
})
test('a wound persists beyond immunity; a second valid hit respawns exactly once',()=>{
  const g=arena()
  incoming(g); play(g); assert.ok(g.player.wounded && g.player.hurt); assert.equal(g.lives,3)
  play(g,{},89); assert.ok(g.player.wounded && !g.player.hurt)
  incoming(g); incoming(g); play(g)
  assert.equal(g.lives,2); assert.equal(g.player.x,g.checkpoint); assert.ok(!g.player.wounded && g.player.invuln)
  assert.equal(g.events.filter(e=>e==='death').length,1)
  play(g,{},90); incoming(g); play(g); assert.ok(g.player.wounded)
  g.player.y=250; play(g); assert.equal(g.lives,1); assert.equal(g.player.wounded,false)
})
test('void consumes one per fall and third loss freezes Game Over',()=>{
  const g=arena(); assert.equal(g.lives,3)
  for(let i=2;i>=0;i--){g.player.y=250; play(g); play(g,{},5); assert.equal(g.lives,i)}
  assert.equal(g.ending,'Game Over'); const tick=g.tick; play(g,sprint); assert.equal(g.tick,tick)
})
test('only Maix keeps the speed pickup for eight seconds instead of five',()=>{
  for(const hero of heroes) {
    const g=arena(hero)
    g.items=['speed','shield'].map(kind=>({x:64,y:170,kind,active:true}))
    play(g)
    const ticks=hero==='Maix'?480:300
    assert.equal(g.player.speed,ticks,hero)
    assert.equal(g.player.shield,300,hero)
    play(g,{},ticks-11)
    play(g,sprint,10)
    assert.equal(g.player.speed,1)
    const boosted=g.player.vx
    play(g,sprint)
    assert.equal(g.player.speed,0)
    play(g,sprint,2)
    assert.equal(boosted,g.player.vx*1.25)
  }
})
test('co-op speed pickup duration follows the collector',()=>{
  const g=create('Brasa','Maix')
  g.items=[g.player,g.partner.player].map(p=>({x:p.x,y:170,kind:'speed',active:true}))
  play(g)
  assert.equal(g.player.speed,300)
  assert.equal(g.partner.player.speed,480)
})
test('pickups grant speed, shield and life once',()=>{
  const g=arena(); g.items=['speed','shield','life'].map(kind=>({x:64,y:170,kind,active:true}))
  play(g); assert.ok(g.player.speed && g.player.shield); incoming(g); play(g); assert.equal(g.lives,4)
})
test('spread, short flame, piercing laser, slow splash rocket',()=>{
  const fire=weapon=>{const g=arena(); play(g,{weapon,fire:true}); return g}
  assert.equal(fire(0).shots.length,1); assert.ok(fire(1).shots.length>=3)
  const f=fire(3); play(f,{},20); assert.equal(f.shots.length,0)
  assert.ok(fire(4).shots[0].vx<fire(0).shots[0].vx)
  for(const weapon of [2,4]){
    const g=arena(); g.enemies=[95,108].map(x=>({kind:'zombie',x,y:180,hp:1}))
    play(g,{weapon,fire:true}); play(g,{},12); assert.equal(g.enemies.length,0)
  }
})
