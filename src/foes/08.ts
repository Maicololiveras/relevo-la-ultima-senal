import type { Game, Actor } from '../game.ts'
import type { Enemy } from '../levels.ts'

export const name = 'Lancero lunar'

const hop = 24
const windup = 30

export function tick(g:Game, e:Enemy, _target:Actor, distance:number):void {
  e.y = 180
  if (!e.charge) {
    if (e.cooldown) e.cooldown--
    else if (distance <= 170) e.charge = windup + hop
    return
  }

  if (--e.charge > hop) return
  const phase = e.charge / hop
  e.y -= 4 * 26 * phase * (1 - phase)
  if (e.charge === hop / 2 && distance > 32) {
    g.shots.push({x:e.x, y:e.y-12, vx:2.5*e.ax, vy:2.5*e.ay,
      weapon:0, hostile:true, life:90})
  }
  if (!e.charge) e.cooldown = 96
}

export function draw(c:CanvasRenderingContext2D, e:Enemy, time:number):void {
  c.save()
  c.scale(e.ax < 0 ? -1 : 1, 1)
  const dark = '#232044', suit = '#dedfff', glow = '#69f8ff'
  const charging = e.charge > hop
  const lift = e.y < 180 ? 2 : 0
  c.fillStyle = dark
  c.fillRect(-7, -14, 13, 10)
  c.fillRect(-7, -6, 5, 6-lift)
  c.fillRect(2, -6, 6, 6-lift)
  c.fillRect(-10, -17, 5, 12)
  c.fillStyle = suit
  c.fillRect(-6, -4-lift, 4, 3)
  c.fillRect(3, -4-lift, 5, 3)
  c.fillRect(-5, -14, 10, 7)
  c.fillRect(-5, -22, 12, 8)
  c.fillRect(-3, -24, 8, 2)
  c.fillStyle = dark
  c.fillRect(-1, -21, 9, 5)
  c.fillRect(-3, -15, 14, 6)
  c.fillStyle = '#957bea'
  c.fillRect(-9, -16, 3, 9)
  c.fillRect(-2, -14, 10, 3)
  c.fillStyle = charging ? '#ffae54' : glow
  c.fillRect(1, -20, 6, 2)
  c.fillRect(9, -14, 2, 4)
  if (charging) {
    const bars = Math.ceil((windup + hop - e.charge + 1) / 10)
    for (let i=0; i<bars; i++) c.fillRect(-2+i*3, -14, 2, 3)
  }
  if (charging || e.charge > hop/2) {
    c.fillRect(-9, -5, 3, 3 + Math.floor(time/3)%3)
  }
  c.restore()
}
