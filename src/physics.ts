import type { Actor, Game, Input } from './game.ts'
import type { Solid } from './levels.ts'
import type { PointerAim } from './input.ts'

import { boosted, lightRank } from './kit.ts'
export const runSpeed = {Brasa:3, Tiza:2.65, Muro:2.35, Maix:2.65}
export function spawn(x:number) {
  return {x,y:180,vx:0,vy:0,facing:1 as 1|-1,ax:1,ay:0,grounded:true,crouch:false,hurt:false,wounded:false,relayContact:'',
    invuln:0,dash:0,shield:0,speed:0,guardCooldown:0,demon:0,demonMeter:0,demonCooldown:0,shoot:0,grace:0,buffer:0,dashed:false,
    airJump:false,downHeld:false,tapWindow:0,roll:0,spin:0}
}
export const height = (g:Actor) => g.player.crouch ? 12 : 22
const overlaps = (x:number,s:Solid) => x+6>s.x && x-6<s.x+s.w

export function move(g:Game, actor:Actor, i:Input & PointerAim, platformDx:number) {
  const p=actor.player
  const targetX=i.pointer ? p.x+i.pointer.dx : undefined
  for (const k of ['invuln','dash','shield','speed','guardCooldown','demonCooldown','shoot','spin'] as const) {
    if (p[k]>0) p[k]--
  }
  if(actor.hero==='Maix') {
    if(p.demon>0 && --p.demon===0 && !g.stage) p.demonCooldown=720
    const ready=g.stage ? p.demonMeter===100 : !p.demonCooldown
    if(i.skill && !actor.skillHeld && !p.demon && ready) {
      p.demonMeter=0
      p.demon=360
      g.events.push('demon')
    }
  }
  p.hurt=p.wounded && p.invuln>78
  let carry=0
  for(const s of g.solids) if(s.kind==='moving') {
    if(p.grounded && p.y===s.y && overlaps(p.x,s)) carry=platformDx
  }
  const low=g.solids.some(s=>s.kind==='solid' && overlaps(p.x,s) && p.y>s.y && p.y-22<s.y+s.h)
  const dir=Number(i.right)-Number(i.left)
  if(dir && !p.dash && !p.roll) p.facing=dir>0?1:-1
  if(p.roll && --p.roll===0) p.vx=0
  if(p.tapWindow) p.tapWindow--
  if(i.down && !p.downHeld && p.grounded && !p.roll) {
    if(p.tapWindow) {
      p.roll=16
      p.tapWindow=p.buffer=0
    } else p.tapWindow=16
  }
  p.downHeld=i.down
  p.crouch=low || !!p.roll || (i.down && p.grounded)

  const pressed=i.jump && !actor.jumpHeld
  if(pressed && !p.roll) p.buffer=6
  if(p.grounded) p.grace=5
  const twice=pressed && !p.grounded && p.airJump && !p.dash
  if(p.buffer && (p.grace || twice) && !p.crouch) {
    p.airJump=!twice
    p.spin=twice?24:0
    p.vy=actor.hero==='Tiza'?-8.7:-7.7
    p.grounded=false; p.buffer=p.grace=0
    g.events.push('jump')
  }
  if(p.buffer) p.buffer--
  const rank=g.stage?g.gear.skill:0
  const dash=actor.hero==='Brasa'?9+rank:actor.hero==='Maix'?0:3*rank
  if(dash && i.skill && !actor.skillHeld && !p.grounded && !p.dashed) {
    p.dash=dash; p.dashed=true; p.grace=p.spin=0
    g.events.push('dash')
  }
  if(p.roll) {
    p.vx=p.facing*4
  } else if(p.dash) {
    p.vx=p.facing*6; p.vy=0
  } else {
    const speed=p.crouch?1.05:boosted(i.run?runSpeed[actor.hero]:1.55,(g.gear.kit?.mobility??0)+lightRank(g.gear.kit?.armor))*(p.speed?1.25:1)
    const accel=p.grounded?0.45:0.28
    p.vx+=Math.max(-accel,Math.min(accel,dir*speed-p.vx))
  }
  const dx=p.vx+carry
  p.x=Math.max(6,Math.min(g.width-6,p.x+dx))
  for(const s of g.solids) {
    if(s.kind!=='solid' || !overlaps(p.x,s) || p.y<=s.y || p.y-height(actor)>=s.y+s.h) continue
    p.x=dx>0?s.x-6:s.x+s.w+6
    p.vx=p.dash=p.roll=0
  }
  const grounded=p.grounded, oldY=p.y
  const gravity=(p.vy<0 && !i.jump ? 0.49 : 0.42) * (g.stage===8 ? 0.7 : 1)
  if(!p.dash) p.vy=Math.min(9,p.vy+gravity)
  p.y+=p.vy; p.grounded=false
  for(const s of g.solids) {
    if(!overlaps(p.x,s)) continue
    if(oldY<=s.y && p.y>=s.y) {
      p.y=s.y; p.vy=0; p.grounded=true; p.airJump=false; p.dashed=false; p.dash=p.spin=0
    } else if(s.kind==='solid' && oldY-height(actor)>=s.y+s.h && p.y-height(actor)<s.y+s.h) {
      p.y=s.y+s.h+height(actor); p.vy=0
    }
  }
  if(p.grounded && !grounded) g.events.push('land')
  if(!grounded && p.grace) p.grace--

  // Fire uses the post-collision position and current crouch height.
  let ax=Number(i.rightAim)-Number(i.leftAim), ay=Number(i.downAim)-Number(i.upAim)
  if(i.pointer && targetX!==undefined) {
    const dx=targetX-p.x, dy=i.pointer.y-(p.y-height(actor)/2)
    if(dx || dy) { ax=dx; ay=dy }
  }
  const length=Math.hypot(ax,ay)
  p.ax=length?ax/length:p.facing
  p.ay=length?ay/length:0
}
