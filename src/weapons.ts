import type { Actor, Game, Hero } from './game.ts'
import { relay, type Enemy } from './levels.ts'
import { height, spawn } from './physics.ts'

export type Shot = {x:number,y:number,vx:number,vy:number,weapon:number,hostile:boolean,hero?:Hero,demon?:boolean,bonus?:number,life?:number,fall?:number,hits?:Enemy[]}
import { boosted, respawnBonus, shieldTicks, variant } from './kit.ts'
export const guns = [
  {speed:7,delay:9,life:45,damage:1},
  {speed:6,delay:22,life:32,damage:.7},
  {speed:22,delay:19,life:17,damage:2},
  {speed:4,delay:3,life:14,damage:.6},
  {speed:3.6,delay:34,life:78,damage:4}
]
export function shotDamage(id:number,power:number,rank:number) {
  const base=id===5 ? guns[0].damage : id===6 ? guns[2].damage*2 : guns[id].damage
  // Proportional, so fast weapons do not gain more than slow ones: +20 % of the base per general rank.
  return boosted(base,rank+power*4)
}
export function fire(g:Game,a:Actor) {
  const p=a.player, gun=guns[a.weapon]
  if(p.shoot) return
  p.shoot=gun.delay
  if(g.stage && a.hero==='Maix' && !p.demon && p.demonMeter<100 &&
    g.enemies.some(e=>e.hp>0 && Math.hypot(e.x-p.x,e.y-p.y)<=224)) {
    // Base charge scales with fire interval; skill adds a bonus per trigger.
    p.demonMeter=Math.min(100,p.demonMeter+Math.ceil(gun.delay/3)+g.gear.skill)
  }
  g.events.push(`shot${a.weapon}`)
  const angles=a.weapon===1?[-0.32,-0.16,0,0.16,0.32]:[0]
  const twin=g.stage && g.gear.weapon===1 && a.weapon===0
  const id=variant(a.weapon,g.gear.weapon)
  const bonus=g.stage?shotDamage(id,g.gear.power,g.gear.kit?.ranks[id]??0)-gun.damage:0
  for(const angle of angles) {
    const c=Math.cos(angle), s=Math.sin(angle)
    for(const offset of twin?[-3,3]:[0]) {
      g.shots.push({x:p.x-p.ay*offset,y:p.y-height(a)/2+p.ax*offset,vx:(p.ax*c-p.ay*s)*gun.speed,
        vy:(p.ay*c+p.ax*s)*gun.speed,weapon:a.weapon,hero:a.hero,demon:p.demon>0,bonus,hostile:false,life:gun.life})
    }
  }
}
export function die(g:Game,a:Actor) {
  if(g.ending) return
  g.events.push('death')
  if(--g.lives===0) { g.ending='Game Over'; return }
  a.player=spawn(g.checkpoint)
  a.player.invuln=90+respawnBonus(g.gear.kit)
  if(!g.partner && g.bridge) relay(g,false)
}
export function hurt(g:Game,a:Actor,shot?:Shot) {
  const p=a.player
  if(g.ending || p.invuln || p.shield) return
  if(shot && a.hero==='Muro' && p.crouch && !p.guardCooldown && shot.vx*p.facing<0) {
    p.guardCooldown=120; g.events.push('shield'); return
  }
  if(g.stage && g.gear.armor>0) {
    g.gear.armor--; p.invuln=shieldTicks(g.gear.kit?.protection); g.events.push('shield'); return
  }
  g.damageNumbers.push({x:p.x,y:p.y,tick:g.tick,amount:1,player:true})
  if(p.wounded) { die(g,a); return }
  p.wounded=true; p.invuln=shieldTicks(g.gear.kit?.protection); p.hurt=true
  g.events.push('hit')
}
function damage(g:Game,e:Enemy,b:Shot) {
  if(e.hp<=0) return
  const amount=Math.min(e.hp,Math.round((guns[b.weapon].damage+(b.bonus??0))*(b.demon?200:100))/100)
  e.hp=Math.round((e.hp-amount)*100)/100
  g.damageNumbers.push({x:e.x,y:e.y,tick:g.tick,amount,player:false})
  if(e.hp<=0) {
    g.events.push('boom'); g.score+=100
  }
}
function hitRelay(g:Game,b:Shot,radius:number) {
  for(const o of g.items) {
    if(o.active || (o.kind!=='on' && o.kind!=='off')) continue
    if(Math.hypot(o.x-b.x,o.y-b.y)<=radius) {
      relay(g,o.kind==='on',b.hero)
      return
    }
  }
}
function advance(g:Game,b:Shot,actors:Actor[]) {
  if(b.fall) b.vy+=b.fall
  // Start inside the shooter and sample the entire segment, including the muzzle.
  const steps=Math.max(1,Math.ceil(Math.hypot(b.vx,b.vy)))
  for(let n=0;n<steps;n++) {
    b.x+=b.vx/steps; b.y+=b.vy/steps
    if(b.x<0 || b.x>g.width || b.y<0 || b.y>216) return false
    const wall=g.solids.find(s=>s.kind==='solid' && b.x>=s.x && b.x<=s.x+s.w && b.y>=s.y && b.y<=s.y+s.h)
    if(wall) {
      if(wall.breakable && !b.hostile) {
        g.solids=g.solids.filter(s=>s!==wall)
        g.events.push('break')
      }
      return false
    }
    if(b.hostile) {
      for(const a of actors) {
        const p=a.player
        if(Math.abs(p.x-b.x)<=6 && b.y>=p.y-height(a) && b.y<=p.y) {
          if(g.stage && p.shield) {
            b.hostile=false; b.hero=a.hero
            b.vx=-b.vx; b.vy=-b.vy
            g.events.push('shield')
            break
          }
          hurt(g,a,b); return false
        }
      }
      continue
    }
    hitRelay(g,b,9)
    for(const e of g.enemies) {
      if(e.hp<=0 || Math.abs(e.x-b.x)>9 || b.y<e.y-24 || b.y>e.y || b.hits?.includes(e)) continue
      if(b.weapon===4) return false
      damage(g,e,b)
      if(b.weapon!==2) return false
      ;(b.hits??=[]).push(e)
    }
  }
  return b.life===undefined || --b.life>0
}
export function projectiles(g:Game,actors:Actor[]) {
  g.shots=g.shots.filter(b=>{
    if(advance(g,b,actors)) return true
    if(!b.hostile && b.weapon===4) {
      g.events.push('boom')
      hitRelay(g,b,42)
      for(const e of g.enemies) if(Math.hypot(e.x-b.x,e.y-12-b.y)<42) damage(g,e,b)
    }
    return false
  })
  g.enemies=g.enemies.filter(e=>e.hp>0)
}
