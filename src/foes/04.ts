import type { Game, Actor } from '../game.ts'
import type { Enemy } from '../levels.ts'

export const name = 'Pantera de esporas'
const flight = 24

export function tick(_g:Game, e:Enemy, _target:Actor, distance:number):void {
  if(e.attack) {
    e.x+=Math.sign(e.ax)*4
    e.attack--
    e.y=180-26*Math.sin(Math.PI*e.attack/flight)
    if(!e.attack) e.cooldown=54
    return
  }
  e.y=180
  if(e.cooldown) e.cooldown--
  else if(e.charge) {
    if(--e.charge===0) e.attack=flight
  } else if(distance<=108) e.charge=32
  else e.x+=e.ax*0.65
}

export function draw(c:CanvasRenderingContext2D, e:Enemy, time:number):void {
  const low=e.charge?5:0
  const reach=e.attack?3:0
  c.save()
  c.scale(e.ax<0?-1:1,1)
  c.fillStyle='#201532'
  c.fillRect(-8-reach,-9+low,5,9-low)
  c.fillRect(4+reach,-9+low,4,9-low)
  c.fillRect(-9,-15+low,17,10)
  c.fillRect(2,-19+low,9,10)
  c.fillRect(2,-22+low,3,4)
  c.fillRect(8,-22+low,3,4)
  c.fillRect(-12,-13+low,4,3)
  c.fillRect(-13,-18+low,3,7)
  c.fillStyle='#784880'
  c.fillRect(-8,-13+low,6,6)
  c.fillRect(-2,-12+low,6,3)
  c.fillRect(8,-12+low,5,3)
  c.fillStyle=e.charge?'#ffde68':'#70ffbd'
  c.fillRect(6,-16+low,5,2)
  c.fillRect(-14,-20+low,5,4)
  c.fillRect(-8,-17+low,5,4)
  c.fillRect(-2,-19+low,3,5)
  if(e.charge) {
    for(let i=0;i<4;i++) {
      const rise=Math.floor((time+i*3)%12)
      c.fillRect(-10+i*4,-13-rise,2,2)
    }
  }
  c.restore()
}
