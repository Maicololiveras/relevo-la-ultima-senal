import type { Game, Actor } from '../game.ts'
import type { Enemy } from '../levels.ts'

export const name = 'Soldador industrial'
const windup = 36

export function tick(g:Game, e:Enemy, _target:Actor, distance:number):void {
  e.y = 180
  if (e.cooldown) e.cooldown--
  if (e.charge) {
    if (--e.charge) return
    for (const angle of [-0.32, 0, 0.32]) {
      const cos = Math.cos(angle), sin = Math.sin(angle)
      g.shots.push({x:e.x, y:e.y-12, vx:3.5*(e.ax*cos-e.ay*sin), vy:3.5*(e.ay*cos+e.ax*sin),
        weapon:0, hostile:true, life:24})
    }
    e.attack = 0
    e.cooldown = 96
  } else if (!e.cooldown && distance <= 80) {
    e.charge = windup
    e.attack = 1 // Lock the torch direction during the windup.
  } else if (distance > 56 && e.cooldown < 72) {
    e.x += 0.48*e.ax
  }
}

export function draw(c:CanvasRenderingContext2D, e:Enemy, time:number):void {
  c.save()
  c.scale(e.ax < 0 ? -1 : 1, 1)
  const steel = '#263449', orange = '#e77329', gold = '#ffca55'
  c.fillStyle = steel
  c.fillRect(-8,-4,7,4)
  c.fillRect(2,-4,7,4)
  c.fillRect(-7,-15,13,12)
  c.fillStyle = orange
  c.fillRect(-10,-17,4,12)
  c.fillRect(-5,-13,10,7)
  c.fillStyle = gold
  c.fillRect(-10,-14,4,2)
  c.fillRect(-5,-8,10,2)
  c.fillRect(-5,-24,10,3)
  c.fillRect(-7,-22,15,2)
  c.fillStyle = steel
  c.fillRect(-5,-20,12,8)
  c.fillStyle = '#647386'
  c.fillRect(-4,-19,10,6)
  c.fillStyle = e.charge ? '#deffff' : '#103e50'
  c.fillRect(-1,-18,7,3)
  c.translate(0,-12)
  c.rotate(Math.atan2(e.ay,Math.abs(e.ax)))
  c.fillStyle = steel
  c.fillRect(2,-2,8,4)
  c.fillStyle = orange
  c.fillRect(1,-1,5,4)
  c.fillStyle = '#adc1cd'
  c.fillRect(9,-1,3,2)
  if (e.charge) {
    const size = 1 + Math.floor((windup-e.charge)/9)
    c.fillStyle = '#45eaff'
    c.fillRect(12,-size,2,size*2)
    c.fillStyle = '#ffffff'
    c.fillRect(11,-1,size+2,2)
    c.fillStyle = gold
    const reach = 4 + time%7
    for (const side of [-1,1]) c.fillRect(12+reach,side*Math.round(reach/3),2,2)
  }
  c.restore()
}
