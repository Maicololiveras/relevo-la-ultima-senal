import type { Game, Actor } from '../game.ts'
import type { Enemy } from '../levels.ts'

export const name = 'Ratón de riel blindado'
const brake = 12

export function tick(_g:Game, e:Enemy, _target:Actor, distance:number):void {
  e.y = 180
  const dir = e.ax < 0 ? -1 : 1
  if (e.attack) {
    // The engine holds the launch heading until the wheels stop.
    e.x += dir * 4 * Math.min(1, e.attack / brake)
    if (!--e.attack) e.cooldown = 60
  } else if (e.cooldown) {
    e.cooldown--
  } else if (e.charge) {
    if (!--e.charge) e.attack = 20 + brake
  } else if (distance <= 104) {
    e.charge = 36
  } else {
    e.x += dir * 0.55
  }
}

export function draw(c:CanvasRenderingContext2D, e:Enemy, time:number):void {
  c.save()
  c.scale(e.ax < 0 ? -1 : 1, 1)
  const braking = e.attack > 0 && e.attack <= brake
  const flash = e.charge && e.charge % 8 < 4
  c.fillStyle = '#ef866e'
  c.fillRect(-13,-9,6,2)
  c.fillRect(-14,-13,2,6)
  for (const x of [-6, 5]) {
    c.fillStyle = '#142239'
    c.fillRect(x-3,-6,7,6)
    c.fillStyle = '#9fbac9'
    c.fillRect(x-1,-4,3,3)
  }
  if (braking) {
    c.fillStyle = '#ffdc67'
    c.fillRect(-12-e.attack%4,-2,5,2)
    c.fillRect(-11,-4-time%3,2,2)
    c.fillRect(0,-1,3,1)
  }
  if (e.charge) c.translate(-1,2)
  c.fillStyle = '#22334b'
  c.fillRect(-10,-15,19,10)
  c.fillRect(-7,-18,15,4)
  c.fillRect(-2,-23,8,8)
  c.fillRect(7,-13,5,6)
  c.fillStyle = '#617e99'
  c.fillRect(-9,-14,10,7)
  c.fillRect(-6,-17,6,4)
  c.fillRect(2,-15,6,9)
  c.fillStyle = '#d2edf2'
  c.fillRect(-6,-17,6,2)
  c.fillRect(7,-11,4,3)
  c.fillRect(9,-8,2,3)
  c.fillStyle = flash ? '#fff8b4' : '#ff6845'
  c.fillRect(0,-21,4,5)
  c.fillRect(4,-14,4,2)
  c.fillRect(10,-12,3,3)
  if (e.charge) c.fillRect(-8,-11,1+Math.floor((36-e.charge)/5),2)
  c.restore()
}
