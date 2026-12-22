import { bossNames, bossTick } from './bosses.ts'
import { roster } from './foes.ts'
import { firstSkirmisher } from './skirmish.ts'
import { relay, level, type Enemy } from './levels.ts'
import { caveAt } from './caves.ts'
import { pace, rules, type Mode } from './difficulty.ts'
import { powerBonus } from './kit.ts'
import { height, move, spawn } from './physics.ts'
import { die, fire, hurt, projectiles, type Shot } from './weapons.ts'

export type Input = {
  left:boolean, right:boolean, run:boolean, jump:boolean, down:boolean, skill:boolean, fire:boolean,
  upAim:boolean, downAim:boolean, leftAim:boolean, rightAim:boolean, weapon:number
}
export type Hero = 'Brasa'|'Tiza'|'Muro'|'Maix'
function actor(hero:Hero, x:number) {
  return {hero,weapon:0,player:spawn(x),jumpHeld:false,skillHeld:false}
}
export type Actor = ReturnType<typeof actor>
export function create(hero:Hero, secondHero?:Hero) {
  return {...level(),...actor(hero,36),partner:secondHero?actor(secondHero,56):undefined,
    gear:{armor:0,power:0,skill:0,weapon:0} as {armor:number,power:number,skill:number,weapon:number,kit?:import('./kit.ts').Kit},
    caves:[] as import('./caves.ts').Cave[],
    acid:[] as {x:number,y:number,w:number}[],
    damageNumbers:[] as {x:number,y:number,tick:number,amount:number,player:boolean}[],
    bursts:[] as {x:number,y:number,tick:number,kind:'bone'|'metal'|'mutation'}[],
    mode:'Arcade' as Mode,interior:0,operation:0,stage:0,saved:0,signal:false,bossActive:false,tick:0,ending:'',score:0,lives:3,checkpoint:36,bridge:0,shots:[] as Shot[],events:[] as string[],hint:''}
}
export type Game = ReturnType<typeof create>

export function objectiveMet(g:Game,id:number):boolean {
  return id%2===1 ? g.saved>=2 : !g.enemies.some(e=>e.special && e.special>=15 && e.special<=17)
}

function touches(a:Actor,o:{x:number,y:number}) {
  return Math.abs(a.player.x-o.x)<=19 && Math.abs(a.player.y-10-o.y)<=18
}

// Every rescue counts before anyone leaves, whichever player reaches the exit.
function rescue(g:Game,actors:Actor[]) {
  for(const o of g.items) {
    if(o.kind!=='rescue' || o.active || !actors.some(a=>touches(a,o))) continue
    g.saved++; o.active=true; g.events.push('pickup'); g.score+=250
  }
}

function interact(g:Game,a:Actor) {
  const p=a.player, previousRelay=p.relayContact
  p.relayContact=''
  for(const o of g.items) {
    if(o.kind==='rescue' || (o.active && o.kind==='checkpoint') || !touches(a,o)) continue
    if(o.kind==='secret' || o.kind==='exit') {
      const boss=g.enemies.find(e=>e.kind==='beast' || e.kind==='cyborg')
      if(boss) { g.hint=g.stage && !g.secret ? 'Derrota a '+bossNames[g.stage-1] : boss.kind==='beast'?'Derrota a la bestia':'Derrota al cíborg'; return }
    }
    switch(o.kind) {
      case 'on': case 'off':
        p.relayContact=o.kind
        if(previousRelay!==o.kind) relay(g,o.kind==='on',a.hero)
        break
      case 'checkpoint': o.active=true; g.checkpoint=Math.max(g.checkpoint,o.x); break
      case 'secret':
        // Let this tick's rescue be paid before the sector is replaced.
        if(g.events.includes('pickup')) break
        Object.assign(g,level(true))
        if(g.stage) g.scene='★ · Nido de acero'
        g.checkpoint=36; g.shots=[]; g.bursts=[]; g.damageNumbers=[]; g.caves=[]; g.bridge=0
        g.player={...spawn(36),wounded:g.player.wounded}
        if(g.partner) g.partner.player={...spawn(56),wounded:g.partner.player.wounded}
        g.events.push('secret'); return
      case 'exit': {
        if(g.operation) {
          if(!objectiveMet(g,g.operation)) {
            g.hint=g.operation%2?'Faltan civiles por rescatar':'Derrotá a las dos élites'
            return
          }
          g.ending='Operación completada'; g.events.push('stage'); return
        }
        if(g.stage) {
          g.ending=g.stage<10?'Etapa superada':g.signal?'Señal restaurada':g.saved===20?'Rescate':'Cuarentena'
          g.events.push(g.stage<10?'stage':'win'); return
        }
        g.ending=g.secret?'Señal restaurada':g.items.some(i=>i.kind==='rescue' && !i.active)?'Cuarentena':'Rescate'
        g.events.push('win'); return
      }
      default:
        if(!o.active) break
        if(o.kind==='life') g.lives++
        else p[o.kind]=(o.kind==='speed' && a.hero==='Maix'?480:300)+powerBonus(g.gear.kit)
        o.active=false; g.score+=50; g.events.push('pickup')
    }
  }
  if(caveAt(g.caves,p)) g.hint='↓ Agachate para entrar a la caverna'
  else if(g.secret) g.hint=g.enemies.some(e=>e.kind==='beast')?'Nido secreto · vence a la bestia':'Señal libre · busca la salida'
  else if(g.stage && g.items.some(o=>o.kind==='secret' && Math.abs(o.x-p.x)<115)) g.hint='↑ Portal al Nido · saltá para entrar'
  else if(g.stage && g.items.some(o=>o.kind==='rescue' && !o.active && Math.abs(o.x-p.x)<100)) g.hint='↑ Saltá a la pasarela para rescatar'
  else if(g.operation || (g.stage && (g.stage!==1 || p.x>910))) return
  else if(p.x>1430 && p.x<1610) g.hint='↑ Señal oculta · salta al portal'
  else if(p.x>964 && p.x<1200) g.hint='Salta para rescatar a ambos'
  else if(p.x>775 && p.x<910 && p.y<=132) g.hint='Agáchate para pasar'
  else if(p.x>358 && p.x<855) {
    if(g.bridge) g.hint=g.enemies.some(e=>e.kind==='turret')?'Puente activo · torreta en línea':'Puente activo'
    else g.hint=p.x<492?'Relé ON: baja el puente':'Torreta apagada'
  }
}

