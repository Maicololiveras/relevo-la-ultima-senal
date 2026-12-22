import type { Game, Actor } from '../game.ts'
import type { Enemy } from '../levels.ts'

export const name = 'Escarabajo de colmena'
const rollTicks = 32

export function tick(_g:Game, e:Enemy, _target:Actor, distance:number):void {
  e.y=180
  if(e.cooldown) {
    e.cooldown--
  } else if(e.attack) {
    // The engine locks aim for the last 12 warning ticks and the entire roll.
    if(e.attack<=rollTicks) e.x+=(e.ax<0?-4:4)
    if(--e.attack===0) e.cooldown=72
  } else if(e.charge) {
    if(--e.charge===0) e.attack=rollTicks+12
  } else if(distance>128) {
    e.x+=e.ax*0.65
  } else e.charge=26
}

export function draw(c:CanvasRenderingContext2D, e:Enemy, time:number):void {
  const rolling=e.attack>0 && e.attack<=rollTicks
  const warning=e.charge>0 || e.attack>rollTicks
  c.save()
  c.scale(e.ax<0?-1:1,1)
  if(rolling) {
    c.fillStyle='#abec65'
    c.fillRect(-17,-8,6,2)
    c.fillRect(-14,-4,4,2)
    c.translate(0,-10)
    c.rotate((rollTicks-e.attack)*0.4)
  } else {
    c.fillStyle='#40244f'
    for(let x=-9;x<=5;x+=7) {
      c.fillRect(x,-7,3,7)
      c.fillRect(x+2,-2,3,2)
    }
    c.fillRect(4,-15,8,10)
    c.fillRect(9,-20,2,6)
    c.fillRect(11,-22,2,3)
    c.fillStyle=warning?'#ff784e':'#abec65'
    c.fillRect(7,-13,4,3)
    if(warning) {
      c.fillStyle=e.attack?'#ff6746':'#ffdc65'
      c.fillRect(14,-11,3,8)
      c.fillRect(17,-9,3,4)
    }
    c.translate(-2,warning?-10:-13)
  }
  c.fillStyle='#261b3e'
  c.fillRect(-10,-6,20,12)
  c.fillRect(-6,-10,12,20)
  c.fillRect(-8,-8,16,16)
  c.fillStyle='#7e439d'
  c.fillRect(-8,-5,16,10)
  c.fillRect(-5,-8,10,16)
  c.fillStyle='#cc85dc'
  c.fillRect(-5,-7,6,2)
  c.fillRect(-7,-5,2,3)
  c.fillStyle=warning && time%8<4?'#fff29c':'#abec65'
  for(const x of [-5,1]) {
    c.fillRect(x,-2,4,4)
    c.fillRect(x+1,-3,2,6)
  }
  c.restore()
}
