import { relay, level, type Enemy } from './levels.ts'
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
    tick:0,ending:'',score:0,lives:3,checkpoint:36,bridge:0,shots:[] as Shot[],events:[] as string[],hint:''}
}
export type Game = ReturnType<typeof create>

function interact(g:Game,a:Actor) {
  const p=a.player, previousRelay=p.relayContact
  p.relayContact=''
  for(const o of g.items) {
    if(o.active && (o.kind==='checkpoint' || o.kind==='rescue')) continue
    if(Math.abs(p.x-o.x)>19 || Math.abs(p.y-10-o.y)>18) continue
    if(o.kind==='secret' || o.kind==='exit') {
      const boss=g.enemies.find(e=>e.kind==='beast' || e.kind==='cyborg')
      if(boss) { g.hint=boss.kind==='beast'?'Derrota a la bestia':'Derrota al cíborg'; return }
    }
    switch(o.kind) {
      case 'on': case 'off':
        p.relayContact=o.kind
        if(previousRelay!==o.kind) relay(g,o.kind==='on',a.hero)
        break
      case 'checkpoint': o.active=true; g.checkpoint=o.x; break
      case 'secret':
        Object.assign(g,level(true))
        g.checkpoint=36; g.shots=[]; g.bridge=0
        g.player={...spawn(36),wounded:g.player.wounded}
        if(g.partner) g.partner.player={...spawn(56),wounded:g.partner.player.wounded}
        g.events.push('secret'); return
      case 'exit': {
        g.ending=g.secret?'Señal restaurada':g.items.some(i=>i.kind==='rescue' && !i.active)?'Cuarentena':'Rescate'
        g.events.push('win'); return
      }
      case 'rescue': o.active=true; g.events.push('pickup'); g.score+=250; break
      default:
        if(!o.active) break
        if(o.kind==='life') g.lives++
        else p[o.kind]=o.kind==='speed' && a.hero==='Maix'?480:300
        o.active=false; g.score+=50; g.events.push('pickup')
    }
  }
  if(g.secret) g.hint=g.enemies.some(e=>e.kind==='beast')?'Nido secreto · vence a la bestia':'Señal libre · busca la salida'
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
  if(rear<next.at || rear>(g.secret?560:1430)) return
  const e=next.enemy
  g.hint=e.kind==='drone'?'¡Dron desde arriba!':'¡Alien por atrás!'
  if(--next.warning) return
  const ahead=e.kind==='drone' && actors.every(a=>Math.abs(a.player.x-(rear+64))>=48)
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
  for(const offset of e.kind==='cyborg'?[-0.25,0,0.25]:[0]) {
    const a=Math.atan2(e.ay,e.ax)+offset
    g.shots.push({x:e.x,y:e.y-12,vx:speed*Math.cos(a),vy:speed*Math.sin(a),
      weapon:e.kind==='sentinel'?2:0,hostile:true,life:120})
  }
}
function enemyTick(g:Game,e:Enemy,actors:Actor[]) {
  const k=e.kind
  if(k==='drone' && e.y<79) { e.y+=2; return }
  if(k==='turret' && !g.bridge) { e.charge=e.attack=0; return }
  let dx=0, dy=0, d=Infinity
  for(const a of actors) {
    const x=a.player.x-e.x, y=a.player.y-height(a)/2-(e.y-12)
    const distance=Math.hypot(x,y)
    if(distance<d) { dx=x; dy=y; d=distance }
  }
  if(d>224) { e.charge=e.attack=0; return }
  if(!e.attack && !(k==='sentinel' && e.charge>0 && e.charge<=12)) {
    e.ax=dx/(d||1); e.ay=dy/(d||1)
  }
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
  if(k!=='drone') {
    const left=!g.secret && e.home>720?728:9
    const right=!g.secret && e.home<492?484:g.width-9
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
  if(g.bridge===1) relay(g,false)
  else if(g.bridge) g.bridge--
  const actors:Actor[]=g.partner?[g,g.partner]:[g]
  const platformDx=Math.floor((g.tick+59)/120)%2 ? -0.5 : 0.5
  for(const a of actors) {
    const i=a===g?input:secondInput
    if(i.weapon>=0 && i.weapon<=4) a.weapon=i.weapon
    move(g,a,i,platformDx)
    a.jumpHeld=i.jump; a.skillHeld=i.skill
    if(a.player.y>232) {
      die(g,a)
      if(g.ending) return
    } else if(i.fire) fire(g,a)
  }
  for(const s of g.solids) if(s.kind==='moving') s.x+=platformDx
  for(const e of g.enemies) enemyTick(g,e,actors)
  projectiles(g,actors)
  for(const a of actors) {
    if(g.ending || g.events.includes('secret')) break
    interact(g,a)
  }
  if(!g.ending) reinforce(g,actors)
}