function reinforce(g:Game,actors:Actor[]) {
  const next=g.reinforcements[0]
  if(!next) return
  const rear=Math.min(...actors.map(a=>a.player.x))
  if(rear<next.at || rear>(g.secret?560:g.stage?g.width-350:1430)) return
  const e=next.enemy
  g.hint=e.kind==='drone'?'¡Dron desde arriba!':e.kind==='alien'?'¡Alien por atrás!':'¡Refuerzos por atrás!'
  if(next.warning===30) g.events.push('ambush')
  if(--next.warning) return
  const ahead=e.kind==='drone' && actors.every(a=>Math.abs(a.player.x-(rear+64))>=48)
  // Distance from the end of the queue: stays stable while waves leave the front.
  e.wave??=g.reinforcements.length
  e.home=e.x=rear+(ahead?64:-64)
  g.enemies.push(e)
  g.reinforcements.shift()
}

const windup={zombie:12,alien:16,soldier:18,turret:24,drone:20,cyborg:30,beast:32,sentinel:42}
function attack(g:Game,e:Enemy) {
  e.attack=e.kind==='beast'?34:16
  e.cooldown=e.attack+60
  if(e.kind==='beast' || e.kind==='alien' || e.kind==='zombie') return
  const speed=e.kind==='sentinel'?12:e.kind==='drone'?2:3
  const nightmare=g.mode==='Pesadilla'
  const fan=e.kind==='cyborg'?[-0.25,0,0.25]:nightmare && e.kind==='drone'?[-0.12,0.12]:[0]
  // A slower second round punishes standing still, not reacting late.
  const speeds=nightmare && (e.kind==='soldier' || e.kind==='turret')?[speed,speed*.7]:[speed]
  for(const offset of fan) for(const v of speeds) {
    const a=Math.atan2(e.ay,e.ax)+offset
    g.shots.push({x:e.x,y:e.y-12,vx:v*Math.cos(a),vy:v*Math.sin(a),
      weapon:e.kind==='sentinel'?2:0,hostile:true,life:120})
  }
}
function enemyTick(g:Game,e:Enemy,actors:Actor[]) {
  const k=e.kind
  if(k==='drone' && !e.special && e.y<79) { e.y+=2; return }
  if(k==='turret' && !g.bridge) { e.charge=e.attack=0; return }
  if(g.stage && !g.secret && (k==='cyborg'||k==='beast')) {
    const damaged=e.hp<((e as Enemy & {maxHp?:number}).maxHp??e.hp)
    if(!g.bossActive && (damaged || actors.some(a=>Math.abs(a.player.x-e.x)<260))) {
      g.bossActive=true; g.events.push('boss')
    }
    bossTick(g,e,actors); return
  }
  let target=actors[0]
  let dx=0, dy=0, d=Infinity
  for(const a of actors) {
    const x=a.player.x-e.x, y=a.player.y-height(a)/2-(e.y-12)
    const distance=Math.hypot(x,y)
    if(distance<d) { target=a; dx=x; dy=y; d=distance }
  }
  if(d>(e.special && e.special>=firstSkirmisher?330:224)) { e.charge=e.attack=0; return }
  const locked=(k==='sentinel' && e.charge>0 && e.charge<=12) || (e.special===20 && e.charge>0 && e.charge<=14)
  if(!e.attack && !locked) {
    e.ax=dx/(d||1); e.ay=dy/(d||1)
  }
  if(e.special) roster[e.special-1].tick(g,e,target,d)
  else {
    if(e.attack) e.attack--
    if(e.cooldown) e.cooldown--
    if(e.charge) {
      if(--e.charge===0) attack(g,e)
    } else if(!e.cooldown && d<=(k==='zombie'?72:k==='alien'?104:224)) e.charge=windup[k]

    const dir=Math.sign(e.ax)
    switch(k) {
      case 'zombie': e.x+=dir*(e.attack?1.6:0.52); break
      case 'alien':
        e.x+=dir*(e.attack?3:0.66)
        e.y=180-20*Math.sin(Math.PI*e.attack/16); break
      case 'beast': e.x+=dir*(e.attack?4.5:0.35); break
      case 'drone':
        e.x+=dir*0.85
        e.y=Math.min(e.y+2,99+20*Math.sin(g.tick/27)); break
      case 'soldier': e.x+=dir*(d<80?-0.65:d>145?0.6:0); break
      case 'cyborg': e.x+=dir*(e.charge?0.25:0.8); break
      case 'sentinel': e.x+=dir*(e.charge?0.2:0.5); break
    }
  }
  if(k!=='drone') {
    const bridgeRoom=g.stage<=1 && !g.secret && !g.operation
    const left=bridgeRoom && e.home>720?728:9
    const right=bridgeRoom && e.home<492?484:g.width-9
    e.x=Math.max(left,Math.min(right,e.x))
  }
  for(const a of actors) {
    const p=a.player
    if(Math.abs(p.x-e.x)<14 && p.y>e.y-24 && p.y-height(a)<e.y) hurt(g,a)
  }
}

const idle:Input={left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,
  upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1}

export function step(g:Game,input:Input,secondInput:Input=idle) {
  g.events=[]
  if(g.ending) return
  g.tick++; g.hint=''
  g.damageNumbers=g.damageNumbers.filter(hit=>g.tick-hit.tick<48)
  if(g.bridge===1) relay(g,false)
  else if(g.bridge) g.bridge--
  const actors:Actor[]=g.partner?[g,g.partner]:[g]
  const platformDx=Math.floor((g.tick+59)/120)%2 ? -0.5 : 0.5
  for(const a of actors) {
    const i=a===g?input:secondInput
    if(i.weapon>=0 && i.weapon<=4) a.weapon=i.weapon
    move(g,a,i,platformDx)
    const p=a.player
    if(p.grounded && g.acid.some(pool=>p.y===pool.y && p.x+6>pool.x && p.x-6<pool.x+pool.w)) hurt(g,a)
    if(g.ending) return
    a.jumpHeld=i.jump; a.skillHeld=i.skill
    if(a.player.y>232) {
      die(g,a)
      if(g.ending) return
    } else if(i.fire) fire(g,a)
  }
  for(const s of g.solids) if(s.kind==='moving') s.x+=platformDx
  const volley=g.shots.length
  for(const e of g.enemies) {
    const rest=e.cooldown
    enemyTick(g,e,actors)
    // Distant enemies skip their turn, and so does the pace.
    if(e.cooldown<rest) pace(g,e)
  }
  const {shot}=rules[g.mode]
  if(shot!==1) for(const s of g.shots.slice(volley)) if(s.hostile && s.weapon!==2) {
    s.vx*=shot; s.vy*=shot
    // A slower or faster arc keeps its landing point.
    if(s.fall) s.fall*=shot*shot
  }
  const targets=g.enemies
  projectiles(g,actors)
  if(g.stage) {
    g.bursts=g.bursts.filter(b=>g.tick-b.tick<36)
    for(const e of targets) {
      const boss=e.kind==='beast'||e.kind==='cyborg'
      if(e.hp>0 && !(boss && g.events.includes('mutation'))) continue
      const organic=e.kind==='zombie'||e.kind==='alien'||e.special===11||e.special===14
      g.bursts.push({x:e.x,y:e.y-12,tick:g.tick,kind:boss?'mutation':organic?'bone':'metal'})
    }
  }
  if(!g.ending) rescue(g,actors)
  for(const a of actors) {
    if(g.ending || g.events.includes('secret')) break
    interact(g,a)
  }
  if(!g.ending) reinforce(g,actors)
}
